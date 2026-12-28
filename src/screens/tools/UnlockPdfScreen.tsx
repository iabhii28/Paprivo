import React, { useRef, useState } from 'react';
import { Eye, EyeOff, FileText, Unlock } from 'lucide-react';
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
import { unlockPdf } from '../../domain/pdfOperations';

export const UnlockPdfScreen: React.FC = () => {
  const { prefs, persistGeneratedPdf, downloadStoredPdf, showStatus } =
    usePaprivo();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceName, setSourceName] = useState<string | null>(null);
  const [sourceBytes, setSourceBytes] = useState<ArrayBuffer | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<StoredPdfRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const defaultOutputName = sourceName
    ? `${sourceName.replace(/\.pdf$/i, '')}_unlocked`
    : 'Unlocked_Document';

  const handleSelectPdf = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!isValidPdfFile(file)) {
      setErrorMessage(getInvalidFileMessage('pdf'));
      showStatus(getInvalidFileMessage('pdf'));
      event.target.value = '';
      return;
    }
    setErrorMessage(null);
    setResult(null);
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

  const handleStartUnlock = () => {
    setErrorMessage(null);
    if (!sourceBytes) {
      setErrorMessage('Please select a PDF file.');
      return;
    }
    setSaveDialogOpen(true);
  };

  const handleConfirmSave = async (fileName: string) => {
    if (!sourceBytes) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const record = await unlockPdf(
        sourceBytes,
        password,
        fileName,
        prefs.remove_metadata
      );
      await persistGeneratedPdf(record);
      downloadStoredPdf(record);
      setResult(record);
      setSaveDialogOpen(false);
    } catch (err) {
      setSaveDialogOpen(false);
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to unlock PDF.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolScaffold
      title="Unlock PDF"
      bottomBar={
        result ? (
          <CreatedPdfActions record={result} />
        ) : (
          <PrimaryActionButton
            text="Unlock PDF"
            icon={Unlock}
            disabled={!sourceBytes}
            isLoading={isProcessing}
            onClick={handleStartUnlock}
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

      <SectionHeader title="Protected PDF" />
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
      )}

      {sourceBytes ? (
        <section className="mt-5">
          <SectionHeader title="Password (Optional)" />
          <div className="px-4">
            <div className="flex h-12 items-center rounded-2xl border border-[var(--m3-outline)] bg-[var(--m3-surface)] px-4 focus-within:border-[var(--m3-primary)]">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setResult(null);
                }}
                placeholder="Leave blank for permission locks"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-[var(--m3-on-surface)] placeholder:text-[var(--m3-on-surface-variant)] focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="ml-2 text-[var(--m3-on-surface-variant)] hover:text-[var(--m3-on-surface)]"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {errorMessage ? (
        <p className="px-4 pt-3 text-[13px] text-[var(--m3-error)]">
          {errorMessage}
        </p>
      ) : null}

      {result ? (
        <ResultBanner
          fileName={result.name}
          fileSizeBytes={result.size}
          pageCount={result.pageCount}
        />
      ) : null}

      <SavePdfDialog
        open={saveDialogOpen}
        defaultFileName={defaultOutputName}
        isSaving={isProcessing}
        onCancel={() => setSaveDialogOpen(false)}
        onConfirm={handleConfirmSave}
      />
    </ToolScaffold>
  );
};
