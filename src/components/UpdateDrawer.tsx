import React from 'react';
import { ArrowDownToLine } from 'lucide-react';
import { AppConfig } from '../config/appConfig';
import { usePaprivo } from '../context/PaprivoContext';
import { M3SheetDrawer } from './CommonComponents';

export const UpdateDrawer: React.FC = () => {
  const { updateInfo, dismissUpdate, storageDialogOpen, vibrate } = usePaprivo();

  if (!updateInfo || storageDialogOpen) return null;

  const canDismiss = !updateInfo.mandatory && updateInfo.showNotNow;

  return (
    <M3SheetDrawer
      open={Boolean(updateInfo)}
      title={updateInfo.title}
      onClose={dismissUpdate}
      dismissible={canDismiss}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--m3-primary)] tabular-nums">
          <span>Version {updateInfo.version}</span>
          <span aria-hidden="true" className="text-[var(--m3-outline)]">
            ·
          </span>
          <span className="text-[var(--m3-on-surface-variant)]">
            Current {AppConfig.APP_VERSION}
          </span>
        </div>

        <p className="text-[14px] leading-relaxed text-[var(--m3-on-surface-variant)]">
          {updateInfo.message}
        </p>

        {updateInfo.changelog.length > 0 ? (
          <div className="rounded-[20px] border border-[var(--m3-outline-variant)] bg-[var(--m3-surface-high)]/45 p-4">
            <div className="mb-2 text-[12px] font-semibold tracking-[0.02em] text-[var(--m3-on-surface)]">
              What&apos;s New
            </div>
            <ul className="space-y-1.5 text-[13px] leading-relaxed text-[var(--m3-on-surface-variant)]">
              {updateInfo.changelog.map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="text-[var(--m3-primary)]">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          {canDismiss ? (
            <button
              type="button"
              onClick={() => {
                vibrate();
                dismissUpdate();
              }}
              className="h-11 rounded-full px-5 text-[14px] font-medium text-[var(--m3-on-surface)] transition-colors hover:bg-[var(--m3-surface-high)] active:scale-[0.97]"
            >
              Later
            </button>
          ) : null}

          <a
            href={updateInfo.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              vibrate();
              if (canDismiss) dismissUpdate();
            }}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--m3-primary)] px-6 text-[14px] font-semibold text-[var(--m3-on-primary)] transition-opacity hover:opacity-92 active:scale-[0.97]"
          >
            <ArrowDownToLine className="h-[18px] w-[18px]" />
            <span>Download Update</span>
          </a>
        </div>
      </div>
    </M3SheetDrawer>
  );
};
