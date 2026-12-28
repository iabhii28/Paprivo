import React, { useEffect, useState } from 'react';
import { Check, FileText } from 'lucide-react';
import { M3PopupDialog } from './CommonComponents';
import { usePaprivo } from '../context/PaprivoContext';

export const SavePdfDialog: React.FC<{
  open: boolean;
  defaultFileName: string;
  title?: string;
  confirmLabel?: string;
  isSaving?: boolean;
  onCancel: () => void;
  onConfirm: (fileName: string) => void | Promise<void>;
}> = ({
  open,
  defaultFileName,
  title = 'Save PDF',
  confirmLabel = 'Done',
  isSaving = false,
  onCancel,
  onConfirm,
}) => {
  const { vibrate } = usePaprivo();
  const [name, setName] = useState(defaultFileName);

  useEffect(() => {
    if (open) {
      setName(defaultFileName.replace(/\.pdf$/i, ''));
    }
  }, [open, defaultFileName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    vibrate();
    const cleaned =
      name.trim().replace(/[<>:"/\\|?*]+/g, '_').replace(/\.pdf$/i, '') ||
      defaultFileName.replace(/\.pdf$/i, '') ||
      'Document';
    void onConfirm(cleaned);
  };

  return (
    <M3PopupDialog open={open} title={title} onClose={onCancel}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="save-pdf-filename"
            className="mb-2 block text-[13px] font-medium text-[var(--m3-on-surface-variant)]"
          >
            File name
          </label>
          <div className="flex h-[54px] items-center gap-2 rounded-2xl border border-[var(--m3-outline)] bg-[var(--m3-surface-high)]/50 px-4 transition-colors focus-within:border-[var(--m3-primary)] focus-within:bg-[var(--m3-surface)]">
            <FileText className="h-5 w-5 shrink-0 text-[var(--m3-on-surface-variant)]" />
            <input
              id="save-pdf-filename"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter PDF name"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-[var(--m3-on-surface)] placeholder:text-[var(--m3-on-surface-variant)] focus:outline-none"
            />
            <span className="shrink-0 text-[14px] font-medium text-[var(--m3-on-surface-variant)]">
              .pdf
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => {
              vibrate();
              onCancel();
            }}
            className="h-11 rounded-full px-5 text-[14px] font-medium text-[var(--m3-on-surface)] transition-colors hover:bg-[var(--m3-surface-high)] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--m3-primary)] px-6 text-[14px] font-semibold text-[var(--m3-on-primary)] transition-opacity hover:opacity-92 disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            <span>{isSaving ? 'Saving...' : confirmLabel}</span>
          </button>
        </div>
      </form>
    </M3PopupDialog>
  );
};
