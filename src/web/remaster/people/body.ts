/** One body for everybody, in paint: limbs, a chest, hands and feet, and the tools that clothes are drawn with. */
import { INK, type Pen, darker, lighter, mix } from '../brush.ts';
import { type Bones, FORE, SPINE, UPPER, type View, type XY } from './bones.ts';

/** Colors the cast's inks and skins stand for, once there's paint instead of dots. */
export const CLOTH = {
  black: '#373148', ink: '#262137', white: '#f4ede0', chalk: '#e2dcd8', gray: '#8f8d9e', slate: '#5f6076', bone: '#ecdcb4', red: '#d2463c', pink: '#ef8bb0',
  orange: '#e0843c', bun: '#dfa35c', chestnut: '#8d4b33', brown: '#79503a', gold: '#e2ae40', blond: '#ecc368', yellow: '#f3c93f', khaki: '#bfa067',
  green: '#4f9152', cyan: '#5aa8b8', blue: '#4262b4', lilac: '#a396dc', purple: '#7d4aa6',
} as const;
export type Skin = { base: string; shade: string; lit: string; lip: string };
export const SKINS: Record<string, Skin> = {
  pale: { base: '#f3cdb0', shade: '#d09a8c', lit: '#ffe6cf', lip: '#c8706c' },
  peach: { base: '#e6b08a', shade: '#bc7c68', lit: '#fbd0a8', lip: '#b8605a' },
  tan: { base: '#cd925f', shade: '#9c6450', lit: '#ebb780', lip: '#a4524a' },
  brown: { base: '#9d6644', shade: '#6f4038', lit: '#c58c60', lip: '#84403e' },
  deep: { base: '#70452f', shade: '#48292c', lit: '#99684a', lip: '#7c3c3c' },
};

export interface LimbLook {
  /** Half the width at the top, the joint and the end. */
  wide: readonly [number, number, number];
}
/** A limb as something to draw on: t from 0 at the top to 1 at the end, u from -1 to 1 across. */
export interface Limb {
  at(t: number, u: number): XY;
  /** A stretch of it, as an outline. */
  piece(from: number, to: number, grow?: number): number[];
}

export function limb([a, b, c]: XY[], [wa, wb, wc]: readonly [number, number, number]): Limb {
  const N = 12;
  const spine: { x: number; y: number; w: number }[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    // Rounded through the joint, not broken at it.
    const s = t * 2;
    const straight: XY = t < 0.5 ? [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s] : [b[0] + (c[0] - b[0]) * (s - 1), b[1] + (c[1] - b[1]) * (s - 1)];
    const near = Math.max(0, 1 - Math.abs(t - 0.5) * 5);
    const [mx, my] = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    const cut = 0.09 * near;
    spine.push({ x: straight[0] + (mx - straight[0]) * cut, y: straight[1] + (my - straight[1]) * cut, w: t < 0.5 ? wa + (wb - wa) * s : wb + (wc - wb) * (s - 1) });
  }
  const at = (t: number, u: number): XY => {
    const k = Math.max(0, Math.min(N, t * N));
    const i = Math.min(N - 1, Math.floor(k));
    const f = k - i;
    const [p, q] = [spine[i], spine[i + 1]];
    const [before, after] = [spine[Math.max(0, i - 1)], spine[Math.min(N, i + 2)]];
    const [dx, dy] = [after.x - before.x, after.y - before.y];
    const l = Math.hypot(dx, dy) || 1;
    const w = p.w + (q.w - p.w) * f;
    const over = t > 1 ? (t - 1) * N : t < 0 ? t * N : 0;
    return [p.x + (q.x - p.x) * f - (dy / l) * w * u + (dx / l) * over, p.y + (q.y - p.y) * f + (dx / l) * w * u + (dy / l) * over];
  };
  return {
    at,
    piece(from, to, grow = 1) {
      const steps = Math.max(2, Math.round((to - from) * 10));
      const [left, right]: number[][] = [[], []];
      // The top of a limb is round, because there's a shoulder or a hip in it.
      if (from < 0) for (const [t, u] of [[-0.145, 0.32], [-0.09, 0.82]]) { left.push(...at(t, grow * u)); right.unshift(...at(t, -grow * u)); }
      from = Math.max(0.03, from);
      for (let i = 0; i <= steps; i++) {
        const t = from + ((to - from) * i) / steps;
        left.push(...at(t, grow));
        right.unshift(...at(t, -grow));
      }
      // `unshift` puts pairs in the right order already: last ones first.
      return [...left, ...right];
    },
  };
}

/** Half the width of a chest, from the neck down to the hips. */
const FRONT: [number, number][] = [[0, 1.9], [0.05, 3.1], [0.11, 5], [0.2, 6], [0.38, 5.9], [0.6, 5.3], [0.78, 5.2], [0.92, 5.7], [1.04, 5.9]];
const CHEST: [number, number][] = [[0, 1.7], [0.08, 2.5], [0.2, 3.6], [0.36, 4.1], [0.55, 3.7], [0.75, 3.5], [0.92, 3.6], [1.04, 3.6]];
const SPINE_BACK: [number, number][] = [[0, 1.9], [0.08, 3], [0.2, 3.7], [0.4, 3.5], [0.62, 2.7], [0.8, 3], [0.95, 3.9], [1.04, 3.9]];
const along = (table: [number, number][], v: number): number => {
  if (v <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [[v1, w1], [v2, w2]] = [table[i - 1], table[i]];
    if (v <= v2) return w1 + ((w2 - w1) * (v - v1)) / (v2 - v1);
  }
  return table[table.length - 1][1];
};

/** Everything a piece of clothing needs to draw itself. */
export class Kit {
  readonly p: Pen;
  readonly b: Bones;
  readonly view: View;
  /** Which side light comes from: -1 is the left of the picture as it is drawn, before anybody is turned around. */
  readonly from: number;
  private readonly light: (hex: string) => string;
  readonly skin: Skin;
  readonly t: number;
  /** Bigger bodies and smaller ones. */
  girth = 1;

  constructor(p: Pen, b: Bones, skin: Skin, from: number, light: (hex: string) => string, t: number) {
    [this.p, this.b, this.view, this.skin, this.from, this.light, this.t] = [p, b, b.view, skin, from, light, t];
  }

  /** A color as the light here leaves it. */
  c(hex: string): string {
    return this.light(hex);
  }
  get ink(): string {
    return INK;
  }

  /** A place on the chest: u from -1 to 1 across, v from 0 at the neck to 1 at the hips. */
  T(u: number, v: number): XY {
    const { hip, neck } = this.b;
    const [dx, dy] = [(hip[0] - neck[0]) / SPINE, (hip[1] - neck[1]) / SPINE];
    const w = (this.view === 'side' ? (u > 0 ? along(CHEST, v) : along(SPINE_BACK, v)) : along(FRONT, v)) * u * (v > 0.25 ? this.girth : 1);
    return [neck[0] + dx * v * SPINE + dy * w, neck[1] + dy * v * SPINE - dx * w];
  }
  /** Any shape on the chest, as u and v in turn. */
  on(uv: readonly number[]): number[] {
    const out: number[] = [];
    for (let i = 0; i < uv.length; i += 2) out.push(...this.T(uv[i], uv[i + 1]));
    return out;
  }
  torso(grow = 1, from = 0.02, to = 1.04): number[] {
    const vs = [0, 0.05, 0.11, 0.2, 0.38, 0.6, 0.78, 0.92, 1.04].filter((v) => v >= from && v <= to);
    if (vs[0] > from) vs.unshift(from);
    if (vs[vs.length - 1] < to) vs.push(to);
    return this.on([...vs.flatMap((v) => [grow, v]), ...vs.toReversed().flatMap((v) => [-grow, v])]);
  }

  get by(): [number, number] {
    return [-this.from * 1.15, 0.5];
  }
  /** A flat of cloth, with its shadow side and its ink. */
  cloth(pts: readonly number[], hex: string, { soft = true, w = 0.62, by = this.by, shade = 0.36, lit = false }: { soft?: boolean; w?: number; by?: [number, number]; shade?: number; lit?: boolean } = {}): this {
    this.p.shape(pts, { fill: this.c(hex), shade: this.c(darker(hex, shade)), ...(lit ? { lit: this.c(lighter(hex, 0.35)) } : {}), soft, w, by, wob: 0.09 });
    return this;
  }
  flesh(pts: readonly number[], { w = 0.6, by = this.by }: { w?: number; by?: [number, number] } = {}): this {
    const { base, shade } = this.skin;
    this.p.shape(pts, { fill: this.c(base), shade: this.c(shade), soft: true, w, by, wob: 0.07 });
    return this;
  }
  /** Something printed or sewn on: no shadow, and thin ink or none. */
  patch(uv: readonly number[], hex: string, { soft = false, w = 0 }: { soft?: boolean; w?: number } = {}): this {
    this.p.shape(this.on(uv), { fill: this.c(hex), ink: w ? INK : null, w, soft, wob: 0.05 });
    return this;
  }
  /** A line on the chest. */
  seam(uv: readonly number[], hex = '#120d1d', w = 0.4): this {
    this.p.line(this.on(uv), this.c(hex), w, { wob: 0.05 });
    return this;
  }
  dot(u: number, v: number, r: number, hex: string, w = 0.25): this {
    const [x, y] = this.T(u, v);
    this.p.oval(x, y, r, r, { fill: this.c(hex), w, wob: 0 });
    return this;
  }
  /** A stretch of a limb, in another color. */
  band(l: Limb, from: number, to: number, hex: string, grow = 1.02, w = 0): this {
    this.p.shape(l.piece(from, to, grow), { fill: this.c(hex), shade: this.c(darker(hex)), ink: w ? INK : null, w, soft: false, by: this.by, wob: 0 });
    return this;
  }
  /** A line down a limb. */
  run(l: Limb, u: number, from: number, to: number, hex: string, w = 0.6): this {
    const pts: number[] = [];
    for (let i = 0; i <= 6; i++) pts.push(...l.at(from + ((to - from) * i) / 6, u));
    this.p.line(pts, this.c(hex), w, { wob: 0.04 });
    return this;
  }

  hand(i: number, hex?: string): this {
    const { p } = this;
    const { elbow, wrist } = this.b.arms[i];
    const a = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]);
    const [cos, sin] = [Math.cos(a), Math.sin(a)];
    // Seen from the front, thumbs point in toward the body. From the side, forward.
    const thumb = this.view === 'side' ? -1 : (this.view === 'front' ? (i ? 1 : -1) : i ? -1 : 1) * (this.view === 'front' ? 1 : 1);
    const at = (x: number, y: number): XY => [wrist[0] + cos * x - sin * y * thumb, wrist[1] + sin * x + cos * y * thumb];
    const paint = (pts: number[]) => (hex ? this.cloth(pts, hex, { w: 0.5 }) : this.flesh(pts, { w: 0.5 }));
    // Fingers curl a little, as they do when nobody is thinking about them.
    paint([...at(-0.6, -1.05), ...at(1, -1.35), ...at(2.6, -1.15), ...at(3.7, -0.5), ...at(3.9, 0.35), ...at(3, 0.8), ...at(1.4, 1.15), ...at(-0.5, 1.05)]);
    paint([...at(0.5, 0.6), ...at(1.6, 1.3), ...at(2.5, 1.5), ...at(2.6, 0.95), ...at(1.7, 0.5)]);
    p.line([...at(2.2, -0.35), ...at(3.5, -0.05)], this.c(hex ? darker(hex) : this.skin.shade), 0.3, { wob: 0 });
    return this;
  }
}

export type Shoe = { kind: 'sneaker' | 'boot' | 'shoe' | 'sandal' | 'bare' | 'foot'; color: string; sole?: string };

/** A foot in whatever it is in, turned with the ankle. */
export function shoe(k: Kit, i: number, s: Shoe): void {
  const { p } = k;
  const { ankle, pitch } = k.b.legs[i];
  const { g } = p;
  g.save();
  g.translate(ankle[0], ankle[1]);
  if (k.view === 'side') {
    g.rotate((-pitch * Math.PI) / 180);
    const skin = s.kind === 'bare' || s.kind === 'sandal';
    const pts = s.kind === 'boot'
      ? [-2.2, -5.4, 2.1, -5.4, 2.2, -1.6, 4.6, -1.1, 6.3, 0.2, 6.5, 2, -2.4, 2.1, -2.6, 0]
      : skin ? [-1.6, -1.6, 1.4, -1.8, 3.4, -0.3, 6, 0.8, 6.3, 1.9, 2.8, 1.8, -1.9, 2, -2.3, 0.7]
        : [-2.2, -1.5, 0, -1, 1.8, -1.7, 3.6, -0.3, 5.7, 0.1, 6.6, 1.1, 6.4, 1.9, -2.4, 2, -2.6, 0.3];
    if (skin) k.flesh(pts, { w: 0.55 });
    else k.cloth(pts, s.color, { w: 0.6 });
    if (s.kind === 'sandal') p.box(-2.4, 1.5, 8.7, 0.8, { fill: k.c(s.color), w: 0.4 }).line([3.6, 0, 4.2, 1.6], k.c(s.color), 0.9).line([-1.8, 0.2, 1.8, 0.2], k.c(s.color), 0.8);
    else if (!skin) p.shape([-2.6, 1.2, 6.5, 1.2, 6.5, 2.3, -2.5, 2.3], { fill: k.c(s.sole ?? darker(s.color)), w: 0.45, wob: 0 });
    if (s.kind === 'sneaker') p.line([1.6, -0.9, 2.6, -0.1], k.c('#f4ede0'), 0.4).line([2.5, -0.4, 3.4, 0.3], k.c('#f4ede0'), 0.4).oval(0, 0, 0.8, 0.8, k.c('#f4ede0'));
  } else {
    // Toes point a little outward, and toward whoever is looking, or away.
    const out = (k.view === 'front' ? (i ? 1 : -1) : i ? -1 : 1);
    const up = Math.max(0, -pitch) * 0.03;
    const front = k.view === 'front';
    const skin = s.kind === 'bare' || s.kind === 'sandal';
    const x = (n: number) => n * out;
    const pts = front
      ? [x(-1.8), -1.4, x(1.7), -1.5, x(2.5), 0.4, x(3), 2 + up, x(1.4), 2.7 + up, x(-1.6), 2.6 + up, x(-2.1), 0.8]
      : [x(-1.7), -1.5, x(1.7), -1.5, x(2.2), 0.4, x(2), 2, x(-1.7), 2, x(-2), 0.4];
    if (s.kind === 'boot') k.cloth([-2.3, -5.2, 2.3, -5.2, 2.2, 0, -2.2, 0], s.color, { soft: false });
    if (skin) k.flesh(pts, { w: 0.55 });
    else k.cloth(pts, s.color, { w: 0.6 });
    const low = front ? 2.3 + up : 1.7;
    if (!skin) p.line([x(-1.9), low - 0.3, x(0.4), low + 0.15, x(2.7), low - 0.4], k.c(s.sole ?? darker(s.color)), 0.8, { wob: 0 });
    if (s.kind === 'sneaker' && front) p.line([x(-0.8), -0.1, x(1), -0.2], k.c('#f4ede0'), 0.4).line([x(-0.7), 0.7, x(1.3), 0.6], k.c('#f4ede0'), 0.4);
    if (s.kind === 'sandal') p.line([x(-1.8), 0.8, x(2.6), 0.9], k.c(s.color), 1).line([x(-2), low, x(2.9), low - 0.1], k.c(s.color), 0.7);
    if (skin && front) for (const n of [-0.9, -0.1, 0.7, 1.4]) p.line([x(n), 1.7 + up, x(n + 0.05), 2.4 + up], k.c(k.skin.shade), 0.25, { wob: 0 });
  }
  g.restore();
}

/** An arm as one shape: the sleeve and what sticks out of it. */
export const armLimb = (k: Kit, i: number, wide: readonly [number, number, number]): Limb => {
  const { shoulder, elbow, wrist } = k.b.arms[i];
  return limb([shoulder, elbow, wrist], wide);
};
export const legLimb = (k: Kit, i: number, wide: readonly [number, number, number]): Limb => {
  const { hip, knee, ankle } = k.b.legs[i];
  return limb([hip, knee, ankle], wide);
};
export const SLEEVE = [2.25, 1.9, 1.6] as const;
export const ARM = [1.75, 1.45, 1.1] as const;
export const TROUSER = [3.4, 2.7, 2.35] as const;
export const LEG = [2.9, 2.05, 1.4] as const;
export { FORE, UPPER, mix };
