// The backup file: everything the owner has saved, as one JSON text. What belongs to this device
// alone, such as the dismissed install banner, is left out.
import { loadPicks, isPicks } from './guide.storage.ts';
import { isTest, loadHistory } from './history.storage.ts';
import { isLanguage } from './i18n.tsx';
import { isPool, loadPool } from './pool.storage.ts';
import { loadChoices } from './products.storage.ts';
import { load, replaceAll } from './storage.ts';
import { isTheme } from './theme.tsx';
import { isTreatment, loadTreatment } from './treatment.storage.ts';

const APP = 'pool-care';
/** Raise it when the file changes shape, such as when a saved value gets a new version. */
const FILE_VERSION = 1;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * What the file holds, under the names it is saved with. `read` gives the value to put in the file,
 * and `isValid` is the check made when the app loads it.
 */
const parts: Record<
  string,
  { version: number; read: () => unknown; isValid: (value: unknown) => boolean }
> = {
  pool: { version: 1, read: loadPool, isValid: isPool },
  // A product the app no longer has is left out on load, so it does not spoil the file.
  products: { version: 1, read: loadChoices, isValid: isRecord },
  'guide-picks': { version: 1, read: loadPicks, isValid: isPicks },
  language: { version: 1, read: () => load('language', 1, isLanguage), isValid: isLanguage },
  theme: { version: 1, read: () => load('theme', 1, isTheme), isValid: isTheme },
  history: {
    version: 1,
    read: loadHistory,
    isValid: (value) => Array.isArray(value) && value.every(isTest),
  },
  treatment: { version: 1, read: loadTreatment, isValid: isTreatment },
};

/** The text of a backup file of what is saved now. */
export function backupText(): string {
  // A value that is not there is left out by `stringify`.
  const data = Object.fromEntries(Object.entries(parts).map(([name, { read }]) => [name, read()]));
  return JSON.stringify({ app: APP, version: FILE_VERSION, data });
}

export type Backup = Record<string, unknown>;

/**
 * The data of a backup file. `'invalid'` when the text is damaged or not from this app, and
 * `'version'` when it is from this app in a form that is not known.
 */
export function readBackup(text: string): Backup | 'invalid' | 'version' {
  try {
    const file: unknown = JSON.parse(text);
    if (!isRecord(file) || file.app !== APP) return 'invalid';
    if (file.version !== FILE_VERSION) return 'version';
    const { data } = file;
    if (!isRecord(data)) return 'invalid';
    const valid = Object.entries(data).every(
      ([name, value]) => Object.hasOwn(parts, name) && parts[name]!.isValid(value),
    );
    return valid ? data : 'invalid';
  } catch {
    return 'invalid';
  }
}

/** Replaces all the saved data with that of the file. False when it could not be stored. */
export function restoreBackup(data: Backup): boolean {
  return replaceAll(
    Object.entries(parts).map(([name, { version }]) => ({ name, version, value: data[name] })),
  );
}
