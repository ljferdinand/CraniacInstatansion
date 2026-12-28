/**
 * Looks up how to say every word written anywhere in src/content and src/cast, scripts included, and writes them to src/content/words.json.
 * Run it after writing new lines: npm run build:words. Words the dictionary doesn't have are listed, to be spelled out in src/content/lexicon.ts.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dictionary } from 'cmu-pronouncing-dictionary';
import { lookUp, wordsIn } from '../src/core/phonetics.ts';
import { lexicon, spelled } from '../src/content/lexicon.ts';
import { shows } from '../src/content/shows.ts';
import { recast } from '../src/cast/cast.ts';
import { spoken } from '../src/format/spoken.ts';
import { plain } from '../src/script/parse.ts';
import { assemble, plan } from '../src/generator/generate.ts';

const files = (end: string) => ['src/content', 'src/cast'].flatMap((dir) => readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith(end)).map((f) => readFileSync(`${dir}/${f}`, 'utf8')));
/** Everything between quotes, which is more than anybody says, and in return leaves nothing out. */
const quotes = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
const written = [
  ...files('.ts').flatMap((f) => [...f.matchAll(quotes)].map((m) => (m[1] ?? m[2] ?? m[3]).replace(/\\(.)/g, '$1'))),
  // The scripts have no quotes around what's said, and every word in them counts.
  ...files('.txt').map(plain),
];
const numbers = '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 30 40 50 60 70 80 90 100 1000';

const words = new Set([...written, numbers].flatMap(wordsIn).flatMap(({ word }) => (word.endsWith("'s") ? [word, word.slice(0, -2)] : [word])));
const known = [...words].filter((w) => Object.hasOwn(dictionary, w) && !Object.hasOwn(spelled, w)).sort();
writeFileSync('src/content/words.json', `${JSON.stringify(Object.fromEntries(known.map((w) => [w, dictionary[w]])), null, 1)}\n`);
console.log(`Wrote src/content/words.json, with ${known.length} words`);

const found = { ...lexicon, ...Object.fromEntries(known.map((w) => [w, dictionary[w]])), ...spelled };
// Enough nights to deal everything there is several times over.
const nights = shows.flatMap(({ scenario }) => Array.from({ length: 40 }, (_, i) => recast(assemble(scenario, plan(scenario, `WORDS${i}`, 0)), `WORDS${i}`)));
const missing = new Set(nights.flatMap(spoken).flatMap(({ text }) => wordsIn(text)).map(({ word }) => word).filter((w) => !lookUp(w, found)));
if (missing.size) console.log(`Spell these out in src/content/lexicon.ts: ${[...missing].sort().join(', ')}`);
