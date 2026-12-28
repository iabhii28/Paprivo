import React from 'react';
import { ChevronRight } from 'lucide-react';
import { usePaprivo } from '../../context/PaprivoContext';

export const SettingsActionRow: React.FC<{
  title: string;
  subtitle?: string;
  value?: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  danger?: boolean;
  showChevron?: boolean;
}> = ({
  title,
  subtitle,
  value,
  icon: Icon,
  onClick,
  danger = false,
  showChevron = true,
}) => {
  const { vibrate } = usePaprivo();

  const content = (
    <>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center ${
          danger ? 'text-[var(--m3-error)]' : 'text-[var(--m3-on-surface)]'
        }`}
      >
        <Icon className="h-[21px] w-[21px]" />
      </div>

      <div className="min-w-0 flex-1">
        <div
          className={`truncate text-[15px] font-medium ${
            danger ? 'text-[var(--m3-error)]' : 'text-[var(--m3-on-surface)]'
          }`}
        >
          {title}
        </div>
        {subtitle ? (
          <div className="mt-0.5 truncate text-[13px] text-[var(--m3-on-surface-variant)]">
            {subtitle}
          </div>
        ) : null}
      </div>

      <div className="ml-2 flex shrink-0 items-center gap-1.5">
        {value ? (
          <span className="text-[13px] font-medium text-[var(--m3-on-surface-variant)] tabular-nums">
            {value}
          </span>
        ) : null}
        {showChevron && onClick ? (
          <ChevronRight className="h-5 w-5 text-[var(--m3-on-surface-variant)] opacity-70" />
        ) : null}
      </div>
    </>
  );

  if (!onClick) {
    return (
      <div className="flex min-h-[64px] w-full items-center gap-3.5 bg-[var(--m3-surface)] px-4 py-3">
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        vibrate();
        onClick();
      }}
      className="flex min-h-[64px] w-full items-center gap-3.5 bg-[var(--m3-surface)] px-4 py-3 text-left transition-colors duration-150 hover:bg-[var(--m3-surface-high)]/60 active:bg-[var(--m3-surface-high)]"
    >
      {content}
    </button>
  );
};
