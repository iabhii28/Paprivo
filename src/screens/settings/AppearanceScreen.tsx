import React, { useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { ThemeMode } from '../../data/models';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  M3GroupCard,
  M3SheetDrawer,
  PaprivoTopBar,
} from '../../components/CommonComponents';
import { SettingsActionRow } from './SettingsRow';

export const AppearanceScreen: React.FC = () => {
  const { prefs, t, updatePref, goBack, vibrate } = usePaprivo();
  const [themeOpen, setThemeOpen] = useState(false);

  const themeLabel =
    prefs.app_theme === ThemeMode.BLACK
      ? t.themeDark
      : prefs.app_theme === ThemeMode.WHITE
        ? t.themeLight
        : t.themeSystem;

  return (
    <div className="paprivo-screen-enter flex min-h-full flex-col bg-[var(--m3-bg)]">
      <PaprivoTopBar title={t.secAppearance} onBackClick={goBack} />

      <main className="mx-auto w-full max-w-3xl px-4 pb-20 pt-5 md:px-8">
        <M3GroupCard>
          <SettingsActionRow
            title={t.theme}
            value={themeLabel}
            icon={Palette}
            onClick={() => setThemeOpen(true)}
          />
        </M3GroupCard>
      </main>

      <M3SheetDrawer
        open={themeOpen}
        title={t.theme}
        onClose={() => setThemeOpen(false)}
      >
        <div className="space-y-1.5">
          {[
            { value: ThemeMode.BLACK, label: t.themeDark },
            { value: ThemeMode.WHITE, label: t.themeLight },
            { value: ThemeMode.SYSTEM, label: t.themeSystem },
          ].map((opt) => {
            const selected = prefs.app_theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  vibrate();
                  updatePref('app_theme', opt.value);
                  setThemeOpen(false);
                }}
                className={`flex min-h-[52px] w-full items-center justify-between rounded-2xl px-4 text-[15px] font-medium transition-colors ${
                  selected
                    ? 'bg-[var(--m3-primary-container)] text-[var(--m3-on-primary-container)]'
                    : 'text-[var(--m3-on-surface)] hover:bg-[var(--m3-surface-high)]'
                }`}
              >
                <span>{opt.label}</span>
                {selected ? <Check className="h-5 w-5" /> : null}
              </button>
            );
          })}
        </div>
      </M3SheetDrawer>
    </div>
  );
};
