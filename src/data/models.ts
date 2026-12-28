export interface PdfFileItem {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  modifiedAt: number;
  isFavorite?: boolean;
}

export interface StoredPdfRecord extends PdfFileItem {
  bytes: ArrayBuffer;
}

export interface SelectedImage {
  id: string;
  dataUrl: string;
  fileName: string;
  rotation: number;
  mimeType: string;
  width?: number;
  height?: number;
}

export enum PageSizeOption {
  A4 = 'A4',
  LETTER = 'LETTER',
  LEGAL = 'LEGAL',
  ORIGINAL = 'ORIGINAL',
}

export const PAGE_SIZE_META: Record<
  PageSizeOption,
  { label: string; widthPt: number; heightPt: number }
> = {
  [PageSizeOption.A4]: { label: 'A4', widthPt: 595, heightPt: 842 },
  [PageSizeOption.LETTER]: { label: 'Letter', widthPt: 612, heightPt: 792 },
  [PageSizeOption.LEGAL]: { label: 'Legal', widthPt: 612, heightPt: 1008 },
  [PageSizeOption.ORIGINAL]: { label: 'Original', widthPt: 0, heightPt: 0 },
};

export enum OrientationOption {
  PORTRAIT = 'PORTRAIT',
  LANDSCAPE = 'LANDSCAPE',
  AUTO = 'AUTO',
}

export const ORIENTATION_LABELS: Record<OrientationOption, string> = {
  [OrientationOption.PORTRAIT]: 'Portrait',
  [OrientationOption.LANDSCAPE]: 'Landscape',
  [OrientationOption.AUTO]: 'Auto',
};

export enum MarginsOption {
  NONE = 'NONE',
  SMALL = 'SMALL',
  MEDIUM = 'MEDIUM',
  LARGE = 'LARGE',
}

export const MARGINS_META: Record<
  MarginsOption,
  { label: string; paddingPt: number }
> = {
  [MarginsOption.NONE]: { label: 'None', paddingPt: 0 },
  [MarginsOption.SMALL]: { label: 'Small', paddingPt: 16 },
  [MarginsOption.MEDIUM]: { label: 'Medium', paddingPt: 32 },
  [MarginsOption.LARGE]: { label: 'Large', paddingPt: 48 },
};

export enum ImageQualityOption {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  ORIGINAL = 'ORIGINAL',
}

export const IMAGE_QUALITY_META: Record<
  ImageQualityOption,
  { label: string; compressionQuality: number }
> = {
  [ImageQualityOption.LOW]: { label: 'Low', compressionQuality: 0.4 },
  [ImageQualityOption.MEDIUM]: { label: 'Medium', compressionQuality: 0.7 },
  [ImageQualityOption.HIGH]: { label: 'High', compressionQuality: 0.9 },
  [ImageQualityOption.ORIGINAL]: { label: 'Original', compressionQuality: 1.0 },
};

export enum CompressionLevel {
  MAXIMUM = 'MAXIMUM',
  BALANCED = 'BALANCED',
  HIGH_QUALITY = 'HIGH_QUALITY',
}

export const COMPRESSION_LEVEL_META: Record<
  CompressionLevel,
  { label: string; sampleScale: number; jpegQuality: number; estimate: string }
> = {
  [CompressionLevel.MAXIMUM]: {
    label: 'Maximum Compression',
    sampleScale: 0.5,
    jpegQuality: 0.4,
    estimate: 'Up to 70% reduction',
  },
  [CompressionLevel.BALANCED]: {
    label: 'Balanced',
    sampleScale: 0.75,
    jpegQuality: 0.7,
    estimate: 'Up to 40% reduction',
  },
  [CompressionLevel.HIGH_QUALITY]: {
    label: 'High Quality',
    sampleScale: 0.9,
    jpegQuality: 0.85,
    estimate: 'Up to 15% reduction',
  },
};

export enum ThemeMode {
  BLACK = 'BLACK',
  WHITE = 'WHITE',
  SYSTEM = 'SYSTEM',
}

export type RouteId =
  | 'home'
  | 'create'
  | 'settings'
  | 'contributors'
  | 'settings_appearance'
  | 'settings_app_behaviour'
  | 'settings_pdf'
  | 'settings_storage'
  | 'settings_automations'
  | 'settings_whats_new'
  | 'settings_about'
  | 'tool_merge'
  | 'tool_split'
  | 'tool_compress'
  | 'tool_extract'
  | 'tool_delete'
  | 'tool_reorder'
  | 'tool_pdf_to_images'
  | 'tool_pdf_to_text'
  | 'tool_protect'
  | 'tool_unlock'
  | 'tool_viewer'
  | 'create_image_to_pdf'
  | 'create_text_to_pdf';

export interface NavParams {
  uri?: string;
  fileId?: string;
  type?: string;
}

export interface PaprivoPreferencesState {
  app_theme: ThemeMode;
  animations_enabled: boolean;
  animation_speed: number;
  haptics_enabled: boolean;
  haptic_intensity: 'soft' | 'medium' | 'strong';

  default_page_size: PageSizeOption;
  default_orientation: OrientationOption;
  default_margins: MarginsOption;
  default_image_quality: ImageQualityOption;
  compression_level: 'Low' | 'Medium' | 'High';
  remove_metadata: boolean;

  continuous_scroll: boolean;
  remember_position: boolean;
  show_page_numbers: boolean;
  default_zoom: number;

  auto_clear_cache: boolean;
  auto_clear_history: boolean;
  auto_backup_enabled: boolean;
}
