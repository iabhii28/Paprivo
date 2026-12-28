import React from 'react';
import { Download } from 'lucide-react';
import { StoredPdfRecord } from '../data/models';
import { PaprivoTopBar, PrimaryActionButton } from './CommonComponents';
import { usePaprivo } from '../context/PaprivoContext';

export const ToolScaffold: React.FC<{
  title: string;
  topBarActions?: React.ReactNode;
  bottomBar?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, topBarActions, bottomBar, children }) => {
  const { goBack } = usePaprivo();

  return (
    <div className="paprivo-screen-enter flex min-h-[100dvh] flex-col bg-[var(--m3-bg)]">
      <PaprivoTopBar
        title={title}
        onBackClick={goBack}
        actions={topBarActions}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 pb-32 pt-3 md:px-2">
        {children}
      </main>

      {bottomBar ? (
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-[var(--m3-outline-variant)]/80 bg-[var(--m3-bg)]/90 px-4 pt-3.5 pb-safe-bar backdrop-blur-lg md:sticky md:bottom-0">
          <div className="mx-auto w-full max-w-3xl">{bottomBar}</div>
        </div>
      ) : null}
    </div>
  );
};

export const CreatedPdfActions: React.FC<{
  record: StoredPdfRecord;
}> = ({ record }) => {
  const { downloadStoredPdf } = usePaprivo();

  return (
    <PrimaryActionButton
      text="Download PDF"
      icon={Download}
      onClick={() => downloadStoredPdf(record)}
      className="w-full"
    />
  );
};

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return file.arrayBuffer();
}
