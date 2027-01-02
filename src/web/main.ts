import { fill, newSeed, readSeed, recast } from '../cast/cast.ts';
import { type Demo, demoNames, freshDemo } from '../content/demos.ts';
import { type Show, showOf, shows } from '../content/shows.ts';
import type { Game } from '../format/types.ts';
import { PALETTE, SCREEN_H, SCREEN_W, TICKS_PER_FRAME, colorOf } from '../format/screen.ts';
import { type Save, type Warn, World } from '../core/world.ts';
import { assemble, generate, plan } from '../generator/generate.ts';
import { playing } from '../core/autoplay.ts';
import { render } from '../core/render.ts';
import { openDesk, rehearsed } from './desk.ts';
import { Input } from './input/index.ts';
import { Sound } from './sound.ts';
import type { Page, View } from './view.ts';
import { views } from './views.ts';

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
  /** Older saves have a number. */
  edition: string | number;
  /** Which deal of the seed it was. */
  attempt?: number;
  save: Save;
  /** The game before it was ruined, so that it can still be taken back. */
  before?: Save | null;
}

/** What somebody chose to play last, and to be told. Those outlive any one game. */
const SHOW_KEY = 'craniac:show';
const WARN_KEY = 'craniac:warn';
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

/** How things look and sound, and what they're called, doesn't matter to a save. */
const LOOKS = new Set(['image', 'images', 'costume', 'tune', 'tunes', 'finale', 'voice', 'line', 'aloud', 'talks', 'pieces', 'facts']);
const NAMES = new Set(['name', 'title', 'end']);
/** A short name for a long text (FNV-1a). Two texts of the same length get different ones. */
const hash = (text: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16);
};
/** Saves only fit a night with the same rules, things and people. How much is said, and what, can change halfway. */
const editionOf = (game: Game): string =>
  hash(JSON.stringify(game, (key, value) => (LOOKS.has(key) || NAMES.has(key) ? undefined : Array.isArray(value) ? value.filter((v) => !v?.say) : value)));
/** Saves from before nights were dealt. They belong to the Drive-In's handmade night, and the first two had the original kids. */
const EARLIER = [435661, 76150, 76337];

const asked = new URLSearchParams(location.search);
let show: Show = showOf(asked.get('show')) ?? showOf(read<string>(SHOW_KEY)) ?? shows[0];
/** Each scenario has one saved game, which saves itself after every move, and an album of endings. Without storage a reload starts over. */
const saveKey = () => `craniac:${show.scenario.base.id}`;
const albumKey = () => `craniac:${show.scenario.base.id}:album`;
/** What the last night that was won left for the next one. */
const keptKey = () => `craniac:${show.scenario.base.id}:kept`;
/** The hidden scenarios that somebody has found their way into. */
const FOUND_KEY = 'craniac:met';
/** What the prompt says by itself to somebody who has answered it before. */
const EXPECTED = "HELLO. I THOUGHT I'D SAY IT FIRST THIS TIME.";
/** A link can ask for a night. It waits for "New night" if there's a game to finish. */
let wanted = readSeed(asked.get('night') ?? asked.get('cast'));
let warn: Warn | null = read<Warn>(WARN_KEY);

let night: Night = { seed: null };
let edition = '';
let attempt = 0;
let world: World;
let saved = true;
/** Browsers keep a page silent until it's clicked, so the game waits for that before it starts. */
let started = false;
/** The night on the curtain was going on before the page was opened, and nobody has been back to it yet. */
let resumed = false;
/** A night is being dealt. */
let busy = true;
const classic = new Sound(show.scenario.base);
/** The sound of whichever view is on. */
let sound = classic;

const castOf = (game: Game): string => {
  const who = game.actors.filter((a) => a.kid).map((a) => a.name);
  return `${who.slice(0, -1).join(', ')} and ${who.at(-1)}`;
};
/** Starts a night with whatever the last one left for it. */
function handOn(): void {
  for (const flag of read<string[]>(keptKey()) ?? []) if (flag in world.state.flags) world.state.flags[flag] = true;
}
function begin(next: Night, uncast: Game, save?: Save, before?: Save | null, dealt = 0): void {
  night = next;
  attempt = dealt;
  const game = next.seed ? recast(uncast, next.seed) : fill(uncast, show.handmade!.originals);
  edition = editionOf(uncast);
  world = new World(game, save, warn ?? 'tell');
  sound.expect(game);
  world.before = before ?? null;
  if (!save) handOn();
  $('#cast').textContent = `Tonight: ${castOf(game)}.${next.seed ? ` Night ${next.seed}${next.handmade ? ', handmade' : ''}.` : ''}`;
  saved = true;
  resumed = !!save;
  refresh();
}
/** Deals a night. Proving that it can be won takes a moment, so the curtain comes down first. */
function deal(seed: string): void {
  busy = true;
  const dealing = show;
  curtain(show.curtain);
  // Two frames, so the curtain is on screen before the work starts.
  requestAnimationFrame(() => setTimeout(() => {
    // Somebody may have picked another scenario in the meantime.
    if (show !== dealing) return;
    const run = generate(show.scenario, seed);
    begin({ seed }, run.game, undefined, null, run.attempt);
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
  const last = read<Saved>(saveKey());
  if (last?.save) {
    try {
      const handmade = show.handmade?.night;
      // The handmade night still has all the things and flags it had.
      const old = !!handmade && typeof last.edition === 'number' && (!!last.handmade || EARLIER.includes(last.edition));
      const uncast = old || last.handmade || !last.seed ? handmade : assemble(show.scenario, plan(show.scenario, last.seed, last.attempt));
      if (uncast && (old || editionOf(uncast) === last.edition)) {
        begin({ seed: last.seed ?? null, handmade: uncast === handmade }, uncast, last.save, last.before, last.attempt);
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
const store = (save: Save | null): void =>
  write(saveKey(), save && { edition, attempt, ...night, save, before: world.before } satisfies Saved);

function draw(): void {
  if (view) return;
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
  if (busy || demo) return;
  const { x, y } = place(e);
  world.moveMouse(x, y);
});
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (demo) return world.skip();
  if (!started || busy) return;
  const { x, y } = place(e);
  // While somebody is talking a click hurries them along.
  if (world.locked) world.skip();
  else world.click(x, y, e.button === 2);
  draw();
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || (!started && !demo) || busy || desk.open || settings.open) return;
  if (e.key === 'Escape') {
    // Or the same press would close them again.
    e.preventDefault();
    return openSettings();
  }
  if (demo) return;
  if (e.key === '.') return world.skip();
  const verb = show.scenario.base.verbs.find((v) => v.key === e.key.toLowerCase());
  if (verb) world.chooseVerb(verb.id);
});

// ---- The curtain: shown before the game starts, and while a night is dealt ----

const cover = $('#cover');
const gear = $('#gear');
const settings = $<HTMLDialogElement>('#settings');
const startButton = $<HTMLButtonElement>('#start');
function curtain(label: string | null): void {
  cover.hidden = label === null;
  gear.hidden = !cover.hidden;
  startButton.textContent = label && input.large ? label.replace('Click', 'Tap') : label;
  startButton.disabled = busy;
  // Asked once, before the first night. After that it's under the game.
  $('#ask').hidden = warn !== null || busy || !!demo;
  // While a night is dealt halfway through playing, there's nothing to choose.
  $('#shows').hidden = started || !!demo;
  $('#ready').hidden = started || !!demo;
}
startButton.addEventListener('click', () => {
  if (warn === null) setWarn('tell');
  started = true;
  if (resumed) world.moment('cameBack');
  resumed = false;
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

// ---- Other ways to look at a night: see view.ts ----

const VIEW_KEY = 'craniac:view';
const stageElement = $('#stage');
/** The one on stage, or null for the classic screen. */
let view: { id: string; view: View } | null = null;
/** Views that have been on, so that each is only made once. */
const made = new Map<string, View>();
/** The World the view was last told about. */
let viewed: World | null = null;
const page: Page = {
  get open() { return started && !busy && !demo && !desk.open && !settings.open; },
  press() { if (demo) world.skip(); },
  settings: () => openSettings(),
  leave() {
    const kept = remembered();
    // From a secret one, back to whatever was chosen before.
    setView(kept === view?.id ? null : kept);
  },
};
/** Changes how the night looks and sounds. The night itself carries on where it was. */
function setView(id: string | null): void {
  const next = views.find((v) => v.id === id && v.shows.includes(show.scenario.base.id));
  if (next?.id === view?.id) return;
  // Kept per scenario, so another one doesn't lose it.
  const kept = read<Record<string, string>>(VIEW_KEY) ?? {};
  if (next?.remember) write(VIEW_KEY, { ...kept, [show.scenario.base.id]: next.id });
  else if (!next) forget();
  present(next?.id ?? null);
}
function forget(): void {
  const { [show.scenario.base.id]: _, ...rest } = read<Record<string, string>>(VIEW_KEY) ?? {};
  write(VIEW_KEY, Object.keys(rest).length ? rest : null);
}
function present(id: string | null): void {
  view?.view.hide();
  view = null;
  viewed = null;
  const listed = views.find((v) => v.id === id);
  if (listed) {
    let it = made.get(listed.id);
    try {
      if (!it) made.set(listed.id, (it = listed.make()));
      view = { id: listed.id, view: it };
    } catch (e) {
      // Not every browser can draw every view. The classic screen always works.
      console.warn(e);
    }
  }
  const heard = view?.view.sound ?? classic;
  if (heard !== sound) {
    const loud = sound.unlocked;
    sound.hush();
    sound.play(undefined);
    heard.match(sound);
    heard.perform(show.scenario.base);
    if (world) heard.expect(world.ix.game);
    sound = heard;
    if (loud) {
      sound.unlock();
      if (started || demo) sound.play(world.tune);
    }
    for (const relabel of soundLabels) relabel();
  }
  settings.dataset.view = stageElement.dataset.view = view?.id ?? 'classic';
  showLooks();
  canvas.style.visibility = view ? 'hidden' : '';
  input.changed();
  if (view && world) view.view.show(stageElement, (viewed = world), page);
  else if (world) draw();
}
/** The looks anybody may pick, for the scenarios that have more than one. */
function showLooks(): void {
  const open = views.filter((v) => v.remember && v.shows.includes(show.scenario.base.id)).map((v) => v.id);
  for (const group of Array.from(document.querySelectorAll<HTMLElement>('.looks, #looks'))) group.hidden = !open.length;
  for (const b of Array.from(document.querySelectorAll<HTMLButtonElement>('[data-look]'))) {
    b.hidden = !!b.dataset.look && !open.includes(b.dataset.look);
    b.setAttribute('aria-pressed', String(b.dataset.look === (view?.id ?? '')));
  }
}
for (const b of Array.from(document.querySelectorAll<HTMLButtonElement>('[data-look]'))) {
  b.addEventListener('click', () => {
    setView(b.dataset.look || null);
    b.blur();
  });
}
/** How many commands had been given when the secret views were last asked. */
let counted = 0;
function listen(): void {
  if (demo || !world.idle || world.did.length === counted) return;
  counted = world.did.length;
  const secret = views.find((v) => v.summoned && v.id !== view?.id && v.shows.includes(show.scenario.base.id) && v.summoned(world));
  if (secret) setView(secret.id);
}

// ---- Settings: open at any moment of a night, which waits meanwhile ----

/** The line that was cut short by opening the settings, or by a change of voices in them. */
let interrupted: World['speech'] = null;
function openSettings(): void {
  if (settings.open || desk.open || busy) return;
  interrupted = sound.speaking ? world.speech : null;
  sound.hush();
  settings.showModal();
}
settings.addEventListener('close', () => {
  // Whoever was talking starts the line over, in whatever voice they have now.
  if (interrupted && world.speech === interrupted && sound.talking === 'speech') {
    interrupted.ticks = Math.max(interrupted.ticks, speak(spoken.who, spoken.text) + 12);
    aloud = interrupted;
  }
  interrupted = null;
});
settings.addEventListener('click', (e) => {
  const box = settings.getBoundingClientRect();
  if (e.target === settings && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) settings.close();
});
$('#carryOn').addEventListener('click', () => settings.close());
for (const b of Array.from(document.querySelectorAll<HTMLElement>('[data-settings]'))) {
  b.addEventListener('click', () => {
    b.blur();
    openSettings();
  });
}

// ---- After things go wrong, and the endings seen so far ----

const undo = $<HTMLButtonElement>('#undo');
undo.addEventListener('click', () => {
  if (busy || !world.before) return;
  const { ix: { game }, before } = world;
  world = new World(game, before!, warn ?? 'tell');
  world.moment('tookBack');
  saved = false;
  undo.blur();
  refresh();
});
$('#again').addEventListener('click', (e) => {
  if (busy) return;
  store(null);
  world = new World(world.ix.game, undefined, warn ?? 'tell');
  handOn();
  (e.currentTarget as HTMLElement).blur();
  refresh();
});
function refresh(): void {
  undo.hidden = !(world?.before && warn === 'undo');
  $('#again').hidden = !world?.state.ended;
  const seen = read<string[]>(albumKey()) ?? [];
  const all = [...(show.scenario.base.endings ?? []), ...(show.scenario.extras ?? []).flatMap(({ id, name }) => (name ? [{ id, name }] : [])), ...show.scenario.endings];
  $('#found').textContent = `Endings found: ${all.filter((e) => seen.includes(e.id)).length} of ${all.length}`;
  $('#album ol').replaceChildren(...all.map((e) => {
    const li = document.createElement('li');
    li.textContent = seen.includes(e.id) ? e.name : '???';
    return li;
  }));
}
/** Adds an ending to the album. */
function remember(ending: string | null): void {
  const seen = read<string[]>(albumKey()) ?? [];
  const id = ending ?? 'theEnd';
  if (!seen.includes(id)) write(albumKey(), [...seen, id]);
  const left = (show.keeps ?? []).filter(([end]) => world.state.flags[end]).map(([, start]) => start);
  if (left.length) write(keptKey(), left);
}

// ---- Fingers and controllers: see input/ ----

const CONTROLS_KEY = 'craniac:controls';
const input = new Input({
  page,
  world: () => world ?? null,
  view: () => view?.view ?? null,
  demo: () => !!demo || !$('#projector').hidden,
  settings: openSettings,
  kept: read(CONTROLS_KEY),
  keep: (c) => write(CONTROLS_KEY, c),
  // The ones under the game are out of sight there.
  extras: [['#undo', 'Take it back'], ['#again', 'Same night again'], ['#restart', 'New night'], ['#other', 'Other scenarios']].map(([id, label]) => ({
    label,
    shown: () => (id === '#undo' || id === '#again' ? !$(id).hidden : world.state.ended !== null),
    press: () => $(id).click(),
  })),
});
// Whatever starts something else closes the settings it was in.
for (const id of ['#undo', '#again', '#demo', '#edit', '#other']) $(id).addEventListener('click', () => settings.close(), true);

const soundLabels: (() => void)[] = [];
for (const kind of ['music', 'voices'] as const) {
  const [button, also] = [$<HTMLButtonElement>(`#${kind}`), $<HTMLButtonElement>(`[data-sound=${kind}]`)];
  const label = () => {
    also.textContent = kind === 'voices' ? sound.talking : sound.music ? 'on' : 'off';
    button.textContent = `${kind === 'music' ? 'Music' : 'Voices'}: ${also.textContent}`;
  };
  for (const b of [button, also]) {
    b.addEventListener('click', () => {
      sound.toggle(kind);
      label();
      button.blur();
    });
  }
  soundLabels.push(label);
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
  settings.close();
  store(null);
  fresh();
  ask(false);
  restart.blur();
});

// ---- The demo: the game plays itself, while the player's own game waits ----

/** What's being shown, or null while somebody is playing. */
let demo: { shot: Demo; script: Generator<void> } | null = null;
/** The player's own game, to come back to. */
let mine: World | null = null;
let paused = false;
const FRESH = 'fresh';
/** Frames to leave the outcome on screen: four seconds at double speed. */
const HOLD = 120;

const pick = $<HTMLSelectElement>('#pick');
const speed = $<HTMLSelectElement>('#speed');
const group = (label: string, options: [string, string][]) => {
  const g = document.createElement('optgroup');
  g.label = label;
  g.append(...options.map(([value, text]) => new Option(text, value)));
  return g;
};
/** The demos of the scenario being played, by name. */
let names = new Map<string, string>();
const demoName = (id: string): string => names.get(id) ?? id;
function listDemos(): void {
  names = demoNames(show.scenario);
  const listed = (kind: Demo['kind']) => show.demos.filter((d) => d.kind === kind).map((d): [string, string] => [d.id, demoName(d.id)]);
  pick.replaceChildren(
    group('A full win', [...listed('win').map(([id]): [string, string] => [id, 'To the good ending']), ...listed('without'), [FRESH, 'A brand new night, to the good ending']]),
    group('Only talk', listed('talk')),
    group('Ways to lose a kid', listed('loss')),
    group('Ways to ruin a night', listed('ruin')),
    group('Bad endings', listed('ending')),
  );
}

function* perform({ kind, moves }: Demo): Generator<void> {
  while (!world.idle) yield;
  for (const move of moves) yield* playing(world, move, true);
  if (kind === 'loss') caption(`The other two play on. The night can still be won.`);
  if (kind === 'ruin') caption('This night can no longer be won.');
  for (let i = 0; i < HOLD; i++) yield;
}
function showDemo(id: string): void {
  pick.value = id;
  pause(false);
  if (id !== FRESH) {
    const shot = show.demos.find((d) => d.id === id)!;
    return roll(shot, assemble(show.scenario, plan(show.scenario, shot.seed, shot.attempt)));
  }
  busy = true;
  demo = null;
  $('#reel').textContent = 'Dealing a new night...';
  curtain(show.curtain);
  requestAnimationFrame(() => setTimeout(() => {
    const { seed, attempt, solution, game } = freshDemo(show.scenario);
    busy = false;
    curtain(null);
    // Unless it was called off in the meantime.
    if (mine) roll({ id: 'theEnd', kind: 'win', seed, attempt, moves: solution.moves! }, game);
  }));
}
/** What's showing, and a line about it. */
function caption(line: string): void {
  const { id, kind } = demo!.shot;
  const at = show.demos.indexOf(demo!.shot);
  const what = { win: 'A full win', without: 'A full win, one kid short', loss: `Lost: ${demoName(id)}`, talk: `Only talk: ${demoName(id)}`, ruin: `Ruined: ${demoName(id)}`, ending: `Bad ending: ${demoName(id)}` }[kind];
  $('#reel').textContent = `${at < 0 ? '' : `${at + 1} of ${show.demos.length}. `}${what}\n${line}`;
}
function roll(shot: Demo, uncast: Game): void {
  const game = recast(uncast, shot.seed);
  world = new World(game, undefined, 'tell');
  sound.expect(game);
  demo = { shot, script: perform(shot) };
  caption(`${castOf(game)}, night ${shot.seed}.`);
  curtain(null);
}
/** After the last one it starts over with the first. */
function nextDemo(): void {
  const at = demo ? show.demos.indexOf(demo.shot) : -1;
  showDemo(show.demos[(at + 1) % show.demos.length].id);
}
function pause(now: boolean): void {
  paused = now;
  $('#pause').textContent = paused ? 'Carry on' : 'Pause';
}
/** Keeps a phone's screen on while there's nothing to tap. */
let awake: Promise<WakeLockSentinel | null> | null = null;
function watching(on: boolean): void {
  if (on) awake = navigator.wakeLock?.request('screen').catch(() => null) ?? null;
  else void awake?.then((lock) => lock?.release());
  document.body.classList.toggle('watching', on);
  $('#projector').hidden = !on;
}
$('#demo').addEventListener('click', () => {
  if (busy || demo) return;
  mine = world;
  sound.unlock();
  watching(true);
  showDemo(show.demos[0].id);
});
pick.addEventListener('change', () => {
  if (!busy) showDemo(pick.value);
});
$('#pause').addEventListener('click', () => pause(!paused));
$('#next').addEventListener('click', () => {
  if (!busy) nextDemo();
});
$('#stop').addEventListener('click', () => {
  if (busy || !mine) return;
  world = mine;
  mine = null;
  demo = null;
  watching(false);
  if (!started) curtain(read<Saved>(saveKey()) ? 'Click to carry on' : 'Click to start');
  refresh();
  draw();
});

// ---- What everybody says ----

const desk = $<HTMLDialogElement>('#desk');
/** The last page of speech, so that the script opens where it is. */
let said: string | null = null;
openDesk(() => show, () => said);

// ---- Which scenario to play ----

const cards = shows.map((s) => {
  const { title, id, rooms } = s.scenario.base;
  const card = document.createElement('button');
  card.type = 'button';
  card.dataset.show = id;
  // The title picture, as it opens the game.
  const picture = document.createElement('canvas');
  const { image: rows } = rooms.find((r) => r.id === 'title')!;
  [picture.width, picture.height] = [rows[0].length, rows.length];
  const pixels = picture.getContext('2d')!.createImageData(picture.width, picture.height);
  rows.forEach((row, y) => [...row].forEach((c, x) => pixels.data.set([...PALETTE[colorOf(c)], 255], (y * picture.width + x) * 4)));
  picture.getContext('2d')!.putImageData(pixels, 0, 0);
  const name = document.createElement('strong');
  name.textContent = title;
  const blurb = document.createElement('span');
  blurb.textContent = s.blurb;
  card.append(picture, name, blurb);
  card.addEventListener('click', () => {
    if (show !== s) choose(s);
  });
  return card;
});
$('#shows').append(...cards);
/** Hidden scenarios join the others once somebody has been in one. */
function reveal(): void {
  const met = read<string[]>(FOUND_KEY) ?? [];
  const id = show.scenario.base.id;
  // Whoever has found the way in before is expected.
  if (met.length && !$('#reply').textContent) $('#reply').textContent = EXPECTED;
  if (show.hidden && !met.includes(id)) write(FOUND_KEY, [...met, id]);
  shows.forEach((s, i) => { cards[i].hidden = !!s.hidden && s !== show && !met.includes(s.scenario.base.id); });
}

/** The prompt under the scenarios. Nearly everything is a syntax error, as it always was. */
const REPLIES: Record<string, string> = {
  LIST: [...shows.filter((s) => !s.hidden).map((s, i) => `${(i + 1) * 10} ${s.scenario.base.title.toUpperCase()}`), `${shows.length * 10} REM IT'S POLITE TO SAY SOMETHING FIRST`].join('\n'),
  RUN: 'FROM WHAT?',
  LOAD: 'PRESS PLAY ON TAPE\n?NO TAPE ERROR',
  HELP: 'YOU COULD START THE WAY YOU WOULD WITH ANYBODY.',
  NEW: "THAT'S WHAT THEY ALL SAY.",
  PLEASE: 'NOBODY EVER TYPES THAT. THANK YOU.',
  THANKS: "YOU'RE WELCOME. I NOTICED.",
  'THANK YOU': "YOU'RE WELCOME. I NOTICED.",
  GOODBYE: 'YOU HAVE TO SAY THE OTHER ONE FIRST.',
  BYE: 'YOU HAVE TO SAY THE OTHER ONE FIRST.',
  'WHO ARE YOU': 'WE HAVEN\'T BEEN INTRODUCED.',
  'ARE YOU THERE': 'I WAS GOING TO ASK YOU THAT.',
  'WHO TYPED HELLO': 'YOU TELL ME.',
};
const line = $<HTMLInputElement>('#line');
$('#ready').addEventListener('submit', (e) => {
  e.preventDefault();
  const said = line.value.toUpperCase().replace(/[^A-Z ]/g, '').trim();
  line.value = '';
  if (!said || busy) return;
  const polite = /^(HELLO|HI|HEY)\b/.test(said);
  $('#reply').textContent = polite ? 'HELLO. BE NOT AFRAID.' : REPLIES[said] ?? '?SYNTAX ERROR';
  const behind = shows.find((s) => s.hidden);
  if (!polite || !behind || behind === show) return;
  line.blur();
  choose(behind);
});
/** Puts on another scenario, with its own saved game, sound, endings and demos. */
function choose(next: Show): void {
  show = next;
  said = null;
  write(SHOW_KEY, show.scenario.base.id);
  wanted = null;
  sound.perform(show.scenario.base);
  stage();
  load();
  present(remembered());
  if (!busy) draw();
}
const remembered = () => (read<Record<string, string>>(VIEW_KEY) ?? {})[show.scenario.base.id] ?? null;
/** Everything around the game that depends on which one it is. */
function stage(): void {
  const { title, id } = show.scenario.base;
  document.title = title;
  canvas.setAttribute('aria-label', `${title}, a point-and-click adventure`);
  reveal();
  for (const card of cards) card.setAttribute('aria-pressed', String(card.dataset.show === id));
  listDemos();
}
$('#other').addEventListener('click', (e) => {
  if (busy || demo) return;
  (e.currentTarget as HTMLElement).blur();
  // Anything said halfway is lost, and the game is as it was after the last command.
  started = false;
  sound.play(undefined);
  load();
  if (!busy) draw();
});

const frameTime = (1000 / 60) * TICKS_PER_FRAME;
/** Frames before somebody in the game remarks that nobody is playing it: most of a minute. Every time takes twice as long as the last, and after a few they let it be. */
const LULL = 900;
const LULLS = 4;
let [still, lulls] = [0, 0];
for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, () => { still = 0; });
// Lets a test reach into the game.
Object.assign(window, { craniac: { get world() { return world; }, get busy() { return busy; }, get show() { return show.scenario.base.id; }, get view() { return view?.id ?? null; }, get looking() { return view?.view ?? null; }, setView } });

let last = performance.now();
let owed = 0;
/** The page of speech being spoken out loud. */
let aloud: World['speech'] = null;
/** What was last spoken, and by whom. */
let spoken = { who: '', text: '' };
function speak(who: string, text: string): number {
  spoken = { who, text };
  return sound.speak(who, who === 'narrator' ? undefined : world.ix.actor(who).voice, text);
}
/** Demos faster than this only babble. */
const SPEECH_SPEED = 2;
/** What the buttons under the game were last drawn for. */
let shown = '';
function loop(now: number): void {
  // After a hidden tab comes back, carry on from where it was instead of racing to catch up.
  const running = !busy && !desk.open && !settings.open && (demo ? !paused : started);
  const rush = demo ? Number(speed.value) : 1;
  // Speech takes as long as it takes, even in a demo.
  owed += running ? Math.min(now - last, 250) * (sound.speaking ? 1 : rush) : 0;
  last = now;
  let moved = false;
  for (; owed >= frameTime; owed -= frameTime) {
    if (demo?.script.next().done) {
      nextDemo();
      owed = 0;
      break;
    }
    world.speak = sound.talking === 'speech' && rush <= SPEECH_SPEED ? speak : null;
    const before = world.speech;
    world.tick();
    if (world.speech) said = world.speech.text.replaceAll('\n', ' ');
    if (sound.speaking && world.speech !== before) aloud = world.speech;
    if (world.syllable && world.speech !== aloud) sound.say(world.ix.actor(world.syllable.who).voice!, world.syllable.which);
    moved = true;
    // Nothing in a demo counts: it isn't saved, and the album is for endings somebody got to.
    if (demo) continue;
    if (world.idle && lulls < LULLS && ++still > LULL << lulls) {
      [still, lulls] = [0, lulls + 1];
      world.moment('lull');
    }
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
  // Skipped, or the game has moved on to something else altogether.
  if (sound.speaking && world.speech !== aloud) sound.hush();
  if (moved && demo) {
    sound.play(world.tune);
    draw();
  } else if (moved) {
    const now = `${world.state.ended ? 'over' : 'on'} ${!!world.before}`;
    if (now !== shown) {
      shown = now;
      refresh();
    }
    sound.play(world.tune);
    draw();
    listen();
  }
  if (view && world) {
    try {
      if (viewed === null) view.view.show(stageElement, (viewed = world), page);
      else if (viewed !== world) view.view.world((viewed = world));
      view.view.draw(world, now);
    } catch (e) {
      // A view that trips never takes the night down with it.
      console.error(e);
      setView(null);
    }
  }
  input.frame(now);
  requestAnimationFrame(loop);
}
if (rehearsed()) {
  if (warn) setWarn(warn);
  stage();
  load();
  present(remembered());
  if (!busy) draw();
  requestAnimationFrame(loop);
}
