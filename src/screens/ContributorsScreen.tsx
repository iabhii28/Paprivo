import React, { useState } from 'react';
import { ChevronDown, Code2 } from 'lucide-react';
import {
  APP_CONTRIBUTORS,
  ContributorProfile,
} from '../config/appConfig';
import { usePaprivo } from '../context/PaprivoContext';
import { PaprivoTopBar } from '../components/CommonComponents';

const ContributorDrawerCard: React.FC<{
  title: string;
  countLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  members: ContributorProfile[];
  open: boolean;
  onToggle: () => void;
}> = ({ title, countLabel, icon: Icon, members, open, onToggle }) => {
  const { vibrate } = usePaprivo();

  return (
    <div className="overflow-hidden rounded-[24px] border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          vibrate();
          onToggle();
        }}
        className="flex min-h-[72px] w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-[var(--m3-surface-high)]/60"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--m3-on-surface)]">
          <Icon className="h-[22px] w-[22px]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[16px] font-semibold text-[var(--m3-on-surface)]">
            {title}
          </div>
          <div className="text-[12px] text-[var(--m3-on-surface-variant)] tabular-nums">
            {countLabel}
          </div>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[var(--m3-on-surface-variant)] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Smooth expandable drawer */}
      <div className="m3-drawer-body" data-open={open}>
        <div className="m3-drawer-inner">
          <div className="divide-y divide-[var(--m3-outline-variant)] border-t border-[var(--m3-outline-variant)]">
            {members.map((member) => (
              <div
                key={member.name}
                className="flex items-center gap-3.5 px-5 py-3.5"
              >
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-[var(--m3-outline-variant)]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[15px] font-semibold text-[var(--m3-on-surface)]">
                      {member.name}
                    </span>
                    {member.handle ? (
                      <span className="text-[12px] text-[var(--m3-on-surface-variant)]">
                        {member.handle}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 truncate text-[13px] text-[var(--m3-on-surface-variant)]">
                    {member.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ContributorsScreen: React.FC = () => {
  const { goBack, t } = usePaprivo();
  const [appOpen, setAppOpen] = useState(true);

  return (
    <div className="paprivo-screen-enter flex min-h-full flex-col bg-[var(--m3-bg)]">
      <PaprivoTopBar title={t.contributors} onBackClick={goBack} />

      <main className="mx-auto w-full max-w-3xl space-y-4 px-4 pb-20 pt-5 md:px-8">
        <ContributorDrawerCard
          title={t.appContributors}
          countLabel={`${APP_CONTRIBUTORS.length} members`}
          icon={Code2}
          members={APP_CONTRIBUTORS}
          open={appOpen}
          onToggle={() => setAppOpen((v) => !v)}
        />
      </main>
    </div>
  );
};
