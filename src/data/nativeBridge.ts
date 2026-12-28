import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Directory, Filesystem } from '@capacitor/filesystem';

interface PaprivoNativeInterface {
  setSystemBars?: (statusHex: string, navHex: string, isDark: boolean) => void;
}

function getNativeBridge(): PaprivoNativeInterface | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { PaprivoNative?: PaprivoNativeInterface })
    .PaprivoNative;
}

export function isNativeAndroidApp(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

/**
 * Sync the browser theme-color meta tag, Android top status bar (time/battery),
 * AND Android bottom system navigation bar (gesture pill / 3-button bar).
 */
export async function syncStatusBarTheme(isDark: boolean): Promise<void> {
  const bgColor = isDark ? '#000000' : '#F3F5FA';
  const navBarColor = isDark ? '#111216' : '#FFFFFF';

  if (typeof document !== 'undefined') {
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    let meta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]'
    );
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = bgColor;
  }

  // Native bridge sets BOTH top status bar and bottom navigation bar + light/dark icons
  const native = getNativeBridge();
  if (native?.setSystemBars) {
    try {
      native.setSystemBars(bgColor, navBarColor, isDark);
    } catch {
      // ignore
    }
  }

  if (!Capacitor.isNativePlatform()) return;

  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
  } catch {
    // ignore on unsupported devices
  }

  try {
    await StatusBar.setBackgroundColor({ color: bgColor });
  } catch {
    // ignore on unsupported devices
  }

  try {
    // In Capacitor StatusBar: Style.Dark = white icons on dark bar; Style.Light = dark icons on light bar.
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
  } catch {
    // ignore on unsupported devices
  }
}

/**
 * Check whether native Android storage permission is explicitly granted.
 * Never auto-grants when status is 'prompt', 'denied', or throws.
 */
export async function checkNativeStoragePermission(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    return false;
  }
  try {
    const status = await Filesystem.checkPermissions();
    return status?.publicStorage === 'granted';
  } catch {
    return false;
  }
}

/**
 * Listen for Android hardware/gesture back button using the real Capacitor App plugin.
 */
export function subscribeNativeBackButton(onBack: () => void): () => void {
  if (!Capacitor.isNativePlatform()) return () => {};

  let handle: { remove: () => Promise<void> } | null = null;
  let cancelled = false;

  void App.addListener('backButton', () => {
    onBack();
  })
    .then((h) => {
      if (cancelled) {
        void h.remove().catch(() => {});
      } else {
        handle = h;
      }
    })
    .catch(() => {});

  return () => {
    cancelled = true;
    if (handle) {
      void handle.remove().catch(() => {});
    }
  };
}

/**
 * Re-run a callback whenever the Android app returns to the foreground.
 */
export function subscribeAppResume(onResume: () => void): () => void {
  if (!Capacitor.isNativePlatform()) return () => {};

  let handle: { remove: () => Promise<void> } | null = null;
  let cancelled = false;

  void App.addListener('appStateChange', ({ isActive }) => {
    if (isActive) onResume();
  })
    .then((h) => {
      if (cancelled) {
        void h.remove().catch(() => {});
      } else {
        handle = h;
      }
    })
    .catch(() => {});

  return () => {
    cancelled = true;
    if (handle) {
      void handle.remove().catch(() => {});
    }
  };
}

export function exitNativeApp(): void {
  if (!Capacitor.isNativePlatform()) return;
  void App.exitApp().catch(() => {});
}

function sanitizeFileName(fileName: string): string {
  return (
    fileName
      .trim()
      .replace(/[<>:"/\\|?*]+/g, '_')
      .replace(/^\.+/, '') || `Paprivo_${Date.now()}.pdf`
  );
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function triggerBrowserBlobDownload(
  bytes: ArrayBuffer,
  fileName: string,
  mimeType: string
): void {
  const blob = new Blob([bytes], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Save raw file bytes to Documents/Paprivo/<fileName> on Android APKs via Capacitor Filesystem,
 * or trigger a standard browser download on web.
 */
export async function saveFileToDevice(
  bytes: ArrayBuffer,
  fileName: string,
  mimeType = 'application/pdf'
): Promise<string | null> {
  const safeName = sanitizeFileName(fileName);
  if (Capacitor.isNativePlatform()) {
    const base64 = arrayBufferToBase64(bytes);
    await Filesystem.writeFile({
      path: `Paprivo/${safeName}`,
      data: base64,
      directory: Directory.Documents,
      recursive: true,
    });
    return `Documents/Paprivo/${safeName}`;
  }
  triggerBrowserBlobDownload(bytes, safeName, mimeType);
  return null;
}

/**
 * Save a data URL (such as PNG/JPEG from PDF to Images) to Documents/Paprivo/<fileName> on Android,
 * or trigger a browser download on web.
 */
export async function saveDataUrlToDevice(
  dataUrl: string,
  fileName: string
): Promise<string | null> {
  const safeName = sanitizeFileName(fileName);
  if (Capacitor.isNativePlatform()) {
    const commaIdx = dataUrl.indexOf(',');
    const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
    await Filesystem.writeFile({
      path: `Paprivo/${safeName}`,
      data: base64,
      directory: Directory.Documents,
      recursive: true,
    });
    return `Documents/Paprivo/${safeName}`;
  }
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return null;
}
