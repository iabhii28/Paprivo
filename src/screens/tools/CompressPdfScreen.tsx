import React, { useRef, useState } from 'react';
import { FileText, Minimize2 } from 'lucide-react';
import {
  COMPRESSION_LEVEL_META,
  CompressionLevel,
  StoredPdfRecord,
} from '../../data/models';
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
import { compressPdf } from '../../domain/pdfOperations';
import { formatBytes } from '../../data/fileStore';

export const CompressPdfScreen: React.FC = () => {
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
  const [compressionLevel, setCompressionLevel] = useState<CompressionLevel>(
    CompressionLevel.BALANCED
  );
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

  const handleStartCompress = () => {
    if (!sourceBytes) {
      setErrorMessage('Please select a PDF file');
      return;
    }
    setErrorMessage(null);
    setSaveDialogOpen(true);
  };

  const handleConfirmSave = async (fileName: string) => {
    if (!sourceBytes) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const record = await compressPdf(
        sourceBytes,
        compressionLevel,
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
        err instanceof Error ? err.message : 'Failed to compress PDF'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolScaffold
      title="Compress PDF"
      bottomBar={
        createdRecord ? (
          <CreatedPdfActions record={createdRecord} />
        ) : (
          <PrimaryActionButton
            text="Compress PDF"
            icon={Minimize2}
            disabled={!sourceBytes}
            isLoading={isProcessing}
            onClick={handleStartCompress}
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

      <SectionHeader title="Select PDF" />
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
                Original size: {formatBytes(sourceBytes.byteLength)}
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
            <SectionHeader title="Compression Level" />
            <div className="space-y-1 px-4">
              {Object.values(CompressionLevel).map((level) => {
                const meta = COMPRESSION_LEVEL_META[level];
                const selected = compressionLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => {
                      vibrate();
                      setCompressionLevel(level);
                      setCreatedRecord(null);
                    }}
                    className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-2 py-2 text-left hover:bg-[var(--m3-surface)]"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        selected
                          ? 'border-[var(--m3-primary)]'
                          : 'border-[var(--m3-outline)]'
                      }`}
                    >
                      {selected ? (
                        <span className="h-2.5 w-2.5 rounded-full bg-[var(--m3-primary)]" />
                      ) : null}
                    </span>
                    <div>
                      <div className="text-[14px] font-medium text-[var(--m3-on-surface)]">
                        {meta.label}
                      </div>
                      <div className="text-[12px] text-[var(--m3-on-surface-variant)]">
                        {meta.estimate}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {isProcessing ? (
        <div className="px-4 pt-6">
          <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--m3-surface-high)]">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-[var(--m3-primary)]" />
          </div>
          <p className="mt-3 text-center text-[13px] text-[var(--m3-on-surface-variant)]">
            Optimizing and compressing pages...
          </p>
        </div>
      ) : null}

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
            ? `${sourceName.replace(/\.pdf$/i, '')}_compressed`
            : `Compressed_${Math.floor(Date.now() / 1000)}`
        }
        isSaving={isProcessing}
        onCancel={() => setSaveDialogOpen(false)}
        onConfirm={handleConfirmSave}
      />
    </ToolScaffold>
  );
};
