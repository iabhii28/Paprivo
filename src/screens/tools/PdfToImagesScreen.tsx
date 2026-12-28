import React, { useRef, useState } from 'react';
import { Download, FileText, Image as ImageIcon } from 'lucide-react';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  PrimaryActionButton,
  SectionHeader,
} from '../../components/CommonComponents';
import {
  ToolScaffold,
  readFileAsArrayBuffer,
} from '../../components/ToolScaffold';
import {
  PDF_ACCEPT,
  getInvalidFileMessage,
  isValidPdfFile,
} from '../../data/fileValidation';
import {
  convertPdfToImages,
  downloadDataUrl,
} from '../../domain/pdfOperations';

interface ExtractedPageImage {
  pageNumber: number;
  dataUrl: string;
  name: string;
}

export const PdfToImagesScreen: React.FC = () => {
  const { showStatus, vibrate } = usePaprivo();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceName, setSourceName] = useState<string | null>(null);
  const [sourceBytes, setSourceBytes] = useState<ArrayBuffer | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [images, setImages] = useState<ExtractedPageImage[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSelectPdf = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!isValidPdfFile(file)) {
      const msg = getInvalidFileMessage('pdf');
      setErrorMessage(msg);
      showStatus(msg);
      event.target.value = '';
      return;
    }
    setErrorMessage(null);
    setImages([]);
    try {
      const bytes = await readFileAsArrayBuffer(file);
      setSourceName(file.name);
      setSourceBytes(bytes);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to read PDF file'
      );
    } finally {
      event.target.value = '';
    }
  };

  const handleExtract = async () => {
    if (!sourceBytes) {
      setErrorMessage('Please select a PDF file');
      return;
    }
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const results = await convertPdfToImages(sourceBytes, 2.0);
      setImages(results);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to extract images'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolScaffold
      title="PDF to Images"
      bottomBar={
        images.length === 0 ? (
          <PrimaryActionButton
            text="Extract All Pages as Images"
            icon={ImageIcon}
            disabled={!sourceBytes}
            isLoading={isProcessing}
            onClick={handleExtract}
            className="w-full"
          />
        ) : (
          <PrimaryActionButton
            text={`Download All (${images.length} PNG)`}
            icon={Download}
            onClick={() => {
              images.forEach((img, idx) => {
                window.setTimeout(() => {
                  downloadDataUrl(img.dataUrl, img.name);
                }, idx * 120);
              });
              showStatus(`Downloading ${images.length} images`);
            }}
            className="w-full"
          />
        )
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={PDF_ACCEPT}
        onChange={handleSelectPdf}
        className="hidden"
      />

      <SectionHeader title="Source PDF" />
      {!sourceBytes ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mx-4 flex w-[calc(100%-2rem)] flex-col items-center justify-center rounded-xl border border-[var(--paprivo-border)] p-10 transition-colors hover:bg-[var(--paprivo-surface)]"
        >
          <FileText className="h-10 w-10 text-[var(--paprivo-secondary)]" />
          <span className="mt-3 text-[15px] font-medium text-[var(--paprivo-primary)]">
            Select PDF Document
          </span>
        </button>
      ) : (
        <div className="mx-4 flex items-center gap-3 rounded-[10px] border border-[var(--paprivo-border)] bg-[var(--paprivo-surface)] p-3.5">
          <FileText className="h-8 w-8 shrink-0 text-[var(--paprivo-primary)]" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[14px] font-medium text-[var(--paprivo-primary)]">
              {sourceName}
            </div>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg px-3 py-1.5 text-[12px] font-medium text-[var(--paprivo-primary)] hover:bg-[var(--paprivo-icon-container)]"
          >
            Change
          </button>
        </div>
      )}

      {images.length > 0 ? (
        <div className="mt-5">
          <SectionHeader title={`Extracted Images (${images.length})`} />
          <div className="grid grid-cols-2 gap-3 px-4 sm:grid-cols-3">
            {images.map((img) => (
              <div
                key={img.pageNumber}
                className="overflow-hidden rounded-[10px] border border-[var(--paprivo-border)] bg-[var(--paprivo-surface)] p-2"
              >
                <div className="aspect-[3/4] overflow-hidden rounded-md bg-white">
                  <img
                    src={img.dataUrl}
                    alt={`Page ${img.pageNumber}`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between px-0.5">
                  <span className="text-[12px] font-medium text-[var(--paprivo-primary)] tabular-nums">
                    Page {img.pageNumber}
                  </span>
                  <button
                    type="button"
                    aria-label={`Download page ${img.pageNumber}`}
                    onClick={() => {
                      vibrate();
                      downloadDataUrl(img.dataUrl, img.name);
                      showStatus(`Saved ${img.name}`);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--paprivo-secondary)] hover:bg-[var(--paprivo-icon-container)] hover:text-[var(--paprivo-primary)]"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {errorMessage ? (
        <p className="px-4 pt-3 text-[13px] text-red-500">{errorMessage}</p>
      ) : null}
    </ToolScaffold>
  );
};
