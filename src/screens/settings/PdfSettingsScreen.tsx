import React, { useState } from 'react';
import {
  Check,
  FileText,
  Hash,
  Image as ImageIcon,
  RotateCw,
  Scroll,
  ShieldCheck,
} from 'lucide-react';
import {
  IMAGE_QUALITY_META,
  ImageQualityOption,
  ORIENTATION_LABELS,
  OrientationOption,
  PAGE_SIZE_META,
  PageSizeOption,
} from '../../data/models';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  M3GroupCard,
  M3SheetDrawer,
  PaprivoTopBar,
  SectionHeader,
  SettingToggleRow,
} from '../../components/CommonComponents';
import { SettingsActionRow } from './SettingsRow';

type ActiveDrawer = null | 'pageSize' | 'orientation' | 'imageQuality';

export const PdfSettingsScreen: React.FC = () => {
  const { prefs, t, updatePref, goBack, vibrate } = usePaprivo();
  const [drawer, setDrawer] = useState<ActiveDrawer>(null);

  return (
    <div className="paprivo-screen-enter flex min-h-full flex-col bg-[var(--m3-bg)]">
      <PaprivoTopBar title={t.secPdfSettings} onBackClick={goBack} />

      <main className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-20 pt-5 md:px-8">
        <section>
          <SectionHeader title="Creation Defaults" />
          <M3GroupCard>
            <SettingsActionRow
              title={t.pageSize}
              value={PAGE_SIZE_META[prefs.default_page_size].label}
              icon={FileText}
              onClick={() => setDrawer('pageSize')}
            />
            <SettingsActionRow
              title={t.orientation}
              value={ORIENTATION_LABELS[prefs.default_orientation]}
              icon={RotateCw}
              onClick={() => setDrawer('orientation')}
            />
            <SettingsActionRow
              title="Image Quality"
              value={IMAGE_QUALITY_META[prefs.default_image_quality].label}
              icon={ImageIcon}
              onClick={() => setDrawer('imageQuality')}
            />
            <SettingToggleRow
              title="Remove Metadata"
              description="Strip document metadata from generated PDFs"
              icon={ShieldCheck}
              checked={prefs.remove_metadata}
              onCheckedChange={(next) => updatePref('remove_metadata', next)}
            />
          </M3GroupCard>
        </section>

        <section>
          <SectionHeader title="PDF Reader" />
          <M3GroupCard>
            <SettingToggleRow
              title="Continuous Scroll"
              description="Scroll smoothly through pages vertically"
              icon={Scroll}
              checked={prefs.continuous_scroll}
              onCheckedChange={(next) => updatePref('continuous_scroll', next)}
            />
            <SettingToggleRow
              title="Show Page Numbers"
              description="Display page indicator while reading"
              icon={Hash}
              checked={prefs.show_page_numbers}
              onCheckedChange={(next) => updatePref('show_page_numbers', next)}
            />
            <div className="bg-[var(--m3-surface)] px-4 py-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-medium text-[var(--m3-on-surface)]">
                  Default Zoom
                </span>
                <span className="text-[13px] font-medium text-[var(--m3-on-surface-variant)] tabular-nums">
                  {Math.round(prefs.default_zoom * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.75}
                max={2.0}
                step={0.05}
                value={prefs.default_zoom}
                onChange={(e) =>
                  updatePref('default_zoom', parseFloat(e.target.value))
                }
                className="mt-3 w-full"
              />
            </div>
          </M3GroupCard>
        </section>
      </main>

      <M3SheetDrawer
        open={drawer === 'pageSize'}
        title={t.pageSize}
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-1.5">
          {Object.values(PageSizeOption).map((opt) => {
            const selected = prefs.default_page_size === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  vibrate();
                  updatePref('default_page_size', opt);
                  setDrawer(null);
                }}
                className={`flex min-h-[52px] w-full items-center justify-between rounded-2xl px-4 text-[15px] font-medium transition-colors ${
                  selected
                    ? 'bg-[var(--m3-primary-container)] text-[var(--m3-on-primary-container)]'
                    : 'text-[var(--m3-on-surface)] hover:bg-[var(--m3-surface-high)]'
                }`}
              >
                <span>{PAGE_SIZE_META[opt].label}</span>
                {selected ? <Check className="h-5 w-5" /> : null}
              </button>
            );
          })}
        </div>
      </M3SheetDrawer>

      <M3SheetDrawer
        open={drawer === 'orientation'}
        title={t.orientation}
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-1.5">
          {Object.values(OrientationOption).map((opt) => {
            const selected = prefs.default_orientation === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  vibrate();
                  updatePref('default_orientation', opt);
                  setDrawer(null);
                }}
                className={`flex min-h-[52px] w-full items-center justify-between rounded-2xl px-4 text-[15px] font-medium transition-colors ${
                  selected
                    ? 'bg-[var(--m3-primary-container)] text-[var(--m3-on-primary-container)]'
                    : 'text-[var(--m3-on-surface)] hover:bg-[var(--m3-surface-high)]'
                }`}
              >
                <span>{ORIENTATION_LABELS[opt]}</span>
                {selected ? <Check className="h-5 w-5" /> : null}
              </button>
            );
          })}
        </div>
      </M3SheetDrawer>

      <M3SheetDrawer
        open={drawer === 'imageQuality'}
        title="Image Quality"
        onClose={() => setDrawer(null)}
      >
        <div className="space-y-1.5">
          {Object.values(ImageQualityOption).map((opt) => {
            const selected = prefs.default_image_quality === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  vibrate();
                  updatePref('default_image_quality', opt);
                  setDrawer(null);
                }}
                className={`flex min-h-[52px] w-full items-center justify-between rounded-2xl px-4 text-[15px] font-medium transition-colors ${
                  selected
                    ? 'bg-[var(--m3-primary-container)] text-[var(--m3-on-primary-container)]'
                    : 'text-[var(--m3-on-surface)] hover:bg-[var(--m3-surface-high)]'
                }`}
              >
                <span>{IMAGE_QUALITY_META[opt].label}</span>
                {selected ? <Check className="h-5 w-5" /> : null}
              </button>
            );
          })}
        </div>
      </M3SheetDrawer>
    </div>
  );
};
