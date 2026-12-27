import { type Cast, fill, newSeed, readSeed, recast } from '../cast/cast.ts';
import type { Game } from '../format/types.ts';
import { PALETTE, SCREEN_H, SCREEN_W, TICKS_PER_FRAME } from '../format/screen.ts';
import { type Save, World } from '../core/world.ts';
import { render } from '../core/render.ts';
import { Sound } from './sound.ts';

/** The game with nobody cast yet, and the kids it was first written for. */
declare const GAME: Game;
declare const ORIGINALS: Cast;

const canvas = document.querySelector('canvas')!;
const context = canvas.getContext('2d')!;
const image = context.createImageData(SCREEN_W, SCREEN_H);
const buffer = new Uint8Array(SCREEN_W * SCREEN_H);

/** The game saves itself after every move. Storage can be switched off, and then a reload starts over. */
const SAVE_KEY = `craniac:${GAME.id}`;
/** How things look and sound, and what people say, doesn't matter to a save. */
const LOOKS = new Set(['image', 'images', 'costume', 'tune', 'tunes', 'finale', 'voice', 'line']);
/** Saves only fit a game with the same rules, things and people. */
const EDITION = JSON.stringify(GAME, (key, value) => (LOOKS.has(key) ? undefined : value)).length;
/** Older editions whose saves still fit. The first two had the original kids. */
const EARLIER = [435661, 76150, 76337];
/** Which cast is playing. Null is the original one. */
let seed: string | null = null;
/** A link can ask for a cast. It waits for "Start over" if there's a game to finish. */
let wanted = readSeed(new URLSearchParams(location.search).get('cast'));

function begin(next: string | null, save?: Save): World {
  seed = next;
  const game = seed ? recast(GAME, seed) : fill(GAME, ORIGINALS);
  const who = game.actors.filter((a) => a.kid).map((a) => a.name);
  document.querySelector('#cast')!.textContent = `Tonight: ${who.slice(0, -1).join(', ')} and ${who.at(-1)}.${seed ? ` Cast ${seed}.` : ''}`;
  return new World(game, save);
}
/** A new game, with whoever was asked for or three kids nobody has seen together before. */
function fresh(): World {
  const next = wanted ?? newSeed();
  wanted = null;
  return begin(next);
}
function load(): World {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null') as { edition: number; seed?: string | null; save: Save } | null;
    if (saved && (saved.edition === EDITION || EARLIER.includes(saved.edition))) return begin(saved.seed ?? null, saved.save);
  } catch {
    // No storage, or nothing usable in it.
  }
  return fresh();
}
function store(save: Save | null): void {
  try {
    if (save) localStorage.setItem(SAVE_KEY, JSON.stringify({ edition: EDITION, seed, save }));
    else localStorage.removeItem(SAVE_KEY);
  } catch {
    // Playing on without saves is fine.
  }
}

let world = load();
let saved = true;
/** Browsers keep a page silent until it's clicked, so the game waits for that before it starts. */
let started = false;
const sound = new Sound(GAME);

function draw(): void {
  render(world, buffer);
  for (let i = 0; i < buffer.length; i++) {
    const [r, g, b] = PALETTE[buffer[i]];
    image.data.set([r, g, b, 255], i * 4);
  }
  context.putImageData(image, 0, 0);
}

const place = (e: PointerEvent) => {
  const box = canvas.getBoundingClientRect();
  return {
    x: Math.min(SCREEN_W - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * SCREEN_W))),
    y: Math.min(SCREEN_H - 1, Math.max(0, Math.floor(((e.clientY - box.top) / box.height) * SCREEN_H))),
  };
};

canvas.addEventListener('pointermove', (e) => {
  const { x, y } = place(e);
  world.moveMouse(x, y);
});
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (!started) return start();
  const { x, y } = place(e);
  // While somebody is talking a click hurries them along.
  if (world.locked) world.skip();
  else world.click(x, y, e.button === 2);
  draw();
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !started) return;
  if (e.key === '.') return world.skip();
  const verb = GAME.verbs.find((v) => v.key === e.key.toLowerCase());
  if (verb) world.chooseVerb(verb.id);
});

const cover = document.querySelector<HTMLButtonElement>('#start')!;
cover.textContent = world.locked ? 'Click to start' : 'Click to carry on';
function start(): void {
  started = true;
  cover.remove();
  sound.unlock();
}
cover.addEventListener('click', start);

for (const kind of ['music', 'voices'] as const) {
  const button = document.querySelector<HTMLButtonElement>(`#${kind}`)!;
  const label = () => {
    button.textContent = `${kind === 'music' ? 'Music' : 'Voices'}: ${sound.on[kind] ? 'on' : 'off'}`;
  };
  button.addEventListener('click', () => {
    sound.toggle(kind);
    label();
    button.blur();
  });
  label();
}

const restart = document.querySelector<HTMLButtonElement>('#restart')!;
let sure = false;
const ask = (now: boolean) => {
  sure = now;
  restart.textContent = sure ? 'Lose this game? Click again' : 'Start over';
};
restart.addEventListener('blur', () => ask(false));
restart.addEventListener('click', () => {
  if (!sure) return ask(true);
  store(null);
  world = fresh();
  ask(false);
  restart.blur();
});

const frameTime = (1000 / 60) * TICKS_PER_FRAME;
let last = performance.now();
let owed = 0;
function loop(now: number): void {
  // After a hidden tab comes back, carry on from where it was instead of racing to catch up.
  owed += started ? Math.min(now - last, 250) : 0;
  last = now;
  let moved = false;
  for (; owed >= frameTime; owed -= frameTime) {
    world.tick();
    if (world.syllable) sound.say(world.syllable.who, world.syllable.which);
    moved = true;
    if (world.state.ended) store(null);
    else if (!world.idle) saved = false;
    else if (!saved) {
      store(world.save());
      saved = true;
    }
  }
  if (moved) {
    sound.play(world.tune);
    draw();
  }
  requestAnimationFrame(loop);
}
draw();
requestAnimationFrame(loop);
