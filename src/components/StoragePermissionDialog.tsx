import React, { useState } from 'react';
import { FolderOpen } from 'lucide-react';
import { usePaprivo } from '../context/PaprivoContext';
import { M3PopupDialog } from './CommonComponents';

export const StoragePermissionDialog: React.FC = () => {
  const {
    storageDialogOpen,
    grantStoragePermission,
    denyStoragePermission,
    vibrate,
  } = usePaprivo();
  const [requesting, setRequesting] = useState(false);

  const handleAllow = async () => {
    if (requesting) return;
    vibrate();
    setRequesting(true);
    try {
      await grantStoragePermission();
    } finally {
      setRequesting(false);
    }
  };

  return (
    <M3PopupDialog
      open={storageDialogOpen}
      title="Storage Permission"
      onClose={denyStoragePermission}
      dismissible={false}
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3.5">
          <FolderOpen className="mt-0.5 h-6 w-6 shrink-0 text-[var(--m3-primary)]" />
          <p className="text-[14px] leading-relaxed text-[var(--m3-on-surface-variant)]">
            Paprivo needs storage permission to access your files.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            disabled={requesting}
            onClick={() => {
              vibrate();
              denyStoragePermission();
            }}
            className="h-11 rounded-full px-5 text-[14px] font-medium text-[var(--m3-on-surface)] transition-colors hover:bg-[var(--m3-surface-high)] disabled:opacity-50"
          >
            Not Now
          </button>
          <button
            type="button"
            disabled={requesting}
            onClick={() => void handleAllow()}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--m3-primary)] px-6 text-[14px] font-semibold text-[var(--m3-on-primary)] transition-opacity hover:opacity-92 disabled:opacity-50"
          >
            Allow
          </button>
        </div>
      </div>
    </M3PopupDialog>
  );
};
