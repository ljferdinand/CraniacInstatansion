/**
 * For the title screens: paints in light, and only turns it into the game's 36 colors at the very end, the way the best painters of the time worked.
 * Everything here counts real pixels, 320 across, unlike Canvas. A shape is never one flat color: whoever asks for it says how it's lit, pixel by pixel.
 */
import type { Image } from '../format/types.ts';
import { PALETTE, colorCode } from '../format/screen.ts';
import { SIGNS } from './signs.ts';

/** Red, green and blue, each from 0 to 1. */
export type Light = readonly [number, number, number];
/** How a shape is lit at a pixel. `u` and `v` run from 0 to 1 across and down the shape. Null leaves what's there. */
export type Shade = (x: number, y: number, u: number, v: number) => Light | null;

const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
export const mix = (a: Light, b: Light, t: number): Light => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** How far along from `a` to `b`, with the ends rounded off. */
export const ease = (a: number, b: number, n: number): number => { const t = clamp((n - a) / (b - a)); return t * t * (3 - 2 * t); };

const inks = PALETTE.map((c) => c.map((n) => n / 255) as unknown as Light);
export const ink = (c: number): Light => inks[c];
/** From dark to light through these colors of the game's. 0 is the first and 1 the last. */
export const ramp = (...colors: number[]) => (t: number): Light => {
  const at = clamp(t) * (colors.length - 1);
  const i = Math.min(colors.length - 2, Math.floor(at));
  return mix(inks[colors[i]], inks[colors[i + 1]], at - i);
};

/** The same number from 0 to 1 for the same place, every time. */
export const chance = (x: number, y: number, seed = 0): number => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed + 1, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function swell(x: number, y: number, seed: number): number {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [x - i, y - j].map((t) => t * t * (3 - 2 * t));
  const top = chance(i, j, seed) * (1 - a) + chance(i + 1, j, seed) * a;
  return top * (1 - b) + (chance(i, j + 1, seed) * (1 - a) + chance(i + 1, j + 1, seed) * a) * b;
}
/** Clouds, bark, rock, rust: lumps with smaller lumps on them, from 0 to 1. */
export const lumps = (x: number, y: number, seed = 0, octaves = 4): number => {
  let [sum, size, all] = [0, 1, 0];
  for (let k = 0; k < octaves; k++, size /= 2) { sum += swell(x / size, y / size, seed + k) * size; all += size; }
  return sum / all;
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
/** Seen by an eye, green counts for more than blue. */
const WEIGHT = [0.5, 0.85, 0.35];
const apart = (a: Light, b: Light) => WEIGHT.reduce((n, w, i) => n + w * (a[i] - b[i]) ** 2, 0);
/** Every two colors close enough to sit side by side without looking like static. */
const PAIRS = inks.flatMap((a, i) => inks.flatMap((b, j) => (j > i && apart(a, b) < 0.1 ? [[i, j, apart(a, b)] as const] : [])));
/** What's been worked out already: the same light is always the same two colors. */
const known = new Map<number, readonly [number, number, number]>();
function match(l: Light): readonly [number, number, number] {
  const key = l.reduce((n, v) => n * 64 + Math.round(clamp(v) * 63), 0);
  let best = known.get(key);
  if (best) return best;
  const q: Light = [(key >> 12) / 63, ((key >> 6) & 63) / 63, (key & 63) / 63];
  best = [0, 0, 0];
  let least = Infinity;
  inks.forEach((c, i) => { const d = apart(c, q); if (d < least) [least, best] = [d, [i, i, 0]]; });
  for (const [i, j, gap] of PAIRS) {
    const [a, b] = [inks[i], inks[j]];
    const t = clamp(WEIGHT.reduce((n, w, k) => n + w * (q[k] - a[k]) * (b[k] - a[k]), 0) / gap);
    const d = apart(mix(a, b, t), q) + gap * 0.09 * t * (1 - t) * 4;
    if (d < least) [least, best] = [d, [i, j, t]];
  }
  known.set(key, best);
  return best;
}

export interface Carve {
  /** The front of the letters. `edge` is how many pixels to the nearest edge, and `tilt` runs from -1, facing away from the light, to 1, facing it. */
  face: (x: number, y: number, u: number, v: number, edge: number, tilt: number) => Light;
  /** How far the letters stand out, toward the lower right, and the color of their sides. */
  deep?: readonly [dx: number, dy: number, side: (t: number, x: number, y: number) => Light];
  /** A rim around all of it. */
  rim?: readonly [width: number, color: Light];
  /** Pixels of slope before the front goes flat. */
  bevel?: number;
  /** Keep the thinnest strokes, for small lettering. */
  fine?: boolean;
}

export class Brush {
  readonly w: number;
  readonly h: number;
  private readonly px: Float32Array;

  constructor(w = 320, h = 136) {
    this.w = w;
    this.h = h;
    this.px = new Float32Array(w * h * 3);
  }

  at(x: number, y: number): Light {
    const i = (clamp(Math.round(y), 0, this.h - 1) * this.w + clamp(Math.round(x), 0, this.w - 1)) * 3;
    return [this.px[i], this.px[i + 1], this.px[i + 2]];
  }

  dot(x: number, y: number, l: Light | null, strength = 1): this {
    [x, y] = [Math.round(x), Math.round(y)];
    if (!l || x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    const i = (y * this.w + x) * 3;
    for (let k = 0; k < 3; k++) this.px[i + k] += (l[k] - this.px[i + k]) * strength;
    return this;
  }

  /** A box of pixels, each lit by the rule. */
  box(x: number, y: number, w: number, h: number, shade: Shade, strength = 1): this {
    for (let j = Math.max(0, Math.round(y)); j < Math.min(this.h, Math.round(y + h)); j++) {
      for (let i = Math.max(0, Math.round(x)); i < Math.min(this.w, Math.round(x + w)); i++) this.dot(i, j, shade(i, j, (i - x) / w, (j - y) / h), strength);
    }
    return this;
  }

  all(shade: Shade): this {
    return this.box(0, 0, this.w, this.h, shade);
  }

  /** Any shape, by its corners: x, y, x, y. `line` draws its edge first, a pixel wider all around. */
  shape(p: number[], shade: Shade, line?: Light): this {
    const [xs, ys] = [p.filter((_, i) => i % 2 === 0), p.filter((_, i) => i % 2)];
    const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const spans = (y: number) => {
      const cuts: number[] = [];
      for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) if (ys[i] > y !== ys[j] > y) cuts.push(xs[i] + ((y - ys[i]) / (ys[j] - ys[i])) * (xs[j] - xs[i]));
      return cuts.sort((a, b) => a - b);
    };
    const fill = (dx: number, dy: number, f: Shade) => {
      for (let y = Math.max(0, Math.floor(y1)); y <= Math.min(this.h - 1, y2); y++) {
        const cuts = spans(y + 0.5);
        for (let k = 0; k + 1 < cuts.length; k += 2) {
          for (let x = Math.ceil(cuts[k] - 0.5); x < cuts[k + 1] - 0.5; x++) this.dot(x + dx, y + dy, f(x, y, (x - x1) / (x2 - x1 || 1), (y - y1) / (y2 - y1 || 1)));
        }
      }
    };
    if (line) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) fill(dx, dy, () => line);
    fill(0, 0, shade);
    return this;
  }

  /** Something round. `u` and `v` run from -1 to 1 from its middle here. */
  round(cx: number, cy: number, rx: number, ry: number, shade: Shade): this {
    return this.box(Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(rx * 2) + 2, Math.ceil(ry * 2) + 2, (x, y) => {
      const [u, v] = [(x - cx) / rx, (y - cy) / ry];
      return u * u + v * v <= 1 ? shade(x, y, u, v) : null;
    });
  }

  /** A branch, rope, arm or road: through these points, x, y and thickness, with every bend smoothed. `u` is -1 to 1 across it, `v` 0 to 1 along it. */
  limb(p: number[], shade: Shade): this {
    const n = p.length / 3;
    const hit = new Map<number, [number, number, number]>();
    const point = (i: number, k: number) => p[clamp(i, 0, n - 1) * 3 + k];
    for (let i = 0; i < n - 1; i++) {
      const steps = Math.ceil(Math.hypot(point(i + 1, 0) - point(i, 0), point(i + 1, 1) - point(i, 1)) * 2) + 1;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const [x, y, r] = [0, 1, 2].map((k) => {
          const [a, b, c, d] = [point(i - 1, k), point(i, k), point(i + 1, k), point(i + 2, k)];
          return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
        });
        const half = Math.max(0.5, r / 2);
        for (let yy = Math.round(y - half); yy <= Math.round(y + half); yy++) {
          for (let xx = Math.round(x - half); xx <= Math.round(x + half); xx++) {
            const d = Math.hypot(xx - x, yy - y);
            if (d > half + 0.2 || xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue;
            const was = hit.get(yy * this.w + xx);
            if (!was || d / half < was[0]) hit.set(yy * this.w + xx, [d / half, ((xx - x) + (yy - y)) / (half * 1.42), (i + t) / (n - 1)]);
          }
        }
      }
    }
    for (const [k, [, u, v]] of hit) this.dot(k % this.w, Math.floor(k / this.w), shade(k % this.w, Math.floor(k / this.w), clamp(u, -1, 1), v));
    return this;
  }

  /** A lamp, a moon or a fire: what's near it takes on its color, and the air does a little too. `air` is how much. */
  lamp(cx: number, cy: number, rx: number, ry: number, l: Light, strength: number, air = 0.3): this {
    return this.box(cx - rx, cy - ry, rx * 2 + 1, ry * 2 + 1, (x, y) => {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d >= 1) return null;
      const on = (1 - d) ** 2 * strength;
      const was = this.at(x, y);
      return [0, 1, 2].map((k) => was[k] * (1 + on * 2.2 * l[k]) + on * air * l[k]) as unknown as Light;
    });
  }

  /** Let this much of a color into everything in a box, for mist and shadow. */
  veil(x: number, y: number, w: number, h: number, l: Light, much: (x: number, y: number) => number): this {
    return this.box(x, y, w, h, (i, j) => mix(this.at(i, j), l, clamp(much(i, j))));
  }

  /** A name from signs.ts, cut out of something solid, with its upper left corner here. */
  carve(name: keyof typeof SIGNS, x: number, y: number, how: Carve): this {
    const [w, h, dots] = SIGNS[name];
    const [W, H] = [w * 2, h * 2];
    const bits = Uint8Array.from({ length: W * H }, (_, k) => (parseInt(dots[k >> 2], 16) >> (3 - (k & 3))) & 1);
    const on = (i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && bits[j * W + i] === 1;
    const bevel = (how.bevel ?? 3) * 2;
    // How deep inside the letter each dot is, out to where the slope ends.
    const reach = Math.ceil(bevel) + 2;
    const steps = Array.from({ length: reach * 2 + 1 }, (_, k) => k - reach);
    const around = steps.flatMap((b) => steps.map((a) => [a, b, Math.hypot(a, b)] as const)).filter(([, , d]) => d && d < reach).sort((p, q) => p[2] - q[2]);
    const depth = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      if (!on(i, j)) continue;
      let d = reach;
      for (const [a, b, away] of around) if (!on(i + a, j + b)) { d = away; break; }
      depth[j * W + i] = d;
    }
    const deep = (i: number, j: number) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : Math.min(bevel, depth[j * W + i]));
    const solid = (i: number, j: number) => +on(i * 2, j * 2) + +on(i * 2 + 1, j * 2) + +on(i * 2, j * 2 + 1) + +on(i * 2 + 1, j * 2 + 1) >= (how.fine ? 1 : 2);
    const mask: [number, number][] = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (solid(i, j)) mask.push([i, j]);
    const [dx, dy, side] = how.deep ?? [0, 0, () => ink(0)];
    const layers = Math.max(Math.abs(dx), Math.abs(dy));
    const [wide, color] = how.rim ?? [0, ink(0)];
    const grown: [number, number][] = [];
    for (let b = -wide; b <= wide; b++) for (let a = -wide; a <= wide; a++) if (Math.hypot(a, b) <= wide + 0.3) grown.push([a, b]);
    if (wide) for (let k = layers; k >= 0; k -= Math.max(1, layers)) for (const [i, j] of mask) for (const [a, b] of grown) this.dot(x + i + a + (dx * k) / (layers || 1), y + j + b + (dy * k) / (layers || 1), color);
    for (let k = layers; k > 0; k--) for (const [i, j] of mask) this.dot(x + i + (dx * k) / layers, y + j + (dy * k) / layers, side(k / layers, x + i, y + j));
    for (const [i, j] of mask) {
      let [gx, gy] = [0, 0];
      for (let b = -2; b <= 3; b++) for (let a = -2; a <= 3; a++) { const d = deep(i * 2 + a, j * 2 + b); gx += d * Math.sign(a - 0.5); gy += d * Math.sign(b - 0.5); }
      const size = Math.hypot(gx, gy);
      const flat = depth[(j * 2) * W + i * 2] >= bevel || size < 6;
      this.dot(x + i, y + j, how.face(x + i, y + j, i / w, j / h, (depth[(j * 2) * W + i * 2] || 1) / 2, flat ? 0 : (gx * 0.5 + gy * 0.87) / size));
    }
    return this;
  }

  /** The finished picture, in the game's colors. Only the middle of each step from one color to the next is dithered, so that flat places stay clean. */
  toImage(): Image {
    return Array.from({ length: this.h }, (_, y) => Array.from({ length: this.w }, (_, x) => {
      const [a, b, t] = match(this.at(x, y));
      return colorCode((t - 0.5) * 1.35 + 0.5 > BAYER[(y % 4) * 4 + (x % 4)] ? b : a);
    }).join(''));
  }
}
