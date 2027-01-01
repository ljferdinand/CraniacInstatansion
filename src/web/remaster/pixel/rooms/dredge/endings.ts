/** Places that only exist once a night on the hill has gone wrong. */
import { Paint, S, STUFF, type Stuff, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import { frame } from '../../../roto/bones.ts';
import { GROWN } from '../../../roto/cast.ts';
import { Figure, SHEET } from '../../../roto/figure.ts';
import { CALM } from '../../../roto/head.ts';
import { type Art, type Light, sky, weave } from '../art.ts';
import { dark as nothing, white as bright } from '../endings.ts';
import { BONE, BRASS, GREENWARE, IRON, MAHOGANY, SIDING, STONE, WALNUT, WINE, gilt } from './house.ts';
import { TIMBER, TRIM } from './porch.ts';

const NIGHT: Light = { tint: '#a8a4d4', shade: '#6460a8', rim: '#8a9ae0', from: -1, ground: 0.4 };
export const dark = nothing;
export const white = bright;

// ---- The furnace: the hill, from as far off as anybody can run ----

/** Where the house stands, and where the road the kids are on begins. */
const [HILL, TOP, ROAD] = [212, 78, 112];
const LAND = ['#04040f', '#07071a', '#0c0b26', '#131134', '#1e1a46', '#2e265c', '#483a78', '#6e5898'];
const FIRE = ['#3a0c22', '#6c1828', '#a82e2a', '#dc5a2c', '#f88c3a', '#ffc05c', '#ffe89c', '#fffbe8'];
const SMOKE = ['#140a1c', '#2c1226', '#561e2c', '#8c3430', '#c45a34', '#ec8c44', '#ffc46c', '#fff0b8'];
const EMBERS = ['#07050e', '#0f0a18', '#1a1122', '#2a182c', '#441e30', '#702c30', '#b04a30', '#f48c44'];
const GLOW = ['#4a1638', '#7c2440', '#b43e42', '#e06a44', '#f89c50', '#ffc870', '#ffe8a4', '#fffbe0'];
const hillAt = (x: number) => 93 - 15 * Math.exp(-(((x - HILL) / 34) ** 2)) - 1.5 * Math.sin(x / 10) - cloud(x / 3, 0, 5);

/** A roll of smoke: where it is, and how far it reaches across and down. */
type Puff = readonly [x: number, y: number, rx: number, ry: number];
/** Rolls of smoke in front of each other, last one nearest. The fire is inside, so they're brightest underneath and dark along their edges. */
function billow(p: Paint, puffs: readonly Puff[], ramp: Stuff, heat: number): void {
  for (const [k, [x, y, rx, ry]] of puffs.entries()) {
    const lump = (a: number, b: number) => cloud(a / 7 + k * 9, b / 6, 31) * 0.6 + cloud(a / 3 + k * 5, b / 2.6, 32) * 0.4;
    p.box(x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4, ramp, (a, b) => {
      const [u, v] = [(a / S - x) / rx, (b / S - y) / ry];
      const d = Math.hypot(u, v);
      return heat * 7 + v * 2.1 - d * d * 2.5 - Math.abs(a / S - HILL) / 70 + (lump(a, b) - 0.5) * 2.6 + (d > 0.9 ? -0.9 : 0);
    }, { glows: true, holes: (a, b) => Math.hypot((a / S - x) / rx, (b / S - y) / ry) > 0.9 + (lump(a, b) - 0.5) * 0.34 });
  }
}
/** A cloud on a stalk: `y` is the middle of the cap, and `w` and `h` how far it reaches. */
function mushroom(p: Paint, y: number, w: number, h: number, ramp: Stuff, heat: number): void {
  const foot = TOP + 6;
  const stalk = (b: number) => { const at = (b - y) / (foot - y); return w * (0.14 + 0.16 * (1 - at) ** 3 + 0.17 * at ** 4); };
  p.box(HILL - w, y, w * 2, foot - y, ramp, (a, b) => { const u = (a / S - HILL) / stalk(b / S); return heat * 7 + 1.8 - u * u * 3.6 + Math.sin(a * 0.9 + b / 5 + cloud(a / 6, b / 20, 8) * 5) * 0.9 + (cloud(a / 4, b / 14, 9) - 0.5) * 2; }, { glows: true, holes: (a, b) => Math.abs((a / S - HILL) / (stalk(b / S) + (cloud(a / 5, b / 5, 7) - 0.5) * 3)) > 1 });
  const ground = [-0.94, 0.94, -0.72, 0.72, -0.5, 0.5, -0.26, 0.26, 0].map((d): Puff => [HILL + d * w, foot + 1 - Math.abs(d) * 1.5, w * 0.17, h * 0.25]);
  const ring = [-0.5, 0.5, -0.3, 0.3, 0].map((d): Puff => [HILL + d * w, y + h * 0.78, w * 0.17, h * 0.19]);
  const cap = [[-0.62, 7], [-0.3, 9], [0.06, 10], [0.4, 10], [0.74, 7]].flatMap(([dy, n], row) => Array.from({ length: n }, (_, i): Puff => {
    const across = ((i + 0.5) / n) * 2 - 1;
    const reach = Math.sqrt(1 - Math.min(0.95, dy * dy)) * (dy > 0.5 ? 0.95 : 0.88);
    return [HILL + across * reach * w, y + (dy + 0.1 * Math.sin(i * 2.3 + row) + 0.12 * across * across) * h * 0.8, w * (0.2 + 0.03 * Math.sin(i * 4.1 + row)), h * (0.34 + 0.05 * Math.sin(i * 3.1 + row * 2))];
  }).sort((a, b) => Math.abs(b[0] - HILL) - Math.abs(a[0] - HILL)));
  billow(p, ground, ramp, heat); billow(p, ring, ramp, heat + 0.14); billow(p, cap, ramp, heat);
}

/** The house, small enough to cover with a thumb. */
function smallHouse(p: Paint, hot: boolean): void {
  const wall: Stuff = hot ? FIRE : LAND;
  const t = hot ? 6.4 : 1.4;
  const how = { glows: hot, ink: !hot };
  const y = TOP + 3;
  p.box(HILL - 22, y - 14, 10, 15, wall, t, how).fill([HILL - 24, y - 14, HILL - 20, y - 19, HILL - 11, y - 19, HILL - 11, y - 14], wall, t, how).box(HILL - 13, y - 20, 27, 21, wall, t, how).fill([HILL - 16, y - 20, HILL - 10, y - 28, HILL + 11, y - 28, HILL + 16, y - 20], wall, t, how).box(HILL + 12, y - 28, 9, 29, wall, t, how).fill([HILL + 10, y - 28, HILL + 16.5, y - 43, HILL + 23, y - 28], wall, t, how).box(HILL - 8, y - 33, 3, 7, wall, t, how);
  for (const [x, a] of [[-20, -9], [-10, -16], [-3, -16], [4, -16], [-10, -7], [5, -7], [15, -24], [15, -15], [15, -6]]) p.box(HILL + x, y + a, 3, 4.5, STUFF.lamp, hot ? 7 : 5, { glows: true }).box(HILL + x + 1.25, y + a, 0.5, 4.5, wall, t, { glows: hot });
  p.box(HILL - 2, y - 7, 4, 8, STUFF.lamp, hot ? 7 : 4, { glows: true });
}
/** Everything between the sky and the road, and then the road. `heat` is how much light comes off the hill, and `out` how much of the town has gone dark. */
function valley(p: Paint, heat: number, out: number, middle: (p: Paint) => void): void {
  sky(p, 320, 104, { stars: heat > 0.6 ? 0.6 : 1.4, clouds: 1 });
  if (heat) {
    const y0 = heat > 0.9 ? 46 : TOP - 14;
    const reach = 60 + heat * 150;
    const much = (a: number, b: number) => Math.max(0, 1 - Math.hypot(a / S - HILL, (b / S - y0) * 1.15) / reach);
    p.box(0, 0, 320, 104, GLOW, (a, b) => weave(Math.min(7, much(a, b) ** 1.4 * 7.6 * (0.55 + heat * 0.45)), a, b), { glows: true, holes: (a, b) => weave(much(a, b) * 5.5 * (0.5 + heat * 0.5) + (cloud(a / 40, b / 8, 12) - 0.5) * 0.9, a, b) < 1 });
  }
  middle(p);
  const pts = [0, 136]; for (let x = 0; x <= 320; x += 0.5) pts.push(x, hillAt(x)); pts.push(320, 136);
  p.fill(pts, LAND, (a, b) => { const d = b / S - hillAt(a / S); const near = Math.max(0, 1 - Math.abs(a / S - HILL) / (70 + heat * 110)); return 1.4 + (d < 0.8 ? 1 + heat * near * 4.6 : d < 3 ? heat * near * 2 : 0) + heat * near * 1.1 - d / 30 + (cloud(a / 8, b / 2, 5) - 0.5) * 1.4; });
  // The town: a few streets, nearest last. They go out from the far end.
  for (let row = 0; row < 6; row++) {
    if (row < out) continue;
    for (let i = 0; i < 46; i++) {
      const x = ((i * 53 + row * 31) % 311) + chance(i, row, 6) * 8;
      const y = 94 + row * 2.9 + chance(i, row, 7);
      if (y < hillAt(x) + 2) continue;
      const c = ['#ffb454', '#ffd880', '#fff0c0', '#ff8a5a'][(i + row) % 4];
      p.dot(x, y, c, 5, true); if (row > 2) p.dot(x + 0.5, y, c, 4, true); if (row > 3) p.dot(x, y + 0.5, c, 3, true).dot(x + 0.5, y + 0.5, c, 3, true);
    }
  }
  // The end of the road: gravel, a rail, and a sign for the tourists.
  const warm = heat > 0.05;
  p.air(warm ? '#ffd0b0' : '#aaa6da', warm ? '#a0608c' : '#6c68b4');
  p.box(0, ROAD, 320, 136 - ROAD, STUFF.dirt, (x, y, _, v) => 2.8 + heat * 0.9 - v * 1.2 + (cloud(x / 22, y / 5, 6) - 0.5) * 2.4 + (chance(x, y, 7) > 0.92 ? 1.3 : chance(x, y, 7) < 0.06 ? -1.2 : 0));
  for (let i = 0; i < 90; i++) { const [x, y] = [chance(i, 1, 8) * 320, ROAD + 2 + chance(i, 2, 8) * 22]; p.box(x, y, 1.5 + chance(i, 3, 8) * 2, 1, STUFF.dirt, 5.6 + heat, {}).box(x, y + 1, 2, 0.5, STUFF.dirt, 0.6); }
  for (let x = 5; x < 320; x += 44) p.box(x, 99, 5, 17, TIMBER, (_, __, u) => 4.6 + heat - u * 2.6, { ink: true, edge: 1 });
  p.box(0, 102, 320, 6.5, STUFF.steel, (x, _, __, v) => (v < 0.2 ? 6 : v < 0.45 ? 4.4 : v < 0.6 ? 2.4 : 3.8) + heat * 0.8 + (cloud(x / 14, v * 6, 9) > 0.7 ? -0.9 : 0), { ink: true }); for (let x = 7; x < 320; x += 44) p.dot(x, 105, STUFF.steel, 7);
  p.shadow(23, 121, 9, 2, 2).box(21, 82, 3.5, 39, TIMBER, (_, __, u) => 5 - u * 2.6, { ink: true }).box(2, 62, 62, 23, GREENWARE, (_, __, u, v) => 3.4 - v * 0.9 + u * heat, { ink: true, edge: 1.3 }).box(4, 64, 58, 0.5, BONE, 5.4).box(4, 82.5, 58, 0.5, BONE, 5.4).box(4, 64, 0.5, 19, BONE, 5.4).box(61.5, 64, 0.5, 19, BONE, 5.4).text('SCENIC', 33.25, 69.5, BONE, 6).text('VIEW', 33.25, 77.5, BONE, 6);
  if (heat) p.lamp(HILL, 104, 120 + heat * 60, '#ff8a3c', 0.5 + heat * 0.4, 0.6, 1.2);
}
/** The windows, the walls, and then not a house any more. No flash: it only grows. */
const cloudy = (p: Paint, state: number): void => [
  () => valley(p, 0.3, 0, (q) => smallHouse(q, true)),
  () => valley(p, 0.75, 0, (q) => billow(q, [[HILL - 13, TOP + 3, 20, 14], [HILL + 13, TOP + 3, 20, 14], [HILL, TOP - 6, 25, 19], [HILL - 9, TOP + 4, 17, 12], [HILL + 9, TOP + 4, 17, 12], [HILL, TOP + 5, 18, 12]], FIRE, 0.82)),
  () => valley(p, 1, 0, (q) => mushroom(q, 45, 42, 17, FIRE, 0.68)),
  () => valley(p, 1, 1, (q) => mushroom(q, 33, 74, 24, FIRE, 0.56)),
  () => valley(p, 0.6, 3, (q) => mushroom(q, 31, 90, 27, SMOKE, 0.5)),
  () => valley(p, 0.22, 6, (q) => mushroom(q, 29, 98, 28, EMBERS, 0.5)),
][state - 1]();

export const overlook: Art = {
  air: 'outdoors',
  light: NIGHT,
  layers: [{ depth: 1, paint: (p) => valley(p, 0, 0, (q) => smallHouse(q, false)) }],
  objects: { cloud: cloudy },
  live: (l, t, on) => {
    const state = on.cloud ?? 0;
    if (!state) return void l.glow(HILL, TOP - 6, 20, '#ffc860', 0.12 + 0.06 * drift(t * 3, 1));
    const heat = [0, 0.3, 0.8, 1, 0.9, 0.6, 0.25][state];
    const y = [0, 72, 72, 48, 38, 40, 46][state];
    l.glow(HILL, y, 50 + heat * 70, '#ff8a3c', heat * (0.2 + 0.1 * drift(t * 5, 3)));
    // What the house was made of, coming up and going round.
    for (let i = 0; i < 20 + heat * 60; i++) {
      const u = (t * (0.1 + chance(i, 1, 4) * 0.16) + chance(i, 2, 4)) % 1;
      const turn = chance(i, 3, 4) * 6.28 + u * 3;
      l.dot(HILL + Math.cos(turn) * (8 + u * 90 * heat), 86 - u * 80 + Math.sin(turn) * 5, i % 3 ? '#ffb050' : '#fff0a8', (1 - u) * (state > 5 ? 0.6 : 0.95), 1 + (i & 1));
    }
    if (state > 4) for (let i = 0; i < 40; i++) { const u = (t * (0.05 + chance(i, 1, 5) * 0.05) + chance(i, 2, 5)) % 1; l.box(chance(i, 3, 5) * 320 + Math.sin(t + i) * 5, u * 136, 1, 0.5, '#8a7890', 0.7); }
  },
};

// ---- The family portrait ----

const FRAME = [36, 5, 248, 113] as const;
/** People, as they were painted: from the chest up, at a table. */
function sitter(p: Paint, who: string, x: number, y: number, yaw: number): void {
  const look = GROWN[who].look;
  const all = new Uint32Array(SHEET.w * SHEET.h);
  const pen = new Figure();
  pen.draw(all, { ...look, above: undefined }, frame('waitIdle', 6), yaw, { ...CALM }, { tint: '#ecd0a4', shade: '#8a5c58', rim: '#ffe0a0', from: -1 });
  p.paste(all, SHEET.w, x - SHEET.x / S, y - SHEET.y / S, [44, 12, 232, 76]);
}
/** Whoever is next. Only blocked in so far, so they could be any kids at all. */
function blocked(p: Paint, x: number, y: number): void {
  const RAW = ['#0e0a14', '#1a1220', '#271a2a', '#382636', '#4e3844', '#6c5256', '#94766c', '#c4a68c'];
  const strokes = (a: number, b: number) => (cloud(a / 9 + b / 9, (a - b) / 2.4, 5) - 0.5) * 2.4;
  p.fill([x - 9, 90, x - 9, y + 13, x - 4, y + 9.5, x + 4, y + 9.5, x + 9, y + 13, x + 9, 90], RAW, (_, __, u) => 3.6 - u * 1.6, { ink: true, edge: 1, grain: strokes }).oval(x, y + 2, 5.4, 7, RAW, (_, __, u, v) => 4 - u * 1.4 - v, { ink: true, edge: 1, grain: strokes });
  for (const d of [-2, 2]) p.oval(x + d, y + 1.5, 1.2, 1.5, BONE, 6.6).dot(x + d, y + 1.5, STUFF.night, 0);
  // Pencil lines, where somebody has worked out the smile.
  p.line([x - 3, y + 5, x, y + 6.2, x + 3, y + 5], BONE, 5, 1, { soft: true }).line([x, y - 6, x, y - 1], BONE, 3).line([x, y + 7, x, y + 11], BONE, 3).line([x - 6.5, y + 1.5, x - 4, y + 1.5], BONE, 3).line([x + 4, y + 1.5, x + 6.5, y + 1.5], BONE, 3);
}
const setting = (p: Paint): void => {
  p.fill([44, 84, 276, 84, 276, 110, 44, 110], BONE, (x, _, u, v) => 5 - v * 1.6 - Math.abs(u - 0.45) * 1.2 + (x % 40 < 5 ? -0.9 : x % 40 < 8 ? 0.5 : 0) * Math.min(1, v * 4), { ink: true, edge: 1.2, grain: (x, y) => (cloud(x / 7, y / 2, 6) - 0.5) * 1.1 });
  for (let k = 0; k < 8; k++) { const x = 62 + k * 28; p.oval(x, 88.5, 10, 2.4, STUFF.glass, (_, __, u) => 6.4 - u * 1.4, { ink: true }).oval(x, 88.5, 6.4, 1.4, STUFF.glass, 5).line([x - 12, 91, x - 11.4, 85.6], STUFF.chrome, 6, 2).line([x + 12, 91, x + 11.4, 85.6], STUFF.chrome, 5, 2); }
};
const SEATS = [[72, 57], [131, 55], [190, 56]] as const;
const people = (p: Paint, grown: boolean): void => {
  const dusk: Stuff = ['#140a10', '#22121a', '#341e20', '#4a2e26', '#64422c', '#845e38', '#ac8450', '#d8b47c'];
  p.box(44, 12, 232, 99, dusk, (x, y, u, v) => 1.4 + (1 - Math.hypot((u - 0.42) * 1.3, v - 0.35)) * 2.4 + (cloud(x / 16 + y / 30, y / 9, 7) - 0.5) * 2.2 + (cloud((x + y) / 3, (x - y) / 14, 8) - 0.5) * 0.8);
  sitter(p, 'uncle', 160, 99, 0); sitter(p, 'aunt', 101, 102, 0.3); sitter(p, 'wick', 219, 101, -0.3);
  if (grown) for (const [x, y] of SEATS) blocked(p, x, y);
  setting(p);
  // Varnish, and a hundred years of it.
  for (let i = 0; i < 46; i++) { const [x, y] = [46 + chance(i, 1, 9) * 226, 14 + chance(i, 2, 9) * 92]; p.line([x, y, x + (chance(i, 3, 9) - 0.5) * 9, y + 3 + chance(i, 4, 9) * 5], dusk, 1.2); }
  p.lamp(160, 0, 130, '#ffc870', 0.5, 0.8, 1);
};
export const gallery: Art = {
  air: 'house',
  light: NIGHT,
  layers: [{ depth: 1, paint: (p) => {
    p.air('#dcc8cc', '#8c78b4');
    p.box(0, 0, 320, 136, WINE, (x, _, __, v) => 3.4 - v * 1.4 + (x % 36 < 3 ? -1.2 : x % 36 < 6 ? 0.8 : 0) + (Math.floor(x / 36) & 1 ? 0.3 : 0), { grain: (x, y) => (cloud(x / 3, y / 3, 5) - 0.5) * 0.9 });
    gilt(p, ...FRAME, { wide: 7.5, hang: 0, mid: 4.2 });
    for (let x = 46; x < 280; x += 11) for (const y of [8.6, 114.4]) p.ball(x, y, 2, 1.7, BRASS, {}, 4.6);
    people(p, false);
    p.box(124, 121, 72, 12, BRASS, (_, __, u, v) => 5 - u * 1.2 - v, { ink: true, edge: 1.4 }).text('FAMILY', 160.25, 127, MAHOGANY, 0.6, { font: 'big' }); for (const x of [127, 193]) p.dot(x, 127, STUFF.night, 1);
    p.wash('#0a0518', (x, y) => Math.max(0, Math.hypot((x - 160) / 200, (y - 60) / 110) - 0.7) * 1.1);
  } }],
  objects: { grownFamily: (p) => people(p, true) },
  live: (l, t, on) => {
    if (!on.grownFamily) return;
    // It's still wet.
    for (const [i, x] of [66, 79, 126, 137, 184, 196].entries()) { const u = (t * 0.05 + i * 0.19) % 1; l.box(x, 78, 1, u * 26, '#1a1220').box(x - 0.5, 78 + u * 26, 2, 2, '#271a2a').dot(x - 0.5, 78 + u * 26, '#6c5256'); }
    if (Math.sin(t * 0.8) > 0.97) for (const [x, y] of SEATS) for (const d of [-2, 2]) l.box(x + d - 1.5, y - 0.5, 3, 4, '#271a2a');
  },
};

// ---- From inside the machine ----

/** Somebody, in a slot, in a coil, with the light behind them. */
const shelved = (p: Paint, x: number, k: number): void => {
  const KID = ['#06050f', '#0c0a1a', '#151228', '#221c3c', '#342a54', '#4c3e72', '#6e5c96', '#a08cc4'];
  const coil = (front: boolean) => { for (let r = 0; r < 4; r++) for (let a = 0; a < 200; a++) { const v = (a / 200) * Math.PI * 2; if (front !== Math.sin(v) > 0.1) continue; const q = 1 - r * 0.07; p.box(x + Math.cos(v) * 33 * q + r * 1.5, 72 + Math.sin(v) * 26 * q - r * 1.4, 1.5, 1.5, STUFF.chrome, 5.6 - r * 0.9 - Math.cos(v) * 1.2 - Math.sin(v) * 0.8); } };
  coil(false);
  p.fill([x - 14, 97, x - 13, 76, x - 6, 70.5, x + 6, 70.5, x + 13, 76, x + 14, 97], KID, (_, __, u) => 3 - u * 1.6, { ink: true, edge: 1.8 }).oval(x, 59, 8, 10, KID, (_, __, u, v) => 3.4 - u * 1.4 - v * 0.6, { ink: true, edge: 1.8 });
  if (k === 0) p.fill([x - 9, 58, x - 8, 50, x - 2, 47, x + 5, 47.6, x + 9, 52, x + 9, 58, x + 5, 53, x - 5, 53], KID, 2, { ink: true, edge: 1.6 });
  if (k === 1) p.fill([x - 10.5, 70, x - 10.5, 55, x - 5, 47, x + 5, 47, x + 10.5, 55, x + 10.5, 70, x + 7, 60, x + 5, 53, x - 5, 53, x - 7, 60], KID, 2, { ink: true, edge: 1.6 });
  if (k === 2) p.fill([x - 9, 54, x - 8, 48.6, x, 46, x + 8, 48.6, x + 9, 54], KID, 3, { ink: true, edge: 1.6 }).box(x - 12, 53, 14, 2, KID, 3.4, { ink: true });
  for (const d of [-3, 3]) p.oval(x + d, 59, 1.6, 1.9, BONE, 6.4).dot(x + d, 59, STUFF.night, 0).dot(x + d, 59.5, STUFF.night, 0);
  p.line([x - 2, 65, x + 2, 65], BONE, 3);
  coil(true);
};
const SLOT = ['#0a1430', '#0f1e42', '#162c56', '#20406c', '#305c86', '#4c82a0', '#84b4bc', '#dcf4e4'];
export const slot: Art = {
  air: 'cellar',
  light: NIGHT,
  layers: [{ depth: 1, paint: (p) => {
    p.box(0, 0, 320, 136, IRON, (_, __, ___, v) => 3.2 - v * 1.4, { grain: (x, y) => (cloud(x / 20, y / 1.5, 4) - 0.5) * 1.2 }).box(4, 11, 312, 92, SLOT, (x, y, _, v) => 1 + v * 1.2 + (x % 52 < 2 ? -0.8 : 0) + (cloud(x / 30, y / 30, 5) - 0.5) * 1, { ink: true, edge: -1.2 });
    p.box(4, 11, 312, 3, ['#8ab0c0', '#d4f4ec', '#ffffff'], 6, { glows: true });
    for (const [k, [x, code]] of ([[56, 'A1'], [160, 'A2'], [264, 'A3']] as const).entries()) {
      p.shadow(x, 98, 40, 3, 1.6).box(x - 46, 98, 92, 4, STUFF.chrome, (_, __, u, v) => 5.6 - v * 3 - Math.abs(u - 0.4), { ink: true, edge: 1 });
      shelved(p, x, k);
      p.box(x - 17, 108, 34, 15, BONE, (_, __, u, v) => 5.4 - u * 0.8 - v * 0.8, { ink: true, edge: 1.2 }).text(code, x - 7, 115.5, STUFF.red, 3.2, { font: 'big' }).text('40¢', x + 9, 115.5, STUFF.night, 1);
    }
    p.lamp(160, 12, 190, '#a8e0f0', 0.5, 0.5, 1.5);
    // The glass, from behind, with the world reflected in it.
    p.wash('#a8d8ff', (x, y) => { const d = x + y * 0.6; return d > 92 && d < 122 ? 0.13 : d > 128 && d < 136 ? 0.1 : 0; });
    p.wash('#04030c', (x, y) => Math.max(0, Math.hypot((x - 160) / 230, (y - 60) / 120) - 0.55) * 1.2);
  } }],
  objects: {
    // Somebody had the right change.
    reaching: (p) => {
      const SKIN = ['#4a2030', '#743442', '#a05450', '#c87a66', '#e49c80', '#f6bc9c', '#ffdcc0', '#fff4e4'];
      const SLEEVE = ['#0c1c38', '#143454', '#1e5068', '#2a7080', '#409494', '#66b8a8', '#a4dcc4', '#e4fbe8'];
      p.shadow(286, 90, 44, 20, 1.6);
      p.fill([262, -2, 322, -2, 322, 62, 314, 64, 268, 62, 264, 30], SLEEVE, (x, y, u, v) => 5.4 - Math.abs(u - 0.3) * 3.4 - v * 0.6 + Math.sin(y / 9 + x / 30) * 0.5, { ink: true, edge: 1.4 }).fill([262, 52, 318, 54, 320, 64, 262, 62], BONE, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1.2 });
      p.fill([266, 62, 314, 64, 317, 74, 314, 86, 300, 92, 278, 91, 266, 84, 262, 72], SKIN, (_, __, u, v) => 5.4 - Math.abs(u - 0.35) * 2.4 - v * 0.6, { soft: true, ink: true, edge: 1.2 });
      // Fingers, and every one of them knows what it wants.
      for (const [x, n, lean] of [[267, 24, -5], [278.5, 30, -2], [290, 31, 1], [301.5, 27, 4]]) { p.fill([x - 1, 82, x + 10, 82, x + 10.5 + lean * 0.5, 82 + n * 0.5, x + 9 + lean, 82 + n, x + 4.5 + lean, 84 + n, x + 0.5 + lean, 82 + n, x - 1 + lean * 0.5, 82 + n * 0.5], SKIN, (_, __, u, v) => 5.6 - Math.abs(u - 0.35) * 3.2 - v * 0.6, { soft: true, ink: true, edge: 1.1 }).fill([x + 1.6 + lean, 76 + n, x + 7.4 + lean, 76 + n, x + 6.6 + lean, 82.4 + n, x + 2.4 + lean, 82.4 + n], SKIN, 6.8, { soft: true }).line([x + 1 + lean * 0.4, 82 + n * 0.44, x + 8 + lean * 0.4, 82 + n * 0.44], SKIN, 2.4); }
      p.fill([262, 68, 254, 76, 250, 88, 254, 96, 260, 95, 262, 86, 268, 80], SKIN, (_, __, u, v) => 5 - u * 1.6 - v * 0.8, { soft: true, ink: true, edge: 1.1 });
    },
  },
  live: (l, t, on) => {
    // The one next to you starts to turn.
    l.box(4, 11, 312, 3, '#ffffff', drift(t * 13, 2) > 0.8 ? 0 : 0.3);
    const turn = (t * 0.5) % 1;
    if (on.reaching) for (let i = 0; i < 3; i++) { const a = (turn + i / 3) * Math.PI * 2; l.box(264 + Math.cos(a) * 33, 72 + Math.sin(a) * 26, 3, 3, '#ffffff', 0.8); }
    const u = (t * 0.17) % 1;
    if (u < 0.4) l.beam(u * 900 - 60, 14, u * 900 - 20, 14, u * 900 - 70, 102, u * 900 - 110, 102, '#b8e0ff', 0.09);
  },
};

// ---- The board ----

const IVORY = ['#3c2c3c', '#64485a', '#907068', '#b89a80', '#d8bf9c', '#eedcb8', '#faf0d6', '#ffffff'];
const EBONY = ['#05040c', '#0c0a18', '#161226', '#231c38', '#342a4e', '#4c3e6a', '#70608e', '#a898c0'];
/** Pieces, by what they are. */
function piece(p: Paint, x: number, y: number, s: number, stuff: Stuff, kind: 'pawn' | 'rook' | 'king' | 'bishop' | 'knight' | 'queen'): void {
  const at = (pts: number[]) => pts.map((v, i) => (i % 2 ? y - v * s : x + v * s));
  const round = (_: number, __: number, u: number, v: number) => 5.8 - Math.abs(u - 0.3) * 4.4 - v * 0.4;
  const how = { ink: true, edge: 1 };
  const tall = { pawn: 10, rook: 13, bishop: 16, knight: 12, queen: 19, king: 20 }[kind];
  p.shadow(x + 2 * s, y, 9 * s, 2 * s, 2.4);
  p.fill(at([-4.6, tall * 0.4, -2.4, tall * 0.62, -1.9, tall, 1.9, tall, 2.4, tall * 0.62, 4.6, tall * 0.4, 4.6, 2, -4.6, 2]), stuff, round, how).fill(at([-7, 0, -7, 2, -5.6, 3.4, 5.6, 3.4, 7, 2, 7, 0, 4, -1, -4, -1]), stuff, round, how).fill(at([-3.6, tall, -3.6, tall + 1.4, 3.6, tall + 1.4, 3.6, tall]), stuff, round, how);
  const top = tall + 1.4;
  if (kind === 'pawn') p.ball(x, y - (top + 3.4) * s, 3.7 * s, 3.7 * s, stuff, { ink: true }, 4);
  if (kind === 'rook') p.fill(at([-4, top, -4.6, top + 5, -2.8, top + 5, -2.8, top + 3.6, -1, top + 3.6, -1, top + 5, 1, top + 5, 1, top + 3.6, 2.8, top + 3.6, 2.8, top + 5, 4.6, top + 5, 4, top]), stuff, round, how);
  if (kind === 'bishop') p.fill(at([-3.2, top, -3.6, top + 3.4, 0, top + 9, 3.6, top + 3.4, 3.2, top]), stuff, round, { ...how, soft: true }).line(at([0.4, top + 6.6, 2.4, top + 3.6]), stuff, 0.6, 2).ball(x, y - (top + 9.4) * s, 1 * s, 1 * s, stuff, { ink: true });
  if (kind === 'knight') p.fill(at([-3.6, top, -4, top + 5, -1.6, top + 9.4, -1, top + 11.6, 0.6, top + 9.6, 4, top + 7.4, 6.6, top + 4, 5.4, top + 2, 2.4, top + 3.6, 3.6, top]), stuff, round, how).oval(x + 1.4 * s, y - (top + 7) * s, 0.8 * s, 0.8 * s, BRASS, 6);
  if (kind === 'queen') p.fill(at([-3, top, -4.6, top + 5.4, -2.4, top + 3.8, -1.2, top + 6.4, 0, top + 4.2, 1.2, top + 6.4, 2.4, top + 3.8, 4.6, top + 5.4, 3, top]), stuff, round, how).ball(x, y - (top + 6.4) * s, 1.2 * s, 1.2 * s, stuff, { ink: true });
  if (kind === 'king') p.fill(at([-2.8, top, -4.2, top + 4.4, 0, top + 5.8, 4.2, top + 4.4, 2.8, top]), stuff, round, how).fill(at([-0.8, top + 5, -0.8, top + 10, 0.8, top + 10, 0.8, top + 5]), stuff, 5, how).fill(at([-2.4, top + 7, -2.4, top + 8.4, 2.4, top + 8.4, 2.4, top + 7]), stuff, 5, how);
}
export const board: Art = {
  air: 'cellar',
  light: NIGHT,
  layers: [{ depth: 1, paint: (p) => {
    p.box(0, 0, 320, 136, STUFF.night, (x, y) => 1 + (cloud(x / 50, y / 20, 5) - 0.5) * 1.6);
    // Something enormous, across the table, lit by its own screen.
    p.fill([70, 46, 84, 14, 110, 2, 210, 2, 236, 14, 250, 46], STUFF.night, (_, __, _u, v) => 2.4 - v * 1.4, { ink: true, edge: 1.4, soft: true }).box(104, -2, 112, 25, ['#061410', '#0a2a1c', '#10482a', '#1c7038', '#3ca050', '#7cd070', '#c8f8a0', '#ffffff'], (_, y) => 2 + (y % 4 < 2 ? 0.8 : 0), { glows: true, edge: 1.6 });
    const row = (r: number) => 34 + r * r * 2.6 + r * 6;
    const wide = (y: number) => 18 + (y - 34) * 0.34;
    for (let r = 0; r < 7; r++) for (let i = -10; i < 10; i++) {
      const [a, b] = [row(r), row(r + 1)];
      p.fill([160 + i * wide(a), a, 160 + (i + 1) * wide(a), a, 160 + (i + 1) * wide(b), b, 160 + i * wide(b), b], (i + r) & 1 ? IVORY : WINE, (x, y, _, v) => 3.4 + r * 0.16 - v * 0.2 + (cloud(x / 26, y / 5, i + r * 9) - 0.5) * 1.8 + (Math.abs(cloud(x / 14, y / 30, 40 + i) - 0.5) < 0.03 ? 1.1 : 0), { edge: 0.8 });
    }
    p.fall(0, 34, 320, 24, -2.4, 0);
    // Five of them are waiting. They've done this before.
    (['rook', 'bishop', 'king', 'queen', 'knight'] as const).forEach((k, i) => piece(p, 52 + i * 54, 62, 1.16, EBONY, k));
    // And you.
    ([96, 160, 224] as const).forEach((x) => piece(p, x, 124, 1.9, IVORY, 'pawn'));
    p.lamp(160, 24, 130, '#70e890', 0.5, 0.7, 1.3).lamp(160, 130, 150, '#c0b0ff', 0.35, 0.4, 0.8);
    p.wash('#03020a', (x, y) => Math.max(0, Math.hypot((x - 160) / 200, (y - 76) / 90) - 0.66) * 1.3);
  } }],
  live: (l, t) => {
    // It's thinking about you.
    for (let x = 0; x < 104; x += 1) l.box(108 + x, 11 + Math.sin(x * 0.16 + t * 3) * Math.sin(x * 0.05 + t) * 6, 1, 1, '#b8ffa0', 0.9);
    l.glow(160, 12, 70, '#58e070', 0.18 + 0.06 * drift(t * 4, 2), 0.5);
    // Two of you have faces. So do you.
    for (const [i, x] of [96, 160, 224].entries()) if (Math.sin(t * 0.9 + i * 1.7) < 0.95) for (const d of [-3, 3]) l.box(x + d - 0.75, 94.5, 1.5, 2, '#2a1830');
    for (const [i, x] of [52, 106, 160, 214, 268].entries()) { const y = [46, 41.5, 36, 36.5, 41][i]; if (Math.sin(t * 0.7 + i * 2.1) > -0.6) for (const d of [-1.6, 1.6]) l.box(x + d - 0.5, y, 1, 1, '#a0ff90', 0.9); }
  },
};

// ---- Down the well, looking up ----

const MOUTH = [160, 56, 29, 25] as const;
const wellSky = (p: Paint): void => {
  const [x, y, rx, ry] = MOUTH;
  p.oval(x, y, rx, ry, ['#0d1236', '#151b4a', '#20265f', '#2f2f74', '#3d3580'], (_, b) => 2.6 + (b / S - y) / 14, { glows: true });
  for (let i = 0; i < 26; i++) { const [a, r] = [chance(i, 1, 5) * 6.28, Math.sqrt(chance(i, 2, 5)) * 0.9]; p.dot(x + Math.cos(a) * r * rx, y + Math.sin(a) * r * ry, '#dfe4ff', 3 + chance(i, 3, 5) * 4, true); }
};
export const wellUp: Art = {
  air: 'cellar',
  light: NIGHT,
  layers: [{ depth: 1, paint: (p) => {
    const [x, y] = MOUTH;
    p.box(0, 0, 320, 136, STONE, (a, b) => {
      const [u, v] = [(a / S - x) / 1.16, b / S - y];
      const d = Math.hypot(u, v);
      const depth = Math.log(Math.max(1, d / 25)) * 7;
      const ring = Math.floor(depth);
      const n = 16;
      const turn = (Math.atan2(v, u) / 6.2832 + 1) * n + (ring & 1) * 0.5 + chance(ring, 1, 6) * 0.3;
      const [f, g] = [depth - ring, turn - Math.floor(turn)];
      const seam = f < 0.1 || g < 0.035 || g > 0.965;
      return 4.8 - depth * 0.62 + (seam ? -2 : f < 0.24 ? 0.9 : 0) + (chance(ring, Math.floor(turn) % n, 7) - 0.5) * 1.3 - v / 60 + (cloud(a / 7, b / 7, 8) - 0.5) * 1.3;
    });
    // Moss, and the rope, which stops a good way short.
    for (let i = 0; i < 50; i++) { const a = chance(i, 1, 9) * 6.28; const r = 30 + chance(i, 2, 9) * 50; p.ball(x + Math.cos(a) * r * 1.16, y + Math.sin(a) * r, 1.6 + r / 30, 1 + r / 50, STUFF.leaf, { grain: (q, w) => (chance(q, w, i) - 0.5) * 2 }, 3.4 - r / 50); }
    wellSky(p);
    p.oval(x, y, 30, 26, STONE, 5, { holes: (a, b) => Math.hypot((a / S - x) / 28.4, (b / S - y) / 24.4) < 1 });
    p.line([162, 33, 163, 52, 164, 70], BRASS, (_, b) => (b % 4 < 2 ? 3.6 : 1.6), 3, { soft: true }).line([164, 70, 163, 73], BRASS, 5).line([164, 70, 165.4, 73], BRASS, 5);
    p.wash('#020108', (a, b) => Math.max(0, Math.hypot((a - x) / 130, (b - y) / 108) - 0.34) * 1.35);
  } }],
  objects: {
    // Somebody who wants to know what you wished for.
    lookingDown: (p) => {
      const WHO = ['#030209', '#070512', '#0d0a1c', '#15102a', '#20183c', '#302452', '#483a70', '#70609c'];
      p.fill([148, 82, 151, 73, 158, 69.5, 172, 69.5, 179, 73, 182, 80, 170, 82.5, 160, 82.6], WHO, 2, { ink: true, edge: 1.6, soft: true }).oval(165, 60, 8.6, 10.4, WHO, (_, __, u, v) => 3 - u - v, { ink: true, edge: 1.8 });
      for (const s of [-1, 1]) p.fill([165 + s * 10, 74, 165 + s * 17, 77, 165 + s * 18, 81, 165 + s * 12, 80], WHO, 3, { ink: true, edge: 1.6 });
    },
  },
  live: (l, t, on) => {
    const u = (t * 0.35) % 1;
    l.box(163.5 + Math.sin(u * 3) * u * 4, 73 + u * u * 70, 1 + u, 1.5 + u * 2, '#9ab8e8', 0.7);
    if (on.lookingDown && Math.sin(t * 0.8) < 0.94) for (const d of [-3, 3]) l.box(165 + d - 0.75, 59.5, 1.5, 1.5, '#e8f0c0');
  },
};

// ---- A line-up ----

const PLASTER = ['#3a3c58', '#5a5c74', '#7e8090', '#a0a2a8', '#bebebc', '#d8d6cc', '#ecebe0', '#ffffff'];
/** Three houses, and one of them did it. */
function suspect(p: Paint, x: number, w: number, h: number, wall: Stuff, roof: Stuff, n: string, mark: (at: number) => void): void {
  const y = 116 - h;
  p.shadow(x + w / 2 + 5, 117, w / 2 + 12, 4, 2.6).tone([x + w, y, x + w + 9, y + 5, x + w + 9, 106, x + w, 106], -1.2);
  p.box(x, y, w, h, wall, (_, __, u, v) => 5 - u * 1.8 - v * 0.5, { ink: true, edge: 1.4, grain: (_, b) => (b % 8 === 0 ? -1.3 : b % 8 === 1 ? 0.7 : 0) });
  p.fill([x - 5, y + 1, x + w / 2, y - 17, x + w + 5, y + 1], roof, (_, __, u) => 5.2 - u * 2.2, { ink: true, edge: 1.3, grain: (a, b) => (b % 6 === 0 ? -1.3 : 0) + ((a + (Math.floor(b / 6) & 1) * 5) % 10 === 0 ? -1 : 0) });
  // Windows, looking straight ahead, as they were told.
  for (const d of [0.25, 0.75]) p.box(x + w * d - 6.5, y + 7, 13, 15, TRIM, 5.4, { ink: true, edge: 1.2 }).box(x + w * d - 5, y + 8.5, 10, 12, STUFF.lamp, 5.4, { glows: true }); mark(y);
  p.box(x + w / 2 - 6, 93, 12, 23, MAHOGANY, (_, __, u) => 4.6 - u * 1.6, { ink: true, edge: 1.3 }).box(x + w / 2 - 4, 96, 8, 8, MAHOGANY, 2.6, { edge: -1 }).box(x + w / 2 - 4, 106, 8, 8, MAHOGANY, 2.6, { edge: -1 }).oval(x + w / 2 + 4, 105, 0.8, 0.8, BRASS, 6);
  p.line([x + w / 2 - 15, 110, x + w / 2, 104, x + w / 2 + 15, 110], STUFF.night, 2).box(x + w / 2 - 17, 110, 34, 17, STUFF.paper, 5.6, { ink: true, edge: 1.2 }).text(n, x + w / 2 + 0.5, 118.5, STUFF.night, 1, { font: 'big' });
}
export const lineUp: Art = {
  air: 'scullery',
  light: NIGHT,
  layers: [{ depth: 1, paint: (p) => {
    p.air('#e8e8ee', '#a09cc4');
    p.box(0, 0, 320, 108, PLASTER, (_, __, u, v) => 4.6 - Math.abs(u - 0.5) * 1.8 - v * 0.6, { grain: (x, y) => (cloud(x / 24, y / 14, 5) - 0.5) * 1.3 }).box(0, 106, 320, 30, IRON, (x, _, __, v) => 4.4 - v * 1.6 + (x % 64 === 0 ? -1 : 0), { edge: 1.2, grain: (x, y) => (cloud(x / 16, y / 4, 6) - 0.5) * 1.4 }).fall(0, 106, 320, 6, -1.6, 0);
    for (let y = 9, n = 7; y < 104; y += 16, n--) p.box(0, y, 320, 1, PLASTER, 1.6).text(`${n}0`, 8, y + 6.5, PLASTER, 1, { font: 'big' }).text(`${n}0`, 313, y + 6.5, PLASTER, 1, { font: 'big' });
    for (let y = 17; y < 104; y += 16) p.box(0, y, 320, 0.5, PLASTER, 2.8);
    suspect(p, 38, 62, 44, STUFF.cream, STUFF.brick, '1', () => undefined);
    suspect(p, 122, 76, 70, SIDING, WINE, '2', (y) => void p.box(186, y - 24, 7, 15, STUFF.brick, 3.6, { ink: true, edge: 1 }).box(132, y + 30, 56, 2, TRIM, 5, { ink: true }).fill([128, y + 36, 134, y + 30, 186, y + 30, 192, y + 36], WINE, 4, { ink: true, edge: 1.2 }));
    suspect(p, 222, 60, 40, GREENWARE, WALNUT, '3', () => undefined);
    p.lamp(160, -6, 150, '#fff6dc', 0.5, 0.9, 1);
    p.wash('#0c0a20', (x, y) => Math.max(0, Math.hypot((x - 160) / 210, (y - 56) / 120) - 0.66) * 1.1);
  } }],
  live: (l, t) => {
    // They try not to look at each other.
    for (const [i, [x, y]] of ([[53.5, 79], [84.5, 79], [141, 53], [179, 53], [237, 83], [267, 83]] as const).entries()) {
      const who = i >> 1;
      const look = who === 1 ? (Math.sin(t * 0.6) > 0.3 ? 3 : Math.sin(t * 0.6) < -0.5 ? -3 : 0) : Math.sin(t * 0.6 + 1) > 0.6 ? (who ? -3 : 3) : 0;
      if (Math.sin(t * (0.9 + who * 0.2) + who * 2) > 0.95) l.box(x - 5, y + 1.5, 10, 12, ['#dcb98a', '#56407e', '#428a58'][who]);
      else l.box(x - 1.5 + look, y + 5, 3, 5, '#2a1420').dot(x - 1 + look, y + 5.5, '#ffffff', 1, 2);
    }
    const u = (t * 0.3) % 1;
    l.box(199 - 2, 56 + u * 24, 1.5, 3, '#a8dcf0', 0.9);
  },
};
