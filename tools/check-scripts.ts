/**
 * Reads the scripts and lists everything that's wrong with them, by file and line: npm run check:scripts
 * The builds do the quick half of this first, and stop if there is anything. Name a scenario to have only its nights looked at, which is quicker.
 */
import { recast } from '../src/cast/cast.ts';
import { FILES, type File } from '../src/content/scripts.ts';
import { shows } from '../src/content/shows.ts';
import { text } from '../src/content/texts.ts';
import { validate } from '../src/format/validate.ts';
import { assemble, plan } from '../src/generator/generate.ts';
import { check } from '../src/script/check.ts';
import { mistakes, told } from '../src/script/use.ts';

const scripts = shows.flatMap(({ scenario }) => (Object.keys(FILES) as File[]).map((file) => {
  const id = scenario.base.id;
  return { scenario, path: `src/content/${id}/script/${file}.txt`, source: text(`${id}/${file}`) };
}));

/** What can be told from the scripts alone. */
export const found = (): string[] => [...new Set([...mistakes(), ...scripts.flatMap(({ scenario, path, source }) => check(scenario, path, source, source).map((m) => told(path, m)))])];

/** For a build: there's no point in going on with a script that has gaps. */
export function stopOnMistakes(): void {
  const all = found();
  if (!all.length) return;
  console.error(all.join('\n'));
  process.exit(1);
}

/** Whatever is left turns up once enough nights are put together. Finds the line it's about by the blank it mentions. */
function onNights(only?: string): string[] {
  const all = new Set<string>();
  for (const { scenario } of shows) {
    if (only && scenario.base.id !== only) continue;
    for (let i = 0; i < 100; i++) {
      const seed = `S${i}`;
      try {
        for (const error of validate(recast(assemble(scenario, plan(scenario, seed)), seed))) all.add(error);
      } catch (e) {
        all.add((e as Error).message);
      }
    }
  }
  return [...all].map((error) => {
    const blank = /\{\w+\.\w+\}/.exec(error)?.[0] ?? /No word "(\w+)"/.exec(error)?.[1];
    const places = blank ? scripts.flatMap(({ path, source }) => source.split('\n').flatMap((line, i) => (line.includes(blank) ? [`${path}, line ${i + 1}`] : []))) : [];
    return `${error}${places.length ? `\n  ${blank} is in ${places.join('; ')}` : ''}`;
  });
}

if (process.argv[1] === import.meta.filename) {
  const all = found();
  if (!all.length) all.push(...onNights(process.argv[2]));
  if (all.length) {
    console.error(all.join('\n'));
    process.exit(1);
  }
  console.log(`Nothing wrong with the ${scripts.length} scripts. Run npm run build:words too, in case there are new words to pronounce.`);
}
