/** Exports a built game to ScummVM: build/<scenario>.game.json becomes build/scummvm/. `npm run build:scumm -- dredge` does another than the Drive-In. */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Game } from '../src/format/types.ts';
import { lexicon } from '../src/content/lexicon.ts';
import { exportScumm } from '../src/scumm/export.ts';

const args = process.argv.slice(2);
const babble = args.includes('babble');
const game = JSON.parse(readFileSync(`build/${args.find((a) => a !== 'babble') ?? 'drivein'}.game.json`, 'utf8')) as Game;
const work = resolve('build/scummc-src');
const out = resolve('build/scummvm');
rmSync(work, { recursive: true, force: true });
rmSync(out, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
mkdirSync(out, { recursive: true });

const { files, costumes } = exportScumm(game, babble ? {} : { lexicon });
for (const [name, data] of files) writeFileSync(`${work}/${name}`, data);

const run = (tool: string, ...args: string[]) => {
  try {
    execFileSync(resolve('vendor/bin', tool), args, { cwd: work, stdio: 'pipe', encoding: 'utf8' });
  } catch (e) {
    const { stdout, stderr, message } = e as { stdout?: string; stderr?: string; message: string };
    console.error(`${tool} failed.${stdout ?? ''}${stderr ?? ''}` || message);
    console.error('If the tool is missing, run: npm run scummc');
    process.exit(1);
  }
};
for (const c of costumes) run('cost', '-o', `${c}.cost`, `${c}.scost`);
run('scc', '-o', 'game.roobj', '-V', '6', '-I', resolve('vendor/scummc/include'), '-I', work, '-R', work, 'game.scc');
// ScummVM only opens version 6 games it knows by filename, and checks this one's key.
run('sld', '-o', 'tentacle', '-key', '0x69', 'game.roobj');
for (const ext of babble ? ['000', '001'] : ['000', '001', 'sou']) copyFileSync(`${work}/tentacle.${ext}`, `${out}/TENTACLE.${ext.toUpperCase()}`);
writeFileSync(`${out}/README.txt`, `${game.title}

To play: open ScummVM, choose Add Game, and pick this folder.
ScummVM will call it "Day of the Tentacle" because it only recognizes
version 6 games by filename. Rename it in Game Options if you like.

Left click does the highlighted verb. Right click is "What is".
The period key skips a line of speech.
${babble ? '' : `
Characters speak out loud, and ScummVM hides the words they say unless you ask
for them. Press Ctrl+T in the game until it says "Speech and Subtitles", or
choose Both in Game Options, Audio, before you start.
`}`);
console.log(`Wrote ${out}`);
