import {
  ImageQualityOption,
  MarginsOption,
  OrientationOption,
  PageSizeOption,
  PaprivoPreferencesState,
  ThemeMode,
} from './models';

const STORAGE_KEY = 'paprivo_preferences';
const READING_POSITIONS_KEY = 'paprivo_reading_positions';

export const DEFAULT_PREFERENCES: PaprivoPreferencesState = {
  app_theme: ThemeMode.WHITE,
  animations_enabled: true,
  animation_speed: 1.0,
  haptics_enabled: true,
  haptic_intensity: 'medium',

  default_page_size: PageSizeOption.A4,
  default_orientation: OrientationOption.PORTRAIT,
  default_margins: MarginsOption.NONE,
  default_image_quality: ImageQualityOption.HIGH,
  compression_level: 'Medium',
  remove_metadata: true,

  continuous_scroll: true,
  remember_position: true,
  show_page_numbers: true,
  default_zoom: 1.0,

  auto_clear_cache: false,
  auto_clear_history: false,
  auto_backup_enabled: false,
};

export function loadPreferences(): PaprivoPreferencesState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<PaprivoPreferencesState>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs: PaprivoPreferencesState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

export function clearPreferences(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(READING_POSITIONS_KEY);
  } catch {
    // ignore
  }
}

export function getReadingPosition(fileKey: string): number {
  try {
    const raw = localStorage.getItem(READING_POSITIONS_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw) as Record<string, number>;
    return typeof map[fileKey] === 'number' ? map[fileKey] : 0;
  } catch {
    return 0;
  }
}

export function saveReadingPosition(fileKey: string, pageIndex: number): void {
  try {
    const raw = localStorage.getItem(READING_POSITIONS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    map[fileKey] = pageIndex;
    localStorage.setItem(READING_POSITIONS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function triggerHaptic(
  enabled: boolean,
  intensity: 'soft' | 'medium' | 'strong'
): void {
  if (!enabled || typeof navigator === 'undefined' || !('vibrate' in navigator)) {
    return;
  }
  const duration = intensity === 'soft' ? 10 : intensity === 'strong' ? 35 : 20;
  try {
    navigator.vibrate(duration);
  } catch {
    // ignore unsupported vibration errors
  }
}
