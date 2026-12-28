import React from 'react';
import { DatabaseBackup, Eraser, History } from 'lucide-react';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  M3GroupCard,
  PaprivoTopBar,
  SettingToggleRow,
} from '../../components/CommonComponents';

export const AutomationsScreen: React.FC = () => {
  const { prefs, t, updatePref, goBack } = usePaprivo();

  return (
    <div className="paprivo-screen-enter flex min-h-full flex-col bg-[var(--m3-bg)]">
      <PaprivoTopBar title={t.secAutomations} onBackClick={goBack} />

      <main className="mx-auto w-full max-w-3xl px-4 pb-20 pt-5 md:px-8">
        <M3GroupCard>
          <SettingToggleRow
            title={t.autoClearCache}
            description={t.autoClearCacheDesc}
            icon={Eraser}
            checked={prefs.auto_clear_cache}
            onCheckedChange={(next) => updatePref('auto_clear_cache', next)}
          />
          <SettingToggleRow
            title={t.autoClearHistory}
            description={t.autoClearHistoryDesc}
            icon={History}
            checked={prefs.auto_clear_history}
            onCheckedChange={(next) => updatePref('auto_clear_history', next)}
          />
          <SettingToggleRow
            title={t.autoBackup}
            description={t.autoBackupDesc}
            icon={DatabaseBackup}
            checked={prefs.auto_backup_enabled}
            onCheckedChange={(next) => updatePref('auto_backup_enabled', next)}
          />
        </M3GroupCard>
      </main>
    </div>
  );
};
