/** Where the scripts are read from. The web page swaps this for src/web/texts.ts, since a browser has no files. */
import { readFileSync } from 'node:fs';

/** The text of a script, such as `drivein/talk`. */
export const text = (path: string): string => {
  const [show, file] = path.split('/');
  return readFileSync(new URL(`./${show}/script/${file}.txt`, import.meta.url), 'utf8');
};
