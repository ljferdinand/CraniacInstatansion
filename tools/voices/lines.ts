/** What there is to record for a game, and what of it has been recorded. */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { recast } from '../../src/cast/cast.ts';
import { showOf } from '../../src/content/shows.ts';
import { spokenLines } from '../../src/format/spoken.ts';
import { takeName } from '../../src/format/takes.ts';
import type { Game } from '../../src/format/types.ts';
import { assemble, plan } from '../../src/generator/generate.ts';

/** Enough nights for nearly every line with nearly every name in it. */
const NIGHTS = 300;
export const KINDS = /\.(wav|mp3|flac|ogg|m4a|aif|aiff)$/i;

export interface Line {
  who: string;
  /** Only heard on nights with certain names or clothes in them. */
  named: boolean;
  /** What is shown, and so heard, at a time. A page without a name has nothing to say. */
  pages: { name: string; text: string }[];
}

const sheets = (id: string) => `build/sheets/${id}`;
export const recordings = (id: string) => `recordings/${id}`;
/** A page with only *stage noises* on it isn't for a voice. record.py has the same rule. */
export const sayable = (text: string) => /[a-z\d]/i.test(text.replace(/\*[^*]*\*/g, ' '));

/** Works out every line, which takes half a minute, and writes them down: for people by character, and for the other tools all together. */
export function sheet(id: string, folder = recordings(id)): void {
  const { scenario } = showOf(id)!;
  const all = new Map<string, Line & { nights: number[] }>();
  const keep = (night: Game, n: number, named: boolean) => {
    for (const { who, pages } of spokenLines(night)) {
      const key = `${who}: ${pages.join('|')}`;
      if (pages.some((p) => p.includes('{'))) continue;
      if (all.has(key)) {
        if (named) all.get(key)!.nights.push(n);
        continue;
      }
      all.set(key, { nights: named ? [n] : [], who, named, pages: pages.map((p) => ({ name: p && takeName(p), text: p.replace(/\s+/g, ' ').trim() })) });
    }
  };
  const nights = Array.from({ length: NIGHTS }, (_, i) => [`VOICE${i}`, assemble(scenario, plan(scenario, `VOICE${i}`, 0))] as const);
  nights.forEach(([, night], n) => keep(night, n, false));
  nights.forEach(([seed, night], n) => keep(recast(night, seed), n, true));

  const out = sheets(id);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const list = [...all.values()];
  writeFileSync(`${out}/lines.json`, JSON.stringify(list.map(({ nights, ...line }) => line)));
  // Most nights' lines come first, then those of the same nights together, so that a night needs few files.
  const order = new Map<string, string>();
  for (const { who, nights, pages } of list) for (const { name } of pages) if (name) order.set(`${who}/${name}`, nights.length * 2 > NIGHTS ? '' : nights.map((n) => String(n).padStart(3, '0')).join() || '~');
  writeFileSync(`${out}/order.json`, JSON.stringify([...order].map(([key, rank]) => `${rank} ${key}`).sort().map((s) => s.slice(s.indexOf(' ') + 1))));
  const done = recorded(id, folder);
  for (const who of new Set(list.map((l) => l.who))) {
    const said = new Map(list.filter((l) => l.who === who).flatMap((l) => l.pages.filter((p) => p.name && sayable(p.text)).map((p) => [p.name, p.text])));
    writeFileSync(`${out}/${who}.txt`, [...said].map(([name, text]) => `${text}\n    ${name}\n`).join('\n'));
    console.log(`${who}: ${said.size} recordings, ${[...said.keys()].filter((name) => done.has(`${who}/${name}`)).length} done`);
  }
  console.log(`Wrote ${out}`);
}

/** As the last sheet has them. */
export const linesOf = (id: string) => JSON.parse(readFileSync(`${sheets(id)}/lines.json`, 'utf8')) as Line[];
/** Every page somebody says, as character/name, in the order that suits a night. */
export const orderOf = (id: string) => JSON.parse(readFileSync(`${sheets(id)}/order.json`, 'utf8')) as string[];

/** Every recording there is, by character/name, whether anybody still says it or not. */
export function recorded(id: string, folder = recordings(id)): Map<string, string> {
  if (!existsSync(folder)) return new Map();
  return new Map(readdirSync(folder, { withFileTypes: true }).filter((d) => d.isDirectory())
    .flatMap(({ name: who }) => readdirSync(`${folder}/${who}`).filter((f) => KINDS.test(f)).sort().map((f) => [`${who}/${f.replace(KINDS, '')}`, `${folder}/${who}/${f}`] as const)));
}

/** Lines that are still to be recorded, at least in part. */
export function missing(id: string): Line[] {
  const done = recorded(id);
  return linesOf(id).filter(({ who, pages }) => pages.some((p) => p.name && sayable(p.text) && !done.has(`${who}/${p.name}`)));
}
