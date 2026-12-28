import React, { useRef, useState } from 'react';
import { FileText, Split } from 'lucide-react';
import { StoredPdfRecord } from '../../data/models';
import {
  PDF_ACCEPT,
  getInvalidFileMessage,
  isValidPdfFile,
} from '../../data/fileValidation';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  PrimaryActionButton,
  ResultBanner,
  SectionHeader,
} from '../../components/CommonComponents';
import { SavePdfDialog } from '../../components/SavePdfDialog';
import {
  CreatedPdfActions,
  ToolScaffold,
  readFileAsArrayBuffer,
} from '../../components/ToolScaffold';
import {
  extractOrReorderPdf,
  getPdfPageCount,
  parsePageRange,
} from '../../domain/pdfOperations';

type SplitMode = 'RANGE' | 'EXTRACT' | 'EVERY_PAGE';

const SPLIT_MODES: Array<{ id: SplitMode; label: string }> = [
  { id: 'RANGE', label: 'Split by Range' },
  { id: 'EXTRACT', label: 'Extract Selected Pages' },
  { id: 'EVERY_PAGE', label: 'Split Every Page' },
];

export const SplitPdfScreen: React.FC = () => {
  const {
    prefs,
    persistGeneratedPdf,
    downloadStoredPdf,
    showStatus,
    vibrate,
  } = usePaprivo();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceName, setSourceName] = useState<string | null>(null);
  const [sourceBytes, setSourceBytes] = useState<ArrayBuffer | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [splitMode, setSplitMode] = useState<SplitMode>('RANGE');
  const [rangeText, setRangeText] = useState('1-2');
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [createdRecord, setCreatedRecord] = useState<StoredPdfRecord | null>(
    null
  );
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
    setCreatedRecord(null);
    try {
      const bytes = await readFileAsArrayBuffer(file);
      const count = await getPdfPageCount(bytes);
      setSourceName(file.name);
      setSourceBytes(bytes);
      setTotalPages(count);
      setRangeText(count > 1 ? `1-${Math.floor(count / 2)}` : '1');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to read PDF file'
      );
    } finally {
      event.target.value = '';
    }
  };

  const handleStartSplit = () => {
    if (!sourceBytes) {
      setErrorMessage('Please select a PDF file');
      return;
    }
    setErrorMessage(null);
    try {
      const indices =
        splitMode === 'EVERY_PAGE'
          ? Array.from({ length: totalPages }, (_, i) => i)
          : parsePageRange(rangeText, totalPages);
      if (indices.length === 0) {
        setErrorMessage('Invalid page range entered');
        return;
      }
      setSaveDialogOpen(true);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Invalid page range entered'
      );
    }
  };

  const handleConfirmSave = async (fileName: string) => {
    if (!sourceBytes) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const indices =
        splitMode === 'EVERY_PAGE'
          ? Array.from({ length: totalPages }, (_, i) => i)
          : parsePageRange(rangeText, totalPages);

      const record = await extractOrReorderPdf(
        sourceBytes,
        indices,
        fileName,
        prefs.remove_metadata
      );
      await persistGeneratedPdf(record);
      downloadStoredPdf(record);
      setCreatedRecord(record);
      setSaveDialogOpen(false);
    } catch (err) {
      setSaveDialogOpen(false);
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to split PDF'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolScaffold
      title="Split PDF"
      bottomBar={
        createdRecord ? (
          <CreatedPdfActions record={createdRecord} />
        ) : (
          <PrimaryActionButton
            text="Split PDF"
            icon={Split}
            disabled={!sourceBytes}
            isLoading={isProcessing}
            onClick={handleStartSplit}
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
          className="mx-4 flex w-[calc(100%-2rem)] flex-col items-center justify-center rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] p-10 transition-colors hover:bg-[var(--m3-surface-high)]"
        >
          <FileText className="h-10 w-10 text-[var(--m3-on-surface-variant)]" />
          <span className="mt-3 text-[15px] font-medium text-[var(--m3-on-surface)]">
            Select PDF Document
          </span>
        </button>
      ) : (
        <>
          <div className="mx-4 flex items-center gap-3 rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] p-3.5">
            <FileText className="h-7 w-7 shrink-0 text-[var(--m3-on-surface)]" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-medium text-[var(--m3-on-surface)]">
                {sourceName}
              </div>
              <div className="text-[12px] text-[var(--m3-on-surface-variant)] tabular-nums">
                Total Pages: {totalPages}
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

          <div className="mt-5">
            <SectionHeader title="Split Mode" />
            <div className="space-y-1 px-4">
              {SPLIT_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    vibrate();
                    setSplitMode(mode.id);
                    setCreatedRecord(null);
                  }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-2 py-2 text-left hover:bg-[var(--m3-surface)]"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                      splitMode === mode.id
                        ? 'border-[var(--m3-primary)]'
                        : 'border-[var(--m3-outline)]'
                    }`}
                  >
                    {splitMode === mode.id ? (
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--m3-primary)]" />
                    ) : null}
                  </span>
                  <span className="text-[14px] text-[var(--m3-on-surface)]">
                    {mode.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {splitMode !== 'EVERY_PAGE' ? (
            <div className="mt-4">
              <SectionHeader title="Page Range (e.g. 1-5, 8, 10-15)" />
              <div className="px-4">
                <input
                  type="text"
                  value={rangeText}
                  onChange={(e) => {
                    setRangeText(e.target.value);
                    setCreatedRecord(null);
                  }}
                  className="h-12 w-full rounded-2xl border border-[var(--m3-outline)] bg-[var(--m3-surface)] px-4 text-[14px] text-[var(--m3-on-surface)] focus:border-[var(--m3-primary)] focus:outline-none tabular-nums"
                />
              </div>
            </div>
          ) : null}
        </>
      )}

      {errorMessage ? (
        <p className="px-4 pt-3 text-[13px] text-[var(--m3-error)]">
          {errorMessage}
        </p>
      ) : null}

      {createdRecord ? (
        <ResultBanner
          fileName={createdRecord.name}
          fileSizeBytes={createdRecord.size}
          pageCount={createdRecord.pageCount}
        />
      ) : null}

      <SavePdfDialog
        open={saveDialogOpen}
        defaultFileName={
          sourceName
            ? `${sourceName.replace(/\.pdf$/i, '')}_split`
            : `Split_${Math.floor(Date.now() / 1000)}`
        }
        isSaving={isProcessing}
        onCancel={() => setSaveDialogOpen(false)}
        onConfirm={handleConfirmSave}
      />
    </ToolScaffold>
  );
};
