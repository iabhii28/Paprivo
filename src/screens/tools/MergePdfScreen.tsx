import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  FileText,
  GitMerge,
  Plus,
  Trash2,
} from 'lucide-react';
import { StoredPdfRecord } from '../../data/models';
import {
  PDF_ACCEPT,
  filterValidPdfFiles,
  getInvalidFileMessage,
} from '../../data/fileValidation';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  PrimaryActionButton,
  ResultBanner,
} from '../../components/CommonComponents';
import { SavePdfDialog } from '../../components/SavePdfDialog';
import {
  CreatedPdfActions,
  ToolScaffold,
  readFileAsArrayBuffer,
} from '../../components/ToolScaffold';
import { mergePdfs } from '../../domain/pdfOperations';
import { formatBytes } from '../../data/fileStore';

interface PickedPdf {
  id: string;
  name: string;
  size: number;
  bytes: ArrayBuffer;
}

export const MergePdfScreen: React.FC = () => {
  const { prefs, persistGeneratedPdf, downloadStoredPdf, showStatus } =
    usePaprivo();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedPdfs, setSelectedPdfs] = useState<PickedPdf[]>([]);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [createdRecord, setCreatedRecord] = useState<StoredPdfRecord | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFilesSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const rawFiles = Array.from(event.target.files ?? []);
    if (rawFiles.length === 0) return;
    const { valid, rejected } = filterValidPdfFiles(rawFiles);
    setCreatedRecord(null);
    if (rejected.length > 0) {
      const msg = getInvalidFileMessage('pdf');
      setErrorMessage(msg);
      showStatus(msg);
    } else {
      setErrorMessage(null);
    }
    if (valid.length === 0) {
      event.target.value = '';
      return;
    }
    try {
      const additions: PickedPdf[] = [];
      for (const file of valid) {
        const bytes = await readFileAsArrayBuffer(file);
        additions.push({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          size: bytes.byteLength,
          bytes,
        });
      }
      setSelectedPdfs((prev) => [...prev, ...additions]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to read PDF files'
      );
    } finally {
      event.target.value = '';
    }
  };

  const moveItem = (from: number, to: number) => {
    setCreatedRecord(null);
    setSelectedPdfs((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const handleStartMerge = () => {
    if (selectedPdfs.length < 2) {
      setErrorMessage('Please select at least 2 PDF files to merge');
      return;
    }
    setErrorMessage(null);
    setSaveDialogOpen(true);
  };

  const handleConfirmSave = async (fileName: string) => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const record = await mergePdfs(
        selectedPdfs.map((p) => p.bytes),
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
        err instanceof Error ? err.message : 'Failed to merge PDFs'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolScaffold
      title="Merge PDF"
      bottomBar={
        createdRecord ? (
          <CreatedPdfActions record={createdRecord} />
        ) : (
          <PrimaryActionButton
            text={`Merge PDFs (${selectedPdfs.length} Selected)`}
            icon={GitMerge}
            disabled={selectedPdfs.length < 2}
            isLoading={isProcessing}
            onClick={handleStartMerge}
            className="w-full"
          />
        )
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={PDF_ACCEPT}
        onChange={handleFilesSelected}
        className="hidden"
      />

      <div className="flex items-center justify-between px-4 py-1">
        <span className="text-[12px] font-semibold tracking-[0.04em] text-[var(--m3-on-surface-variant)]">
          Selected PDFs ({selectedPdfs.length})
        </span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 text-[13px] font-medium text-[var(--m3-primary)] hover:bg-[var(--m3-surface-high)]"
        >
          <Plus className="h-4 w-4" />
          <span>Add PDFs</span>
        </button>
      </div>

      {selectedPdfs.length === 0 ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mx-4 mt-2 flex w-[calc(100%-2rem)] flex-col items-center justify-center rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] p-10 transition-colors hover:bg-[var(--m3-surface-high)]"
        >
          <FileText className="h-10 w-10 text-[var(--m3-on-surface-variant)]" />
          <span className="mt-3 text-[15px] font-medium text-[var(--m3-on-surface)]">
            Select PDF files to merge
          </span>
          <span className="mt-1 text-[12px] text-[var(--m3-on-surface-variant)]">
            Choose 2 or more PDF documents
          </span>
        </button>
      ) : (
        <div className="mt-2 space-y-2 px-4">
          {selectedPdfs.map((item, index) => (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] p-3"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--m3-surface-high)] text-[14px] font-bold text-[var(--m3-on-surface)] tabular-nums">
                {index + 1}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-medium text-[var(--m3-on-surface)]">
                  {item.name}
                </div>
                <div className="text-[12px] text-[var(--m3-on-surface-variant)] tabular-nums">
                  {formatBytes(item.size)}
                </div>
              </div>
              {index > 0 ? (
                <button
                  type="button"
                  aria-label="Move up"
                  onClick={() => moveItem(index, index - 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-high)] hover:text-[var(--m3-on-surface)]"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              ) : null}
              {index < selectedPdfs.length - 1 ? (
                <button
                  type="button"
                  aria-label="Move down"
                  onClick={() => moveItem(index, index + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-high)] hover:text-[var(--m3-on-surface)]"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              ) : null}
              <button
                type="button"
                aria-label="Remove PDF"
                onClick={() => {
                  setCreatedRecord(null);
                  setSelectedPdfs((prev) => prev.filter((_, i) => i !== index));
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-high)] hover:text-[var(--m3-on-surface)]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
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
        defaultFileName={`Merged_${Math.floor(Date.now() / 1000)}`}
        isSaving={isProcessing}
        onCancel={() => setSaveDialogOpen(false)}
        onConfirm={handleConfirmSave}
      />
    </ToolScaffold>
  );
};
