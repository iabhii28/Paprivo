import type { ChangelogRelease } from '../config/appConfig';

export interface RemoteUpdateInfo {
  enabled: boolean;
  version: string;
  versionCode: number;
  title: string;
  message: string;
  changelog: string[];
  downloadUrl: string;
  mandatory: boolean;
  showNotNow: boolean;
}

export interface UpdateCheckResult {
  status: 'update_available' | 'up_to_date' | 'error';
  update?: RemoteUpdateInfo;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
    .filter(Boolean);
}

function normalizeUpdatePayload(raw: unknown): RemoteUpdateInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  const root = raw as Record<string, unknown>;
  const node =
    root.update && typeof root.update === 'object'
      ? (root.update as Record<string, unknown>)
      : root;

  const enabled = node.enabled === true;
  const versionCode = Number(node.versionCode ?? 0);
  const version = typeof node.version === 'string' ? node.version.trim() : '';
  const downloadUrl =
    typeof node.downloadUrl === 'string' ? node.downloadUrl.trim() : '';

  if (!Number.isFinite(versionCode) || !version) return null;

  return {
    enabled,
    version,
    versionCode,
    title:
      typeof node.title === 'string' && node.title.trim()
        ? node.title.trim()
        : 'Update Available',
    message:
      typeof node.message === 'string' && node.message.trim()
        ? node.message.trim()
        : `Paprivo v${version} is available.`,
    changelog: asStringArray(node.changelog ?? node.items ?? node.notes),
    downloadUrl:
      downloadUrl || 'https://github.com/iabhii28/Paprivo/releases/latest',
    mandatory: node.mandatory === true,
    showNotNow: node.showNotNow !== false,
  };
}

export async function checkForRemoteUpdate(
  url: string,
  currentVersionCode: number
): Promise<UpdateCheckResult> {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return { status: 'error' };
    const data: unknown = await response.json();
    const info = normalizeUpdatePayload(data);
    if (!info) return { status: 'error' };
    if (info.enabled && info.versionCode > currentVersionCode) {
      return { status: 'update_available', update: info };
    }
    return { status: 'up_to_date' };
  } catch {
    return { status: 'error' };
  }
}

function normalizeRelease(raw: unknown): ChangelogRelease | null {
  if (!raw || typeof raw !== 'object') return null;
  const node = raw as Record<string, unknown>;
  const version =
    typeof node.version === 'string'
      ? node.version.trim()
      : typeof node.versionName === 'string'
        ? node.versionName.trim()
        : '';
  const items = asStringArray(
    node.items ?? node.changelog ?? node.changes ?? node.notes
  );
  if (!version && items.length === 0) return null;

  return {
    version: version || 'Latest',
    date:
      typeof node.date === 'string'
        ? node.date.trim()
        : typeof node.releaseDate === 'string'
          ? node.releaseDate.trim()
          : '',
    title:
      typeof node.title === 'string' && node.title.trim()
        ? node.title.trim()
        : typeof node.summary === 'string' && node.summary.trim()
          ? node.summary.trim()
          : 'Release Notes',
    items,
  };
}

export async function fetchRemoteChangelog(
  url: string
): Promise<ChangelogRelease[] | null> {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return null;
    const data: unknown = await response.json();

    if (Array.isArray(data)) {
      const releases = data
        .map(normalizeRelease)
        .filter((r): r is ChangelogRelease => r !== null);
      return releases.length > 0 ? releases : null;
    }

    if (data && typeof data === 'object') {
      const root = data as Record<string, unknown>;
      const listCandidate =
        root.releases ?? root.builds ?? root.history ?? root.versions;
      if (Array.isArray(listCandidate)) {
        const releases = listCandidate
          .map(normalizeRelease)
          .filter((r): r is ChangelogRelease => r !== null);
        return releases.length > 0 ? releases : null;
      }

      const nested =
        root.update && typeof root.update === 'object' ? root.update : root;
      const single = normalizeRelease(nested);
      if (single) return [single];
    }

    return null;
  } catch {
    return null;
  }
}
