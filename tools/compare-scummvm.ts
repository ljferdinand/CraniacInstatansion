/**
 * Plays the same clicks in our player and in ScummVM. Checks every page of speech, and
 * compares every pixel of the screen once things settle after each click. Needs scummvm, Xvfb, xdotool and ImageMagick's import, plus a finished build.
 *
 *   npm run compare                 wins the night
 *   npm run compare -- reelSeven    plays one of its other endings, or one way to ruin it
 *   npm run compare -- smallTalk    goes round talking to everybody
 *
 * Set COMPARE_GAME=dredge for another scenario than the Drive-In.
 *
 * Several can run at once, each with a COMPARE_DISPLAY of its own.
 */
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import type { Game } from '../src/format/types.ts';
import { PALETTE, ROOM_TOP, SCREEN_H, SCREEN_W } from '../src/format/screen.ts';
import { World } from '../src/core/world.ts';
import { drawText, render } from '../src/core/render.ts';
import { play, settle } from '../src/core/autoplay.ts';
import type { Move } from '../src/core/solver.ts';

const name = process.env.COMPARE_GAME ?? 'drivein';
const game = JSON.parse(readFileSync(`build/${name}.game.json`, 'utf8')) as Game;
const routes = JSON.parse(readFileSync(`build/${name}.moves.json`, 'utf8')) as Record<string, Move[]>;
const route = process.argv[2] ?? 'theEnd';
if (!routes[route]) throw new Error(`This night has: ${Object.keys(routes).join(', ')}`);
const world = new World(game);
settle(world);
const start = { x: 160, y: 100 };
world.moveMouse(start.x, start.y);
/** The speech area as it should look for each page spoken since last time. */
const speech = () => world.transcript.splice(0).map(({ text, color }) => {
  const area = new Uint8Array(SCREEN_W * ROOM_TOP);
  drawText(area, text, 0, 0, color);
  return { text, area };
});
const shots = [{ click: start, what: 'opening', frame: render(world), pages: speech() }];
for (const move of routes[route]) play(world, move, (click, what) => shots.push({ click, what, frame: render(world), pages: speech() }));

const out = `build/compare/${route}`;
const scale = 2;
const display = process.env.COMPARE_DISPLAY ?? ':47';
const home = mkdtempSync(join(tmpdir(), 'compare-'));
const env = {
  ...process.env, DISPLAY: display, HOME: home, XDG_RUNTIME_DIR: home, SDL_AUDIODRIVER: 'dummy',
  PATH: `${process.env.PATH}:/usr/games`,
};
const run = (cmd: string, ...args: string[]) => execFileSync(cmd, args, { env, maxBuffer: 1 << 26 });
const screen = `${SCREEN_W * scale}x${SCREEN_H * scale}`;
const xvfb = spawn('Xvfb', [display, '-screen', '0', '1280x960x24'], { stdio: 'ignore' });
await sleep(1000);
const scummvm = spawn('scummvm', [
  `--path=${resolve('build/scummvm')}`, '--auto-detect', '--no-fullscreen', '--gfx-mode=opengl',
  `--window-size=${screen.replace('x', ',')}`, '--no-aspect-ratio', '--subtitles',
], { env, stdio: 'ignore' });

/** How many pixels differ, from the top of the screen to the end of the given frame. White is a shade darker in ScummVM, so allow a little. */
function difference(frame: Uint8Array, rgb: Buffer): number {
  let n = 0;
  for (let y = 0; y < frame.length / SCREEN_W; y++) {
    for (let x = 0; x < SCREEN_W; x++) {
      const at = (y * scale * SCREEN_W * scale + x * scale) * 3;
      const want = PALETTE[frame[y * SCREEN_W + x]];
      if (want.some((c, i) => Math.abs(c - rgb[at + i]) > 4)) n++;
    }
  }
  return n;
}
/** Where the game's picture sits on the display, once its window has opened. ScummVM centers it with black bars. */
async function findWindow(): Promise<{ x: number; y: number }> {
  for (let i = 0; i < 40; i++) {
    await sleep(250);
    try {
      const id = run('xdotool', 'search', '--name', 'Tentacle').toString().trim().split('\n')[0];
      const geometry = run('xdotool', 'getwindowgeometry', '--shell', id).toString();
      const read = (key: string) => Number(new RegExp(`^${key}=(\\d+)`, 'm').exec(geometry)![1]);
      const spare = read('HEIGHT') - SCREEN_H * scale;
      if (read('WIDTH') === SCREEN_W * scale && spare >= 0) return { x: read('X'), y: read('Y') + spare / 2 };
    } catch {
      // Not open yet.
    }
  }
  throw new Error('ScummVM did not open the game at the expected size');
}
const ppm = (rgb: Buffer, w: number, h: number) => Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`), rgb]);

/** Milliseconds to wait for a click to play out. The longest ending takes half of it. */
const PATIENCE = 60_000;

let failures = 0;
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
try {
  const at = await findWindow();
  const grab = () => run('import', '-window', 'root', '-crop', `${screen}+${at.x}+${at.y}`, '-depth', '8', 'rgb:-');
  for (const [i, { click, what, frame, pages }] of shots.entries()) {
    run('xdotool', 'mousemove', String(at.x + click.x * scale), String(at.y + click.y * scale));
    if (i) {
      // Give the sentence line a frame to notice the pointer before clicking.
      await sleep(150);
      run('xdotool', 'mousedown', '1');
      await sleep(80);
      run('xdotool', 'mouseup', '1');
    }
    let best = Infinity;
    let rgb: Buffer = Buffer.alloc(0);
    for (const end = Date.now() + PATIENCE; best && Date.now() < end; ) {
      // The game may not have been listening yet when the pointer was put in place, so keep nudging it until the opening is over.
      if (!i) run('xdotool', 'mousemove_relative', '--sync', '--', '2', '0', 'mousemove_relative', '--sync', '--', '-2', '0');
      await sleep(50);
      rgb = grab();
      if (pages.length && !difference(pages[0].area, rgb)) {
        pages.shift();
        // Move on to the next page, except for the last line of an ending, which stays up.
        if (pages.length || i < shots.length - 1 || !world.state.ended) run('xdotool', 'key', 'period');
      }
      if (!pages.length) best = Math.min(best, difference(frame, rgb));
    }
    if (pages.length) console.log(`Never saw: ${pages[0].text}`);
    const name = `${String(i).padStart(2, '0')}-${what.replaceAll(' ', '-')}`;
    writeFileSync(`${out}/${name}-scummvm.ppm`, ppm(rgb, SCREEN_W * scale, SCREEN_H * scale));
    const ours = Buffer.alloc(frame.length * 3);
    frame.forEach((c, j) => ours.set(PALETTE[c], j * 3));
    writeFileSync(`${out}/${name}-browser.ppm`, ppm(ours, SCREEN_W, SCREEN_H));
    console.log(`${best ? 'DIFFERENT' : 'same     '} ${name}${best && best < Infinity ? ` (${best} pixels)` : ''}`);
    if (best && ++failures >= Number(process.env.COMPARE_STOP ?? 3)) break;
  }
} finally {
  scummvm.kill();
  xvfb.kill();
  rmSync(home, { recursive: true, force: true });
}
console.log(failures ? `${failures} screens differ. See ${out}.` : `All ${shots.length} screens are identical.`);
process.exit(failures ? 1 : 0);
