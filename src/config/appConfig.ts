import changelogData from '../assets/changelog.json';
import teamData from '../assets/team.json';

export interface ContributorProfile {
  name: string;
  role: string;
  avatar: string;
  handle?: string;
}

export interface ChangelogRelease {
  version: string;
  date: string;
  title: string;
  items: string[];
}

// Auto-bundle every image placed in src/assets/images/ so team.json can reference filenames directly
const avatarModules = import.meta.glob<string>('../assets/images/*', {
  eager: true,
  import: 'default',
});

function resolveAvatar(filename: string): string {
  const directMatch = avatarModules[`../assets/images/${filename}`];
  if (directMatch) return directMatch;
  const fallback = Object.entries(avatarModules).find(([path]) =>
    path.endsWith(`/${filename}`)
  );
  return fallback?.[1] ?? '';
}

export const AppConfig = {
  APP_NAME: 'Paprivo',
  APP_VERSION: '2.0.0',
  APP_VERSION_CODE: 2,
  DEVELOPER_NAME: teamData.developer.name,
  DEVELOPER_ROLE: teamData.developer.role,
  DEVELOPER_AVATAR: resolveAvatar(teamData.developer.avatar),
  UPDATE_JSON_URL:
    'https://raw.githubusercontent.com/iabhii28/Paprivo/main/update.json',
  CHANGELOG_JSON_URL:
    'https://raw.githubusercontent.com/iabhii28/Paprivo/main/build.json',
  GITHUB_URL: 'https://github.com/iabhii28/Paprivo',
  TELEGRAM_URL: 'https://t.me/abhiiarchieve',
  DONATE_URL: 'https://buymeacoffee.com/iabhii28',
  DEFAULT_OUTPUT_FOLDER: 'Documents/Paprivo',
} as const;

export const APP_CONTRIBUTORS: ContributorProfile[] =
  teamData.appContributors.map((member) => ({
    name: member.name,
    role: member.role,
    handle: member.handle,
    avatar: resolveAvatar(member.avatar),
  }));

export const CHANGELOG_RELEASES: ChangelogRelease[] = changelogData.releases;
