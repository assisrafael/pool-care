// What the app remembers on this device. Storage can be full, blocked or hold old or broken data,
// so reading falls back to nothing and writing fails quietly: the app keeps working either way.

export const newId = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

/** Raise `version` when the shape of a saved value changes: older data is then ignored. */
function storageKey(name: string, version: number): string {
  return `pool-care:${name}:v${version}`;
}

export function load<T>(
  name: string,
  version: number,
  isValid: (value: unknown) => value is T,
): T | undefined {
  try {
    const text = localStorage.getItem(storageKey(name, version));
    if (text === null) return undefined;
    const value: unknown = JSON.parse(text);
    return isValid(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

export function remove(name: string, version: number): void {
  try {
    localStorage.removeItem(storageKey(name, version));
  } catch {
    // Storage that cannot be written to holds nothing to remove.
  }
}

/** False when storage refused it. */
export function save(name: string, version: number, value: unknown): boolean {
  try {
    localStorage.setItem(storageKey(name, version), JSON.stringify(value));
    return true;
  } catch {
    // Not remembered; the value still applies while the app is open.
    return false;
  }
}

/** The names that have a value saved in this version. */
export function savedNames(version: number): string[] {
  const [prefix, suffix] = storageKey('\n', version).split('\n') as [string, string];
  try {
    return Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index)!)
      .filter((key) => key.startsWith(prefix) && key.endsWith(suffix))
      .map((key) => key.slice(prefix.length, -suffix.length));
  } catch {
    return [];
  }
}

/**
 * Replaces several saved values together; one that is `undefined` is removed. All or nothing: when
 * storage refuses, the values from before are put back and the answer is false.
 */
export function replaceAll(
  entries: readonly { name: string; version: number; value: unknown }[],
): boolean {
  const keys = entries.map(({ name, version }) => storageKey(name, version));
  const write = (values: (string | null)[]) => {
    // All removed first, so that the old values leave their room to the new ones.
    keys.forEach((key) => localStorage.removeItem(key));
    values.forEach((text, index) => {
      if (text !== null) localStorage.setItem(keys[index]!, text);
    });
  };
  let before: (string | null)[] | undefined;
  try {
    before = keys.map((key) => localStorage.getItem(key));
    write(entries.map(({ value }) => (value === undefined ? null : JSON.stringify(value))));
    return true;
  } catch {
    try {
      if (before) write(before);
    } catch {
      // Storage that cannot be written to was not changed.
    }
    return false;
  }
}
