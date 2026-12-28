import React, { useState } from 'react';
import { FolderOpen, HardDrive, ShieldCheck, Trash2 } from 'lucide-react';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  M3GroupCard,
  M3SheetDrawer,
  PaprivoTopBar,
} from '../../components/CommonComponents';
import { formatBytes } from '../../data/fileStore';
import { SettingsActionRow } from './SettingsRow';

export const StorageScreen: React.FC = () => {
  const {
    recentFiles,
    totalStorageBytes,
    clearAllData,
    storagePermission,
    openStoragePermissionDialog,
    goBack,
    t,
  } = usePaprivo();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="paprivo-screen-enter flex min-h-full flex-col bg-[var(--m3-bg)]">
      <PaprivoTopBar title={t.secAppData} onBackClick={goBack} />

      <main className="mx-auto w-full max-w-3xl px-4 pb-20 pt-5 md:px-8">
        <M3GroupCard>
          <SettingsActionRow
            title={t.totalPdfFiles}
            value={`${recentFiles.length}`}
            icon={FolderOpen}
            showChevron={false}
          />
          <SettingsActionRow
            title={t.totalSize}
            value={formatBytes(totalStorageBytes)}
            icon={HardDrive}
            showChevron={false}
          />
          <SettingsActionRow
            title="Storage Permission"
            value={storagePermission === 'granted' ? 'Allowed' : 'Not Allowed'}
            icon={ShieldCheck}
            showChevron={storagePermission !== 'granted'}
            onClick={openStoragePermissionDialog}
          />
          <SettingsActionRow
            title={t.clearData}
            subtitle={t.clearDataDesc}
            icon={Trash2}
            danger
            onClick={() => setConfirmOpen(true)}
          />
        </M3GroupCard>
      </main>

      <M3SheetDrawer
        open={confirmOpen}
        title={t.clearConfirmTitle}
        onClose={() => setConfirmOpen(false)}
      >
        <p className="text-[14px] leading-relaxed text-[var(--m3-on-surface-variant)]">
          {t.clearConfirmDesc}
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmOpen(false)}
            className="h-11 rounded-full px-5 text-[14px] font-medium text-[var(--m3-on-surface)] hover:bg-[var(--m3-surface-high)]"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              void clearAllData();
              setConfirmOpen(false);
            }}
            className="h-11 rounded-full bg-[var(--m3-error)] px-5 text-[14px] font-semibold text-white hover:opacity-90"
          >
            {t.clear}
          </button>
        </div>
      </M3SheetDrawer>
    </div>
  );
};
