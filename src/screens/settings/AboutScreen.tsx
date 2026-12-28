import React, { useState } from 'react';
import { Code2, ExternalLink, Heart, RefreshCw, Users } from 'lucide-react';
import { AppConfig } from '../../config/appConfig';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  M3GroupCard,
  M3SheetDrawer,
  PaprivoTopBar,
} from '../../components/CommonComponents';
import { SettingsActionRow } from './SettingsRow';

export const AboutScreen: React.FC = () => {
  const { navigate, goBack, t, checkUpdates, isCheckingUpdate } = usePaprivo();
  const [donateOpen, setDonateOpen] = useState(false);

  return (
    <div className="paprivo-screen-enter flex min-h-full flex-col bg-[var(--m3-bg)]">
      <PaprivoTopBar title={t.secAbout} onBackClick={goBack} />

      <main className="mx-auto w-full max-w-3xl px-4 pb-20 pt-5 md:px-8">
        <M3GroupCard>
          <div className="flex min-h-[76px] items-center gap-4 bg-[var(--m3-surface)] px-4 py-3.5">
            <img
              src={AppConfig.DEVELOPER_AVATAR}
              alt={AppConfig.DEVELOPER_NAME}
              className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-[var(--m3-outline-variant)]"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-[var(--m3-on-surface-variant)]">
                {t.developer}
              </div>
              <div className="text-[16px] font-semibold text-[var(--m3-on-surface)]">
                {AppConfig.DEVELOPER_NAME}
              </div>
              <div className="text-[12px] text-[var(--m3-on-surface-variant)]">
                {AppConfig.DEVELOPER_ROLE}
              </div>
            </div>
          </div>

          <SettingsActionRow
            title={t.contributors}
            subtitle={t.contributorsDesc}
            icon={Users}
            onClick={() => navigate('contributors')}
          />

          <a
            href={AppConfig.GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[64px] w-full items-center gap-3.5 bg-[var(--m3-surface)] px-4 py-3 text-left transition-colors duration-150 hover:bg-[var(--m3-surface-high)]/60"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--m3-on-surface)]">
              <Code2 className="h-[21px] w-[21px]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-medium text-[var(--m3-on-surface)]">
                {t.sourceCode}
              </div>
              <div className="mt-0.5 truncate text-[13px] text-[var(--m3-on-surface-variant)]">
                {t.sourceCodeDesc}
              </div>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-[var(--m3-on-surface-variant)] opacity-70" />
          </a>

          <SettingsActionRow
            title="Check for Updates"
            subtitle={
              isCheckingUpdate
                ? 'Checking...'
                : `Current version ${AppConfig.APP_VERSION}`
            }
            icon={RefreshCw}
            onClick={() => {
              if (!isCheckingUpdate) void checkUpdates(true);
            }}
          />

          <SettingsActionRow
            title={t.donateUs}
            subtitle={t.donateUsDesc}
            icon={Heart}
            onClick={() => setDonateOpen(true)}
          />
        </M3GroupCard>
      </main>

      <M3SheetDrawer
        open={donateOpen}
        title={t.donateUs}
        onClose={() => setDonateOpen(false)}
      >
        <p className="text-[14px] leading-relaxed text-[var(--m3-on-surface-variant)]">
          Paprivo is free and offline-first. If the app saves you time, you can
          support development through Buy Me a Coffee.
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setDonateOpen(false)}
            className="h-11 rounded-full px-5 text-[14px] font-medium text-[var(--m3-on-surface)] hover:bg-[var(--m3-surface-high)]"
          >
            {t.close}
          </button>
          <a
            href={AppConfig.DONATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setDonateOpen(false)}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--m3-primary)] px-5 text-[14px] font-semibold text-[var(--m3-on-primary)] hover:opacity-92"
          >
            <Heart className="h-4 w-4" />
            <span>Support</span>
          </a>
        </div>
      </M3SheetDrawer>
    </div>
  );
};
