export const ALLOWED_PDF_EXTENSIONS = ['pdf'] as const;
export const ALLOWED_IMAGE_EXTENSIONS = [
  'jpg',
  'jpeg',
  'png',
  'webp',
  'heic',
  'heif',
] as const;

export const ALLOWED_PDF_MIMES = new Set(['application/pdf']);
export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

export const PDF_ACCEPT = '.pdf,application/pdf';
export const IMAGE_ACCEPT =
  '.jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif';

function getExtension(fileName: string): string {
  const parts = fileName.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

export function isValidPdfFile(file: File): boolean {
  const ext = getExtension(file.name);
  const extOk = (ALLOWED_PDF_EXTENSIONS as readonly string[]).includes(ext);
  if (!extOk) return false;
  if (file.type && !ALLOWED_PDF_MIMES.has(file.type.toLowerCase())) {
    return false;
  }
  return true;
}

export function isValidImageFile(file: File): boolean {
  const ext = getExtension(file.name);
  const extOk = (ALLOWED_IMAGE_EXTENSIONS as readonly string[]).includes(ext);
  if (!extOk) return false;
  if (file.type && !ALLOWED_IMAGE_MIMES.has(file.type.toLowerCase())) {
    return false;
  }
  return true;
}

export function filterValidPdfFiles(files: File[]): {
  valid: File[];
  rejected: File[];
} {
  const valid: File[] = [];
  const rejected: File[] = [];
  for (const file of files) {
    if (isValidPdfFile(file)) {
      valid.push(file);
    } else {
      rejected.push(file);
    }
  }
  return { valid, rejected };
}

export function filterValidImageFiles(files: File[]): {
  valid: File[];
  rejected: File[];
} {
  const valid: File[] = [];
  const rejected: File[] = [];
  for (const file of files) {
    if (isValidImageFile(file)) {
      valid.push(file);
    } else {
      rejected.push(file);
    }
  }
  return { valid, rejected };
}

export function getInvalidFileMessage(kind: 'pdf' | 'image'): string {
  return kind === 'pdf'
    ? 'Only .pdf files are supported.'
    : 'Only image files (.jpg, .jpeg, .png, .webp, .heic, .heif) are supported.';
}
