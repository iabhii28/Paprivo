export interface TranslationStrings {
  navHome: string;
  navCreate: string;
  navSettings: string;
  settingsTitle: string;
  secAppearance: string;
  secAppBehaviour: string;
  secPdfSettings: string;
  secAppData: string;
  secAutomations: string;
  secWhatsNew: string;
  secAbout: string;
  secOthers: string;
  theme: string;
  themeDark: string;
  themeLight: string;
  themeSystem: string;
  animations: string;
  hapticFeedback: string;
  pageSize: string;
  orientation: string;
  totalPdfFiles: string;
  totalSize: string;
  clearData: string;
  clearDataDesc: string;
  autoClearCache: string;
  autoClearCacheDesc: string;
  autoClearHistory: string;
  autoClearHistoryDesc: string;
  autoBackup: string;
  autoBackupDesc: string;
  developer: string;
  contributors: string;
  contributorsDesc: string;
  appContributors: string;
  sourceCode: string;
  sourceCodeDesc: string;
  donateUs: string;
  donateUsDesc: string;
  cancel: string;
  clear: string;
  close: string;
  clearConfirmTitle: string;
  clearConfirmDesc: string;
}

const EN: TranslationStrings = {
  navHome: 'Home',
  navCreate: 'Convert',
  navSettings: 'Settings',
  settingsTitle: 'Settings',
  secAppearance: 'Appearance',
  secAppBehaviour: 'App Behaviour',
  secPdfSettings: 'PDF Settings',
  secAppData: 'Application Data',
  secAutomations: 'Automations',
  secWhatsNew: "What's New",
  secAbout: 'About Application',
  secOthers: 'Others',
  theme: 'Theme',
  themeDark: 'AMOLED Dark',
  themeLight: 'Light',
  themeSystem: 'System',
  animations: 'Animations',
  hapticFeedback: 'Haptic Feedback',
  pageSize: 'Page Size',
  orientation: 'Orientation',
  totalPdfFiles: 'Total PDF Files Created',
  totalSize: 'Total Size',
  clearData: 'Clear Data',
  clearDataDesc: 'Delete saved PDFs, cache, and reset preferences',
  autoClearCache: 'Auto Clear Cache',
  autoClearCacheDesc: 'Clean temporary render files automatically',
  autoClearHistory: 'Auto Clear History',
  autoClearHistoryDesc: 'Clear recent document list on restart',
  autoBackup: 'Auto Backup',
  autoBackupDesc: 'Keep preferences ready for periodic backup',
  developer: 'Developer',
  contributors: 'Contributors',
  contributorsDesc: 'App contributors',
  appContributors: 'App Contributors',
  sourceCode: 'Source Code',
  sourceCodeDesc: 'View repository on GitHub',
  donateUs: 'Donate Us',
  donateUsDesc: 'Support ongoing development',
  cancel: 'Cancel',
  clear: 'Clear',
  close: 'Close',
  clearConfirmTitle: 'Clear all app data?',
  clearConfirmDesc:
    'This permanently removes all saved PDF files, cached data, reading positions, and resets your preferences.',
};

export const TRANSLATIONS = {
  en: EN,
} as const;
