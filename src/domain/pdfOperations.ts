import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt';
import { saveDataUrlToDevice, saveFileToDevice } from '../data/nativeBridge';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  COMPRESSION_LEVEL_META,
  CompressionLevel,
  IMAGE_QUALITY_META,
  ImageQualityOption,
  MARGINS_META,
  MarginsOption,
  OrientationOption,
  PAGE_SIZE_META,
  PageSizeOption,
  SelectedImage,
  StoredPdfRecord,
} from '../data/models';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function ensurePdfExt(name: string): string {
  const trimmed = name.trim() || `Paprivo_${Math.floor(Date.now() / 1000)}`;
  return trimmed.toLowerCase().endsWith('.pdf') ? trimmed : `${trimmed}.pdf`;
}

function stripMetadataIfNeeded(doc: PDFDocument, removeMetadata: boolean): void {
  if (!removeMetadata) return;
  doc.setTitle('');
  doc.setAuthor('');
  doc.setSubject('');
  doc.setKeywords([]);
  doc.setProducer('');
  doc.setCreator('');
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function normalizeImageToBytes(
  item: SelectedImage,
  quality: ImageQualityOption
): Promise<{
  bytes: Uint8Array;
  width: number;
  height: number;
  format: 'jpeg' | 'png';
}> {
  const img = await loadHtmlImage(item.dataUrl);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const rotation = ((item.rotation % 360) + 360) % 360;
  const swapped = rotation === 90 || rotation === 270;
  const outW = swapped ? srcH : srcW;
  const outH = swapped ? srcW : srcH;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to initialize canvas context');

  const isPng = item.mimeType === 'image/png' && quality === ImageQualityOption.ORIGINAL;
  if (!isPng) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outW, outH);
  }

  ctx.save();
  ctx.translate(outW / 2, outH / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(img, -srcW / 2, -srcH / 2, srcW, srcH);
  ctx.restore();

  const qualityVal = IMAGE_QUALITY_META[quality].compressionQuality;
  const mime = isPng ? 'image/png' : 'image/jpeg';
  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode image'))),
      mime,
      isPng ? undefined : qualityVal
    );
  });

  const buffer = await blob.arrayBuffer();
  return {
    bytes: new Uint8Array(buffer),
    width: outW,
    height: outH,
    format: isPng ? 'png' : 'jpeg',
  };
}

function buildRecord(
  name: string,
  bytes: Uint8Array,
  pageCount: number
): StoredPdfRecord {
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    name: ensurePdfExt(name),
    size: copy.byteLength,
    pageCount,
    modifiedAt: Date.now(),
    bytes: copy,
  };
}

export async function createPdfFromImages(options: {
  images: SelectedImage[];
  pageSize: PageSizeOption;
  orientation: OrientationOption;
  margins: MarginsOption;
  quality: ImageQualityOption;
  outputFileName: string;
  removeMetadata?: boolean;
}): Promise<StoredPdfRecord> {
  const {
    images,
    pageSize,
    orientation,
    margins,
    quality,
    outputFileName,
    removeMetadata = true,
  } = options;
  if (images.length === 0) {
    throw new Error('No images provided');
  }

  const pdfDoc = await PDFDocument.create();
  stripMetadataIfNeeded(pdfDoc, removeMetadata);

  for (const item of images) {
    const encoded = await normalizeImageToBytes(item, quality);
    const embedded =
      encoded.format === 'png'
        ? await pdfDoc.embedPng(encoded.bytes)
        : await pdfDoc.embedJpg(encoded.bytes);

    let pageWidth: number;
    let pageHeight: number;

    if (pageSize === PageSizeOption.ORIGINAL) {
      pageWidth = encoded.width;
      pageHeight = encoded.height;
    } else {
      const { widthPt: baseW, heightPt: baseH } = PAGE_SIZE_META[pageSize];
      if (orientation === OrientationOption.PORTRAIT) {
        pageWidth = Math.min(baseW, baseH);
        pageHeight = Math.max(baseW, baseH);
      } else if (orientation === OrientationOption.LANDSCAPE) {
        pageWidth = Math.max(baseW, baseH);
        pageHeight = Math.min(baseW, baseH);
      } else {
        if (encoded.width > encoded.height) {
          pageWidth = Math.max(baseW, baseH);
          pageHeight = Math.min(baseW, baseH);
        } else {
          pageWidth = Math.min(baseW, baseH);
          pageHeight = Math.max(baseW, baseH);
        }
      }
    }

    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    page.drawRectangle({
      x: 0,
      y: 0,
      width: pageWidth,
      height: pageHeight,
      color: rgb(1, 1, 1),
    });

    const padding = MARGINS_META[margins].paddingPt;
    const availW = Math.max(1, pageWidth - padding * 2);
    const availH = Math.max(1, pageHeight - padding * 2);
    const scale = Math.min(availW / encoded.width, availH / encoded.height);
    const destW = encoded.width * scale;
    const destH = encoded.height * scale;
    const destX = padding + (availW - destW) / 2;
    const destY = padding + (availH - destH) / 2;

    page.drawImage(embedded, {
      x: destX,
      y: destY,
      width: destW,
      height: destH,
    });
  }

  const outBytes = await pdfDoc.save();
  return buildRecord(outputFileName, outBytes, pdfDoc.getPageCount());
}

export async function createTextToPdf(options: {
  text: string;
  fontSize: number;
  pageSize: PageSizeOption;
  outputFileName: string;
  removeMetadata?: boolean;
}): Promise<StoredPdfRecord> {
  const {
    text,
    fontSize,
    pageSize,
    outputFileName,
    removeMetadata = true,
  } = options;

  const pdfDoc = await PDFDocument.create();
  stripMetadataIfNeeded(pdfDoc, removeMetadata);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const meta =
    pageSize === PageSizeOption.ORIGINAL
      ? PAGE_SIZE_META[PageSizeOption.A4]
      : PAGE_SIZE_META[pageSize];
  const pageWidth = Math.max(400, meta.widthPt);
  const pageHeight = Math.max(600, meta.heightPt);
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  const lineHeight = fontSize * 1.5;

  const lines: string[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    if (rawLine.length === 0) {
      lines.push('');
      continue;
    }
    const words = rawLine.split(' ');
    let currentLine = '';
    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
  }

  if (lines.length === 0) lines.push('');

  const maxLinesPerPage = Math.max(
    1,
    Math.floor((pageHeight - margin * 2) / lineHeight)
  );

  let idx = 0;
  while (idx < lines.length) {
    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    page.drawRectangle({
      x: 0,
      y: 0,
      width: pageWidth,
      height: pageHeight,
      color: rgb(1, 1, 1),
    });

    let y = pageHeight - margin - fontSize;
    let onPage = 0;
    while (idx < lines.length && onPage < maxLinesPerPage) {
      const line = lines[idx];
      if (line) {
        page.drawText(line, {
          x: margin,
          y,
          size: fontSize,
          font,
          color: rgb(0, 0, 0),
        });
      }
      y -= lineHeight;
      onPage++;
      idx++;
    }
  }

  const outBytes = await pdfDoc.save();
  return buildRecord(outputFileName, outBytes, pdfDoc.getPageCount());
}

export async function mergePdfs(
  buffers: ArrayBuffer[],
  outputFileName: string,
  removeMetadata = true
): Promise<StoredPdfRecord> {
  if (buffers.length < 2) {
    throw new Error('Please select at least 2 PDF files to merge');
  }
  const merged = await PDFDocument.create();
  stripMetadataIfNeeded(merged, removeMetadata);

  for (const buf of buffers) {
    const doc = await PDFDocument.load(buf.slice(0), { ignoreEncryption: true });
    const indices = doc.getPageIndices();
    const copied = await merged.copyPages(doc, indices);
    for (const page of copied) {
      merged.addPage(page);
    }
  }

  const outBytes = await merged.save();
  return buildRecord(outputFileName, outBytes, merged.getPageCount());
}

export async function extractOrReorderPdf(
  sourceBuffer: ArrayBuffer,
  pageIndices: number[],
  outputFileName: string,
  removeMetadata = true
): Promise<StoredPdfRecord> {
  if (pageIndices.length === 0) {
    throw new Error('No pages selected');
  }
  const srcDoc = await PDFDocument.load(sourceBuffer.slice(0), {
    ignoreEncryption: true,
  });
  const total = srcDoc.getPageCount();
  const validIndices = pageIndices.filter((i) => i >= 0 && i < total);
  if (validIndices.length === 0) {
    throw new Error('Selected page indices are out of bounds');
  }

  const outDoc = await PDFDocument.create();
  stripMetadataIfNeeded(outDoc, removeMetadata);
  const copied = await outDoc.copyPages(srcDoc, validIndices);
  for (const page of copied) {
    outDoc.addPage(page);
  }

  const outBytes = await outDoc.save();
  return buildRecord(outputFileName, outBytes, outDoc.getPageCount());
}

export async function getPdfPageCount(buffer: ArrayBuffer): Promise<number> {
  const task = pdfjsLib.getDocument({ data: buffer.slice(0) });
  const pdf = await task.promise;
  const count = pdf.numPages;
  await pdf.destroy();
  return count;
}

export async function renderPdfPageToDataUrl(
  buffer: ArrayBuffer,
  pageIndex: number,
  scale = 1.5,
  mimeType: 'image/png' | 'image/jpeg' = 'image/png',
  jpegQuality = 0.92
): Promise<{ dataUrl: string; width: number; height: number }> {
  const task = pdfjsLib.getDocument({ data: buffer.slice(0) });
  const pdf = await task.promise;
  try {
    const pageNum = Math.max(1, Math.min(pdf.numPages, pageIndex + 1));
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to create canvas context');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    const dataUrl =
      mimeType === 'image/jpeg'
        ? canvas.toDataURL('image/jpeg', jpegQuality)
        : canvas.toDataURL('image/png');
    return { dataUrl, width: canvas.width, height: canvas.height };
  } finally {
    await pdf.destroy();
  }
}

export async function compressPdf(
  sourceBuffer: ArrayBuffer,
  level: CompressionLevel,
  outputFileName: string,
  removeMetadata = true
): Promise<StoredPdfRecord> {
  const meta = COMPRESSION_LEVEL_META[level];
  const task = pdfjsLib.getDocument({ data: sourceBuffer.slice(0) });
  const pdf = await task.promise;
  const outDoc = await PDFDocument.create();
  stripMetadataIfNeeded(outDoc, removeMetadata);

  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const baseViewport = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: meta.sampleScale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(100, Math.round(viewport.width));
      canvas.height = Math.max(100, Math.round(viewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;

      const blob: Blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('JPEG encode failed'))),
          'image/jpeg',
          meta.jpegQuality
        );
      });
      const jpgBytes = new Uint8Array(await blob.arrayBuffer());
      const embedded = await outDoc.embedJpg(jpgBytes);
      const outPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: baseViewport.width,
        height: baseViewport.height,
      });
    }
  } finally {
    await pdf.destroy();
  }

  const outBytes = await outDoc.save();
  return buildRecord(outputFileName, outBytes, outDoc.getPageCount());
}

export async function convertPdfToImages(
  sourceBuffer: ArrayBuffer,
  scale = 2.0
): Promise<Array<{ pageNumber: number; dataUrl: string; name: string }>> {
  const task = pdfjsLib.getDocument({ data: sourceBuffer.slice(0) });
  const pdf = await task.promise;
  const results: Array<{ pageNumber: number; dataUrl: string; name: string }> = [];

  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
      results.push({
        pageNumber: i,
        dataUrl: canvas.toDataURL('image/png'),
        name: `page_${i}.png`,
      });
    }
  } finally {
    await pdf.destroy();
  }
  return results;
}

export async function extractTextFromPdf(
  sourceBuffer: ArrayBuffer
): Promise<Array<{ pageNumber: number; text: string }>> {
  const task = pdfjsLib.getDocument({ data: sourceBuffer.slice(0) });
  const pdf = await task.promise;
  const pages: Array<{ pageNumber: number; text: string }> = [];

  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      let lastY: number | null = null;
      const lines: string[] = [];
      let currentLine = '';

      for (const item of content.items) {
        if (!('str' in item)) continue;
        const y = Array.isArray(item.transform) ? item.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = item.str;
        } else {
          currentLine += (currentLine && item.str && !currentLine.endsWith(' ') && !item.str.startsWith(' ') ? ' ' : '') + item.str;
        }
        if (y !== null) lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());

      pages.push({
        pageNumber: i,
        text: lines.join('\n'),
      });
    }
  } finally {
    await pdf.destroy();
  }

  return pages;
}

export interface ProtectPdfOptions {
  allowPrinting: boolean;
  allowCopying: boolean;
  allowModifying: boolean;
}

export async function protectPdf(
  sourceBuffer: ArrayBuffer,
  password: string,
  outputFileName: string,
  options: ProtectPdfOptions,
  removeMetadata: boolean
): Promise<StoredPdfRecord> {
  if (!password) {
    throw new Error('Please enter a password');
  }

  const pdfDoc = await PDFDocument.load(sourceBuffer);
  stripMetadataIfNeeded(pdfDoc, removeMetadata);
  const pageCount = pdfDoc.getPageCount();
  const baseBytes = await pdfDoc.save();

  const encryptedBytes = await encryptPDF(new Uint8Array(baseBytes), password, {
    ownerPassword: password,
    algorithm: 'AES-256',
    allowPrinting: options.allowPrinting,
    allowCopying: options.allowCopying,
    allowModifying: options.allowModifying,
    allowAnnotating: options.allowModifying,
    allowFillingForms: options.allowModifying,
    allowHighQualityPrint: options.allowPrinting,
  });

  return buildRecord(outputFileName, encryptedBytes, pageCount);
}

export async function unlockPdf(
  sourceBuffer: ArrayBuffer,
  password: string,
  outputFileName: string,
  removeMetadata: boolean
): Promise<StoredPdfRecord> {
  const cleanPassword = password ?? '';
  const task = pdfjsLib.getDocument({
    data: sourceBuffer.slice(0),
    password: cleanPassword,
  });
  let pdf;
  try {
    pdf = await task.promise;
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    const msg = err instanceof Error ? err.message : '';
    if (name === 'PasswordException' || /password/i.test(msg)) {
      throw new Error(
        cleanPassword
          ? 'Incorrect password for this PDF.'
          : 'This PDF is encrypted with an open password. Enter the password below to decrypt it.'
      );
    }
    throw err;
  }

  const outDoc = await PDFDocument.create();
  stripMetadataIfNeeded(outDoc, removeMetadata);

  try {
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const baseViewport = page.getViewport({ scale: 1.0 });
      const renderViewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(renderViewport.width));
      canvas.height = Math.max(1, Math.round(renderViewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: renderViewport }).promise;

      const jpegBytes = await fetch(canvas.toDataURL('image/jpeg', 0.92)).then(
        (r) => r.arrayBuffer()
      );
      const embedded = await outDoc.embedJpg(jpegBytes);
      const outPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: baseViewport.width,
        height: baseViewport.height,
      });
    }
  } finally {
    await pdf.destroy();
  }

  const outBytes = await outDoc.save();
  return buildRecord(outputFileName, outBytes, outDoc.getPageCount());
}

export function parsePageRange(input: string, totalPages: number): number[] {
  const indices: number[] = [];
  const parts = input.split(',');
  for (const part of parts) {
    const clean = part.trim();
    if (!clean) continue;
    if (clean.includes('-')) {
      const [startStr, endStr] = clean.split('-');
      const start = parseInt(startStr.trim(), 10) - 1;
      const end = parseInt(endStr.trim(), 10) - 1;
      if (Number.isNaN(start) || Number.isNaN(end)) {
        throw new Error(`Invalid range "${clean}"`);
      }
      const lo = Math.min(start, end);
      const hi = Math.max(start, end);
      for (let p = lo; p <= hi; p++) {
        if (p >= 0 && p < totalPages && !indices.includes(p)) {
          indices.push(p);
        }
      }
    } else {
      const p = parseInt(clean, 10) - 1;
      if (Number.isNaN(p)) {
        throw new Error(`Invalid page number "${clean}"`);
      }
      if (p >= 0 && p < totalPages && !indices.includes(p)) {
        indices.push(p);
      }
    }
  }
  return indices;
}

export function downloadBytes(
  bytes: ArrayBuffer,
  fileName: string,
  mimeType = 'application/pdf'
): void {
  void saveFileToDevice(bytes, fileName, mimeType);
}

export function downloadDataUrl(dataUrl: string, fileName: string): void {
  void saveDataUrlToDevice(dataUrl, fileName);
}
