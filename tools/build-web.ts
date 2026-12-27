/** Bundles the game and the cast sheet, each into one page that runs anywhere, even straight from disk. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import type { Game } from '../src/format/types.ts';

const { game, originals } = JSON.parse(readFileSync('build/drivein.night.json', 'utf8')) as { game: Game; originals: unknown };

/** Put a script and the data it expects as constants into its page. */
async function page(name: string, out: string, constants: Record<string, unknown>): Promise<void> {
  const { outputFiles } = await build({
    entryPoints: [`src/web/${name}.ts`], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022',
  });
  // "<" can't appear raw inside a script tag's JSON, in case a line of dialog ever spells a closing tag.
  const data = Object.entries(constants).map(([key, value]) => `const ${key}=${JSON.stringify(value).replaceAll('<', '\\u003c')};\n`);
  const script = data.join('') + outputFiles[0].text;
  mkdirSync('build/web', { recursive: true });
  writeFileSync(`build/web/${out}`, readFileSync(`src/web/${name === 'main' ? 'index' : name}.html`, 'utf8').replace('/*SCRIPT*/', () => script));
  console.log(`Wrote build/web/${out}`);
}

await page('main', 'index.html', { GAME: game, ORIGINALS: originals });
await page('cast', 'cast.html', { BACKDROP: game.rooms[0].image.slice(0, 132).map((row) => row.slice(580, 820)) });
