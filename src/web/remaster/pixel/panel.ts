/** Below the picture: a marquee that spells out the command, the verbs, and a lit case with whatever the kid is carrying. In room units, which land on whole pixels. */
import type { World } from '../../../core/world.ts';
import { inventory } from '../../../core/logic.ts';
import { Live, type Sheet, drift, shown } from './live.ts';
import { type Font, Paint, S, STUFF, brushed, measure, rough } from './paint.ts';
import { things } from './things.ts';

export const ROOM = 136;
const MARQUEE = { x: 6, y: 138.5, w: 308, h: 12 };
const VERBS = { x: 4.5, y: 154, w: 41, h: 15, across: 5 };
const SHELF = { x: 212, y: 154, w: 19.5, h: 22, across: 5, down: 2 };
const SHOWN = SHELF.across * SHELF.down;
const BULBS = 44;

export type Spot = { verb: string } | { thing: string } | { scroll: -1 | 1 };

/** What can be pressed at a point below the picture. */
export function spotAt(world: World, top: number, x: number, y: number): Spot | null {
  const [i, j] = [Math.floor((x - VERBS.x) / VERBS.w), Math.floor((y - VERBS.y) / VERBS.h)];
  if (i >= 0 && i < VERBS.across && j >= 0) {
    const verb = world.ix.game.verbs[j * VERBS.across + i];
    if (verb && !world.state.dropped.includes(verb.id)) return { verb: verb.id };
  }
  const [k, l] = [Math.floor((x - SHELF.x) / SHELF.w), Math.floor((y - SHELF.y) / SHELF.h)];
  const mine = inventory(world.state, world.state.ego);
  if (k >= 0 && k < SHELF.across && l >= 0 && l < SHELF.down) {
    const thing = mine[top + l * SHELF.across + k];
    if (thing) return { thing };
  }
  if (x > SHELF.x + SHELF.w * SHELF.across && y > SHELF.y) {
    const way = y < SHELF.y + SHELF.h ? -1 : 1;
    if (way < 0 ? top > 0 : top + SHOWN < mine.length) return { scroll: way };
  }
  return null;
}
/** The furthest the shelf scrolls. */
export const lastRow = (count: number): number => Math.max(0, Math.ceil(count / SHELF.across) * SHELF.across - SHOWN);
export const ROW = SHELF.across;

const WOOD = ['#0b0616', '#150c24', '#201434', '#2c1c46', '#3b285a', '#4e386f', '#675088', '#8a74a8'];
const ENAMEL = ['#2a0a1c', '#4a1026', '#70182e', '#982838', '#bc3c40', '#d85c4c', '#f08c68', '#ffc8a0'];
const PANE = ['#b06a34', '#cc8a44', '#e4ac5c', '#f4c87c', '#fcdc9c', '#ffecba', '#fff6d8', '#ffffff'];
const KEY = ['#140a24', '#241440', '#362058', '#4a3072', '#60428c', '#7c5ca8', '#a080c8', '#d0b4ec'];
const HOT = ['#2c1244', '#44205e', '#5e307c', '#7a449a', '#985cb8', '#b87ad0', '#d8a0e6', '#f6d4ff'];
const LIT = ['#6a2418', '#963c1c', '#c05c24', '#e08430', '#f6aa44', '#ffcc68', '#ffe69c', '#fffbe0'];
const CASE = ['#0a0614', '#120a20', '#1a102c', '#241838', '#302248', '#40305c', '#564474', '#786498'];

/** What never changes, painted once. */
export function board(): Sheet {
  const p = new Paint(320, 64, 0, ROOM).air('#ffffff', '#d8d0ff');
  p.box(0, ROOM, 320, 64, WOOD, (x, y, _, v) => 3.4 - v * 1.6 + brushed(0.8, 5)(x, y)).box(0, ROOM, 320, 0.5, WOOD, 0).box(0, ROOM + 0.5, 320, 0.5, WOOD, 5.6);
  // The marquee: milk glass in a red frame, with rails for the letters and a bulb every so often.
  const { x, y, w, h } = MARQUEE;
  p.box(x - 3.5, y - 2, w + 7, h + 5, WOOD, 0.4);
  p.box(x - 4, y - 2.5, w + 8, h + 5, ENAMEL, (_, __, ___, v) => 5.4 - v * 3, { ink: true, edge: 1 });
  p.box(x, y, w, h, PANE, (a, b, u, v) => 5.6 - Math.abs(v - 0.5) * 2.4 - Math.abs(u - 0.5) ** 4 * 22 + rough(0.25, 20, 3)(a, b), { ink: true, glows: true });
  for (const d of [1.5, h - 2]) p.box(x, y + d, w, 0.5, PANE, 2, { glows: true });
  for (let i = 1; i < 11; i++) p.box(x + (i * w) / 11, y, 0.5, h, PANE, 2.6, { glows: true });
  for (let i = 0; i < BULBS; i++) for (const d of [-1.5, h + 1]) p.box(x + bulb(i) - 0.5, y + d - 0.5, 1.5, 1.5, STUFF.gold, 4.6, { glows: true }).dot(x + bulb(i), y + d - 0.5, STUFF.gold, 7, true);
  // The wells the keys sit in, and a glass case.
  for (let i = 0; i < 15; i++) p.box(VERBS.x + (i % 5) * VERBS.w, VERBS.y + Math.floor(i / 5) * VERBS.h, VERBS.w - 1, VERBS.h - 1, WOOD, 0.6);
  p.box(SHELF.x - 1.5, SHELF.y - 1.5, SHELF.w * 5 + 3, SHELF.h * 2 + 3, STUFF.steel, (a, b, _, v) => 4.4 - v * 2 + brushed(0.7, 8)(a, b), { ink: true, edge: 1 });
  for (let l = 0; l < SHELF.down; l++) for (let k = 0; k < SHELF.across; k++) {
    p.box(SHELF.x + k * SHELF.w + 0.5, SHELF.y + l * SHELF.h + 0.5, SHELF.w - 1, SHELF.h - 1, CASE, (_, __, u, v) => 1.4 + v * 1.6 - Math.abs(u - 0.5), { ink: true });
    p.box(SHELF.x + k * SHELF.w + 0.5, SHELF.y + l * SHELF.h + SHELF.h - 2.5, SHELF.w - 1, 2, CASE, 4.2).box(SHELF.x + k * SHELF.w + 0.5, SHELF.y + l * SHELF.h + SHELF.h - 2.5, SHELF.w - 1, 0.5, CASE, 6);
  }
  for (const [a, b] of [[2.2, 175],  [315.5, 139], [315.5, 196], [2.2, 196], [2.2, 157]]) p.ball(a, b, 1.2, 1.2, STUFF.steel, {}, 4);
  return shown(p);
}
const bulb = (i: number) => 1.5 + (i * (MARQUEE.w - 4)) / (BULBS - 1);

const kept = new Map<string, Sheet>();
/** Something on the panel that looks the same each time, by its name. */
function put(g: CanvasRenderingContext2D, name: string, x: number, y: number, w: number, h: number, paint: (p: Paint) => void): void {
  let c = kept.get(name);
  if (!c) {
    const p = new Paint(w, h);
    paint(p);
    if (kept.size > 160) kept.delete(kept.keys().next().value!);
    kept.set(name, (c = shown(p)));
  }
  g.drawImage(c, Math.round(x * S), Math.round(y * S));
}

export interface Hover {
  spot: Spot | null;
  pressed: boolean;
}

/** Between the words on a key, which has none to spare. */
const SPACE = 4;
const wide = (words: string, font: Font) => words.split(' ').reduce((n, w) => n + measure(w, font) + SPACE, -SPACE);
const fitting = (words: string, wide: number, fonts: Font[], gap: number): Font => fonts.find((f) => measure(words, f, gap) <= wide * S) ?? fonts[fonts.length - 1];

export function panel(g: CanvasRenderingContext2D, world: World, top: number, hover: Hover, t: number, big: boolean): void {
  const live = new Live(g, 0);
  const { x, y, w, h } = MARQUEE;
  // While there's nothing to say, it says what's on.
  const idle = !!world.state.ended || (world.locked && !world.first);
  const sentence = (idle ? world.ix.game.title : world.sentence()).replace(/\s+/g, ' ').trim().toUpperCase();
  const gap = measure(sentence, 'big', 2) <= (w - 14) * S ? 2 : 1;
  const font = fitting(sentence, w - 10, ['big', 'say'], gap);
  put(g, `marquee ${sentence}`, x, y, w, h, (p) => void p.text(sentence, w / 2, h / 2, ['#1c0c1e', '#1c0c1e'], 3, { font, gap, glows: true }));
  // Lights that chase their own tails, faster when something is about to happen.
  if (!world.locked) for (let n = Math.floor(t * (world.wantsSecond ? 16 : 6)) % 4; n < BULBS; n += 4) for (const d of [-1.5, h + 1]) live.glow(x + bulb(n) + 0.25, y + d + 0.25, 3, '#ffd070', 0.9).dot(x + bulb(n), y + d, '#ffffff', 1, 2);

  const dim = world.locked ? 0.45 : 1;
  const verbs = world.ix.game.verbs.filter((v) => !world.state.dropped.includes(v.id));
  const face = big && verbs.every((v) => wide(v.name, 'big') <= (VERBS.w - 1.5) * S) ? 'big' : 'say';
  world.ix.game.verbs.forEach((v, i) => {
    if (!verbs.includes(v)) return;
    const [bx, by] = [VERBS.x + (i % VERBS.across) * VERBS.w, VERBS.y + Math.floor(i / VERBS.across) * VERBS.h];
    const over = !world.locked && !!hover.spot && 'verb' in hover.spot && hover.spot.verb === v.id;
    const on = !world.locked && world.verb === v.id && v.id !== 'walk';
    const down = over && hover.pressed;
    const look = on ? 'lit' : over ? 'hot' : 'key';
    g.globalAlpha = dim;
    put(g, `${look} ${down} ${v.name} ${face}`, bx, by, VERBS.w - 1, VERBS.h - 1, (p) => keycap(p, [v.name], look, down, VERBS.w - 1, VERBS.h - 1, face, i));
    g.globalAlpha = 1;
    if (on) live.glow(bx + VERBS.w / 2, by + VERBS.h / 2, 26, '#ff9a3c', 0.18 + drift(t * 6, 3) * 0.06, 0.6);
  });
  const mine = inventory(world.state, world.state.ego);
  mine.slice(top, top + SHOWN).forEach((id, i) => {
    const [l, u] = [SHELF.x + (i % SHELF.across) * SHELF.w, SHELF.y + Math.floor(i / SHELF.across) * SHELF.h];
    const over = !world.locked && !!hover.spot && 'thing' in hover.spot && hover.spot.thing === id;
    const used = world.first === id && world.wantsSecond;
    const look = used ? 2 : over ? 1 : 0;
    g.globalAlpha = dim;
    put(g, `thing ${id} ${look}`, l, u, SHELF.w, SHELF.h, (p) => tile(p, id, world.ix.object(id).name, look));
    g.globalAlpha = 1;
    if (look) live.glow(l + SHELF.w / 2, u + 3, 14, '#ffd890', 0.28, 0.7);
  });
  for (const way of [-1, 1] as const) {
    if (way < 0 ? top <= 0 : top + SHOWN >= mine.length) continue;
    const over = !!hover.spot && 'scroll' in hover.spot && hover.spot.scroll === way;
    put(g, `arrow ${way} ${over}`, SHELF.x + SHELF.w * SHELF.across + 1.5, SHELF.y + (way < 0 ? 5 : SHELF.h + 5), 9, 12, (p) => {
      const q = (v: number) => (way < 0 ? v : 12 - v);
      p.fill([4.5, q(1), 8.5, q(5.5), 6, q(5.5), 6, q(11), 3, q(11), 3, q(5.5), 0.5, q(5.5)], over ? LIT : HOT, (_, __, u, v) => 6 - u * 1.4 - v, { ink: true, edge: 1 });
    });
  }
}

type Look = 'key' | 'hot' | 'lit';
/** A verb on its key, in one line or two. */
function keycap(p: Paint, lines: string[], look: Look, down: boolean, kw: number, kh: number, face: Font, seed: number): void {
  const stuff = { lit: LIT, hot: HOT, key: KEY }[look];
  const d = down ? 1 : 0;
  const cut = (a: number, b: number, c: number, e: number) => [a + 1, b, a + c - 1, b, a + c - 1, b + 0.5, a + c - 0.5, b + 0.5, a + c - 0.5, b + 1, a + c, b + 1, a + c, b + e - 1, a + c - 1, b + e, a + 1, b + e, a, b + e - 1, a, b + 1];
  // The side of the key, and its top.
  p.fill(cut(0.5, 0.5 + d, kw - 1, kh - 1 - d), stuff, 1, { ink: true });
  p.fill(cut(0.5, 0.5 + d, kw - 1, kh - 3), stuff, (a, b, u, q) => 4.3 - q * 1.5 - u * 0.5 + rough(0.3, 9, seed)(a, b), { edge: 1.3 });
  p.box(2, 1 + d, kw - 5, 0.5, stuff, 6.4);
  lines.forEach((line, n) => {
    let at = Math.round(kw * S / 2 - wide(line, face) / 2);
    const y = (kh - 3) / 2 + 0.5 + d + (n - (lines.length - 1) / 2) * 8.5;
    for (const word of line.split(' ')) {
      p.text(word, at / S, y, look === 'lit' ? ['#200814', '#200814'] : ['#4a3060', '#fff4dc'], look === 'lit' ? 3 : look === 'hot' ? 7 : 6, { font: face, left: true, shade: look === 'lit' ? 0 : 2.4, glows: true });
      at += measure(word, face) + SPACE;
    }
  });
}
/** Something in the case: 0 is lying there, 1 is pointed at, and 2 is in use. */
function tile(p: Paint, id: string, name: string, look: 0 | 1 | 2): void {
  const [c, r] = [SHELF.w / 2, SHELF.h / 2];
  // A lamp in the lid of the case.
  const back = look === 2 ? LIT : look ? ['#3a2040', '#563052', '#7c4a64', '#a46c70', '#c89480', '#e6bc94', '#fae0b4', '#fff6dc'] : ['#1c1230', '#2c1c42', '#402a56', '#5a3e6a', '#78587c', '#98788e', '#bc9ea4', '#e0c8c0'];
  p.box(0.5, 0.5, SHELF.w - 1, SHELF.h - 1, back, (_, __, a, b) => 5.6 - Math.hypot((a - 0.5) * 3.4, b * 3.6) * 0.95, { ink: true, glows: true });
  p.box(0.5, SHELF.h - 2.5, SHELF.w - 1, 2, back, 3.4, { glows: true }).box(0.5, SHELF.h - 2.5, SHELF.w - 1, 0.5, back, look ? 7 : 5.6, { glows: true });
  const paint = things[id];
  if (paint) paint(p, c, r - 0.5 - (look ? 0.5 : 0));
  else tag(p, name, c, r);
}

// ---- The same keys and the same case, as buttons for fingers. `dots` is how many of the picture's pixels go across, `tall` how many down ----

/** How many dots the longest word takes, so that all keys can have the same letters. */
export const bigWord = (names: string[]): number => Math.max(...names.flatMap((n) => n.split(' ')).map((w) => measure(w, 'big'))) + 5;
export function bigKey(name: string, look: Look, down: boolean, dots: number, tall: number): Sheet {
  const [w, h] = [dots / S, tall / S];
  const words = name.split(' ');
  const room = dots - 5;
  const [face, lines]: [Font, string[]] = measure(name, 'big') + (words.length - 1) * SPACE <= room ? ['big', [name]] : words.length > 1 && tall > 40 && words.every((word) => measure(word, 'big') <= room) ? ['big', words] : ['say', [name]];
  const p = new Paint(w, h);
  keycap(p, lines, look, down, w, h, face, name.length);
  return shown(p);
}
export function bigThing(id: string, name: string, look: 0 | 1 | 2): Sheet {
  const p = new Paint(SHELF.w, SHELF.h);
  tile(p, id, name, look);
  return shown(p);
}

/** For something nobody has drawn: its name, on a tag. */
function tag(p: Paint, name: string, x: number, y: number): void {
  p.fill([x - 9, y - 6, x + 6, y - 6, x + 9.5, y, x + 6, y + 6, x - 9, y + 6], STUFF.cream, (_, __, u, v) => 6 - u - v, { ink: true, edge: 1 }).ball(x + 6, y, 1, 1, STUFF.night, {}, 1);
  const words = name.split(' ').slice(0, 3);
  words.forEach((s, i) => p.text(s.slice(0, 8), x - 2, y + (i - (words.length - 1) / 2) * 3.5, STUFF.night, 1, { font: 'tiny' }));
}

const ARROW = ['X', 'XX', 'XoX', 'XooX', 'XoooX', 'XooooX', 'XoooooX', 'XooooooX', 'XoooooooX', 'XooooooooX', 'XoooooooooX', 'XooooooooooX', 'XooooooXXXXX', 'XoooXooX', 'XooX XooX', 'XoX  XooX', 'XX    XooX', 'X     XooX', '       XX'];
/** A pointer: an arrow, hotter over something that can be used. Or three dots that agree, while something is happening. In the picture's pixels, drawn `k` times as big. */
export function pointer(g: CanvasRenderingContext2D, x: number, y: number, k: number, busy: boolean, over: boolean, t: number): void {
  const [l, u] = [Math.round(x * S), Math.round(y * S)];
  const dot = (a: number, b: number, c: string, w = 1, h = 1) => { g.fillStyle = c; g.fillRect((l + a) * k, (u + b) * k, w * k, h * k); };
  if (busy) {
    for (let i = 0; i < 3; i++) {
      const up = Math.round(Math.max(0, Math.sin(t * 7 - i * 0.8)) * 4);
      dot(i * 8 + 1, 5 - up, '#120a1e', 4, 6); dot(i * 8, 6 - up, '#120a1e', 6, 4); dot(i * 8 + 1, 6 - up, '#ffd878', 4, 4); dot(i * 8 + 1, 6 - up, '#fffbe0', 2, 2);
    }
    return;
  }
  const fill = over ? ['#fff0b0', '#ffb84a', '#d9722c'] : ['#ffffff', '#f6e8dc', '#b8a4c4'];
  ARROW.forEach((row, b) => [...row].forEach((ch, a) => { if (ch !== ' ') dot(a, b, ch === 'X' ? '#120a1e' : row[a + 1] === 'X' ? fill[2] : a < 3 && b < 11 ? fill[0] : fill[1]); }));
}
