/** What the rooms of the house on Dredge Hill share: papered walls over dark panels, doors, boards, rugs, and lamps that are doing their best. */
import { type Paint, S, STUFF, type Stuff, chance, cloud } from '../../paint.ts';
import type { Live } from '../../live.ts';
import { drift } from '../../live.ts';

/** The colors only this house comes in. */
export const MAHOGANY = ['#170818', '#2c101e', '#461a24', '#62282a', '#813a30', '#a2523a', '#c4754a', '#eaa86c'];
export const WALNUT = ['#120a18', '#20121f', '#342028', '#4c3030', '#694538', '#885e44', '#ac8156', '#d6b07a'];
export const WINE = ['#1a0818', '#300e22', '#4a152a', '#681f32', '#87303a', '#a84a44', '#c86c54', '#eaa070'];
export const BOTTLE = ['#08121e', '#0d1e28', '#153032', '#1f453c', '#2f5e48', '#4a7c56', '#76a06c', '#b4cc92'];
export const PLUM = ['#0c0a22', '#151234', '#211c4a', '#312a62', '#473c7c', '#625496', '#8a78b2', '#c0aed4'];
export const LAGOON = ['#08142a', '#0e233c', '#173a50', '#225464', '#347276', '#549488', '#86bc9e', '#cce6bc'];
export const TOBACCO = ['#140c14', '#26161c', '#3c2424', '#55362c', '#735036', '#957042', '#bc9858', '#e6ca86'];
export const SIDING = ['#100c2a', '#1c153c', '#2c2052', '#3f2e68', '#56407e', '#725896', '#987cb2', '#c8aed2'];
export const BRASS = STUFF.gold;
export const IRON = ['#08070f', '#100e1a', '#1a1828', '#282638', '#3a384c', '#525064', '#747286', '#a4a2b2'];
export const STONE = ['#0e0e20', '#191a30', '#282a42', '#3c3f58', '#55586f', '#737688', '#989aa4', '#c8c8c4'];
export const BONE = ['#3c2c48', '#62485a', '#8c6e70', '#b4968a', '#d4bca4', '#ecdcc0', '#f8f0dc', '#ffffff'];
export const GREENWARE = ['#081c20', '#0e302e', '#184a3c', '#28684a', '#428a58', '#6aae68', '#a2d084', '#e0f2b4'];

// ---- Walls ----

/** Half of each motif. The other half is its mirror image. */
const MOTIFS = {
  damask: ['.........#', '........##', '.......###', '.......##.', '......##.#', '...#..##.#', '..###..#.#', '.##.##.###', '.#...####.', '.##....##.', '..##.#.###', '....##..##', '...##....#', '..##..##.#', '..#..####.', '..#..#.##.', '..##...#.#', '...#####.#', '......##..', '.......##.', '........##', '.........#'],
  /** A flower, probably. */
  flower: ['.......#', '..#...##', '..##..#.', '...####.', '.....###', '.###.#..', '#####..#', '.###..##', '..##..##', '#####..#', '.###.#..', '.....###', '...####.', '..##..#.', '..#...##', '.......#', '.......#', '.....#.#', '....##.#', '.....###', '.......#'],
  bell: ['......#', '.....#.', '.....#.', '....##.', '....###', '...####', '...####', '...####', '...####', '..#####', '..#####', '.######', '.######', '.......', '......#', '......#'],
  leaf: ['.......#', '......##', '.....##.', '....##.#', '...##.##', '...#.##.', '...##..#', '....####', '.......#', '..##...#', '.####..#', '.##.##.#', '..##..##', '...#####', '.......#', '.......#', '.......#'],
} as const;
export type Motif = keyof typeof MOTIFS;
const pattern = (name: Motif, across: number, down: number) => {
  const m = MOTIFS[name];
  const half = m[0].length;
  return (x: number, y: number): boolean => {
    const col = Math.floor(x / across);
    const [u, v] = [((x % across) + across) % across - ((across - half * 2) >> 1), ((y + (col & 1 ? down >> 1 : 0)) % down + down) % down];
    if (u < 0 || u >= half * 2 || v >= m.length) return false;
    return m[v][u < half ? u : half * 2 - 1 - u] === '#';
  };
};

export interface Walls { paper: Stuff; motif?: Motif; ink?: Stuff; mid?: number; print?: number; panels?: number; ground?: number; wood?: Stuff; seed?: number }
/** A papered wall over dark panels, all the way across. */
export function walls(p: Paint, w: number, { paper, motif = 'damask', ink = paper, mid = 3.2, print = 1, panels = 73, ground = 100, wood = MAHOGANY, seed = 1 }: Walls): void {
  const [across, down] = { damask: [32, 44], flower: [28, 40], bell: [26, 34], leaf: [24, 30] }[motif];
  const on = pattern(motif, across, down);
  // Stripes, a print, and where the damp has been at it.
  p.box(0, 0, w, panels, paper, (x, _, __, v) => mid - 0.5 + v * 0.5 + (Math.floor(x / across) & 1 ? 0.35 : -0.25) + (x % across === 0 ? -0.8 : 0), { grain: (x, y) => (cloud(x / 2.2, y / 2.2, seed + 9) - 0.5) * 0.7 });
  p.box(0, 0, w, panels, ink, (x, y, _, v) => mid - 0.5 + v * 0.5 + print + (chance(x >> 1, y >> 1, seed) > 0.9 ? -1 : 0), { holes: (x, y) => !on(x, y) });
  p.wear(0, 0, w, panels, -0.8, 46, seed + 3, 0.42).wear(0, 0, w, panels, 0.5, 30, seed + 7, 0.3);
  for (let i = 0; i < w / 60; i++) { const x = chance(i, 1, seed + 4) * w; p.fall(x, 8, 1 + chance(i, 2, seed + 4) * 3, 14 + chance(i, 3, seed + 4) * 34, -1, 0); }
  // A cornice, and a rail to hang pictures from.
  p.box(0, 0, w, 7, wood, (_, y) => [1.4, 1.6, 3.4, 4.6, 4, 3.2, 2.6, 2.2, 3.8, 3, 1.8, 1.2, 0.6, 0.4][y] ?? 1, { grain: (x, y) => (x % 8 < 5 && y > 7 && y < 11 ? 1 : 0) }).fall(0, 7, w, 9, -1.9, 0);
  panelling(p, w, panels, ground, wood, seed);
}
export function panelling(p: Paint, w: number, top: number, ground: number, wood: Stuff = MAHOGANY, seed = 1): void {
  const tall = ground - top;
  p.box(0, top, w, tall, wood, 2.5, { grain: (x, y) => (cloud(x / 3, y / 40, seed + 2) > 0.66 ? -0.7 : cloud(x / 3, y / 40, seed + 2) < 0.28 ? 0.5 : 0) });
  // A rail with a shine on it.
  p.box(0, top, w, 2.5, wood, (x, y) => [5.6, 4.4, 3, 1.6, 0.8][y - top * S] + (cloud(x / 20, 1, seed) > 0.66 ? 0.8 : 0)).fall(0, top + 2.5, w, 3, -1.6, 0);
  for (let x = 2; x < w; x += 26) {
    p.box(x, top + 6, 21, tall - 12, wood, 1.1).box(x + 1, top + 7, 19, tall - 14, wood, 2.7, { edge: -1.2 }).box(x + 3.5, top + 9.5, 14, tall - 19, wood, (a, b, _, v) => 3.3 - v * 0.6 + (cloud(a / 2.6, b / 24, x + seed) > 0.62 ? -0.8 : 0), { edge: 1.1 });
  }
  p.box(0, ground - 4.5, w, 4.5, wood, (_, y) => 4.6 - (y - (ground - 4.5) * S) * 0.5, { ink: true }).tone([0, ground - 1, w, ground - 1, w, ground, 0, ground], -1.6);
}

/** Boards that run across, wider the nearer they are, and waxed once. */
export function boardsIn(p: Paint, w: number, ground: number, stuff: Stuff = WALNUT, seed = 3, mid = 3.3): void {
  const edges = [0];
  for (let k = 0, tall = 3.4; edges[k] < 138 - ground; k++, tall *= 1.24) edges.push(edges[k] + tall);
  const rowAt = (y: number) => { let k = 0; while (k < edges.length - 2 && y / S - ground >= edges[k + 1]) k++; return k; };
  p.box(0, ground, w, 136 - ground, stuff, (x, y) => {
    const k = rowAt(y);
    const long = 130 + k * 26;
    const at = x + chance(k, 1, seed) * long + (x - w) * 0.0;
    const plank = Math.floor(at / long);
    const d = Math.round(y - (ground + edges[k]) * S);
    const own = (chance(k, plank, seed + 1) - 0.5) * 1.1;
    const g = cloud(x / (24 + k * 5) + k * 5, y / (1 + k * 0.3), seed + 2);
    const cut = ((at % long) + long) % long;
    if (d <= 0) return mid - 2.3;
    if (cut < 1) return mid - 1.9;
    const nail = d === 3 + (k >> 1) && (cut < 5 && cut >= 4 || cut > long - 5 && cut <= long - 4);
    return mid + own + (d === 1 ? 0.9 : 0) + (g > 0.66 ? -0.9 : g < 0.26 ? 0.6 : 0) + (nail ? -1.8 : 0);
  });
  p.fall(0, ground, w, 7, -2.2, 0).fall(0, 124, w, 12, 0, -0.8);
}

/** A carpet from a shop that had closed, seen at a slant. Its fringe is at both ends. */
export function rug(p: Paint, x: number, y: number, w: number, h: number, field: Stuff = STUFF.red, edge: Stuff = BRASS, figure: Stuff = STUFF.teal, seed = 2): void {
  const lean = (v: number) => (1 - v) * h * 0.7;
  const shape = (d: number) => [x + lean(d / h) + d * 1.6, y + d, x + w - lean(d / h) - d * 1.6, y + d, x + w - lean(1 - d / h) - d * 1.6, y + h - d, x + lean(1 - d / h) + d * 1.6, y + h - d];
  p.shadow(x + w / 2, y + h, w / 2 + 3, 2.4, 1.6);
  for (let j = 0; j < h; j += 1) { const v = j / h; for (const s of [-1, 1]) { const e = s < 0 ? x + lean(v) : x + w - lean(v); p.box(s < 0 ? e - 2.5 : e, y + j, 2.5, 0.5, BONE, 3.6 + (j % 2)); } }
  const knots = (a: number, b: number) => ((a + b) % 2 ? 0.18 : -0.18) + (cloud(a / 30, b / 7, seed) - 0.5) * 1.1;
  p.fill(shape(0), field, 2.6, { grain: knots, ink: true }).fill(shape(1), edge, 3, { grain: knots }).fill(shape(2), field, 2, { grain: knots });
  p.fill(shape(2.5), figure, (a, b) => 2.4 + ((a >> 2) + (b >> 1)) % 3 * 0.7, { grain: knots }).fill(shape(4.5), edge, 3.4, { grain: knots }).fill(shape(5), field, (_, __, u) => 3.4 - Math.abs(u - 0.5) * 0.8, { grain: knots });
  // Medallions all along it.
  const n = Math.max(1, Math.round((w - h * 2) / 44));
  for (let i = 0; i < n; i++) {
    const cx = x + w / 2 + (i - (n - 1) / 2) * 44;
    const r = (h - 11) / 2;
    const star = (q: number) => [cx - r * 2.2 * q, y + h / 2, cx - r * 0.9 * q, y + h / 2 - r * 0.45 * q, cx, y + h / 2 - r * q, cx + r * 0.9 * q, y + h / 2 - r * 0.45 * q, cx + r * 2.2 * q, y + h / 2, cx + r * 0.9 * q, y + h / 2 + r * 0.45 * q, cx, y + h / 2 + r * q, cx - r * 0.9 * q, y + h / 2 + r * 0.45 * q];
    p.fill(star(1), edge, 3.2, { grain: knots }).fill(star(0.82), figure, 2.8, { grain: knots }).fill(star(0.5), edge, 4, { grain: knots }).fill(star(0.28), field, 2, { grain: knots });
    for (const d of [-1, 1]) p.fill([cx + d * 22, y + h / 2 - 1.6, cx + d * 22 + 3, y + h / 2, cx + d * 22, y + h / 2 + 1.6, cx + d * 22 - 3, y + h / 2], edge, 3.6, { grain: knots });
  }
}

// ---- Doors ----

export interface Door { wood?: Stuff; frame?: Stuff; words?: string; base?: number; glass?: 'lit' | 'night'; mid?: number; knob?: 'left' | 'right'; seed?: number }
/** A paneled door in its frame, 40 wide and 72 high. */
export function door(p: Paint, x: number, { wood = MAHOGANY, frame = MAHOGANY, words, base = 104, glass, mid = 3.4, knob = 'right', seed = Math.round(x) }: Door = {}): void {
  const y = base - 72;
  const grain = (a: number, b: number) => { const g = cloud(a / 2.4, b / 34, seed); return g > 0.66 ? -0.8 : g < 0.28 ? 0.5 : 0; };
  p.fall(x + 40, y + 4, 4, base - y - 4, -1.3, -1.3, true);
  // Architrave, with blocks at the corners and a lintel that means it.
  p.box(x, y, 40, 72, frame, (_, __, u) => mid + 0.5 - u * 0.5, { ink: true, grain: (a) => { const d = Math.min(a - x * S, (x + 40) * S - 1 - a); return d === 2 || d === 5 ? -1.4 : d === 3 ? 1 : 0; } });
  p.box(x - 1.5, y - 4, 43, 5, frame, (_, b) => mid + 1.6 - (b - (y - 4) * S) * 0.28, { ink: true, edge: 1 }).box(x - 2.5, y - 5.5, 45, 2, frame, mid + 1.6, { ink: true, edge: 1 }).tone([x + 1, y + 1, x + 39, y + 1, x + 39, y + 3, x + 1, y + 3], -1.2);
  p.box(x + 4, y + 4, 32, 68, frame, 0.4).box(x + 5, y + 5, 30, 67, wood, (_, __, u, v) => mid + 0.2 - u * 0.7 - v * 0.4, { edge: 1.2, grain });
  const panel = (px: number, py: number, w: number, h: number) => p.box(px, py, w, h, wood, mid - 1.9).box(px + 0.5, py + 0.5, w - 1, h - 1, wood, mid - 0.7, { edge: -1.6, grain }).box(px + 2.5, py + 2.5, w - 5, h - 5, wood, (_, __, u, v) => mid + 0.4 - u * 0.6 - v * 0.5, { edge: 1.3, grain });
  if (glass) {
    p.box(x + 8, y + 9, 24, 24, wood, mid - 2).box(x + 9, y + 10, 22, 22, glass === 'lit' ? STUFF.lamp : STUFF.glass, (a, b, u, v) => (glass === 'lit' ? 5.6 - Math.hypot(u - 0.5, v - 0.4) * 3 + (((a >> 2) + (b >> 2)) & 1 ? 0.4 : 0) : 1.8 + v * 1.4 + ((a + b) % 30 < 6 ? 1.6 : 0)), { glows: glass === 'lit', edge: glass === 'lit' ? 0 : -1 });
    p.box(x + 19.5, y + 9, 1, 24, wood, mid - 1.4).box(x + 8, y + 20.5, 24, 1, wood, mid - 1.4);
  } else for (const d of [8, 21.5]) panel(x + d, y + 9, 10.5, 24);
  for (const d of [8, 21.5]) panel(x + d, y + 42, 10.5, 25);
  const k = knob === 'right' ? x + 31.5 : x + 8.5;
  p.box(k - 1.5, y + 34, 3, 7, BRASS, (_, __, u) => 4 - u * 1.4, { ink: true, edge: 1 }).ball(k, y + 36.4, 1.7, 1.7, BRASS, { ink: true }, 4.6).dot(k - 0.5, y + 35.5, BRASS, 7).dot(k - 0.25, y + 39, STUFF.night, 0);
  // The step, worn in the middle.
  p.box(x + 3, base - 1, 34, 1.5, WALNUT, (_, __, u) => 4.6 - Math.abs(u - 0.5) * 2, { ink: true }).tone([x, base + 0.5, x + 40, base + 0.5, x + 43, base + 3.5, x + 2, base + 3.5], -1.3);
  if (words) plaque(p, x + 20, y - 11, words);
}
/** Somebody in this house labels things. */
export function plaque(p: Paint, x: number, y: number, words: string, stuff: Stuff = BRASS): void {
  const w = words.length * 4.2 + 7;
  p.tone([x - w / 2 + 1, y + 5, x + w / 2 + 1, y + 5, x + w / 2 + 1, y + 6.5, x - w / 2 + 1, y + 6.5], -1.4);
  p.box(x - w / 2, y - 4.5, w, 9, stuff, (a, _, u, v) => 4.4 - u * 1 - v * 1 + ((a + 400) % 23 < 2 ? 0.8 : 0), { edge: 1.4, ink: true }).text(words, x + 0.25, y + 0.25, MAHOGANY, 0.6, {});
  for (const d of [-1, 1]) p.dot(x + d * (w / 2 - 1.5), y - 0.25, STUFF.night, 1);
}

/** What holds a picture up in this house: a wire, a nail, and a lot of gilt. Leaves the middle to somebody else. */
export function gilt(p: Paint, x: number, y: number, w: number, h: number, { wide = 4, mid = 3.8, hang = 7 } = {}): void {
  if (hang) p.line([x + w * 0.2, y, x + w / 2, y - hang, x + w * 0.8, y], IRON, 5).dot(x + w / 2, y - hang, BRASS, 6);
  p.tone([x + 2, y + h, x + w + 3, y + h, x + w + 3, y + 3, x + w, y + 3, x + w, y + h + 3, x + 2, y + h + 3], -1.5).fall(x + 2, y + h, w, 3, -1.6, -0.4);
  p.box(x, y, w, h, BRASS, (a, b, u, v) => { const d = Math.min(a - x * S, b - y * S, (x + w) * S - 1 - a, (y + h) * S - 1 - b); return mid + 0.5 - u * 0.7 - v * 1 + (d === 2 || d === wide * S - 2 ? -1.3 : d === 3 ? 1.2 : (a + b) % 6 < 2 && d > 3 && d < wide * S - 2 ? 0.9 : 0); }, { ink: true, edge: 1.3 });
  for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) p.ball(a + (a === x ? wide / 2 : -wide / 2), b + (b === y ? wide / 2 : -wide / 2), wide * 0.55, wide * 0.55, BRASS, {}, mid + 0.6);
  p.box(x + wide, y + wide, w - wide * 2, h - wide * 2, STUFF.night, 0.6, { edge: -0.6 });
}

// ---- Lamps ----

/** A lamp on the wall, with a bracket and a glass shade. `y` is the middle of the light. */
export function sconce(p: Paint, x: number, y: number, power = 0.8, color = '#ffb052'): void {
  p.fill([x - 2.5, y + 8, x + 2.5, y + 8, x + 2, y + 14, x, y + 16, x - 2, y + 14], BRASS, (_, __, u) => 4.6 - u * 1.8, { ink: true, edge: 1 }).line([x, y + 10, x, y + 5], BRASS, 5, 2);
  p.fill([x - 2, y + 5.5, x + 2, y + 5.5, x + 1, y + 7, x - 1, y + 7], BRASS, 5, { ink: true });
  p.fill([x - 2, y + 5, x - 4.2, y + 1, x - 3.4, y - 3, x - 2.4, y - 6, x + 2.4, y - 6, x + 3.4, y - 3, x + 4.2, y + 1, x + 2, y + 5], STUFF.lamp, (_, __, u, v) => 6.8 - Math.hypot((u - 0.5) * 1.6, v - 0.6) * 4, { soft: true, glows: true }).line([x - 2.6, y - 6, x + 2.6, y - 6], STUFF.lamp, 3, 1, { glows: true });
  p.lamp(x, y, 62, color, power, 1, 2).lamp(x, y - 2, 22, '#ffe2a0', power * 0.6, 1, 1);
}
/** What a lamp does all by itself, since nobody here trusts the wiring. */
export function flicker(l: Live, t: number, x: number, y: number, seed: number, r = 30, color = '#ffb04a'): void {
  l.glow(x, y, r, color, 0.2 + 0.16 * drift(t * 3, seed) + (drift(t * 11, seed + 5) > 0.86 ? 0.12 : 0));
  const u = drift(t * 9, seed + 2);
  l.dot(x - 0.5, y + 1 - u * 1.5, '#fffbe0', 1, 2).dot(x, y + 2, '#fff0a0');
}
/** Motes in the light. */
export function dust(l: Live, t: number, x: number, y: number, w: number, h: number, n: number, color = '#ffe2b0'): void {
  for (let i = 0; i < n; i++) {
    const u = (t * (0.012 + chance(i, 1, 5) * 0.02) + chance(i, 2, 5)) % 1;
    l.dot(x + ((chance(i, 3, 5) * w + Math.sin(t * 0.4 + i) * 4 + w) % w), y + h * (1 - u), color, 0.18 + 0.3 * Math.sin(u * Math.PI) * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2)));
  }
}
/** A candle and its flame, for `live`. */
export function flame(l: Live, t: number, x: number, y: number, seed: number, glow = 12): void {
  const [lean, tall] = [Math.round((drift(t * 4, seed) - 0.5) * 2) / 2, 2.5 + drift(t * 7, seed + 1)];
  l.box(x - 0.5, y - 1, 1.5, 1, '#5a78d8').box(x - 0.5 + lean * 0.5, y - tall, 1.5, tall - 0.5, '#ffb040').box(x + lean * 0.5, y - tall - 1, 0.5, tall, '#fff2b0');
  if (glow) l.glow(x, y - 1, glow, '#ffa640', 0.22 + 0.12 * drift(t * 6, seed + 2));
}
/** Shadows gather in the corners of every room here. */
export const corners = (p: Paint, w: number, much = 0.5, color = '#0a0620') => p.wash(color, (x, y) => much * Math.max(0, Math.max(0, 1 - Math.min(x, w - x) / 60) * 0.75 + Math.max(0, (y - 112) / 40) + Math.max(0, (22 - y) / 44)));
