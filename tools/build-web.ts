/** Bundles the player and a game into one page that runs anywhere, even straight from disk. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const game = readFileSync('build/drivein.game.json', 'utf8');
const { outputFiles } = await build({
  entryPoints: ['src/web/main.ts'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022',
});
// "<" can't appear raw inside a script tag's JSON, in case a line of dialog ever spells a closing tag.
const script = `const GAME=${game.replaceAll('<', '\\u003c')};\n${outputFiles[0].text}`;
mkdirSync('build/web', { recursive: true });
writeFileSync('build/web/index.html', readFileSync('src/web/index.html', 'utf8').replace('/*SCRIPT*/', () => script));
console.log('Wrote build/web/index.html');
