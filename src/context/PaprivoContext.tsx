import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  NavParams,
  PaprivoPreferencesState,
  PdfFileItem,
  RouteId,
  StoredPdfRecord,
  ThemeMode,
} from '../data/models';
import {
  DEFAULT_PREFERENCES,
  clearPreferences,
  loadPreferences,
  savePreferences,
  triggerHaptic,
} from '../data/preferences';
import {
  clearAllPdfRecords,
  deletePdfRecord,
  getPdfRecord,
  listPdfItems,
  savePdfRecord,
} from '../data/fileStore';
import { TRANSLATIONS, TranslationStrings } from '../data/i18n';
import { AppConfig } from '../config/appConfig';
import {
  checkNativeStoragePermission,
  exitNativeApp,
  isNativeAndroidApp,
  saveFileToDevice,
  subscribeAppResume,
  subscribeNativeBackButton,
  syncStatusBarTheme,
} from '../data/nativeBridge';
import {
  RemoteUpdateInfo,
  checkForRemoteUpdate,
} from '../update/updateChecker';

const STORAGE_PERM_KEY = 'paprivo_storage_permission';

export type StoragePermissionState = 'unset' | 'granted' | 'denied';

interface HistoryEntry {
  route: RouteId;
  params: NavParams;
}

interface PaprivoContextValue {
  prefs: PaprivoPreferencesState;
  t: TranslationStrings;
  updatePref: <K extends keyof PaprivoPreferencesState>(
    key: K,
    value: PaprivoPreferencesState[K]
  ) => void;
  vibrate: () => void;

  route: RouteId;
  params: NavParams;
  navigate: (route: RouteId, params?: NavParams, resetStack?: boolean) => void;
  goBack: () => void;

  recentFiles: PdfFileItem[];
  totalStorageBytes: number;
  refreshRecentFiles: () => Promise<void>;
  persistGeneratedPdf: (record: StoredPdfRecord) => Promise<void>;
  openStoredPdf: (id: string) => Promise<StoredPdfRecord | undefined>;
  removeStoredPdf: (id: string) => Promise<void>;
  downloadStoredPdf: (record: StoredPdfRecord) => void;
  clearAllData: () => Promise<void>;

  storagePermission: StoragePermissionState;
  storageDialogOpen: boolean;
  openStoragePermissionDialog: () => void;
  grantStoragePermission: () => Promise<void>;
  denyStoragePermission: () => void;

  statusMessage: string | null;
  showStatus: (message: string) => void;
  clearStatus: () => void;

  updateInfo: RemoteUpdateInfo | null;
  isCheckingUpdate: boolean;
  checkUpdates: (manual?: boolean) => Promise<void>;
  dismissUpdate: () => void;
}

const PaprivoContext = createContext<PaprivoContextValue | null>(null);

function resolveIsDark(mode: ThemeMode): boolean {
  if (mode === ThemeMode.BLACK) return true;
  if (mode === ThemeMode.WHITE) return false;
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

function readStoredPermission(): StoragePermissionState {
  try {
    const val = localStorage.getItem(STORAGE_PERM_KEY);
    if (val === 'granted' || val === 'denied') return val;
    return 'unset';
  } catch {
    return 'unset';
  }
}

function writeStoredPermission(state: StoragePermissionState): void {
  try {
    if (state === 'unset') {
      localStorage.removeItem(STORAGE_PERM_KEY);
    } else {
      localStorage.setItem(STORAGE_PERM_KEY, state);
    }
  } catch {
    // ignore storage errors
  }
}

export const PaprivoProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [prefs, setPrefs] = useState<PaprivoPreferencesState>(() =>
    loadPreferences()
  );
  const [stack, setStack] = useState<HistoryEntry[]>([
    { route: 'home', params: {} },
  ]);
  const stackRef = useRef<HistoryEntry[]>(stack);
  stackRef.current = stack;

  const [recentFiles, setRecentFiles] = useState<PdfFileItem[]>([]);
  const [totalStorageBytes, setTotalStorageBytes] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [updateInfo, setUpdateInfo] = useState<RemoteUpdateInfo | null>(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);

  const [storagePermission, setStoragePermission] =
    useState<StoragePermissionState>(() => readStoredPermission());
  const storagePermissionRef = useRef(storagePermission);
  storagePermissionRef.current = storagePermission;

  const [storageDialogOpen, setStorageDialogOpen] = useState<boolean>(
    () => readStoredPermission() === 'unset'
  );

  const current = stack[stack.length - 1];
  const t = TRANSLATIONS.en;

  // Apply Material 3 theme to document AND native Android status bar (time/battery/icons)
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      const isDark = resolveIsDark(prefs.app_theme);
      root.classList.toggle('dark', isDark);
      void syncStatusBarTheme(isDark);
    };
    applyTheme();

    const baseMs = 300;
    const adjustedMs = Math.max(120, Math.round(baseMs / prefs.animation_speed));
    root.style.setProperty('--paprivo-anim-duration', `${adjustedMs}ms`);
    root.classList.toggle('paprivo-no-anim', !prefs.animations_enabled);

    const handleVisibility = () => {
      if (!document.hidden) applyTheme();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    const unsubscribeResume = subscribeAppResume(applyTheme);

    let mq: MediaQueryList | null = null;
    if (prefs.app_theme === ThemeMode.SYSTEM && typeof window !== 'undefined') {
      mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyTheme);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      unsubscribeResume();
      if (mq) mq.removeEventListener('change', applyTheme);
    };
  }, [prefs.app_theme, prefs.animations_enabled, prefs.animation_speed]);

  // Keep inline text inputs scrolled cleanly above the Android soft keyboard
  useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      const isTextControl =
        tag === 'TEXTAREA' ||
        (tag === 'INPUT' &&
          ['text', 'password', 'search', 'number', 'email', 'url'].includes(
            (target as HTMLInputElement).type || 'text'
          ));
      if (!isTextControl) return;
      if (target.closest('[role="dialog"]')) return;
      window.setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 260);
    };

    document.addEventListener('focusin', handleFocusIn);
    return () => document.removeEventListener('focusin', handleFocusIn);
  }, []);

  // Run lightweight startup automations only after storage permission is granted
  useEffect(() => {
    if (storagePermission !== 'granted') return;
    const initial = loadPreferences();
    if (initial.auto_clear_cache) {
      try {
        sessionStorage.clear();
      } catch {
        // ignore
      }
    }
    if (initial.auto_clear_history) {
      void clearAllPdfRecords().then(() => {
        setRecentFiles([]);
        setTotalStorageBytes(0);
      });
    }
  }, [storagePermission]);

  const showStatus = useCallback((message: string) => {
    setStatusMessage(message);
  }, []);

  const clearStatus = useCallback(() => {
    setStatusMessage(null);
  }, []);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const updatePref = useCallback(
    <K extends keyof PaprivoPreferencesState>(
      key: K,
      value: PaprivoPreferencesState[K]
    ) => {
      setPrefs((prev) => {
        const next = { ...prev, [key]: value };
        savePreferences(next);
        return next;
      });
    },
    []
  );

  const vibrate = useCallback(() => {
    triggerHaptic(prefs.haptics_enabled, prefs.haptic_intensity);
  }, [prefs.haptics_enabled, prefs.haptic_intensity]);

  const refreshRecentFiles = useCallback(async () => {
    if (storagePermissionRef.current !== 'granted') return;
    const items = await listPdfItems();
    const total = items.reduce((acc, item) => acc + item.size, 0);
    setTotalStorageBytes(total);
    setRecentFiles(items);
  }, []);

  useEffect(() => {
    if (storagePermission === 'granted') {
      void refreshRecentFiles();
    }
  }, [storagePermission, refreshRecentFiles]);

  const openStoragePermissionDialog = useCallback(() => {
    setStorageDialogOpen(true);
  }, []);

  const grantStoragePermission = useCallback(async () => {
    writeStoredPermission('granted');
    storagePermissionRef.current = 'granted';
    setStoragePermission('granted');
    setStorageDialogOpen(false);
    await refreshRecentFiles();
    showStatus('Storage permission allowed');
  }, [refreshRecentFiles, showStatus]);

  // When returning from Android Settings, re-check if the user actually turned on storage permission
  useEffect(() => {
    if (!isNativeAndroidApp()) return undefined;
    const verifyOnReturn = () => {
      void checkNativeStoragePermission().then((granted) => {
        if (granted && storagePermissionRef.current !== 'granted') {
          writeStoredPermission('granted');
          storagePermissionRef.current = 'granted';
          setStoragePermission('granted');
          setStorageDialogOpen(false);
          void refreshRecentFiles();
        }
      });
    };
    const unsubscribe = subscribeAppResume(verifyOnReturn);
    return unsubscribe;
  }, [refreshRecentFiles]);

  const denyStoragePermission = useCallback(() => {
    writeStoredPermission('denied');
    storagePermissionRef.current = 'denied';
    setStoragePermission('denied');
    setStorageDialogOpen(false);
    showStatus('Storage access is disabled');
  }, [showStatus]);

  // Seed initial browser history entry so Android Back navigates inside the app instead of closing it
  const pushHistoryEntry = useCallback((entry: HistoryEntry, replace = false) => {
    if (typeof window === 'undefined') return;
    const payload = { paprivo: true, route: entry.route };
    try {
      if (replace) {
        window.history.replaceState(payload, '');
      } else {
        window.history.pushState(payload, '');
      }
    } catch {
      // ignore history restrictions
    }
  }, []);

  const navigate = useCallback(
    (nextRoute: RouteId, params: NavParams = {}, resetStack = false) => {
      const nextEntry: HistoryEntry = { route: nextRoute, params };
      setStack((prev) => {
        if (resetStack) {
          if (nextRoute === 'home') return [nextEntry];
          return [{ route: 'home', params: {} }, nextEntry];
        }
        return [...prev, nextEntry];
      });
      pushHistoryEntry(nextEntry, resetStack && nextRoute === 'home');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [pushHistoryEntry]
  );

  const goBack = useCallback(() => {
    const prev = stackRef.current;
    if (prev.length > 1) {
      const nextStack = prev.slice(0, -1);
      stackRef.current = nextStack;
      setStack(nextStack);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return true;
    }
    if (prev[0]?.route !== 'home') {
      const homeStack: HistoryEntry[] = [{ route: 'home', params: {} }];
      stackRef.current = homeStack;
      setStack(homeStack);
      return true;
    }
    return false;
  }, []);

  // Intercept browser/WebView popstate (Android gesture & hardware back button)
  useEffect(() => {
    pushHistoryEntry({ route: 'home', params: {} }, true);

    const handlePopState = () => {
      const currentStack = stackRef.current;
      if (currentStack.length > 1) {
        const nextStack = currentStack.slice(0, -1);
        stackRef.current = nextStack;
        setStack(nextStack);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } else if (currentStack[0]?.route !== 'home') {
        const homeStack: HistoryEntry[] = [{ route: 'home', params: {} }];
        stackRef.current = homeStack;
        setStack(homeStack);
      }
    };

    window.addEventListener('popstate', handlePopState);
    const unsubscribeNative = subscribeNativeBackButton(() => {
      const handled = goBack();
      if (!handled) {
        exitNativeApp();
      }
    });

    return () => {
      window.removeEventListener('popstate', handlePopState);
      unsubscribeNative();
    };
  }, [goBack, pushHistoryEntry]);

  const persistGeneratedPdf = useCallback(
    async (record: StoredPdfRecord) => {
      if (storagePermissionRef.current !== 'granted') {
        setStorageDialogOpen(true);
        showStatus('Allow storage permission to save PDFs locally');
        return;
      }
      await savePdfRecord(record);
      await refreshRecentFiles();
    },
    [refreshRecentFiles, showStatus]
  );

  const openStoredPdf = useCallback(async (id: string) => {
    return getPdfRecord(id);
  }, []);

  const removeStoredPdf = useCallback(
    async (id: string) => {
      await deletePdfRecord(id);
      await refreshRecentFiles();
      showStatus('File removed');
    },
    [refreshRecentFiles, showStatus]
  );

  const downloadStoredPdf = useCallback(
    (record: StoredPdfRecord) => {
      if (storagePermissionRef.current !== 'granted') {
        setStorageDialogOpen(true);
        showStatus('Allow storage permission to export PDFs');
        return;
      }
      void saveFileToDevice(record.bytes, record.name, 'application/pdf')
        .then((savedPath) => {
          showStatus(
            savedPath ? `Saved to ${savedPath}` : `Saved ${record.name}`
          );
        })
        .catch(() => {
          showStatus('Failed to save PDF to device storage');
        });
    },
    [showStatus]
  );

  const clearAllData = useCallback(async () => {
    await clearAllPdfRecords();
    clearPreferences();
    setPrefs({ ...DEFAULT_PREFERENCES });
    setRecentFiles([]);
    setTotalStorageBytes(0);
    try {
      sessionStorage.clear();
    } catch {
      // ignore
    }
    showStatus('All application data cleared');
  }, [showStatus]);

  const checkUpdates = useCallback(
    async (manual = false) => {
      setIsCheckingUpdate(true);
      const result = await checkForRemoteUpdate(
        AppConfig.UPDATE_JSON_URL,
        AppConfig.APP_VERSION_CODE
      );
      setIsCheckingUpdate(false);

      if (result.status === 'update_available' && result.update) {
        setUpdateInfo(result.update);
        return;
      }

      if (manual) {
        if (result.status === 'up_to_date') {
          showStatus("You're on the latest version");
        } else {
          showStatus('Unable to check for updates');
        }
      }
    },
    [showStatus]
  );

  const dismissUpdate = useCallback(() => {
    setUpdateInfo(null);
  }, []);

  // Silent startup check for updates from GitHub update.json
  useEffect(() => {
    void checkUpdates(false);
  }, [checkUpdates]);

  const handleGoBackVoid = useCallback(() => {
    goBack();
  }, [goBack]);

  const value = useMemo<PaprivoContextValue>(
    () => ({
      prefs,
      t,
      updatePref,
      vibrate,
      route: current.route,
      params: current.params,
      navigate,
      goBack: handleGoBackVoid,
      recentFiles,
      totalStorageBytes,
      refreshRecentFiles,
      persistGeneratedPdf,
      openStoredPdf,
      removeStoredPdf,
      downloadStoredPdf,
      clearAllData,
      storagePermission,
      storageDialogOpen,
      openStoragePermissionDialog,
      grantStoragePermission,
      denyStoragePermission,
      statusMessage,
      showStatus,
      clearStatus,
      updateInfo,
      isCheckingUpdate,
      checkUpdates,
      dismissUpdate,
    }),
    [
      prefs,
      t,
      updatePref,
      vibrate,
      current.route,
      current.params,
      navigate,
      handleGoBackVoid,
      recentFiles,
      totalStorageBytes,
      refreshRecentFiles,
      persistGeneratedPdf,
      openStoredPdf,
      removeStoredPdf,
      downloadStoredPdf,
      clearAllData,
      storagePermission,
      storageDialogOpen,
      openStoragePermissionDialog,
      grantStoragePermission,
      denyStoragePermission,
      statusMessage,
      showStatus,
      clearStatus,
      updateInfo,
      isCheckingUpdate,
      checkUpdates,
      dismissUpdate,
    ]
  );

  return (
    <PaprivoContext.Provider value={value}>{children}</PaprivoContext.Provider>
  );
};

export function usePaprivo(): PaprivoContextValue {
  const ctx = useContext(PaprivoContext);
  if (!ctx) {
    throw new Error('usePaprivo must be used inside PaprivoProvider');
  }
  return ctx;
}
