import React from 'react';
import { ArrowLeft, ChevronRight, Loader2, X } from 'lucide-react';
import { usePaprivo } from '../context/PaprivoContext';

export const SectionHeader: React.FC<{
  title: string;
  className?: string;
}> = ({ title, className = '' }) => (
  <h2
    className={`px-4 pb-2 pt-1 text-[13px] font-semibold tracking-[0.01em] text-[var(--m3-primary)] ${className}`}
  >
    {title}
  </h2>
);

/** Material 3 Expressive Grouped Card container */
export const M3GroupCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`overflow-hidden rounded-[24px] bg-[var(--m3-surface)] border border-[var(--m3-outline-variant)] divide-y divide-[var(--m3-outline-variant)] ${className}`}
  >
    {children}
  </div>
);

export const FeatureRow: React.FC<{
  title: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  trailingContent?: React.ReactNode;
  className?: string;
}> = React.memo(({ title, description, icon: Icon, onClick, trailingContent, className = '' }) => {
  const { vibrate } = usePaprivo();

  return (
    <button
      type="button"
      onClick={() => {
        vibrate();
        onClick();
      }}
      className={`group flex min-h-[64px] w-full items-center gap-3.5 bg-[var(--m3-surface)] px-4 py-3 text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--m3-surface-high)]/60 active:scale-[0.985] active:bg-[var(--m3-surface-high)] ${className}`}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--m3-on-surface)] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.06]">
        <Icon className="h-[22px] w-[22px]" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px] font-medium text-[var(--m3-on-surface)]">
          {title}
        </div>
        {description ? (
          <div className="mt-0.5 truncate text-[13px] leading-[17px] text-[var(--m3-on-surface-variant)]">
            {description}
          </div>
        ) : null}
      </div>

      <div className="ml-1 shrink-0 text-[var(--m3-on-surface-variant)]">
        {trailingContent ?? (
          <ChevronRight className="h-5 w-5 opacity-65 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5" />
        )}
      </div>
    </button>
  );
});

FeatureRow.displayName = 'FeatureRow';

export const SettingToggleRow: React.FC<{
  title: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
}> = React.memo(({ title, description, icon: Icon, checked, onCheckedChange }) => {
  const { vibrate } = usePaprivo();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => {
        vibrate();
        onCheckedChange(!checked);
      }}
      className="flex min-h-[64px] w-full items-center gap-3.5 bg-[var(--m3-surface)] px-4 py-3 text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--m3-surface-high)]/60 active:scale-[0.988] active:bg-[var(--m3-surface-high)]"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--m3-on-surface)]">
        <Icon className="h-[21px] w-[21px]" />
      </div>

      <div className="min-w-0 flex-1 pr-2">
        <div className="text-[15px] font-medium text-[var(--m3-on-surface)]">
          {title}
        </div>
        {description ? (
          <div className="mt-0.5 text-[13px] leading-[17px] text-[var(--m3-on-surface-variant)]">
            {description}
          </div>
        ) : null}
      </div>

      {/* Creamy spring Material 3 Switch */}
      <span
        aria-hidden="true"
        className={`relative inline-flex h-[30px] w-[52px] shrink-0 items-center rounded-full border-2 transition-colors duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          checked
            ? 'border-[var(--m3-primary)] bg-[var(--m3-primary)]'
            : 'border-[var(--m3-outline)] bg-[var(--m3-surface-high)]'
        }`}
      >
        <span
          className={`inline-block rounded-full transition-all duration-280 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            checked
              ? 'h-[22px] w-[22px] translate-x-[24px] bg-[var(--m3-on-primary)] shadow-sm'
              : 'h-[16px] w-[16px] translate-x-[5px] bg-[var(--m3-on-surface-variant)]'
          }`}
        />
      </span>
    </button>
  );
});

SettingToggleRow.displayName = 'SettingToggleRow';

export const PaprivoTopBar: React.FC<{
  title: string;
  onBackClick?: () => void;
  actions?: React.ReactNode;
}> = ({ title, onBackClick, actions }) => {
  const { vibrate } = usePaprivo();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-[var(--m3-outline-variant)] bg-[var(--m3-bg)]/95 px-2 backdrop-blur-md md:px-6">
      {onBackClick ? (
        <button
          type="button"
          onClick={() => {
            vibrate();
            onBackClick();
          }}
          aria-label="Back"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--m3-on-surface)] transition-colors hover:bg-[var(--m3-surface-high)]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      ) : (
        <div className="w-2" />
      )}

      <h1 className="font-display min-w-0 flex-1 truncate text-[20px] font-semibold tracking-tight text-[var(--m3-on-surface)]">
        {title}
      </h1>

      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
    </header>
  );
};

export const PrimaryActionButton: React.FC<{
  text: string;
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}> = ({ text, onClick, disabled = false, isLoading = false, icon: Icon, className = '' }) => {
  const { vibrate } = usePaprivo();

  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      onClick={() => {
        vibrate();
        onClick();
      }}
      className={`inline-flex h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-[14px] font-semibold transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
        disabled || isLoading
          ? 'bg-[var(--m3-surface-high)] text-[var(--m3-on-surface-variant)]'
          : 'bg-[var(--m3-primary)] text-[var(--m3-on-primary)] hover:opacity-92'
      } ${className}`}
    >
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <>
          {Icon ? <Icon className="h-[18px] w-[18px] shrink-0" /> : null}
          <span className="truncate">{text}</span>
        </>
      )}
    </button>
  );
};

export const SecondaryActionButton: React.FC<{
  text: string;
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}> = ({ text, onClick, disabled = false, isLoading = false, icon: Icon, className = '' }) => {
  const { vibrate } = usePaprivo();

  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      onClick={() => {
        vibrate();
        onClick();
      }}
      className={`inline-flex h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[var(--m3-outline)] bg-[var(--m3-surface)] px-6 text-[14px] font-semibold text-[var(--m3-on-surface)] transition-colors duration-150 hover:bg-[var(--m3-surface-high)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <>
          {Icon ? <Icon className="h-[18px] w-[18px] shrink-0" /> : null}
          <span className="truncate">{text}</span>
        </>
      )}
    </button>
  );
};

export const OptionChipGroup = <T extends string>({
  options,
  value,
  onChange,
  getLabel = (v) => v,
}: {
  options: T[];
  value: T;
  onChange: (next: T) => void;
  getLabel?: (opt: T) => string;
}) => {
  const { vibrate } = usePaprivo();

  return (
    <div className="flex flex-wrap gap-2 px-4">
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => {
              vibrate();
              onChange(opt);
            }}
            className={`min-h-[40px] whitespace-nowrap rounded-full border px-4 text-[13px] font-medium transition-colors duration-150 ${
              active
                ? 'border-[var(--m3-primary)] bg-[var(--m3-primary-container)] text-[var(--m3-on-primary-container)]'
                : 'border-[var(--m3-outline)] bg-[var(--m3-surface)] text-[var(--m3-on-surface)] hover:bg-[var(--m3-surface-high)]'
            }`}
          >
            {getLabel(opt)}
          </button>
        );
      })}
    </div>
  );
};

export const ResultBanner: React.FC<{
  fileName: string;
  fileSizeBytes: number;
  pageCount?: number;
}> = ({ fileName, fileSizeBytes, pageCount }) => (
  <div className="mx-4 mt-4 rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-primary-container)] p-4 text-[var(--m3-on-primary-container)]">
    <div className="text-[14px] font-semibold">PDF created successfully</div>
    <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] opacity-85 tabular-nums">
      <span className="truncate font-medium">{fileName}</span>
      <span aria-hidden="true">·</span>
      <span>{(fileSizeBytes / 1024).toFixed(1)} KB</span>
      {pageCount ? (
        <>
          <span aria-hidden="true">·</span>
          <span>
            {pageCount} {pageCount === 1 ? 'page' : 'pages'}
          </span>
        </>
      ) : null}
    </div>
  </div>
);

/** Reusable Material 3 Bottom Sheet Drawer */
export const M3SheetDrawer: React.FC<{
  open: boolean;
  title: string;
  onClose: () => void;
  dismissible?: boolean;
  children: React.ReactNode;
}> = ({ open, title, onClose, dismissible = true, children }) => {
  if (!open) return null;

  return (
    <div
      className="m3-sheet-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[2px]"
      onClick={() => {
        if (dismissible) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="m3-sheet-panel max-h-[82vh] w-full overflow-hidden rounded-t-[28px] border border-b-0 border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] pb-safe md:max-w-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3">
          <span className="h-1 w-10 rounded-full bg-[var(--m3-outline)]" />
        </div>
        <div className="flex items-center justify-between px-6 pb-3 pt-4">
          <h3 className="font-display text-[18px] font-semibold text-[var(--m3-on-surface)]">
            {title}
          </h3>
          {dismissible ? (
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-high)]"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>
        <div className="max-h-[calc(82vh-80px)] overflow-y-auto px-6 pb-6">
          {children}
        </div>
      </div>
    </div>
  );
};

/** Centered Material 3 Popup Dialog that stays above the mobile soft keyboard */
export const M3PopupDialog: React.FC<{
  open: boolean;
  title: string;
  onClose: () => void;
  dismissible?: boolean;
  children: React.ReactNode;
}> = ({ open, title, onClose, dismissible = true, children }) => {
  const [viewportBottomInset, setViewportBottomInset] = React.useState(0);

  React.useEffect(() => {
    if (!open || typeof window === 'undefined' || !window.visualViewport) {
      setViewportBottomInset(0);
      return;
    }

    const vv = window.visualViewport;
    const updateInset = () => {
      const keyboardHeight = Math.max(
        0,
        window.innerHeight - vv.height - vv.offsetTop
      );
      setViewportBottomInset(keyboardHeight);
    };

    updateInset();
    vv.addEventListener('resize', updateInset);
    vv.addEventListener('scroll', updateInset);
    return () => {
      vv.removeEventListener('resize', updateInset);
      vv.removeEventListener('scroll', updateInset);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="m3-sheet-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-[2px]"
      style={
        viewportBottomInset > 0
          ? { paddingBottom: `${viewportBottomInset + 20}px` }
          : undefined
      }
      onClick={() => {
        if (dismissible) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="paprivo-screen-enter max-h-[82dvh] w-full max-w-md overflow-hidden rounded-[28px] border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pb-3 pt-5">
          <h3 className="font-display text-[19px] font-semibold text-[var(--m3-on-surface)]">
            {title}
          </h3>
          {dismissible ? (
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-high)]"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>
        <div className="max-h-[calc(82dvh-76px)] overflow-y-auto px-6 pb-6">
          {children}
        </div>
      </div>
    </div>
  );
};
