import React, { useMemo, useRef, useState } from 'react';
import { Copy, Download, FileText } from 'lucide-react';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  PrimaryActionButton,
  SecondaryActionButton,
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
  downloadBytes,
  extractTextFromPdf,
} from '../../domain/pdfOperations';

interface ExtractedPageText {
  pageNumber: number;
  text: string;
}

export const PdfToTextScreen: React.FC = () => {
  const { showStatus, vibrate } = usePaprivo();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceName, setSourceName] = useState<string | null>(null);
  const [sourceBytes, setSourceBytes] = useState<ArrayBuffer | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pages, setPages] = useState<ExtractedPageText[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const combinedText = useMemo(
    () =>
      pages
        .map((p) =>
          pages.length > 1 ? `--- Page ${p.pageNumber} ---\n${p.text}` : p.text
        )
        .join('\n\n')
        .trim(),
    [pages]
  );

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
    setPages([]);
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
      const results = await extractTextFromPdf(sourceBytes);
      setPages(results);
      if (!results.some((p) => p.text.trim().length > 0)) {
        showStatus('No selectable text found in this PDF');
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to extract text'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    if (!combinedText) return;
    vibrate();
    try {
      await navigator.clipboard.writeText(combinedText);
      showStatus('Text copied to clipboard');
    } catch {
      showStatus('Unable to copy text');
    }
  };

  const handleDownload = () => {
    if (!combinedText) return;
    vibrate();
    const baseName = (sourceName ?? 'document').replace(/\.pdf$/i, '');
    const txtBytes = new TextEncoder().encode(combinedText);
    downloadBytes(txtBytes.buffer, `${baseName}.txt`, 'text/plain;charset=utf-8');
    showStatus(`Saved ${baseName}.txt`);
  };

  return (
    <ToolScaffold
      title="PDF to Text"
      bottomBar={
        pages.length === 0 ? (
          <PrimaryActionButton
            text="Extract Text"
            icon={FileText}
            disabled={!sourceBytes}
            isLoading={isProcessing}
            onClick={handleExtract}
            className="w-full"
          />
        ) : (
          <div className="flex gap-2.5">
            <SecondaryActionButton
              text="Copy"
              icon={Copy}
              disabled={!combinedText}
              onClick={() => void handleCopy()}
              className="flex-1"
            />
            <PrimaryActionButton
              text="Download TXT"
              icon={Download}
              disabled={!combinedText}
              onClick={handleDownload}
              className="flex-1"
            />
          </div>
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
          className="mx-4 flex w-[calc(100%-2rem)] flex-col items-center justify-center rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] p-10 transition-colors hover:bg-[var(--m3-surface-high)]"
        >
          <FileText className="h-10 w-10 text-[var(--m3-on-surface-variant)]" />
          <span className="mt-3 text-[15px] font-medium text-[var(--m3-on-surface)]">
            Select PDF Document
          </span>
        </button>
      ) : (
        <div className="mx-4 flex items-center gap-3 rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] p-3.5">
          <FileText className="h-8 w-8 shrink-0 text-[var(--m3-primary)]" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[14px] font-medium text-[var(--m3-on-surface)]">
              {sourceName}
            </div>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-full px-3 py-1.5 text-[12px] font-medium text-[var(--m3-primary)] hover:bg-[var(--m3-surface-high)]"
          >
            Change
          </button>
        </div>
      )}

      {pages.length > 0 ? (
        <div className="mt-5 px-4">
          <SectionHeader
            title={`Extracted Text (${pages.length} ${
              pages.length === 1 ? 'page' : 'pages'
            })`}
            className="px-0"
          />
          <textarea
            readOnly
            value={combinedText || 'No selectable text found in this PDF.'}
            rows={14}
            className="w-full rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] p-4 text-[13px] leading-relaxed text-[var(--m3-on-surface)] focus:border-[var(--m3-primary)] focus:outline-none"
          />
        </div>
      ) : null}

      {errorMessage ? (
        <p className="px-4 pt-3 text-[13px] text-[var(--m3-error)]">
          {errorMessage}
        </p>
      ) : null}
    </ToolScaffold>
  );
};
