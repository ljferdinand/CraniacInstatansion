/** Stands in for src/content/texts.ts on the web page: the scripts are built into the page, and whoever plays can put their own in place of any. */
declare const SCRIPTS: Record<string, string>;

const keyOf = (path: string) => `craniac:script:${path}`;
/**
 * Set while the page starts, and wiped once it has. If it's still there, the last start went wrong, and everybody's own scripts sit out until
 * they're looked at.
 */
const STARTING = 'craniac:script';
const get = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
/** Says whether it worked. Some browsers keep nothing for some pages. */
const set = (key: string, value: string | null): boolean => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return localStorage.getItem(key) === value;
  } catch {
    return false;
  }
};

/** The script that came with the page. */
export const original = (path: string): string => SCRIPTS[path];
export const own = (path: string): string | null => get(keyOf(path));
export const keep = (path: string, source: string | null): boolean => set(keyOf(path), source);
export const paths = (): string[] => Object.keys(SCRIPTS);

export const sittingOut = get(STARTING) !== null;
if (paths().some((p) => own(p) !== null)) set(STARTING, 'starting');
/** Whether the next start should do without anybody's own scripts. */
export const sitOut = (out: boolean): boolean => set(STARTING, out ? 'out' : null);

export const text = (path: string): string => (sittingOut ? null : own(path)) ?? original(path);
