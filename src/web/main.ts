import { fill, newSeed, readSeed, recast } from '../cast/cast.ts';
import { scenario } from '../content/drivein/catalog/index.ts';
import { night as handmade, originals } from '../content/drivein/night.ts';
import type { Game } from '../format/types.ts';
import { PALETTE, SCREEN_H, SCREEN_W, TICKS_PER_FRAME } from '../format/screen.ts';
import { type Save, type Warn, World } from '../core/world.ts';
import { assemble, generate, plan } from '../generator/generate.ts';
import { render } from '../core/render.ts';
import { Sound } from './sound.ts';

const $ = <T extends HTMLElement = HTMLElement>(selector: string): T => document.querySelector<T>(selector)!;
const canvas = $<HTMLCanvasElement>('canvas');
const context = canvas.getContext('2d')!;
const image = context.createImageData(SCREEN_W, SCREEN_H);
const buffer = new Uint8Array(SCREEN_W * SCREEN_H);

/** Which night is being played: a dealt one, by its number, or the handmade first one with the cast of that number. */
interface Night {
  seed: string | null;
  handmade?: boolean;
}
interface Saved extends Night {
  edition: number;
  save: Save;
  /** The game before it was ruined, so that it can still be taken back. */
  before?: Save | null;
}

/** The game saves itself after every move. Storage can be switched off, and then a reload starts over. */
const SAVE_KEY = `craniac:${scenario.base.id}`;
/** What somebody chose to be told, and the endings they have seen. Those outlive any one game. */
const WARN_KEY = 'craniac:warn';
const ALBUM_KEY = `craniac:${scenario.base.id}:album`;
const read = <T>(key: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    // No storage, or nothing usable in it.
    return null;
  }
};
const write = (key: string, value: unknown): void => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Playing on without storage is fine.
  }
};

/** How things look and sound, and what people say, doesn't matter to a save. */
const LOOKS = new Set(['image', 'images', 'costume', 'tune', 'tunes', 'finale', 'voice', 'line']);
/** Saves only fit a night with the same rules, things and people. */
const editionOf = (game: Game): number => JSON.stringify(game, (key, value) => (LOOKS.has(key) ? undefined : value)).length;
/** Saves from before nights were dealt. They belong to the handmade night, and the first two had the original kids. */
const EARLIER = [435661, 76150, 76337];

const asked = new URLSearchParams(location.search);
/** A link can ask for a night. It waits for "New night" if there's a game to finish. */
let wanted = readSeed(asked.get('night') ?? asked.get('cast'));
let warn: Warn | null = read<Warn>(WARN_KEY);

let night: Night = { seed: null };
let edition = 0;
let world: World;
let saved = true;
/** Browsers keep a page silent until it's clicked, so the game waits for that before it starts. */
let started = false;
/** A night is being dealt. */
let busy = true;
const sound = new Sound(scenario.base);

function begin(next: Night, uncast: Game, save?: Save, before?: Save | null): void {
  night = next;
  const game = next.seed ? recast(uncast, next.seed) : fill(uncast, originals);
  edition = editionOf(uncast);
  world = new World(game, save, warn ?? 'tell');
  world.before = before ?? null;
  const who = game.actors.filter((a) => a.kid).map((a) => a.name);
  $('#cast').textContent = `Tonight: ${who.slice(0, -1).join(', ')} and ${who.at(-1)}.${next.seed ? ` Night ${next.seed}${next.handmade ? ', handmade' : ''}.` : ''}`;
  saved = true;
  refresh();
}
/** Deals a night. Proving that it can be won takes a moment, so the curtain comes down first. */
function deal(seed: string): void {
  busy = true;
  curtain('Threading the film...');
  // Two frames, so the curtain is on screen before the work starts.
  requestAnimationFrame(() => setTimeout(() => {
    begin({ seed }, generate(scenario, seed).game);
    busy = false;
    curtain(started ? null : 'Click to start');
    draw();
  }));
}
function fresh(): void {
  const seed = wanted ?? newSeed();
  wanted = null;
  deal(seed);
}
function load(): void {
  const last = read<Saved>(SAVE_KEY);
  if (last?.save) {
    try {
      const old = EARLIER.includes(last.edition);
      const uncast = old || last.handmade || !last.seed ? handmade : assembleNight(last.seed, last.edition);
      if (uncast && (old || editionOf(uncast) === last.edition)) {
        begin({ seed: last.seed ?? null, handmade: uncast === handmade }, uncast, last.save, last.before);
        busy = false;
        // This is the night the link asked for, so the next one can be any other.
        if (wanted === last.seed) wanted = null;
        return curtain('Click to carry on');
      }
    } catch {
      // It doesn't fit after all.
    }
  }
  fresh();
}
/** The night a save belongs to. It was proven when it was dealt, so it only has to be put together again. */
function assembleNight(seed: string, wantedEdition: number): Game | null {
  for (let attempt = 0; attempt < 20; attempt++) {
    const game = assemble(scenario, plan(scenario, seed, attempt));
    if (editionOf(game) === wantedEdition) return game;
  }
  return null;
}
const store = (save: Save | null): void =>
  write(SAVE_KEY, save && { edition, ...night, save, before: world.before } satisfies Saved);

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
  if (busy) return;
  const { x, y } = place(e);
  world.moveMouse(x, y);
});
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (!started || busy) return;
  const { x, y } = place(e);
  // While somebody is talking a click hurries them along.
  if (world.locked) world.skip();
  else world.click(x, y, e.button === 2);
  draw();
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !started || busy) return;
  if (e.key === '.') return world.skip();
  const verb = scenario.base.verbs.find((v) => v.key === e.key.toLowerCase());
  if (verb) world.chooseVerb(verb.id);
});

// ---- The curtain: shown before the game starts, and while a night is dealt ----

const cover = $('#cover');
const startButton = $<HTMLButtonElement>('#start');
function curtain(label: string | null): void {
  cover.hidden = label === null;
  startButton.textContent = label;
  startButton.disabled = busy;
  // Asked once, before the first night. After that it's under the game.
  $('#ask').hidden = warn !== null || busy;
}
startButton.addEventListener('click', () => {
  if (warn === null) setWarn('tell');
  started = true;
  curtain(null);
  sound.unlock();
});

const choices = Array.from(document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name=warn], #warn'));
function setWarn(to: Warn): void {
  warn = to;
  if (world) world.warn = to;
  write(WARN_KEY, to);
  for (const c of choices) {
    if (c instanceof HTMLInputElement) c.checked = c.value === to;
    else c.value = to;
  }
  refresh();
}
for (const c of choices) c.addEventListener('change', () => setWarn(c.value as Warn));

// ---- After things go wrong, and the endings seen so far ----

const undo = $<HTMLButtonElement>('#undo');
undo.addEventListener('click', () => {
  if (busy || !world.before) return;
  const { ix: { game }, before } = world;
  world = new World(game, before!, warn ?? 'tell');
  saved = false;
  undo.blur();
  refresh();
});
$('#again').addEventListener('click', (e) => {
  if (busy) return;
  store(null);
  world = new World(world.ix.game, undefined, warn ?? 'tell');
  (e.currentTarget as HTMLElement).blur();
  refresh();
});
function refresh(): void {
  undo.hidden = !(world?.before && warn === 'undo');
  $('#again').hidden = !world?.state.ended;
  const seen = read<string[]>(ALBUM_KEY) ?? [];
  const all = [...(scenario.base.endings ?? []), ...scenario.endings];
  $('#found').textContent = `Endings found: ${all.filter((e) => seen.includes(e.id)).length} of ${all.length}`;
  $('#album ol').replaceChildren(...all.map((e) => {
    const li = document.createElement('li');
    li.textContent = seen.includes(e.id) ? e.name : '???';
    return li;
  }));
}
/** Adds an ending to the album. */
function remember(ending: string | null): void {
  const seen = read<string[]>(ALBUM_KEY) ?? [];
  const id = ending ?? 'theEnd';
  if (!seen.includes(id)) write(ALBUM_KEY, [...seen, id]);
}

for (const kind of ['music', 'voices'] as const) {
  const button = $<HTMLButtonElement>(`#${kind}`);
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

const restart = $<HTMLButtonElement>('#restart');
let sure = false;
const ask = (now: boolean) => {
  sure = now;
  restart.textContent = sure ? 'Lose this game? Click again' : 'New night';
};
restart.addEventListener('blur', () => ask(false));
restart.addEventListener('click', () => {
  if (busy) return;
  if (!sure && !world.state.ended) return ask(true);
  store(null);
  fresh();
  ask(false);
  restart.blur();
});

const frameTime = (1000 / 60) * TICKS_PER_FRAME;
// Lets a test reach into the game.
Object.assign(window, { craniac: { get world() { return world; }, get busy() { return busy; } } });

let last = performance.now();
let owed = 0;
/** What the buttons under the game were last drawn for. */
let shown = '';
function loop(now: number): void {
  // After a hidden tab comes back, carry on from where it was instead of racing to catch up.
  owed += started && !busy ? Math.min(now - last, 250) : 0;
  last = now;
  let moved = false;
  for (; owed >= frameTime; owed -= frameTime) {
    world.tick();
    if (world.syllable) sound.say(world.syllable.who, world.syllable.which);
    moved = true;
    if (world.state.ended) {
      if (!shown.startsWith('over')) remember(world.state.ending);
      store(null);
    }
    else if (!world.idle) saved = false;
    else if (!saved) {
      store(world.save());
      saved = true;
    }
  }
  if (moved) {
    const now = `${world.state.ended ? 'over' : 'on'} ${!!world.before}`;
    if (now !== shown) {
      shown = now;
      refresh();
    }
    sound.play(world.tune);
    draw();
  }
  requestAnimationFrame(loop);
}
if (warn) setWarn(warn);
load();
if (!busy) draw();
requestAnimationFrame(loop);
