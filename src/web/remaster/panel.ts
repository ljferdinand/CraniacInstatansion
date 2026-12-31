/** Below the picture: a marquee that spells out the command, the verbs, and a shelf with whatever the kid is carrying. */
import type { World } from '../../core/world.ts';
import { inventory } from '../../core/logic.ts';
import { FONT, INK, type Pen, chance, darker, fade } from './brush.ts';
import { things } from './rooms/things.ts';

export const ROOM = 136;
const MARQUEE = { x: 5, y: 138, w: 310, h: 12 };
const VERBS = { x: 6, y: 153.5, w: 37, h: 14.6, across: 5 };
const SHELF = { x: 198, y: 153.5, w: 22, h: 22, across: 5, down: 2 };
const SHOWN = SHELF.across * SHELF.down;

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

/** What never changes, painted once. */
export function board(p: Pen): void {
  p.box(-2, ROOM, 324, 66, p.ramp(0, ROOM, 0, 200, '#2b1d3f', '#1a1129', '#120b1e'));
  p.wash(0, ROOM, 320, 64, '#5a3a7a', 0.09, 9).dabs(0, ROOM, 320, 64, 220, ['#6a4a8a', '#0a0614'], [2.2, 0.5], 0.25);
  // The marquee: lit from behind, on rails, with letters that slide.
  const { x, y, w, h } = MARQUEE;
  p.box(x - 1.5, y - 1.5, w + 3, h + 3, { fill: '#b8403c', shade: '#6d1f36', lit: '#ff9a6a', w: 0.9 });
  p.box(x, y, w, h, { fill: p.ramp(0, y, 0, y + h, '#fff6d8', '#ffe9ae', '#f6cf86'), w: 0.7 });
  p.line([x, y + 2, x + w, y + 2], '#d9b06a', 0.35, { soft: false }).line([x, y + h - 2, x + w, y + h - 2], '#d9b06a', 0.35, { soft: false });
  for (let i = 0; i < 38; i++) for (const d of [-0.75, h + 0.75]) p.oval(x + 4 + i * 8.17, y + d, 0.55, 0.55, { fill: '#ffe08a', ink: null });
  // The shelf.
  for (let l = 0; l < SHELF.down; l++) for (let k = 0; k < SHELF.across; k++) {
    p.box(SHELF.x + k * SHELF.w + 1, SHELF.y + l * SHELF.h + 1, SHELF.w - 2, SHELF.h - 2, { fill: '#241733', shade: '#170e24', w: 0.7 });
  }
  const roll = chance(4);
  for (let i = 0; i < 9; i++) p.oval(roll() * 320, ROOM + 14 + roll() * 48, 0.4, 0.4, fade('#c9a8ff', 0.3));
}

export interface Hover {
  spot: Spot | null;
  pressed: boolean;
}

export function panel(p: Pen, world: World, top: number, hover: Hover, t: number): void {
  const { g } = p;
  const { x, y, w, h } = MARQUEE;
  // While there's nothing to say, it says what's on.
  const idle = !!world.state.ended || (world.locked && !world.first);
  const sentence = (idle ? world.ix.game.title : world.sentence()).replace(/\s+/g, ' ').trim();
  p.text(sentence.toUpperCase(), x + w / 2, y + h / 2 + 0.4, 7.4, '#3a1626', { font: FONT.verb, squeeze: w - 12 });
  // A light that chases its own tail, faster when something is about to happen.
  const lamp = Math.floor(t * (world.wantsSecond ? 14 : 5)) % 38;
  if (!world.locked) for (const n of [lamp, (lamp + 13) % 38, (lamp + 26) % 38]) for (const d of [-0.75, h + 0.75]) p.glow(x + 4 + n * 8.17, y + d, 2.6, '#fff0b0', 0.8);

  g.save();
  g.globalAlpha = world.locked ? 0.42 : 1;
  world.ix.game.verbs.forEach((v, i) => {
    if (world.state.dropped.includes(v.id)) return;
    const [bx, by] = [VERBS.x + (i % VERBS.across) * VERBS.w, VERBS.y + Math.floor(i / VERBS.across) * VERBS.h];
    const over = !world.locked && !!hover.spot && 'verb' in hover.spot && hover.spot.verb === v.id;
    const on = !world.locked && world.verb === v.id && v.id !== 'walk';
    const down = over && hover.pressed ? 0.7 : 0;
    const c = on ? '#ffb84a' : over ? '#7a4aa8' : '#43295e';
    if (on) p.glow(bx + VERBS.w / 2, by + VERBS.h / 2, 24, '#ffb84a', 0.35, 0.6);
    p.box(bx + 1.6, by + 2, VERBS.w - 2.4, VERBS.h - 2.6, '#0d0716');
    p.box(bx + 1, by + 1 + down, VERBS.w - 2.4, VERBS.h - 2.8, { fill: c, shade: darker(c, 0.4), lit: on ? '#fff0b0' : over ? '#b98ae0' : '#6a4a8c', w: 0.7, by: [0.6, 0.9], wob: 0.12 });
    p.text(v.name, bx + VERBS.w / 2 - 0.1, by + VERBS.h / 2 + down, 8.6, on ? '#3a1626' : over ? '#ffffff' : '#f0dcb8', { font: FONT.verb, squeeze: VERBS.w - 6 });
  });
  const mine = inventory(world.state, world.state.ego);
  mine.slice(top, top + SHOWN).forEach((id, i) => {
    const [cx, cy] = [SHELF.x + (i % SHELF.across) * SHELF.w + SHELF.w / 2, SHELF.y + Math.floor(i / SHELF.across) * SHELF.h + SHELF.h / 2];
    const over = !world.locked && !!hover.spot && 'thing' in hover.spot && hover.spot.thing === id;
    const used = world.first === id && world.wantsSecond;
    p.box(cx - SHELF.w / 2 + 1, cy - SHELF.h / 2 + 1, SHELF.w - 2, SHELF.h - 2, { fill: used ? '#ffd98a' : over ? '#fff0cc' : '#e9d3a8', shade: used ? '#e09a3c' : '#c29a72', lit: '#fffaf0', w: 0.8, by: [0.8, 0.9] });
    g.save();
    g.translate(cx, cy);
    const s = over ? 1.1 : 1;
    if (over) g.rotate(Math.sin(t * 9) * 0.035);
    g.scale(s, s);
    p.seed = 5;
    thing(p, id, world.ix.object(id).name);
    g.restore();
  });
  for (const way of [-1, 1] as const) {
    const can = way < 0 ? top > 0 : top + SHOWN < mine.length;
    if (!can) continue;
    const [ax, ay] = [SHELF.x + SHELF.w * SHELF.across + 4.4, SHELF.y + (way < 0 ? SHELF.h * 0.5 : SHELF.h * 1.5)];
    const over = !!hover.spot && 'scroll' in hover.spot && hover.spot.scroll === way;
    p.shape([ax - 3, ay - way * 2.6, ax + 3, ay - way * 2.6, ax, ay + way * 3.4], { fill: over ? '#ffd98a' : '#c9a8ff', w: 0.7 });
  }
  g.restore();
}

/** A drawing of something carried, or its name on a tag if nobody has drawn it. */
function thing(p: Pen, id: string, name: string): void {
  const paint = things[id];
  if (paint) return void paint(p, 0, 0);
  p.shape([-8, -5, 5, -5, 8.4, 0, 5, 5, -8, 5], { fill: '#f7ead0', w: 0.7 }).oval(5, 0, 0.8, 0.8, { fill: INK, ink: null });
  const words = name.split(' ');
  words.slice(0, 3).forEach((s, i) => p.text(s, -1.6, (i - (Math.min(3, words.length) - 1) / 2) * 3.1, 3, '#3a1626', { font: FONT.verb, squeeze: 11 }));
}

/** A pointer: an arrow with nothing to do, or a hand's idea of a finger. */
export function pointer(p: Pen, x: number, y: number, busy: boolean, over: boolean, t: number): void {
  if (busy) {
    // Something is happening. Three dots that agree.
    for (let i = 0; i < 3; i++) p.oval(x + 1 + i * 3.6, y + 3 - Math.max(0, Math.sin(t * 7 - i * 0.8)) * 1.8, 1.15, 1.15, { fill: '#ffe7a6', w: 0.5, wob: 0 });
    return;
  }
  if (over) p.glow(x, y, 9, '#ffd98a', 0.5);
  p.shape([x, y, x + 6.6, y + 5.3, x + 3.7, y + 5.7, x + 5.3, y + 9.2, x + 3.4, y + 10, x + 1.9, y + 6.5, x - 0.2, y + 8.5], { fill: over ? '#ffb84a' : '#fff6e0', shade: over ? '#d9722c' : '#c9b8c8', w: 0.8, wob: 0, by: [-0.9, 0.3] });
}
