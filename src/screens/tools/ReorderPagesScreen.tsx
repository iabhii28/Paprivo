import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, FileText, ListOrdered } from 'lucide-react';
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
} from '../../domain/pdfOperations';

export const ReorderPagesScreen: React.FC = () => {
  const { prefs, persistGeneratedPdf, downloadStoredPdf, showStatus } =
    usePaprivo();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceName, setSourceName] = useState<string | null>(null);
  const [sourceBytes, setSourceBytes] = useState<ArrayBuffer | null>(null);
  const [pageOrder, setPageOrder] = useState<number[]>([]);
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
      setPageOrder(Array.from({ length: count }, (_, i) => i));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to read PDF file'
      );
    } finally {
      event.target.value = '';
    }
  };

  const move = (from: number, to: number) => {
    setCreatedRecord(null);
    setPageOrder((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const handleConfirmSave = async (fileName: string) => {
    if (!sourceBytes) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const record = await extractOrReorderPdf(
        sourceBytes,
        pageOrder,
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
        err instanceof Error ? err.message : 'Failed to reorder PDF'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolScaffold
      title="Reorder Pages"
      bottomBar={
        createdRecord ? (
          <CreatedPdfActions record={createdRecord} />
        ) : (
          <PrimaryActionButton
            text="Save Page Order"
            icon={ListOrdered}
            disabled={!sourceBytes}
            isLoading={isProcessing}
            onClick={() => setSaveDialogOpen(true)}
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
            <SectionHeader title={`Pages (${pageOrder.length})`} />
            <div className="space-y-2 px-4">
              {pageOrder.map((origIdx, index) => (
                <div
                  key={`${origIdx}_${index}`}
                  className="flex items-center rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] px-3.5 py-2.5"
                >
                  <span className="flex-1 text-[14px] font-medium text-[var(--m3-on-surface)] tabular-nums">
                    Position {index + 1} → Page {origIdx + 1}
                  </span>
                  {index > 0 ? (
                    <button
                      type="button"
                      aria-label="Move up"
                      onClick={() => move(index, index - 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-high)] hover:text-[var(--m3-on-surface)]"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                  ) : null}
                  {index < pageOrder.length - 1 ? (
                    <button
                      type="button"
                      aria-label="Move down"
                      onClick={() => move(index, index + 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-high)] hover:text-[var(--m3-on-surface)]"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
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
            ? `${sourceName.replace(/\.pdf$/i, '')}_reordered`
            : `Reordered_${Math.floor(Date.now() / 1000)}`
        }
        isSaving={isProcessing}
        onCancel={() => setSaveDialogOpen(false)}
        onConfirm={handleConfirmSave}
      />
    </ToolScaffold>
  );
};
