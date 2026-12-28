import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { StoredPdfRecord } from '../../data/models';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  PrimaryActionButton,
  ResultBanner,
  SectionHeader,
} from '../../components/CommonComponents';
import { SavePdfDialog } from '../../components/SavePdfDialog';
import { CreatedPdfActions, ToolScaffold } from '../../components/ToolScaffold';
import { createTextToPdf } from '../../domain/pdfOperations';

export const TextToPdfScreen: React.FC = () => {
  const { prefs, persistGeneratedPdf, downloadStoredPdf } = usePaprivo();

  const [textContent, setTextContent] = useState('');
  const [fontSize, setFontSize] = useState(14);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [createdRecord, setCreatedRecord] = useState<StoredPdfRecord | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleStartGenerate = () => {
    if (!textContent.trim()) {
      setErrorMessage('Please enter some text');
      return;
    }
    setErrorMessage(null);
    setSaveDialogOpen(true);
  };

  const handleConfirmSave = async (fileName: string) => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const record = await createTextToPdf({
        text: textContent,
        fontSize,
        pageSize: prefs.default_page_size,
        outputFileName: fileName,
        removeMetadata: prefs.remove_metadata,
      });
      await persistGeneratedPdf(record);
      downloadStoredPdf(record);
      setCreatedRecord(record);
      setSaveDialogOpen(false);
    } catch (err) {
      setSaveDialogOpen(false);
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to generate PDF'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolScaffold
      title="Text to PDF"
      bottomBar={
        createdRecord ? (
          <CreatedPdfActions record={createdRecord} />
        ) : (
          <PrimaryActionButton
            text="Generate PDF"
            icon={FileText}
            disabled={!textContent.trim()}
            isLoading={isProcessing}
            onClick={handleStartGenerate}
            className="w-full"
          />
        )
      }
    >
      <SectionHeader title="Document Text" />
      <div className="px-4">
        <textarea
          value={textContent}
          onChange={(e) => {
            setTextContent(e.target.value);
            setCreatedRecord(null);
          }}
          placeholder="Type or paste document content here..."
          rows={11}
          className="w-full resize-y rounded-2xl border border-[var(--m3-outline)] bg-[var(--m3-surface)] p-4 text-[14px] leading-relaxed text-[var(--m3-on-surface)] placeholder:text-[var(--m3-on-surface-variant)] focus:border-[var(--m3-primary)] focus:outline-none"
        />
      </div>

      <div className="mt-5">
        <SectionHeader title={`Font Size: ${fontSize} pt`} />
        <div className="px-4 py-1">
          <input
            type="range"
            min={10}
            max={28}
            step={2}
            value={fontSize}
            onChange={(e) => {
              setFontSize(Number(e.target.value));
              setCreatedRecord(null);
            }}
            className="w-full cursor-pointer"
          />
          <div className="mt-1 flex justify-between text-[12px] text-[var(--m3-on-surface-variant)] tabular-nums">
            <span>10 pt</span>
            <span>28 pt</span>
          </div>
        </div>
      </div>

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
        defaultFileName={`TextDocument_${Math.floor(Date.now() / 1000)}`}
        isSaving={isProcessing}
        onCancel={() => setSaveDialogOpen(false)}
        onConfirm={handleConfirmSave}
      />
    </ToolScaffold>
  );
};
