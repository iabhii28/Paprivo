import React from 'react';
import { Sparkles, Vibrate } from 'lucide-react';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  M3GroupCard,
  PaprivoTopBar,
  SettingToggleRow,
} from '../../components/CommonComponents';

export const AppBehaviourScreen: React.FC = () => {
  const { prefs, t, updatePref, goBack } = usePaprivo();

  return (
    <div className="paprivo-screen-enter flex min-h-full flex-col bg-[var(--m3-bg)]">
      <PaprivoTopBar title={t.secAppBehaviour} onBackClick={goBack} />

      <main className="mx-auto w-full max-w-3xl px-4 pb-20 pt-5 md:px-8">
        <M3GroupCard>
          <SettingToggleRow
            title={t.animations}
            icon={Sparkles}
            checked={prefs.animations_enabled}
            onCheckedChange={(next) => updatePref('animations_enabled', next)}
          />
          <SettingToggleRow
            title={t.hapticFeedback}
            icon={Vibrate}
            checked={prefs.haptics_enabled}
            onCheckedChange={(next) => updatePref('haptics_enabled', next)}
          />
        </M3GroupCard>
      </main>
    </div>
  );
};
