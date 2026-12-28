/** Bundles the game and the cast sheet, each into one page that runs anywhere, even straight from disk. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { type Plugin, build } from 'esbuild';
import { scenario } from '../src/content/drivein/catalog/index.ts';
import { FILES } from '../src/content/scripts.ts';
import { shows } from '../src/content/shows.ts';
import { text } from '../src/content/texts.ts';
import { stopOnMistakes } from './check-scripts.ts';

stopOnMistakes();

/** A page has no files to read, so it brings its scripts along. */
const scripts = Object.fromEntries(shows.flatMap(({ scenario: { base } }) => Object.keys(FILES).map((f) => [`${base.id}/${f}`, text(`${base.id}/${f}`)])));
const texts: Plugin = { name: 'texts', setup: (b) => void b.onResolve({ filter: /^\.\/texts\.ts$/ }, () => ({ path: resolve('src/web/texts.ts') })) };

/** Put a script and the data it expects as constants into its page. */
async function page(name: string, out: string, constants: Record<string, unknown>): Promise<void> {
  const { outputFiles } = await build({
    entryPoints: [`src/web/${name}.ts`], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', plugins: [texts],
  });
  // "<" can't appear raw inside a script tag's JSON, in case a line of dialog ever spells a closing tag.
  const data = Object.entries(constants).map(([key, value]) => `const ${key}=${JSON.stringify(value).replaceAll('<', '\\u003c')};\n`);
  const script = data.join('') + outputFiles[0].text.replaceAll('</script', '<\\/script');
  mkdirSync('build/web', { recursive: true });
  writeFileSync(`build/web/${out}`, readFileSync(`src/web/${name === 'main' ? 'index' : name}.html`, 'utf8').replace('/*SCRIPT*/', () => script));
  console.log(`Wrote build/web/${out}`);
}

await page('main', 'index.html', { SCRIPTS: scripts });
await page('cast', 'cast.html', { BACKDROP: scenario.base.rooms[0].image.slice(0, 132).map((row) => row.slice(580, 820)) });
