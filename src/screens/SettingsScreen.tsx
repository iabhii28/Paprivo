import React from 'react';
import {
  Database,
  FileText,
  Info,
  Palette,
  ScrollText,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { usePaprivo } from '../context/PaprivoContext';
import {
  FeatureRow,
  M3GroupCard,
  SectionHeader,
} from '../components/CommonComponents';
import { RouteId } from '../data/models';

export const SettingsScreen: React.FC = () => {
  const { navigate, t } = usePaprivo();

  const mainCategories: Array<{
    route: RouteId;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      route: 'settings_appearance',
      title: t.secAppearance,
      icon: Palette,
    },
    {
      route: 'settings_app_behaviour',
      title: t.secAppBehaviour,
      icon: SlidersHorizontal,
    },
    {
      route: 'settings_pdf',
      title: t.secPdfSettings,
      icon: FileText,
    },
    {
      route: 'settings_storage',
      title: t.secAppData,
      icon: Database,
    },
    {
      route: 'settings_automations',
      title: t.secAutomations,
      icon: Zap,
    },
  ];

  const otherCategories: Array<{
    route: RouteId;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      route: 'settings_whats_new',
      title: t.secWhatsNew,
      icon: ScrollText,
    },
    {
      route: 'settings_about',
      title: t.secAbout,
      icon: Info,
    },
  ];

  return (
    <div className="paprivo-screen-enter mx-auto w-full max-w-3xl px-4 pb-28 md:px-8 md:pb-14">
      <div className="pb-4 pt-6 text-center md:pt-8">
        <h1 className="font-display text-[28px] font-bold tracking-[-0.02em] text-[var(--m3-on-surface)] md:text-[32px]">
          {t.settingsTitle}
        </h1>
      </div>

      <div className="space-y-6">
        <M3GroupCard>
          {mainCategories.map((item) => (
            <FeatureRow
              key={item.route}
              title={item.title}
              icon={item.icon}
              onClick={() => navigate(item.route)}
            />
          ))}
        </M3GroupCard>

        <section>
          <SectionHeader title={t.secOthers} />
          <M3GroupCard>
            {otherCategories.map((item) => (
              <FeatureRow
                key={item.route}
                title={item.title}
                icon={item.icon}
                onClick={() => navigate(item.route)}
              />
            ))}
          </M3GroupCard>
        </section>
      </div>
    </div>
  );
};
