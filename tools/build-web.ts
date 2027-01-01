/** Bundles the game and the cast sheet, each into one page that runs anywhere, even straight from disk. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { type Plugin, build } from 'esbuild';
import { FILES } from '../src/content/scripts.ts';
import { shows } from '../src/content/shows.ts';
import { text } from '../src/content/texts.ts';
import { stopOnMistakes } from './check-scripts.ts';

stopOnMistakes();

/** A page has no files to read, so it brings its scripts along. */
const scripts = Object.fromEntries(shows.flatMap(({ scenario: { base } }) => Object.keys(FILES).map((f) => [`${base.id}/${f}`, text(`${base.id}/${f}`)])));
const texts: Plugin = { name: 'texts', setup: (b) => void b.onResolve({ filter: /^\.\/texts\.ts$/ }, () => ({ path: resolve('src/web/texts.ts') })) };
/** Title screens, and everything in Chiaroscuro, take a moment to paint and never change, so the page brings them along finished. */
const painted = /src[\\/]content[\\/](\w+[\\/]rooms[\\/]title|chiaroscuro[\\/](rooms[\\/](?!stone)\w+|sprites|catalog[\\/]pictures))\.ts$/;
const paintings: Plugin = {
  name: 'paintings',
  setup: (b) => void b.onLoad({ filter: /src[\\/]content[\\/].*\.ts$/ }, async ({ path }) => {
    if (!painted.test(path)) return undefined;
    // Canvases are for painting one picture on top of another. That's done by now, and they can't be written out.
    const pictures = Object.entries(await import(pathToFileURL(path).href)).filter(([name]) => name !== 'canvases');
    return { contents: pictures.map(([name, picture]) => `export const ${name} = ${JSON.stringify(picture)};`).join('\n'), loader: 'js' };
  }),
};
/** A script for a thread of its own travels as text, already bundled. */
const workers: Plugin = {
  name: 'workers',
  setup: (b) => {
    b.onResolve({ filter: /\.worker$/ }, ({ path, resolveDir }) => ({ path: resolve(resolveDir, `${path}.ts`), namespace: 'worker' }));
    b.onLoad({ filter: /.*/, namespace: 'worker' }, async ({ path }) => ({ contents: (await build({ entryPoints: [path], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022' })).outputFiles[0].text, loader: 'text' }));
  },
};

/** Put a script and the data it expects as constants into its page. */
async function page(name: string, out: string, constants: Record<string, unknown>, notice = ''): Promise<void> {
  const { outputFiles } = await build({
    entryPoints: [`src/web/${name}.ts`], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', plugins: [texts, paintings, workers], loader: { '.woff2': 'dataurl' }, legalComments: 'none',
  });
  // "<" can't appear raw inside a script tag's JSON, in case a line of dialog ever spells a closing tag.
  const data = Object.entries(constants).map(([key, value]) => `const ${key}=${JSON.stringify(value).replaceAll('<', '\\u003c')};\n`);
  const script = notice + data.join('') + outputFiles[0].text.replaceAll('</script', '<\\/script');
  mkdirSync('build/web', { recursive: true });
  writeFileSync(`build/web/${out}`, readFileSync(`src/web/${name === 'main' ? 'index' : name}.html`, 'utf8').replace('/*SCRIPT*/', () => script));
  console.log(`Wrote build/web/${out}`);
}

/** The license notices of what goes into the page. Minifying drops them, so they're put back in front. */
const notices = [
  readFileSync('node_modules/three/LICENSE', 'utf8'),
  'The font Creepster:\n' + readFileSync('node_modules/@fontsource/creepster/LICENSE', 'utf8'),
  ...['jersey-10', 'jersey-15', 'tiny5', 'oleo-script', 'new-rocker', 'piedra', 'uncial-antiqua', 'black-ops-one', 'cinzel-decorative'].map((f) => `The font ${f}:\n${readFileSync(`node_modules/@fontsource/${f}/LICENSE`, 'utf8')}`),
  'The motion of people in the remastered games comes from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.\n',
  'The font Special Elite, by Astigmatic, is under the Apache License, Version 2.0: http://www.apache.org/licenses/LICENSE-2.0\n',
].join('\n').replaceAll('*/', '* /').replaceAll('<', '(').replaceAll('>', ')');
await page('main', 'index.html', { SCRIPTS: scripts }, `/*\n${notices}*/\n`);
/** Which room the cast sheet shows behind the kids, and from where. The first room, if a scenario isn't named here. */
const views: Record<string, [room: string, x: number]> = { dredge: ['porch', 128], drivein: ['lot', 580], lowtide: ['pier', 160], station: ['mess', 180], afraid: ['barn', 70] };
const backdrops = shows.map(({ scenario: { base } }) => {
  const [id, x] = views[base.id] ?? [base.rooms[0].id, 0];
  const room = base.rooms.find((r) => r.id === id) ?? base.rooms[0];
  return [base.id, room.image.slice(0, 132).map((row) => row.slice(x, x + 240))];
});
await page('cast', 'cast.html', { BACKDROPS: Object.fromEntries(backdrops), TITLES: Object.fromEntries(shows.map(({ scenario: { base } }) => [base.id, base.title])) });
