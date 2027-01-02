/**
 * Sixteen faces and as many haircuts. Any hair sits on any head in any skin, so nothing here may depend on another part.
 * Heads are solid. Faces are placed on them dot by dot, the way they have always been in games: at this size an eye is five dots wide.
 * Heights are from the chin, about 25 to the crown. x is toward their own left, z toward the front.
 */
import type { Head } from '../../../cast/heads.ts';
import type { Frame } from './bones.ts';
import { type Cloth, DYE, Kit, PART } from './kit.ts';
import { type Ring, type V3, add, mul } from './raster.ts';
import { chance, cloud } from './ramps.ts';

/** What a face is doing at the moment. */
export interface Mood {
  /** From 0, shut, to 1. */
  open: number;
  /** Lips pulled wide, from -1 for "oo" to 1 for "ee". */
  wide: number;
  blink: number;
  /** Where the eyes go, from -1 to 1, in the picture. */
  lookX: number;
  lookY: number;
  /** Brows up, or down. */
  brow: number;
}
export const CALM: Mood = { open: 0, wide: 0, blink: 0, lookX: 0, lookY: 0, brow: 0 };

/** Height, how far the front and the back reach, and half the width. */
type Slice = readonly [h: number, front: number, back: number, wide: number];
const SKULL: Slice[] = [
  [-0.3, 5.4, 2.6, 1.2], [0.6, 7.4, 1, 3.4], [2.2, 8.2, -0.8, 5.6], [4.4, 8.3, -2.8, 7.1], [7, 8.3, -6.4, 8.4], [10, 8.1, -9.4, 9.1], [13, 7.7, -10.8, 9.4], [16, 8.3, -11.2, 9.4], [19, 7.9, -11, 9.1], [21.6, 6.4, -9.6, 7.8], [23.8, 3.8, -7.2, 5.4], [25.2, 0.6, -4, 2.4], [25.5, -1.6, -1.8, 0.1],
];
/** How each shape of head differs: wider or narrower by, at the chin, the jaw, the cheeks and the top, and how much longer the chin is. */
const SHAPES: Record<Head['shape'], readonly [number, number, number, number, number]> = {
  round: [1, 1, 1, 1, 0], square: [1.5, 1.2, 0.98, 0.98, 0.2], long: [0.95, 0.88, 0.88, 0.9, 1.4], heart: [0.72, 0.84, 1, 1.03, 0.2], pear: [1.45, 1.2, 1.05, 0.93, 0],
};
const factor = (shape: Head['shape'], h: number): number => {
  const s = SHAPES[shape];
  const k = [[1, s[0]], [4.4, s[1]], [11, s[2]], [20, s[3]]] as const;
  if (h <= k[0][0]) return k[0][1];
  for (let i = 1; i < 4; i++) if (h <= k[i][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (h - k[i - 1][0])) / (k[i][0] - k[i - 1][0]);
  return s[3];
};
const BOX = 2.35;

/** Places and shapes on one particular head. */
export class Skull {
  readonly k: Kit;
  readonly f: Frame;
  readonly head: Head;
  constructor(k: Kit, head: Head) {
    [this.k, this.f, this.head] = [k, k.b.head, head];
  }
  at(x: number, h: number, z: number): V3 {
    const { f } = this;
    return add(add(add(f.at, f.side, x), f.up, h), f.out, z);
  }
  private slice(h: number): [front: number, back: number, wide: number] {
    const low = SHAPES[this.head.shape][4];
    const y = h < 6 ? h + (low * (6 - h)) / 6 : h;
    for (let i = 1; i < SKULL.length; i++) if (y <= SKULL[i][0] || i === SKULL.length - 1) {
      const [p, q] = [SKULL[i - 1], SKULL[i]];
      const t = Math.max(0, Math.min(1, (y - p[0]) / (q[0] - p[0])));
      return [p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, (p[3] + (q[3] - p[3]) * t) * factor(this.head.shape, h)];
    }
    return [0, 0, 0];
  }
  /** On the skin, or `more` above it. */
  skin(x: number, h: number, more = 0): V3 {
    const [f, b, w] = this.slice(h);
    const r = (f - b) / 2;
    const u = Math.min(0.98, Math.abs(x) / w);
    return this.at(x, h, (f + b) / 2 + r * (1 - u ** BOX) ** (1 / BOX) + more);
  }
  private ring(h: number, grow: number, v = h, lift = 0): Ring {
    const { f } = this;
    const [front, back, w] = this.slice(h);
    const r = (front - back) / 2 + grow;
    return { at: this.at(0, h + lift, (front + back) / 2), side: mul(f.side, w + grow), out: mul(f.out, r), v, box: BOX };
  }
  /** The head, or something that fits over it with room to spare. v is the height. */
  shell(cloth: Cloth, { grow = 0, from = -0.3 - SHAPES[this.head.shape][4], to = 25.5, top = grow, part = PART.head as number }: { grow?: number; from?: number; to?: number; top?: number; part?: number } = {}): void {
    const rings: Ring[] = [];
    for (let h = from; h < to; h += h < 3 ? 0.8 : h > 21 ? 0.7 : 1.5) rings.push(this.ring(h, grow * Math.min(1, 1.2), h, h > 16 ? ((h - 16) / 9.5) * top : 0));
    rings.push(this.ring(to, grow * 0.1, to, to > 16 ? ((to - 16) / 9.5) * top : 0));
    this.k.r.tube(rings, cloth, part);
  }
  ball(x: number, h: number, z: number, r: number | V3, cloth: Cloth, part: number = PART.hair): void {
    this.k.lump(this.at(x, h, z), r, cloth, part, this.f);
  }
  /** A lock of hair through some places: x, height and z in turn. */
  lock(pts: number[][], wide: number[], cloth: Cloth, flat = 0.6, face: V3 = this.f.out, part: number = PART.hair): void {
    this.k.rope(pts.map(([x, h, z]) => this.at(x, h, z)), wide, cloth, part, flat, face);
  }
}

export function skull(s: Skull): void {
  const { k, head } = s;
  const skin: Cloth = (d, _a, v, side, c) => {
    d.mat = 1;
    // Under the brow, under the lip and under the jaw there is less light.
    if (c > 0.3 && v > 13.4 && v < 15.4 && Math.abs(side) < 0.72) d.tone -= 0.35;
    if (v < 1.2) d.tone -= 0.5;
  };
  s.shell(skin);
  const plain = k.plain(1, 0);
  // Ears.
  const big = head.extra === 'big ears' ? 1.5 : 1;
  for (const d of [-1, 1]) {
    const w = 9.1 * factor(head.shape, 11);
    s.ball(d * (w + 0.5 * big), 11.4 + (big - 1) * 2, -1.6, [1.5 * big, 3.3 * big, 2.1 * big], (x, a, v, sn, c) => { plain(x, a, v, sn, c); if (c > -0.2 && Math.abs(v - 0.45) < 0.2 && sn * d > 0.2) x.tone -= 1.3; }, PART.head);
    if (head.extra === 'earrings') s.ball(d * (w + 1), 6.6, -1.2, [0.9, 1.7, 0.9], k.plain(DYE.gold, 0), PART.extra);
  }
  // A nose, which is most of a profile.
  const [long, wide, up] = { button: [3.1, 1.7, 0.2], long: [4.8, 1.6, -0.5], wide: [3.3, 2.7, 0] }[head.nose];
  const z = 7.4;
  const bridge = (h: number, out: number, w: number, v: number): Ring => ({ at: s.at(0, h, z + out / 2 - 0.8), side: mul(s.f.side, w), out: mul(s.f.out, out / 2 + 0.9), v });
  k.r.tube([bridge(14.2, 0.3, 0.5, 0), bridge(12, 1.2, 0.9, 0.3), bridge(9.9 + up, long * 0.72, 1.2, 0.6), bridge(8.3 + up, long, wide, 0.85), bridge(7.3 + up, long * 0.86, wide * 0.94, 0.95), bridge(6.6 + up, 0.5, wide * 0.5, 1)], (d, _a, v) => { d.mat = 1; if (v > 0.9) d.tone -= 1.5; else if (v > 0.7) d.tone += 0.3; }, PART.head);
  if (head.extra === 'chin') s.ball(0, 1.6, 7.6, [2.6, 1.8, 1.4], (d, _a, v, sn, c) => { d.mat = 1; if (Math.abs(sn) < 0.16 && c > 0 && v > 0.3) d.tone -= 1.4; }, PART.head);
}

// ---- Hair ----

export const TINT = { orange: '#cf6a32', brown: '#6b412c', black: '#352c48', pink: '#ee4f96', chestnut: '#84442e', blond: '#e0ac50', white: '#e8e0c8', red: '#a83c28', gray: '#aaa3b6', set: '#c4bdd6' } as const;

/** Combed hair: streaks along it, and a band of shine where the light catches. */
export function combed(k: Kit, hex: string, seed = 1, { streaks = 30, shine = 0.3, along = 1 }: { streaks?: number; shine?: number; along?: number } = {}): Cloth {
  const m = k.mat(hex);
  return (d, a, v) => {
    d.mat = m;
    const n = chance(Math.floor((a + cloud(v * 0.3 * along, 0, seed) * 0.05) * streaks), 0, seed);
    d.tone += (n - 0.5) * 1.9;
    if (shine) { const t = along === 1 ? (v - 20) / 2.4 : (v - shine) / 0.12; if (Math.abs(t + (n - 0.5) * 1.4) < 0.75) d.tone += 1.1; }
  };
}
/** Curls: no streaks, but hooks of light and shadow. */
export function curly(k: Kit, hex: string, seed = 1, fine = 1): Cloth {
  const m = k.mat(hex);
  return (d, a, v) => {
    d.mat = m;
    d.tone += (cloud(a * 15 * fine, v * 6.5 * fine, seed) - 0.5) * 3.4;
  };
}

interface Line { fringe?: number; sides?: number; nape?: number; part?: number; rag?: number }
/** Where hair starts: across the forehead, around the ears, and down the back of the neck. */
const hairline = (cloth: Cloth, { fringe = 19, sides = 12, nape = 5, part = 0, rag = 1.2 }: Line = {}): Cloth => (d, a, v, s, c) => {
  const t = Math.abs(a) * 360;
  const own = (chance(Math.floor(a * 44), 1, 3) - 0.5) * rag;
  let low: number;
  if (t < 48) low = fringe + own - (part ? Math.max(0, Math.sign(part) * s) * 1.6 : 0);
  else if (t < 74) low = fringe + ((sides - fringe) * (t - 48)) / 26;
  else if (t < 92) low = sides;
  else if (t < 112) low = sides + 1.6 - Math.abs(t - 102) * 0.06;
  else low = nape + own * 0.6 + Math.max(0, 130 - t) * 0.1;
  if (v < low) { d.gone = true; return; }
  cloth(d, a, v, s, c);
  if (v < low + 0.9) d.tone -= 1;
};
const cap = (s: Skull, hex: string, line: Line = {}, grow = 1, seed = 1, cloth?: Cloth): void =>
  s.shell(hairline(cloth ?? combed(s.k, hex, seed), line), { grow, from: 3, part: PART.hair });

/** Hair that hangs: from a place, down, held to the head less and less, swinging behind. */
const hang = (s: Skull, x: number, h: number, z: number, long: number, wide: number[], cloth: Cloth, { out = 0, back = 0, flat = 0.5, face = s.f.out }: { out?: number; back?: number; flat?: number; face?: V3 } = {}): void => {
  const n = wide.length;
  s.lock(Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [x + out * t, h - long * t, z + back * t - s.k.drag * 2.2 * t * t]; }), wide, cloth, flat, face);
};

export const cuts: Record<string, (s: Skull) => void> = {
  perm(s) {
    const c = curly(s.k, TINT.orange, 3);
    cap(s, TINT.orange, { fringe: 20, sides: 11, nape: 4 }, 2, 1, c);
    const d = s.k.drag;
    for (const [x, h, z, r] of [[0, 27, -1, 5.2], [5.6, 25.6, 0, 4.8], [-5.6, 25.6, 0, 4.8], [3, 24, 5, 3.6], [-3, 24, 5, 3.6], [0, 23.4, 6, 3.2], [7, 21.6, 3, 3.4], [-7, 21.6, 3, 3.4], [10.4, 20, -2.4, 5], [-10.4, 20, -2.4, 5], [11.6, 13, -3.6, 5.4], [-11.6, 13, -3.6, 5.4], [10.2, 6, -4.6, 5], [-10.2, 6, -4.6, 5], [0, 22, -9.6, 6], [6, 20, -9.6, 5.6], [-6, 20, -9.6, 5.6], [5, 12, -12, 6], [-5, 12, -12, 6], [0, 5, -10.4, 6], [6, 3.6, -8.4, 5], [-6, 3.6, -8.4, 5]]) s.ball(x, h, z - d * (h < 10 ? 1.4 : 0.5), r, c);
  },
  ballcap(s) {
    cap(s, TINT.brown, { fringe: 17.6, sides: 11.4, nape: 5 }, 1);
    const { k } = s;
    const red = k.mat(DYE.red);
    const seven = k.mat(DYE.blue);
    const white = k.mat(DYE.white);
    s.shell((d, a, v, sn, _c) => {
      const t = Math.abs(a) * 360;
      if (v < 17.6 + (t > 150 && v < 20.4 ? 3 : 0)) { d.gone = true; return; }
      d.mat = red;
      if (t < 30) { d.mat = white; if (t > 26) d.tone -= 1; const [x, y] = [(sn + 0.2) * 9, (23.2 - v) * 1.35]; if (x >= 0 && x < 3.4 && y > 0 && y < 5 && (y < 1.4 || Math.abs(x - 2.8 + (y - 1) * 0.42) < 0.75)) d.mat = seven; } else if (Math.abs(((t + 30) % 60) - 30) < 3) d.tone -= 1;
      if (v < 18.8) d.tone -= 0.8;
    }, { grow: 2, top: 3, from: 17, part: PART.extra });
    s.ball(0, 28.6, -1.8, [1, 0.7, 1], k.plain(DYE.red, 0), PART.extra);
    const brim = (z: number, w: number, h: number, v: number): Ring => ({ at: s.at(0, h, z), side: mul(s.f.side, w), out: mul(s.f.up, 0.7), v, box: 3 });
    k.r.tube([brim(5, 8.8, 18.6, 0), brim(8, 8.9, 18.7, 0.2), brim(11.6, 8.4, 18.2, 0.5), brim(14.6, 6.8, 17.4, 0.8), brim(16.4, 4, 16.8, 0.96), brim(16.8, 0.4, 16.7, 1)], (d, _a, v, _sn, c) => { d.mat = red; d.tone += c < 0 ? -2.4 : -0.2; if (v > 0.1 && Math.abs(v - 0.72) < 0.03 && c > 0) d.tone -= 0.8; }, PART.brim);
  },
  buns(s) {
    cap(s, TINT.black, { fringe: 20, sides: 14, nape: 6 }, 0.9, 2);
    const c: Cloth = (d, a, v) => { d.mat = s.k.mat(TINT.black); d.tone += Math.sin(a * 13 + v * 12) > 0.35 ? 0.9 : -0.5; };
    for (const d of [-1, 1]) { s.ball(d * 7.4, 26.6, -3, [5, 4.8, 5], c); s.ball(d * 6.4, 23.6, -2.6, [3.6, 1.2, 3.6], s.k.plain(DYE.red, 0), PART.extra); }
  },
  mohawk(s) {
    // Shaved at the sides: a shadow of hair, on whatever skin there is.
    s.shell(hairline((d) => { d.mat = 1; d.tone -= 1.1; }, { fringe: 21, sides: 14, nape: 7 }), { grow: 0.25, from: 3, part: PART.head });
    const c = combed(s.k, TINT.pink, 2, { streaks: 9, along: 2, shine: 0.62 });
    for (const [z, h, tz, th] of [[6.6, 21, 9.6, 31], [3.6, 24, 5.4, 36], [0, 25, 0.4, 38.6], [-4, 24.4, -5.6, 37], [-8, 21.6, -12, 33], [-10.4, 17.4, -17, 26.6], [-11, 12.6, -17.4, 18.4], [-9.6, 8, -14.4, 10.6]]) s.lock([[0, h - 1.6, z * 0.9], [0, (h + th) / 2, (z + tz) / 2], [0, th, tz - s.k.drag]], [2.5, 2.3, 0.5], c, 1.5, s.f.out);
  },
  mullet(s) {
    const c = combed(s.k, TINT.chestnut, 4);
    cap(s, TINT.chestnut, { fringe: 18.4, sides: 12, nape: 4 }, 1.8, 4);
    const l = combed(s.k, TINT.chestnut, 5, { streaks: 12, along: 2, shine: 0.25 });
    for (const x of [-7.4, -4.6, -1.6, 1.6, 4.6, 7.4]) hang(s, x, 13, -9.4 + Math.abs(x) * 0.35, 21 - Math.abs(x) * 0.4, [3.2, 3.5, 3.1, 2.2, 0.6], l, { back: -2.6, out: x * 0.12 });
    void c;
  },
  flattop(s) {
    cap(s, TINT.black, { fringe: 20.4, sides: 13, nape: 6, rag: 0.4 }, 0.9, 6);
    const { f, k } = s;
    const m = k.mat(TINT.black);
    const ring = (h: number, w: number, d: number, v: number): Ring => ({ at: s.at(0, h, -1.6), side: mul(f.side, w), out: mul(f.out, d), v, box: 3.6 });
    const bristle: Cloth = (d, a, v) => { d.mat = m; d.tone += (chance(Math.floor(a * 40), Math.floor(v * 7), 2) - 0.5) * 1.3; if (v > 0.84) d.tone += 1.3; };
    k.r.tube([ring(19.4, 9.2, 9.2, 0), ring(23, 9.8, 9.8, 0.3), ring(27, 10.2, 10, 0.6), ring(30.4, 10.4, 10.2, 0.85), ring(31.2, 9.8, 9.6, 0.97), ring(31.4, 0.1, 0.1, 1)], bristle, PART.hair);
  },
  afro(s) {
    const c = curly(s.k, TINT.black, 8, 1.7);
    cap(s, TINT.black, { fringe: 20.6, sides: 12, nape: 5, rag: 0.5 }, 1.2, 1, c);
    const m: Cloth = (d, a, v) => { c(d, a, v, 0, 0); if (v < 0.18) d.tone += 0.4; };
    s.ball(0, 19.4, -3.4, [16.6, 15, 13.2], (d, a, v, sn, cs) => {
      // A round of hair, with room for a face in it.
      const h = 19.4 + Math.cos(v * Math.PI) * 15;
      if (cs > 0.15 && h < 20.4 + Math.abs(sn) * 1.5 && Math.abs(sn) * Math.sin(v * Math.PI) < 0.64) { d.gone = true; return; }
      m(d, a, v, sn, cs);
    });
    // And a pick.
    const y = s.k.plain(DYE.yellow, 0);
    s.lock([[7.4, 29, 4], [9, 33, 5], [10.4, 36.4, 5.4]], [1.4, 2.6, 2.3], y, 0.3, s.f.out, PART.extra);
  },
  sidepony(s) {
    cap(s, TINT.blond, { fringe: 18.2, sides: 11.6, nape: 5, part: -1 }, 1.4, 7);
    const l = combed(s.k, TINT.blond, 8, { streaks: 10, along: 2, shine: 0.35 });
    const d = s.k.drag;
    s.lock([[9.6, 24, -2], [14, 26, -2.6], [17, 22, -3 - d * 0.4], [17.4, 14, -3.6 - d], [16.4, 5, -4 - d * 1.8], [15.4, -1.6, -4 - d * 2.6]], [2.2, 3.6, 4.4, 4.2, 3, 0.6], l, 0.8);
    s.ball(10.8, 24.4, -2, [1.8, 2.8, 2.8], s.k.plain(DYE.cyan, 0), PART.extra);
  },
  bowl(s) {
    const c = combed(s.k, TINT.brown, 9);
    s.shell((d, a, v, sn, cs) => {
      const low = Math.abs(a) < 0.17 ? 17.6 : 11.4;
      if (v < low) { d.gone = true; return; }
      c(d, a, v, sn, cs);
      if (v < low + 1) d.tone -= 0.9;
    }, { grow: 2.3, top: 2, from: 9, part: PART.hair });
    s.shell(hairline((d) => { d.mat = 1; d.tone -= 1.2; }, { fringe: 24, sides: 12, nape: 6 }), { grow: 0.2, from: 3, part: PART.head });
  },
  feathered(s) {
    cap(s, TINT.blond, { fringe: 20.6, sides: 10, nape: 3 }, 1.8, 10);
    const l = combed(s.k, TINT.blond, 11, { streaks: 9, along: 2, shine: 0.4 });
    const k = s.k.drag;
    for (const d of [-1, 1]) {
      // Wings, swept back from the middle, that no wind has ever moved.
      s.lock([[d * 0.6, 25, 6], [d * 5.4, 25, 8.4], [d * 9.8, 20.4, 7], [d * 12.4, 14.4, 2.4], [d * 15, 12.4, -2]], [1.6, 3.2, 3.7, 3, 0.6], l, 0.55);
      s.lock([[d * 8, 20, 3], [d * 11.4, 14, 3.6], [d * 12, 7.6, 0.6], [d * 14.6, 4.6, -3.6]], [2.6, 3.6, 3.1, 0.6], l, 0.6);
      s.lock([[d * 8.4, 14, -3], [d * 10.6, 6, -3 - k * 0.5], [d * 9.8, -1, -3 - k], [d * 12, -4.6, -4 - k * 1.5]], [3, 4, 3.4, 0.6], l, 0.7);
    }
    for (const x of [-5, 0, 5]) hang(s, x, 15, -10, 18, [4, 4.4, 3.8, 0.8], l, { back: 0.6, flat: 0.6 });
  },
  spikes(s) {
    cap(s, TINT.white, { fringe: 20.4, sides: 13, nape: 6 }, 0.9, 12);
    const c: Cloth = (d, a, v, sn, cs) => { d.mat = s.k.mat(TINT.white); d.tone += v < 0.3 ? -1.6 : Math.sin(a * 22) > 0.4 ? -0.8 : 0.4; void sn; void cs; };
    for (const [x, h, z, tx, th, tz] of [[0, 24, 3, 0.4, 34.6, 6], [-4, 23.6, 3, -6.4, 32.8, 5], [4, 23.6, 3, 6.8, 33, 4.6], [-7, 21, 2, -13, 28, 3.6], [7, 21, 2, 13, 27.6, 3], [0, 25, -2, 0, 36, -3], [-5, 24, -2, -8.6, 33.6, -4], [5, 24, -2, 9, 33, -4.6], [-8.4, 18, -3, -15, 22, -5], [8.4, 18, -3, 15, 21.4, -5], [-3, 23, -7, -5, 31, -13], [3, 23, -7, 5.4, 30, -13.6], [0, 19, -10, 0, 23.6, -18], [-6, 17, -8, -10.6, 19.6, -14.6], [6, 17, -8, 11, 18.6, -14], [-3, 12, -10, -4.6, 11.4, -16.6], [3, 12, -10, 5, 11, -16]]) s.lock([[x, h - 1, z], [(x + tx) / 2, (h + th) / 2, (z + tz) / 2], [tx, th, tz]], [2.9, 2, 0.3], c, 0.9);
  },
  braids(s) {
    cap(s, TINT.red, { fringe: 19.4, sides: 11, nape: 5 }, 1, 13);
    const m = s.k.mat(TINT.red);
    const c: Cloth = (d, _a, v, sn) => { d.mat = m; const w = (v * 8 + (sn > 0 ? 0.5 : 0)) % 1; d.tone += w < 0.25 ? -1.7 : w < 0.6 ? 0.9 : 0; };
    const k = s.k.drag;
    for (const d of [-1, 1]) {
      s.lock([[d * 8.8, 10, -4.4], [d * 11, 4, -4 - k * 0.3], [d * 11.4, -4, -2 - k], [d * 10.4, -12, 1 - k * 2], [d * 9.8, -17, 1.6 - k * 2.6]], [2.4, 2.9, 2.8, 2.4, 1.8], c, 0.9);
      s.ball(d * 9.8, -17.6, 1.6 - k * 2.6, [2, 1.3, 2], s.k.plain(DYE.yellow, 0), PART.extra);
      s.lock([[d * 9.8, -18, 1.6 - k * 2.6], [d * 9.4, -22, 1.8 - k * 3]], [1.5, 1.8], combed(s.k, TINT.red, 2, { streaks: 8, along: 2, shine: 0 }), 0.8);
    }
  },
  beanie(s) {
    cap(s, TINT.black, { fringe: 17.4, sides: 10.6, nape: 4 }, 1.2, 14);
    const { k } = s;
    const [g, y] = [k.mat(DYE.green), k.mat(DYE.yellow)];
    s.shell((d, a, v) => {
      if (v < 16.6) { d.gone = true; return; }
      d.mat = v < 20 ? y : g;
      d.tone += Math.sin(a * 2 * Math.PI * 17) > 0 ? 0.35 : -0.85;
      if (Math.abs(v - 20.2) < 0.45) d.tone -= 1.4;
    }, { grow: 2.5, top: 4, from: 16, part: PART.extra });
    s.ball(0, 31.4, -1.8, 3.4, (d, a, v) => { d.mat = y; d.tone += (chance(Math.floor(a * 12), Math.floor(v * 7), 5) - 0.5) * 2.6; }, PART.extra);
  },
  pompadour(s) {
    cap(s, TINT.black, { fringe: 20, sides: 10.6, nape: 5, rag: 0.3 }, 1.1, 15);
    const c: Cloth = (d, a, v) => { d.mat = s.k.mat(TINT.black); d.tone += (chance(Math.floor(a * 20), 0, 4) - 0.5) * 1.2; if (Math.abs(v - 0.36 - 0.06 * Math.sin(a * 7)) < 0.055) d.tone += 3; };
    // A wave that never breaks.
    s.ball(0, 25.8, 5.6, [10, 6, 7], c);
    s.ball(0, 26, -1, [9.6, 5, 8.6], c);
    for (const d of [-1, 1]) s.lock([[d * 8, 22, 6], [d * 9.8, 19, 0], [d * 8.6, 14, -7], [d * 3, 11, -11.6]], [2.6, 3, 3, 1.2], combed(s.k, TINT.black, 3, { streaks: 8, along: 2, shine: 0.3 }), 0.6, s.f.side);
  },
  buzz(s) {
    const m = s.k.mat('#5a3a2c');
    s.shell(hairline((d, a, v) => { d.mat = m; d.tone += (chance(Math.floor(a * 60), Math.floor(v * 1.1), 6) - 0.5) * 1.4; }, { fringe: 20.2, sides: 13, nape: 6, rag: 0.5 }), { grow: 0.5, from: 3, part: PART.hair });
  },
  curtain(s) {
    cap(s, TINT.black, { fringe: 21, sides: 9, nape: 3, rag: 0.3 }, 1.1, 16);
    const l = combed(s.k, TINT.black, 17, { streaks: 8, along: 2, shine: 0.3 });
    for (const d of [-1, 1]) {
      hang(s, d * 2.4, 25, 6.4, 9, [1.4, 2.6, 2.4], l, { out: d * 6.4, back: -0.6, flat: 0.5 });
      hang(s, d * 8.8, 18.4, 4.6, 36, [2.6, 3.4, 3.4, 3.2, 2.6, 0.8], l, { out: d * 1.4, back: -3, flat: 0.6 });
      hang(s, d * 9.4, 16, -1.4, 39, [3, 3.8, 3.8, 3.6, 2.8, 0.8], l, { out: d * 1, back: -2, flat: 0.7 });
    }
    for (const x of [-6, -2, 2, 6]) hang(s, x, 14, -9.6, 38 - Math.abs(x) * 0.3, [3.4, 3.8, 3.8, 3.4, 2.6, 0.7], l, { back: -0.6 });
    const pink = s.k.mat(DYE.pink);
    s.shell((d, _a, v, _sn, c) => { if (Math.abs(v - 20.4 - c * 0.8) > 1) { d.gone = true; return; } d.mat = pink; }, { grow: 2.3, top: 2, from: 17, to: 25, part: PART.extra });
  },

  // ---- Grown-ups ----

  bald(s) {
    const gray = combed(s.k, TINT.gray, 18);
    s.shell(hairline((d, a, v, sn, c) => { if (v > 15.6 - Math.cos(a * 6.28) * 0.6) { d.gone = true; return; } gray(d, a, v, sn, c); }, { fringe: 26, sides: 10.6, nape: 5 }), { grow: 1.2, from: 3, to: 17, part: PART.hair });
    // Three hairs, combed with purpose.
    const c = s.k.plain(TINT.gray, 0);
    for (const n of [0, 1, 2]) s.lock([[-8.6, 19 + n * 0.4, -2 - n * 2.4], [-4, 25 - n * 0.1, -1 - n * 2.6], [2, 26.1 - n * 0.2, -0.6 - n * 2.4], [7.4, 22.6, -n * 2]], [0.5, 0.55, 0.55, 0.3], c, 1);
  },
  set(s) {
    const c = curly(s.k, TINT.set, 5);
    cap(s, TINT.set, { fringe: 20, sides: 11, nape: 5 }, 1.6, 1, c);
    for (const [x, h, z] of [[0, 27, 2], [5, 26, 2], [-5, 26, 2], [2.6, 23.6, 7], [-2.6, 23.6, 7], [7.6, 22, 4.4], [-7.6, 22, 4.4], [10.2, 18.4, 0], [-10.2, 18.4, 0], [10.8, 12.8, -2.6], [-10.8, 12.8, -2.6], [9.6, 7.6, -4.6], [-9.6, 7.6, -4.6], [0, 26.4, -5], [6, 24, -6], [-6, 24, -6], [3, 20, -11], [-3, 20, -11], [7.6, 15, -9.6], [-7.6, 15, -9.6], [0, 13.6, -12.4], [4.4, 8, -10.6], [-4.4, 8, -10.6]]) s.ball(x, h, z, 3.9, c);
  },
  knot(s) {
    // Pulled back so tight that it helps.
    const c = combed(s.k, TINT.gray, 23, { streaks: 24 });
    cap(s, TINT.gray, { fringe: 20.4, sides: 12, nape: 6, rag: 0.4 }, 1.3, 23, c);
    s.ball(0, 28, -4.4, [5.6, 4.8, 5.4], (d, a, v, sn, cc) => { c(d, a, v, sn, cc); d.tone += Math.sin(a * 20 + v * 9) > 0.3 ? 0.7 : -0.8; });
    s.lock([[-7, 27.4, -6], [0, 28.6, -2.6], [7.4, 29.6, -5]], [0.45, 0.45, 0.45], s.k.plain(DYE.gold, 0), 1, s.f.out, PART.extra);
    for (const d of [-1, 1]) s.lock([[d * 8.6, 17, 3], [d * 9.8, 12, 2.6], [d * 9.2, 8, 3.4]], [1.1, 0.8, 0.2], c, 0.6);
  },
  beard(s) {
    cuts.bald(s);
    const w = combed(s.k, '#e4e0ea', 27, { streaks: 26, shine: 0 });
    // The rest of his hair went here.
    s.shell((d, a, v, sn, c) => { const t = Math.abs(a) * 360; if (v > (t < 20 ? 3.4 : t < 46 ? 4.6 + (t - 20) * 0.16 : 12) || t > 96) { d.gone = true; return; } w(d, a, v, sn, c); if (v > 3 && t < 20) d.tone -= 1; }, { grow: 1.7, from: -2, to: 13 });
    for (const [x, h, z, r] of [[0, -2, 6, 3.6], [-4, -0.6, 5, 3.2], [4, -0.6, 5, 3.2], [0, -5, 5.4, 2.6], [-2.4, -3.8, 5.4, 2.4], [2.4, -3.8, 5.4, 2.4]]) s.ball(x, h, z, [r, r * 1.15, r * 0.8], (d, a, v, sn, c) => { w(d, a, v, sn, c); d.tone += Math.sin(sn * 9 + x) * 0.7; });
  },
  shock(s) {
    // Every bell in the house is loose, and so is this.
    const c = combed(s.k, TINT.chestnut, 29, { streaks: 14, along: 2, shine: 0.5 });
    cap(s, TINT.chestnut, { fringe: 20, sides: 11, nape: 4 }, 1.8, 29);
    for (let n = 0; n < 30; n++) {
      const a = n * 2.39996;
      const up = 1 - (n + 0.5) / 30 * 1.15;
      const r = Math.sqrt(Math.max(0, 1 - up * up));
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      if (z > 0.35 && up < 0.45) continue;
      const long = 5.4 + chance(n, 1, 8) * 5 + Math.max(0, up) * 2;
      const b = (k: number, lift: number) => [x * (8 + k), 15 + up * (9 + k) + lift, -1.6 + z * (8.6 + k) - s.k.drag * k * 0.12];
      s.lock([b(0, 0), b(long * 0.55, 0.6), b(long, 1.4 + chance(n, 2, 8) * 3)], [2.9, 2.1, 0.3], c, 0.9);
    }
  },
  paperhat(s) {
    cap(s, TINT.black, { fringe: 18.6, sides: 11, nape: 5 }, 1, 19);
    const { f, k } = s;
    const [w, red] = [k.mat(DYE.white), k.mat(DYE.red)];
    const ring = (h: number, x: number, d: number, v: number): Ring => ({ at: s.at(0, h, -1.6), side: mul(f.side, x), out: mul(f.out, d), v, box: 2.2 });
    k.r.tube([ring(19.4, 10.4, 11.2, 0), ring(25.6, 9.4, 11.8, 0.7), ring(28.6, 5.4, 10.8, 0.96), ring(28.2, 0.4, 9, 1)], (d, _a, v, sn) => { d.mat = Math.abs(v - 0.14) < 0.07 ? red : w; if (Math.abs(Math.abs(sn) - 0.02) < 0.03 && v > 0.3) d.tone -= 1.4; if (Math.abs(v - 0.5) < 0.03) d.tone -= 0.8; }, PART.extra);
  },

  // ---- Slack Harbor ----

  pomade(s) {
    // Parted with a ruler.
    const c = combed(s.k, TINT.black, 35, { streaks: 34 });
    cap(s, TINT.black, { fringe: 20.8, sides: 12, nape: 6, rag: 0.2, part: 1 }, 1.1, 35, (d, a, v, sn, cs) => { c(d, a, v, sn, cs); if (Math.abs(sn - 0.34) < 0.035 && v > 20 && cs > -0.4) { d.mat = 1; d.tone -= 0.4; } });
    for (const n of [0, 1, 2]) s.lock([[3.4, 24.6 - n * 0.3, 4 - n * 3], [-2, 26.6, 4.4 - n * 3], [-7.4, 23.4, 3.6 - n * 3.2], [-9.4, 18, 1 - n * 3]], [0.8, 2, 2.2, 0.8], combed(s.k, TINT.black, 36 + n, { streaks: 8, along: 2, shine: 0.34 }), 0.5, s.f.out);
  },
  skipper(s) {
    // The beard first. It was here before he was.
    const w = combed(s.k, '#eceaf0', 31, { streaks: 26, shine: 0 });
    cap(s, '#eceaf0', { fringe: 18, sides: 9, nape: 4 }, 1.3, 31, w);
    s.shell((d, a, v, sn, c) => { const t = Math.abs(a) * 360; if (v > (t < 18 ? 3.6 : t < 46 ? 4.8 + (t - 18) * 0.18 : 13) || t > 100) { d.gone = true; return; } w(d, a, v, sn, c); if (v > 3 && t < 18) d.tone -= 1; }, { grow: 2, from: -2, to: 14 });
    for (const [x, h, z, r] of [[0, -2, 6.4, 4.2], [-4.6, -0.4, 5, 3.8], [4.6, -0.4, 5, 3.8], [0, -5.6, 6, 3.4], [-3, -4.2, 5.6, 3.2], [3, -4.2, 5.6, 3.2], [0, -8.6, 5.6, 2]]) s.ball(x, h, z, [r, r * 1.15, r * 0.8], (d, a, v, sn, c) => { w(d, a, v, sn, c); d.tone += Math.sin(sn * 9 + x) * 0.7; });
    // A white cap with a black band, an anchor, and a visor that has seen weather.
    const { f, k } = s;
    const [white, band, gold] = [k.mat(DYE.white), k.mat('#232a4c'), k.mat(DYE.gold)];
    const ring = (h: number, r: number, v: number, z = -1.6): Ring => ({ at: s.at(0, h, z), side: mul(f.side, r), out: mul(f.out, r * 1.06), v });
    k.r.tube([ring(18.6, 10.5, 0), ring(22.4, 10.7, 0.3), ring(23.4, 12.6, 0.42), ring(26, 14, 0.62, -1), ring(28.6, 12.4, 0.8, -1), ring(29.6, 7, 0.94, -1), ring(29.8, 0.1, 1, -1)], (d, a, v, sn, c) => { d.mat = v < 0.33 ? band : white; if (v > 0.33) d.tone += (cloud(a * 8, v * 4, 3) - 0.5) * 1.4 - (v < 0.44 ? 1.2 : 0); if (c > 0 && v < 0.5 && v > 0.06 && Math.hypot(sn * 4.4, (v - 0.27) * 4.4) < 0.9) { d.mat = gold; d.tone += 1; } }, PART.extra);
    const brim = (z: number, wide: number, h: number, v: number): Ring => ({ at: s.at(0, h, z), side: mul(f.side, wide), out: mul(f.up, 0.7), v, box: 3 });
    k.r.tube([brim(5, 9, 18.8, 0), brim(8.4, 9, 18.6, 0.3), brim(11.4, 7.8, 17.6, 0.65), brim(13, 4.6, 17, 0.9), brim(13.4, 0.4, 16.8, 1)], (d, _a, v, _sn, c) => { d.mat = band; d.tone += c < 0 ? -2 : v > 0.6 ? 1.6 : 0; }, PART.brim);
  },
  topper(s) {
    // Silk, once. The weed is his own.
    cap(s, '#4c7c74', { fringe: 18, sides: 10, nape: 4 }, 1.2, 39);
    const { f, k } = s;
    const [silk, band] = [k.mat('#2e3c58'), k.mat('#c08a3c')];
    const ring = (h: number, r: number, v: number): Ring => ({ at: s.at(0, h, -1.6), side: mul(f.side, r), out: mul(f.out, r * 1.05), v });
    k.r.tube([ring(20, 10.4, 0), ring(20.2, 16, 0.06), ring(21.4, 16, 0.12), ring(21.6, 10.4, 0.2), ring(33, 10.8, 0.8), ring(37, 11.8, 0.95), ring(37.4, 0.1, 1)], (d, a, v) => { d.mat = v > 0.22 && v < 0.38 ? band : silk; if (Math.abs(a - 0.07) < 0.03 && v > 0.2) d.tone += 1.8; d.tone += (cloud(a * 9, v * 5, 4) - 0.5) * 1.2; }, PART.extra);
    const w = k.plain('#4c8444', 1.4, 3);
    for (const [x, h, z, l] of [[6, 31, 9, 11], [8.6, 28, 6, 15], [-9, 30, 4, 10]]) hang(s, x, h, z, l, [1.3, 1.6, 1.2, 0.3], w, { out: x * 0.2 });
  },
  pillbox(s) {
    cap(s, '#3c5c70', { fringe: 19, sides: 11, nape: 5 }, 1.1, 41);
    const { f, k } = s;
    const [red, gold] = [k.mat('#9c3c38'), k.mat(DYE.gold)];
    const ring = (h: number, r: number, v: number): Ring => ({ at: s.at(0, h, -1.6), side: mul(f.side, r), out: mul(f.out, r * 1.05), v });
    k.r.tube([ring(19.4, 10.5, 0), ring(28, 10.9, 0.8), ring(29, 9.6, 0.94), ring(29.2, 0.1, 1)], (d, _a, v, sn, c) => { d.mat = v < 0.16 || Math.abs(v - 0.74) < 0.05 || (c > 0 && Math.hypot(sn * 5, (v - 0.44) * 5) < 1) ? gold : red; }, PART.extra);
  },
  cook(s) {
    const c = curly(s.k, TINT.set, 15);
    cap(s, TINT.set, { fringe: 20, sides: 10, nape: 4 }, 1.6, 1, c);
    for (const [x, h, z] of [[9.8, 15, 1], [-9.8, 15, 1], [10.6, 10.4, -2.4], [-10.6, 10.4, -2.4], [9, 6, -5], [-9, 6, -5], [4, 6.4, -10], [-4, 6.4, -10], [0, 10, -11.6]]) s.ball(x, h, z, 3.4, c);
    const { f, k } = s;
    const [white, red] = [k.mat(DYE.white), k.mat(DYE.red)];
    const ring = (h: number, r: number, v: number): Ring => ({ at: s.at(0, h, -1.8), side: mul(f.side, r), out: mul(f.out, r * 1.06), v });
    // Starched in 1951. The red goes round twice.
    k.r.tube([ring(18.8, 10.6, 0), ring(24.4, 10.6, 0.34), ring(25.6, 12.6, 0.46), ring(29.4, 13.6, 0.66), ring(32, 11.4, 0.84), ring(33, 6, 0.96), ring(33.1, 0.1, 1)], (d, a, v) => { d.mat = v > 0.1 && v < 0.24 ? red : white; if (v > 0.38) d.tone += Math.sin(a * 70) * 0.8 * (v < 0.7 ? 1 : 0.4) - (v < 0.46 ? 1.2 : 0); }, PART.extra);
  },
  visor(s) {
    cuts.bald(s);
    const { f, k } = s;
    const green = ['#0c3424', '#14543a', '#1f7a50', '#36a468', '#68cc84', '#a8ecac', '#e0ffd4', '#ffffff'];
    const m = k.mat(...green);
    s.shell((d, _a, v) => { if (Math.abs(v - 19) > 1.3) { d.gone = true; return; } d.mat = k.mat(DYE.ink); }, { grow: 1.7, from: 16, to: 22, part: PART.extra });
    const brim = (z: number, wide: number, h: number, v: number): Ring => ({ at: s.at(0, h, z), side: mul(f.side, wide), out: mul(f.up, 0.6), v, box: 3 });
    // Everything he looks at is the color of money.
    k.r.tube([brim(5, 9.6, 19.6, 0), brim(9, 10, 19.4, 0.3), brim(13, 9, 18.4, 0.65), brim(15.6, 5.4, 17.4, 0.9), brim(16, 0.4, 17.2, 1)], (d, a, v, _sn, c) => { d.mat = m; d.tone += c < 0 ? -1.6 : 0.6 + (Math.abs(a - 0.06) < 0.03 ? 1.6 : 0); void v; }, PART.brim);
  },
  storm(s) {
    // It has been up in the wind for some time, and has decided to stay that way.
    const c = curly(s.k, '#d8562c', 33, 1.1);
    cap(s, '#d8562c', { fringe: 19.6, sides: 11, nape: 3 }, 2.2, 1, c);
    const d = s.k.drag;
    for (let n = 0; n < 40; n++) {
      const a = n * 2.39996; const up = 1 - ((n + 0.5) / 40) * 1.5; const r = Math.sqrt(Math.max(0, 1 - up * up));
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      if (z > 0.3 && up < 0.52) continue;
      const far = 11.4 + chance(n, 1, 5) * 3; s.ball(x * far * 1.06, 15.6 + up * (far + 1), -2 + z * far * 0.92 - d * Math.max(0, 0.6 - up), 4 + chance(n, 2, 5) * 1.6, c);
    }
  },

  // ---- The abbey ----

  prophet(s) {
    // It was short when the clock stopped. It didn't take the hint.
    const w = combed(s.k, '#eceaf0', 43, { streaks: 30, shine: 0 });
    s.shell(hairline((d, a, v, sn, c) => { if (v > 17.6 - Math.cos(a * 6.28) * 1.4) { d.gone = true; return; } w(d, a, v, sn, c); }, { fringe: 26, sides: 9, nape: 3 }), { grow: 1.5, from: 2, to: 19, part: PART.hair });
    for (const d of [-1, 1]) hang(s, d * 9, 14, -2, 15, [2.2, 3, 2.6, 0.5], w, { out: d * 0.6, back: -1.5 });
    hang(s, 0, 12, -9.6, 15, [6, 7, 6, 2], w, { back: -0.6 });
    s.shell((d, a, v, sn, c) => { const t = Math.abs(a) * 360; if (v > (t < 18 ? 3.4 : t < 46 ? 4.6 + (t - 18) * 0.17 : 12) || t > 98) { d.gone = true; return; } w(d, a, v, sn, c); if (v > 3 && t < 18) d.tone -= 1; }, { grow: 1.8, from: -2, to: 13 });
    const l = combed(s.k, '#eceaf0', 44, { streaks: 9, along: 2, shine: 0.35 });
    for (const [x, long, wide, z] of [[-4.6, 15, 3, 5.4], [4.6, 15, 3, 5.4], [-2.2, 22, 3.2, 6.6], [2.4, 21, 3.2, 6.6], [0, 27, 3.6, 7.4]]) hang(s, x, 1.6, z, long, [wide, wide * 1.1, wide * 0.9, 0.4], l, { out: -x * 0.4, back: 1, flat: 0.6 });
    for (const d of [-1, 1]) s.lock([[d * 0.4, 5.6, 9.4], [d * 3, 5, 9], [d * 5.4, 2.6, 7.6]], [1, 1.3, 0.3], l, 0.7);
  },
  haystack(s) {
    const c = curly(s.k, '#3c2a30', 47, 1.1);
    cap(s, '#3c2a30', { fringe: 18, sides: 8, nape: 2 }, 1.8, 47, c);
    for (const d of [-1, 1]) for (const [h, z] of [[12, -1], [7.4, -3], [3.4, -5]]) s.ball(d * 10, h, z, 3.4, c);
    const { f, k } = s;
    const [straw, band] = [k.mat('#dcb860'), k.mat('#4c8c50')];
    const ring = (h: number, r: number, v: number): Ring => ({ at: s.at(0, h, -1.4), side: mul(f.side, r), out: mul(f.out, r), v });
    // Somebody has been sleeping in it, and not a person.
    k.r.tube([ring(18.4, 10.6, 0), ring(18, 19, 0.16), ring(16.4, 24.5, 0.3), ring(17.2, 24.8, 0.34), ring(19.6, 18, 0.46), ring(20.2, 11, 0.56), ring(26.4, 10, 0.78), ring(29.4, 6.6, 0.92), ring(30, 0.1, 1)], (d, a, v) => {
      d.mat = v > 0.56 && v < 0.67 ? band : straw;
      if (d.mat === straw) d.tone += (Math.floor(a * 84) + Math.floor(v * 40)) % 2 ? 0.55 : -0.55;
      if (v < 0.3) d.tone -= 1.8;
      if (v > 0.3 && v < 0.35 && chance(Math.floor(a * 70), 1, 5) > 0.72) d.gone = true;
    }, PART.brim);
    for (const [x, z, t] of [[7, 7, 5], [9, 4, 3]]) s.lock([[x, 22.6, z], [x + t * 0.7, 25, z + 1], [x + t, 28.6, z]], [0.6, 1.8, 0.2], k.plain('#74ac54', 0), 0.4, f.out, PART.brim);
  },
  shuttle(s) {
    const c = combed(s.k, '#e6e2f0', 51, { streaks: 26 });
    cap(s, '#e6e2f0', { fringe: 20, sides: 11, nape: 6, rag: 0.5, part: -1 }, 1.4, 51, c);
    s.ball(0, 26.6, -5.6, [6.2, 5.4, 5.8], (d, a, v, sn, cc) => { c(d, a, v, sn, cc); d.tone += Math.sin(a * 19 + v * 10) > 0.3 ? 0.8 : -0.9; });
    // What a hairpin would be if it had work to do.
    s.lock([[-9.6, 24, -5], [-5, 26, -3.4], [0, 27.6, -2], [5, 29.2, -3.4], [9.8, 30.8, -5]], [0.2, 1.3, 1.5, 1.3, 0.2], s.k.plain(DYE.gold, 0.4), 0.6, s.f.out, PART.extra);
    for (const d of [-1, 1]) s.lock([[d * 8.4, 17, 4], [d * 9.9, 11.6, 3], [d * 9, 6.6, 4]], [1.2, 0.9, 0.2], c, 0.6);
  },
  pushback(s) {
    const c = combed(s.k, '#6c4430', 53, { streaks: 20 });
    cap(s, '#6c4430', { fringe: 21.4, sides: 11, nape: 4, rag: 1.6 }, 1.5, 53, c);
    for (let n = 0; n < 34; n++) {
      const a = n * 2.39996; const up = 1 - ((n + 0.5) / 34) * 1.25; const r = Math.sqrt(Math.max(0, 1 - up * up));
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      if (z > 0.35 && up < 0.5) continue;
      s.ball(x * 10.4, 15.6 + up * 10.6, -2.4 + z * 9.8, 2.7 + chance(n, 1, 6) * 1.1, curly(s.k, '#6c4430', 54, 1.2));
    }
    // A pen, behind an ear, and it has been looked for.
    s.lock([[9.6, 15.6, 5], [10.4, 15, -3], [11.2, 19, -11]], [0.5, 0.6, 1.9], s.k.plain(DYE.white, 0), 0.5, s.f.side, PART.extra);
  },
  woolly(s) {
    const g = combed(s.k, '#9c6c40', 57, { streaks: 26, shine: 0 });
    cap(s, '#9c6c40', { fringe: 18, sides: 8, nape: 4 }, 1.2, 57, g);
    s.shell((d, a, v, sn, c) => { const t = Math.abs(a) * 360; if (v > (t < 18 ? 3.4 : t < 46 ? 4.6 + (t - 18) * 0.18 : 13) || t > 98) { d.gone = true; return; } g(d, a, v, sn, c); if (v > 3 && t < 18) d.tone -= 1; }, { grow: 2, from: -2, to: 14 });
    for (const [x, h, z, r] of [[0, -2, 6.2, 4], [-4.4, -0.6, 5, 3.5], [4.4, -0.6, 5, 3.5], [0, -5, 5.6, 2.8], [-2.8, -3.8, 5.4, 2.8], [2.8, -3.8, 5.4, 2.8]]) s.ball(x, h, z, [r, r * 1.1, r * 0.8], (d, a, v, sn, c) => { g(d, a, v, sn, c); d.tone += Math.sin(sn * 9 + x) * 0.8; });
    // Wool in both ears. He hears everything you say, a bit late.
    for (const d of [-1, 1]) s.ball(d * 11, 11.4, 0, [2.2, 2.4, 2.2], curly(s.k, '#f4f0ea', 58, 2), PART.extra);
    const dyes = ['#c84c3c', '#ecc860', '#4c98a4', '#e8e0d0'].map((x) => s.k.mat(x));
    s.shell((d, a, v) => { if (v < 17.4) { d.gone = true; return; } const cuff = v < 20.4; d.mat = cuff ? dyes[0] : dyes[[1, 0, 2, 3][Math.floor((v - 20.4) / 1.5) % 4]]; d.tone += Math.sin(a * 150) > 0 ? 0.5 : -0.7; if (cuff && v > 20) d.tone -= 1.6; }, { grow: 2.4, top: 4, from: 16, part: PART.brim });
    s.ball(0, 31.6, -1.8, 3.5, (d, a, v) => { d.mat = dyes[1]; d.tone += (chance(Math.floor(a * 12), Math.floor(v * 7), 5) - 0.5) * 2.6; }, PART.extra);
  },
};
export type { V3 };
