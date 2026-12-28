import React from 'react';
import {
  Eye,
  GitMerge,
  ListOrdered,
  Lock,
  Minimize2,
  Scissors,
  Split,
  Trash2,
  Unlock,
} from 'lucide-react';
import { usePaprivo } from '../context/PaprivoContext';
import { FeatureRow, M3GroupCard } from '../components/CommonComponents';
import { RouteId } from '../data/models';

const TOOL_LIST: Array<{
  key: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  route: RouteId;
}> = [
  { key: 'merge_pdf', title: 'Merge PDF', icon: GitMerge, route: 'tool_merge' },
  { key: 'split_pdf', title: 'Split PDF', icon: Split, route: 'tool_split' },
  { key: 'compress_pdf', title: 'Compress PDF', icon: Minimize2, route: 'tool_compress' },
  { key: 'extract_pages', title: 'Extract Pages', icon: Scissors, route: 'tool_extract' },
  { key: 'delete_pages', title: 'Delete Pages', icon: Trash2, route: 'tool_delete' },
  { key: 'reorder_pages', title: 'Reorder Pages', icon: ListOrdered, route: 'tool_reorder' },
  { key: 'pdf_viewer', title: 'PDF Viewer', icon: Eye, route: 'tool_viewer' },
  { key: 'protect_pdf', title: 'Protect PDF', icon: Lock, route: 'tool_protect' },
  { key: 'unlock_pdf', title: 'Unlock PDF', icon: Unlock, route: 'tool_unlock' },
];

export const HomeScreen: React.FC = () => {
  const { navigate } = usePaprivo();

  return (
    <div className="paprivo-screen-enter mx-auto w-full max-w-3xl px-4 pb-28 md:px-8 md:pb-12">
      <div className="pb-4 pt-6 text-center md:pt-8">
        <h1 className="font-display text-[28px] font-bold tracking-[-0.02em] text-[var(--m3-on-surface)] md:text-[32px]">
          Paprivo
        </h1>
      </div>

      <M3GroupCard>
        {TOOL_LIST.map((tool) => (
          <FeatureRow
            key={tool.key}
            title={tool.title}
            icon={tool.icon}
            onClick={() => navigate(tool.route)}
          />
        ))}
      </M3GroupCard>
    </div>
  );
};
