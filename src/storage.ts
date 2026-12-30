// What the app remembers on this device. Storage can be full, blocked or hold old or broken data,
// so reading falls back to nothing and writing fails quietly: the app keeps working either way.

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

export function save(name: string, version: number, value: unknown): void {
  try {
    localStorage.setItem(storageKey(name, version), JSON.stringify(value));
  } catch {
    // Not remembered; the value still applies while the app is open.
  }
}
