/** What bodies and clothes are made with: tubes along bones, chests, skirts, hands and shoes, in any cloth. */
import { type Bones, type Limb } from './bones.ts';
import { type Cloth, type Dab, type Raster, type Ring, type V3, add, cross, dot, mixed, mul, square, sub, unit } from './raster.ts';
import { type Cut, Drape, type Moved } from './drape.ts';
import { chance, cloud } from './ramps.ts';

/** Which piece of somebody a pixel belongs to. Lines go where two pieces meet. */
export const PART = { head: 1, hair: 2, chest: 3, arm: [4, 5], leg: [6, 7], skirt: 8, hand: [9, 10], shoe: [11, 12], extra: 13, neck: 14, brim: 15 } as const;

/** Colors the cast's inks stand for. */
export const DYE = {
  black: '#3b3650', ink: '#2b2740', white: '#eee6dc', chalk: '#d5ced2', gray: '#8a899c', slate: '#5a5c74', bone: '#e6d2a4', red: '#c93a36', pink: '#ec7fa8',
  orange: '#dd7a34', bun: '#d99a50', chestnut: '#8a4a32', brown: '#74492f', gold: '#e0a834', blond: '#e6b95a', yellow: '#f0c233', khaki: '#b79a5e',
  green: '#45894a', cyan: '#4d9cae', blue: '#3c5cb0', lilac: '#9a8cd6', purple: '#76429f',
} as const;

export interface Flesh { ramp: string[]; lip: string }
/** Five skins, each picked by hand from deep shadow to shine. */
export const SKINS: Record<string, Flesh> = {
  pale: { ramp: ['#4a2340', '#8a4a5c', '#bd7871', '#dfa088', '#f2c4a2', '#fbdcba', '#fff0d4', '#fffaea'], lip: '#c45e62' },
  peach: { ramp: ['#42203c', '#7c4050', '#ab6658', '#cd8a68', '#e4ac80', '#f4c898', '#fee0b4', '#fff2d4'], lip: '#b45254' },
  tan: { ramp: ['#351b38', '#643648', '#8e5248', '#b07350', '#cb9160', '#e0ac74', '#f2c890', '#fee4b4'], lip: '#9e4848' },
  brown: { ramp: ['#281632', '#48273c', '#683a3c', '#85503f', '#a06848', '#ba8256', '#d4a06c', '#ecc28c'], lip: '#873f42' },
  deep: { ramp: ['#1c112a', '#331c34', '#482835', '#5d3736', '#73493b', '#8e6046', '#ac7c56', '#cda074'], lip: '#783a40' },
  /** Whoever has been under it for a while. They're very well. */
  drowned: { ramp: ['#10203c', '#1c3a54', '#2c5a6c', '#448084', '#6aa69c', '#98c8b0', '#cceacc', '#f4fff0'], lip: '#3c5a78' },
};

const along = (table: readonly (readonly number[])[], v: number, k: number): number => {
  if (v <= table[0][0]) return table[0][k];
  for (let i = 1; i < table.length; i++) {
    const [p, q] = [table[i - 1], table[i]];
    if (v <= q[0]) return p[k] + ((q[k] - p[k]) * (v - p[0])) / (q[0] - p[0]);
  }
  return table[table.length - 1][k];
};
/** From the neck, 0, to the hips, 1: half the width, how far the front comes forward, and the back. */
const CHEST = [
  [-0.04, 4, 3, 3.4], [0.03, 6.4, 3.6, 4.4], [0.1, 9.4, 4.6, 5.6], [0.18, 11, 5.8, 6.2], [0.32, 10.8, 6.9, 6], [0.5, 9.7, 6.5, 5], [0.68, 8.9, 6, 4.6], [0.82, 9, 6, 5.4], [0.95, 9.9, 6.4, 6.9], [1.04, 10, 6.3, 7], [1.14, 7.6, 5, 5.6],
] as const;

export class Kit {
  readonly r: Raster;
  readonly b: Bones;
  /** How far loose things trail behind, from -1 to 1 and beyond. */
  drag: number;
  /** In seconds, for what moves by itself. */
  readonly t: number;
  girth = 1;
  /** Which way they face, and whatever hangs from them, with how they have moved since it was last drawn. */
  yaw = 0;
  hanging: { drape: Drape; moved: Moved } | null = null;
  private readonly mats: string[][] = [[]];
  private readonly found = new Map<string, number>();

  constructor(r: Raster, b: Bones, drag: number, t: number) {
    [this.r, this.b, this.drag, this.t] = [r, b, drag, t];
  }

  /** A color, as a number that pixels can carry. */
  mat(...hex: string[]): number {
    const key = hex.join();
    let n = this.found.get(key);
    if (n === undefined) {
      n = this.mats.length;
      this.mats.push(hex);
      this.found.set(key, n);
    }
    return n;
  }
  get dyes(): string[][] {
    return this.mats;
  }

  /** One color, creased a little. */
  plain(hex: string | number, crease = 1, seed = 1): Cloth {
    const m = typeof hex === 'number' ? hex : this.mat(hex);
    return (d, a, v) => {
      d.mat = m;
      if (crease) d.tone += (cloud(a * 9 + seed * 7, v * 7 + seed, seed) - 0.5) * crease * 1.5;
    };
  }

  /** The middle of a limb some way along, rounded through the joint. */
  private on(l: Limb, t: number): V3 {
    const s = t * 2;
    const straight = t < 0.5 ? mixed(l.a, l.b, s) : mixed(l.b, l.c, s - 1);
    const near = Math.max(0, 1 - Math.abs(t - 0.5) * 6);
    return mixed(straight, mul(add(l.a, l.c), 0.5), 0.085 * near * near);
  }
  /** A stretch of an arm or a leg. `wide` is half its width at the top, the joint and the end. It may go past either end. */
  limb(l: Limb, from: number, to: number, wide: (t: number) => number, cloth: Cloth, part: number, closed: 'both' | 'end' | 'none' = 'both'): void {
    const rings: Ring[] = [];
    const n = Math.max(3, Math.round((to - from) * 14));
    const at = (t: number): V3 => (t < 0 ? add(l.a, sub(l.b, l.a), t * 2) : t > 1 ? add(l.c, sub(l.c, l.b), (t - 1) * 2) : this.on(l, t));
    const bend = Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(l.b, l.a)), unit(sub(l.c, l.b))))));
    const ring = (t: number, r: number): void => {
      const d = unit(sub(at(t + 0.06), at(t - 0.06)));
      const out = square(l.hint, d);
      const side = cross(out, d);
      rings.push({ at: at(t), side: mul(side, r), out: mul(out, r), v: t });
    };
    const first = wide(from);
    const last = wide(to);
    const long = Math.hypot(...sub(l.b, l.a)) + Math.hypot(...sub(l.c, l.b));
    if (closed === 'both') { ring(from - (first * 0.75) / long, 0.05); ring(from - (first * 0.55) / long, first * 0.62); ring(from - (first * 0.25) / long, first * 0.9); }
    for (let i = 0; i <= n; i++) {
      const t = from + ((to - from) * i) / n;
      ring(t, wide(t));
    }
    if (closed !== 'none') { ring(to + (last * 0.25) / long, last * 0.85); ring(to + (last * 0.45) / long, 0.05); }
    const creased: Cloth = (d, a, v, s, c) => {
      // Cloth bunches on the inside of a bend, and pulls tight over the outside.
      const k = Math.abs(v - 0.5);
      if (bend > 0.5 && k < 0.16) d.tone += c < 0.2 ? -bend * 0.8 * (Math.sin(v * 95) > 0.1 ? 1 : 0.2) : k < 0.05 ? 0.4 : 0;
      cloth(d, a, v, s, c);
    };
    this.r.tube(rings, creased, part);
  }

  /** The outline of the chest at some height: the shape below the clothes, and how much larger. */
  chestRing(v: number, grow = 1, more = 0): Ring {
    const { hips, chest, neck } = this.b;
    const [w, f, b] = [along(CHEST, v, 1), along(CHEST, v, 2), along(CHEST, v, 3)].map((n) => n * grow + more);
    const g = v > 0.25 ? 1 + (this.girth - 1) * Math.min(1, (v - 0.25) * 3) : 1;
    // Down the back it turns from how the shoulders face to how the hips do.
    const k = Math.max(0, Math.min(1, v));
    const s = k * k * (3 - 2 * k);
    const up = unit(mixed(chest.up, hips.up, s));
    const side = square(mixed(chest.side, hips.side, s), up);
    const out = cross(side, up);
    const [p, q] = [neck, hips.at];
    const mid = mixed(chest.at, mixed(p, q, 0.5), 0.35);
    const center = v < 0 ? add(p, chest.up, -v * 30) : v > 1 ? add(q, hips.up, -(v - 1) * 30) : add(add(mul(p, (1 - v) ** 2), mul(mid, 2 * v * (1 - v))), q, v * v);
    return { at: add(center, out, ((f - b) / 2) * g), side: mul(side, w * g), out: mul(out, ((f + b) / 2) * g), v, box: v > 0.06 && v < 0.9 ? 2.5 : 2.1 };
  }
  torso(cloth: Cloth, from = -0.04, to = 1.14, grow = 1, part: number = PART.chest): void {
    const rings: Ring[] = [];
    if (from > 0.1) { const r = this.chestRing(from, grow); rings.push({ ...r, side: mul(r.side, 0.9), out: mul(r.out, 0.9) }); }
    for (const v of [-0.04, 0.03, 0.1, 0.18, 0.25, 0.32, 0.4, 0.5, 0.59, 0.68, 0.75, 0.82, 0.89, 0.95, 1.04, 1.14]) if (v >= from && v <= to) rings.push(this.chestRing(v, grow));
    const end = this.chestRing(to, grow);
    rings.push(end, { ...end, at: add(end.at, this.b.hips.up, -1), side: mul(end.side, 0.02), out: mul(end.out, 0.02) });
    this.r.tube(rings, cloth, part);
  }

  /** Cloth that hangs from the waist, over the legs, pushed out by them. */
  skirt(drop: number, flare: number, cloth: Cloth, { from = 0.86, grow = 1.06, folds = 0, stiff = false, part = PART.skirt as number }: { from?: number; grow?: number; folds?: number; stiff?: boolean; part?: number } = {}): (v: number) => Ring {
    const { hips, legs } = this.b;
    const top = this.chestRing(from, grow);
    const down: V3 = unit(add(mul(hips.up, -0.5), [0, -1, 0]));
    const side = square(hips.side, down);
    const out = cross(down, side);
    const base = add(hips.at, hips.up, 1);
    const at = (v: number): Ring => {
      if (v <= 0) return { ...top, v: 0 };
      const far = drop * v;
      const c = add(base, down, far - 3);
      const give = stiff ? 0.5 : 1;
      const open = Math.hypot(...top.side) + flare * v ** 1.2;
      const deep = Math.hypot(...top.out) + flare * 0.75 * v ** 1.2;
      let [l, r, f, b] = [open, open, deep, deep];
      // Wherever a leg is at this height, there's cloth around it.
      for (const leg of legs) for (const t of [0.15, 0.3, 0.45, 0.5, 0.6, 0.75]) {
        const p = sub(t < 0.5 ? mixed(leg.a, leg.b, t * 2) : mixed(leg.b, leg.c, t * 2 - 1), c);
        if (Math.abs(dot(p, down)) > 7) continue;
        const k = give * (1 - Math.abs(dot(p, down)) / 9);
        l = Math.max(l, (dot(p, side) + 6) * k);
        r = Math.max(r, (-dot(p, side) + 6) * k);
        f = Math.max(f, (dot(p, out) + 6.5) * k);
        b = Math.max(b, (-dot(p, out) + 5.5) * k);
      }
      const sway = -this.drag * v * v * 1.6;
      return { at: add(add(add(c, side, (l - r) / 2), out, (f - b) / 2), out, sway), side: mul(side, (l + r) / 2), out: mul(out, (f + b) / 2), v, box: 2.1 };
    };
    const rings = [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map(at);
    const edge = at(1);
    // A hem has a thickness, and a dark inside.
    rings.push({ ...edge, at: add(edge.at, down, -1), side: mul(edge.side, 0.86), out: mul(edge.out, 0.86), v: 1.02 }, { ...edge, at: add(edge.at, down, -3), side: mul(edge.side, 0.05), out: mul(edge.out, 0.05), v: 1.04 });
    this.r.tube(rings, (d, a, v, s, c) => {
      if (v > 1.005) d.tone -= 3;
      if (folds) d.tone += Math.sin(a * 2 * Math.PI * folds + Math.sin(v * 3) * 1.2) * 0.95 * Math.min(1, v * 1.6);
      cloth(d, a, v, s, c);
    }, part);
    return at;
  }

  /** Cloth that is only held at the top, by rows of places it is sewn to, and hangs from there. */
  cape(sewn: V3[][], cut: Cut, cloth: Cloth, part: number = PART.skirt): void {
    const { drape, moved } = this.hanging ?? { drape: new Drape(), moved: null };
    this.r.sheet(drape.hang(this, sewn, cut, this.yaw, moved), cloth, part);
  }

  /** A hand, as loose as hands are. */
  hand(i: 0 | 1, cloth: Cloth, big = 1): void {
    const h = this.b.hands[i];
    const [up, out, side] = [h.up, h.out, h.side];
    const ring = (along: number, w: number, thick: number, curl: number, v: number): Ring => ({ at: add(add(h.at, up, along * big), side, curl * (i ? 1 : -1)), side: mul(side, thick * big), out: mul(out, w * big), v });
    const fingers: Cloth = (d, a, v, s, c) => {
      cloth(d, a, v, s, c);
      if (v > 0.55 && Math.abs(c) < 0.16) d.tone -= 1.2;
    };
    this.r.tube([ring(-1, 1.7, 1.5, 0, 0), ring(1, 2.2, 1.5, 0, 0.2), ring(3, 2.7, 1.6, 0, 0.45), ring(5, 2.6, 1.5, 0.3, 0.65), ring(7, 2.1, 1.3, 0.8, 0.85), ring(8, 1.2, 0.8, 1.2, 0.97), ring(8.4, 0.05, 0.05, 1.3, 1)], fingers, PART.hand[i]);
    const t = this.b.thumbs[i];
    const s2 = cross(t, side);
    const th = (along: number, r: number): Ring => ({ at: add(add(h.at, up, 1 * big), t, along * big), side: mul(side, r * big), out: mul(s2, r * big), v: along / 6 });
    this.r.tube([th(0, 1), th(2, 1.15), th(4, 1), th(5.2, 0.6), th(5.6, 0.05)], cloth, PART.hand[i]);
  }

  /** A lump, such as a shoulder pad, a bun or a bell. */
  lump(at: V3, r: number | V3, cloth: Cloth, part: number, f: { side: V3; up: V3; out: V3 } = this.b.chest): void {
    const [x, y, z] = typeof r === 'number' ? [r, r, r] : r;
    this.r.ball(at, mul(f.side, x), mul(f.up, y), mul(f.out, z), cloth, part);
  }
  /** A tube along a bent line, such as a tail or a braid. Widths are half-widths; a flat one is a ribbon. */
  rope(pts: V3[], wide: number[], cloth: Cloth, part: number, flat = 1, face: V3 = [0, 0, 1]): void {
    const n = pts.length;
    const rings: Ring[] = [];
    for (let i = 0; i < n; i++) {
      const d = unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]));
      const out = square(Math.abs(dot(face, d)) > 0.95 ? [1, 0.1, 0] : face, d);
      const side = cross(out, d);
      rings.push({ at: pts[i], side: mul(side, wide[i]), out: mul(out, wide[i] * flat), v: i / (n - 1) });
    }
    const [a, z] = [rings[0], rings[n - 1]];
    rings.unshift({ ...a, side: mul(a.side, 0.03), out: mul(a.out, 0.03) });
    rings.push({ ...z, side: mul(z.side, 0.03), out: mul(z.out, 0.03) });
    this.r.tube(rings, cloth, part);
  }
  /** A place on the chest, out from its skin by `more`. s from -1 on their right to 1, front or back. */
  onChest(s: number, v: number, back = false, more = 0): V3 {
    const r = this.chestRing(v, 1, more);
    const c = Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.5)) * (back ? -1 : 1);
    return add(add(r.at, r.side, s), r.out, c);
  }
}

/** Half the width of a sleeve or trouser leg from top to bottom, with a little life in it. */
export const taper = (a: number, b: number, c: number) => (t: number): number => (t < 0.5 ? a + (b - a) * t * 2 : b + (c - b) * Math.min(1.1, t * 2 - 1));
/** Bare limbs: a calf and a forearm have muscles. */
export const LEG = (t: number): number => along([[0, 6], [0.25, 5], [0.46, 3.9], [0.54, 3.7], [0.68, 4.1], [0.85, 2.9], [1, 2.5]], t, 1);
export const ARM = (t: number): number => along([[0, 3.5], [0.2, 3.2], [0.46, 2.6], [0.58, 2.9], [0.8, 2.3], [1, 1.9]], t, 1);

/** Tiny letters for the backs of shirts: three wide and five high. */
const FONT: Record<string, string> = { D: '110101101101110', 8: '111101111101111', 3: '111001011001111', 7: '111001010010010', Z: '111001010100111', C: '111100100100111', A: '010101111101101' };
/** Whether a letter covers a spot, counted in its own little squares. */
export const letter = (ch: string, x: number, y: number): boolean => x >= 0 && y >= 0 && x < 3 && y < 5 && FONT[ch]?.[Math.floor(y) * 3 + Math.floor(x)] === '1';

export type { Cloth, Dab, V3 };
export { chance, cloud };
