import React from 'react';
import { ArrowLeftRight, Home, Settings } from 'lucide-react';
import { PaprivoProvider, usePaprivo } from './context/PaprivoContext';
import { StoragePermissionDialog } from './components/StoragePermissionDialog';
import { UpdateDrawer } from './components/UpdateDrawer';
import { RouteId } from './data/models';
import { HomeScreen } from './screens/HomeScreen';
import { CreateScreen } from './screens/CreateScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { ContributorsScreen } from './screens/ContributorsScreen';
import { ImageToPdfScreen } from './screens/create/ImageToPdfScreen';
import { TextToPdfScreen } from './screens/create/TextToPdfScreen';
import { MergePdfScreen } from './screens/tools/MergePdfScreen';
import { SplitPdfScreen } from './screens/tools/SplitPdfScreen';
import { CompressPdfScreen } from './screens/tools/CompressPdfScreen';
import { ExtractPagesScreen } from './screens/tools/ExtractPagesScreen';
import { DeletePagesScreen } from './screens/tools/DeletePagesScreen';
import { ReorderPagesScreen } from './screens/tools/ReorderPagesScreen';
import { PdfToImagesScreen } from './screens/tools/PdfToImagesScreen';
import { PdfToTextScreen } from './screens/tools/PdfToTextScreen';
import { ProtectPdfScreen } from './screens/tools/ProtectPdfScreen';
import { UnlockPdfScreen } from './screens/tools/UnlockPdfScreen';
import { PdfViewerScreen } from './screens/PdfViewerScreen';
import { AppearanceScreen } from './screens/settings/AppearanceScreen';
import { AppBehaviourScreen } from './screens/settings/AppBehaviourScreen';
import { PdfSettingsScreen } from './screens/settings/PdfSettingsScreen';
import { StorageScreen } from './screens/settings/StorageScreen';
import { AutomationsScreen } from './screens/settings/AutomationsScreen';
import { WhatsNewScreen } from './screens/settings/WhatsNewScreen';
import { AboutScreen } from './screens/settings/AboutScreen';

const PaprivoShell: React.FC = () => {
  const { route, navigate, vibrate, statusMessage, t } = usePaprivo();

  const topLevelTabs: Array<{
    route: RouteId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { route: 'home', label: t.navHome, icon: Home },
    { route: 'create', label: t.navCreate, icon: ArrowLeftRight },
    { route: 'settings', label: t.navSettings, icon: Settings },
  ];

  const isTopLevel =
    route === 'home' || route === 'create' || route === 'settings';

  const activeTopTab: RouteId =
    route.startsWith('create_') ||
    route === 'tool_pdf_to_images' ||
    route === 'tool_pdf_to_text'
      ? 'create'
      : route.startsWith('settings_') || route === 'contributors'
        ? 'settings'
        : isTopLevel
          ? route
          : 'home';

  const renderScreen = () => {
    switch (route) {
      case 'home':
        return <HomeScreen />;
      case 'create':
        return <CreateScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'contributors':
        return <ContributorsScreen />;
      case 'create_image_to_pdf':
        return <ImageToPdfScreen />;
      case 'create_text_to_pdf':
        return <TextToPdfScreen />;
      case 'tool_merge':
        return <MergePdfScreen />;
      case 'tool_split':
        return <SplitPdfScreen />;
      case 'tool_compress':
        return <CompressPdfScreen />;
      case 'tool_extract':
        return <ExtractPagesScreen />;
      case 'tool_delete':
        return <DeletePagesScreen />;
      case 'tool_reorder':
        return <ReorderPagesScreen />;
      case 'tool_pdf_to_images':
        return <PdfToImagesScreen />;
      case 'tool_pdf_to_text':
        return <PdfToTextScreen />;
      case 'tool_protect':
        return <ProtectPdfScreen />;
      case 'tool_unlock':
        return <UnlockPdfScreen />;
      case 'tool_viewer':
        return <PdfViewerScreen />;
      case 'settings_appearance':
        return <AppearanceScreen />;
      case 'settings_app_behaviour':
        return <AppBehaviourScreen />;
      case 'settings_pdf':
        return <PdfSettingsScreen />;
      case 'settings_storage':
        return <StorageScreen />;
      case 'settings_automations':
        return <AutomationsScreen />;
      case 'settings_whats_new':
        return <WhatsNewScreen />;
      case 'settings_about':
        return <AboutScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="flex min-h-[100dvh] w-full bg-[var(--m3-bg)] text-[var(--m3-on-surface)]">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] md:sticky md:top-0 md:flex md:h-screen md:flex-col md:px-4 md:py-6">
        <button
          type="button"
          onClick={() => {
            vibrate();
            navigate('home', {}, true);
          }}
          className="font-display mb-6 px-3 text-left text-[22px] font-bold tracking-[-0.02em] text-[var(--m3-on-surface)]"
        >
          Paprivo
        </button>

        <nav className="space-y-1.5" aria-label="Primary navigation">
          {topLevelTabs.map((item) => {
            const Icon = item.icon;
            const selected = activeTopTab === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => {
                  vibrate();
                  navigate(item.route, {}, true);
                }}
                className={`flex min-h-[48px] w-full items-center gap-3 rounded-full px-4 text-[14px] transition-all duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] ${
                  selected
                    ? 'bg-[var(--m3-primary-container)] font-semibold text-[var(--m3-on-primary-container)]'
                    : 'font-medium text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-high)] hover:text-[var(--m3-on-surface)]'
                }`}
              >
                <Icon className="h-[20px] w-[20px] shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1">{renderScreen()}</div>

      {/* Mobile Bottom Navigation Bar */}
      {isTopLevel ? (
        <nav
          aria-label="Primary navigation"
          className="fixed bottom-0 left-0 right-0 z-30 h-[calc(73px+var(--safe-bottom))] overflow-hidden border-t border-[var(--m3-outline-variant)]/80 bg-[var(--m3-surface)]/80 pb-safe backdrop-blur-xl backdrop-saturate-150 transform-gpu md:hidden"
        >
          <div className="grid h-[72px] shrink-0 grid-cols-3 items-center px-2">
            {topLevelTabs.map((item) => {
              const Icon = item.icon;
              const selected = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => {
                    vibrate();
                    if (route !== item.route) {
                      navigate(item.route, {}, true);
                    }
                  }}
                  className="flex min-h-[52px] flex-col items-center justify-center gap-1 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.92]"
                >
                  <span
                    className={`flex h-8 w-16 items-center justify-center rounded-full transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                      selected
                        ? 'scale-100 bg-[var(--m3-primary-container)] text-[var(--m3-on-primary-container)]'
                        : 'scale-95 text-[var(--m3-on-surface-variant)]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span
                    className={`text-[12px] leading-none ${
                      selected
                        ? 'font-semibold text-[var(--m3-on-surface)]'
                        : 'font-medium text-[var(--m3-on-surface-variant)]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      ) : null}

      {/* Status Toast */}
      {statusMessage ? (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] px-5 py-2.5 text-[13px] font-medium text-[var(--m3-on-surface)] shadow-lg md:bottom-6"
        >
          {statusMessage}
        </div>
      ) : null}

      {/* First-Launch Storage Permission Popup */}
      <StoragePermissionDialog />

      {/* Remote Update Bottom Drawer */}
      <UpdateDrawer />
    </div>
  );
};

export function App() {
  return (
    <PaprivoProvider>
      <PaprivoShell />
    </PaprivoProvider>
  );
}

export default App;
