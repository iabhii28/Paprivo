import React from 'react';
import {
  FileText,
  Image as ImageIcon,
  Images,
  Type,
} from 'lucide-react';
import { usePaprivo } from '../context/PaprivoContext';
import { FeatureRow, M3GroupCard } from '../components/CommonComponents';

export const CreateScreen: React.FC = () => {
  const { navigate, t } = usePaprivo();

  return (
    <div className="paprivo-screen-enter mx-auto w-full max-w-3xl px-4 pb-28 md:px-8 md:pb-12">
      <div className="pb-4 pt-6 text-center md:pt-8">
        <h1 className="font-display text-[28px] font-bold tracking-[-0.02em] text-[var(--m3-on-surface)] md:text-[32px]">
          {t.navCreate}
        </h1>
      </div>

      <div className="space-y-4">
        <M3GroupCard>
          <FeatureRow
            title="Image to PDF"
            icon={Images}
            onClick={() => navigate('create_image_to_pdf')}
          />
          <FeatureRow
            title="Text to PDF"
            icon={Type}
            onClick={() => navigate('create_text_to_pdf')}
          />
        </M3GroupCard>

        <M3GroupCard>
          <FeatureRow
            title="PDF to Image"
            icon={ImageIcon}
            onClick={() => navigate('tool_pdf_to_images')}
          />
          <FeatureRow
            title="PDF to Text"
            icon={FileText}
            onClick={() => navigate('tool_pdf_to_text')}
          />
        </M3GroupCard>
      </div>
    </div>
  );
};
