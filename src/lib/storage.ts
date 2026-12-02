import type { UwuBackupPayload } from '../types/app';

export const STORAGE_KEYS = {
  ACTIVE_TOOL: 'uwu:active-tool:v1',
  SIDEBAR_COLLAPSED: 'uwu:sidebar-collapsed:v1',
  SLIDES_STATE: 'uwu:tool:slides:v1',
  SCREENSHOT_SETTINGS: 'uwu:tool:screenshot:v1',
  OPTIMIZER_SETTINGS: 'uwu:tool:optimizer:v1',
  CODE_CARD_STATE: 'uwu:tool:code-card:v1',
  SVG_STUDIO_STATE: 'uwu:tool:svg-studio:v1',
  VIDEO_LOOP_SETTINGS: 'uwu:tool:video-loop:v1',
} as const;

export function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export function downloadUwuBackup(payload: UwuBackupPayload): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `backup-${stamp}.uwu.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function parseUwuBackup(rawText: string): UwuBackupPayload {
  const parsed: unknown = JSON.parse(rawText);
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('app' in parsed) ||
    (parsed as { app?: unknown }).app !== 'uwu' ||
    !('version' in parsed) ||
    (parsed as { version?: unknown }).version !== 1 ||
    !('tools' in parsed) ||
    typeof (parsed as { tools?: unknown }).tools !== 'object' ||
    (parsed as { tools?: unknown }).tools === null
  ) {
    throw new Error('Invalid .uwu.json backup file format');
  }
  return parsed as UwuBackupPayload;
}
