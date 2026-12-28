import React, { useEffect, useState } from 'react';
import {
  AppConfig,
  CHANGELOG_RELEASES,
  ChangelogRelease,
} from '../../config/appConfig';
import { usePaprivo } from '../../context/PaprivoContext';
import { PaprivoTopBar } from '../../components/CommonComponents';
import { fetchRemoteChangelog } from '../../update/updateChecker';

export const WhatsNewScreen: React.FC = () => {
  const { goBack, t } = usePaprivo();
  const [releases, setReleases] =
    useState<ChangelogRelease[]>(CHANGELOG_RELEASES);

  useEffect(() => {
    let active = true;
    void fetchRemoteChangelog(AppConfig.CHANGELOG_JSON_URL).then((remote) => {
      if (active && remote && remote.length > 0) {
        setReleases(remote);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="paprivo-screen-enter flex min-h-full flex-col bg-[var(--m3-bg)]">
      <PaprivoTopBar title={t.secWhatsNew} onBackClick={goBack} />

      <main className="mx-auto w-full max-w-3xl space-y-4 px-4 pb-20 pt-5 md:px-8">
        {releases.map((release, idx) => (
          <div
            key={`${release.version}-${idx}`}
            className="rounded-[24px] border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[17px] font-semibold text-[var(--m3-on-surface)]">
                Version {release.version}
              </span>
              {release.date ? (
                <span className="text-[12px] text-[var(--m3-on-surface-variant)]">
                  {release.date}
                </span>
              ) : null}
            </div>
            {release.title ? (
              <div className="mt-1 text-[13px] font-medium text-[var(--m3-primary)]">
                {release.title}
              </div>
            ) : null}
            {release.items.length > 0 ? (
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[var(--m3-on-surface-variant)]">
                {release.items.map((line, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-[var(--m3-primary)]">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </main>
    </div>
  );
};
