/**
 * A pixel artist's table. Places are painted in room units, the same 320 by 136 the game thinks in, and come out at two pixels to a unit.
 * Nothing here has an outline or a gradient. A shape gets a material, which is a short ramp of colors, and every pixel a step on it: from
 * the shape's own form, the grain of what it's made of, and the lamps in the room. The steps are settled last, all at once, in clumps.
 */
import { BASE, type RGB, STEPS, blend, chance, cloud, lit, ramp, rgb } from '../roto/ramps.ts';
import { FONTS, type Glyph, SIGNS } from './letters.ts';

/** Pixels to a room unit. */
export const S = 2;
/** One color to grow a ramp from, or several from dark to light. */
export type Stuff = string | readonly string[];
/** A step, or a step for each pixel. u and v go from 0 to 1 across the shape and down it. */
export type Tone = number | ((x: number, y: number, u: number, v: number) => number);
export type Font = keyof typeof FONTS;
export type Sign = keyof typeof SIGNS;

export interface How {
  /** What is added to every pixel: grain, boards, bricks. In pixels. */
  grain?: (x: number, y: number) => number;
  /** How far its edges catch light and shade. */
  edge?: number;
  /** A dark line around it, outside. */
  ink?: boolean;
  /** A curve through the points. */
  soft?: boolean;
  /** Shines by itself, whatever the room is like. */
  glows?: boolean;
  /** Some of it isn't there. In pixels. */
  holes?: (x: number, y: number) => boolean;
}
interface Lamp { x: number; y: number; r: number; color: RGB; power: number; flat: number; up: number }

/** Colors for what the night is made of, picked by hand, from shadow to light. */
export const STUFF = {
  sky: ['#080b26', '#0d1236', '#151b4a', '#20265f', '#333173', '#543d86', '#8a4f88', '#c86f7c', '#f0a070'],
  dirt: ['#120e24', '#1b1632', '#272040', '#352b4e', '#45385e', '#5a4a70', '#756488', '#9d8ba6'],
  brick: ['#2a1028', '#431830', '#602238', '#7e2e3e', '#9c3c42', '#b65048', '#d06c54', '#eb9468'],
  teal: ['#0c1c38', '#123454', '#1a5068', '#25707c', '#3a9490', '#5eb8a6', '#98dcc0', '#e0faE0'],
  red: ['#2a0c2a', '#4c1434', '#741c38', '#9e283a', '#c63c3a', '#e25e44', '#f48c5e', '#ffc890'],
  chrome: ['#1c1a34', '#343450', '#54566e', '#7a7e94', '#a2a8b8', '#c6ccd6', '#e6eaee', '#ffffff'],
  steel: ['#16142a', '#272842', '#3a3e5a', '#525874', '#6e7690', '#8e98ac', '#b2bcc8', '#dce4e6'],
  cream: ['#3a2440', '#62404c', '#90685c', '#ba9270', '#dcb98a', '#f0d6a6', '#fbebc6', '#fffaea'],
  wood: ['#24122a', '#3c1e30', '#582e36', '#78423a', '#985a40', '#b6784c', '#d09a5e', '#ecc486'],
  oldWood: ['#150e20', '#241828', '#362430', '#4a3238', '#624442', '#7c5a50', '#987664', '#bc9c82'],
  leaf: ['#080c24', '#0c142e', '#122038', '#193040', '#244448', '#366050', '#54825a', '#86aa68'],
  glass: ['#0c1030', '#141c48', '#1e305e', '#2e4c78', '#447090', '#6a9cac', '#a2ccc8', '#e8fcf0'],
  lamp: ['#6a2c34', '#a84c3c', '#dc7c44', '#f4a850', '#fcca68', '#ffe490', '#fff4c0', '#fffef0'],
  night: ['#05040e', '#0a0818', '#110d24', '#1a1432', '#251c42', '#342854', '#4a3a6a', '#6a5688'],
  tile: ['#1c2c3c', '#2c4850', '#426862', '#5e8878', '#80a890', '#a4c4a6', '#c8dcbe', '#ecf6da'],
  paper: ['#4a3448', '#7a5c60', '#a88a7e', '#ceb298', '#ead2b0', '#f6e6c8', '#fdf4e0', '#ffffff'],
  gold: ['#341628', '#5e2c2c', '#8c4a2e', '#b87032', '#dc9c3c', '#f2c456', '#fce484', '#fffad0'],
  purple: ['#140c2c', '#241644', '#38225e', '#503278', '#6c4894', '#8c66b0', '#b08cca', '#dcc0e8'],
  rubber: ['#07060f', '#0e0c1a', '#171425', '#221d32', '#302a42', '#443c56', '#5e5670', '#8a829a'],
} as const satisfies Record<string, readonly string[]>;

/** Two tones that meet: a checkered line, then clumps. */
const settle = (x: number, y: number): number => (((x + y) & 1) ? 0.1 : -0.1) + (cloud(x / 3.1, y / 1.7, 11) - 0.5) * 0.55;

export class Paint {
  /** In pixels. */
  readonly w: number;
  readonly h: number;
  private readonly ox: number;
  private readonly oy: number;
  private readonly mat: Uint16Array;
  private readonly lv: Float32Array;
  private readonly own: Uint8Array;
  private readonly stuff: { ramp: RGB[]; tint: RGB[] | null }[] = [{ ramp: [], tint: null }];
  private readonly found = new Map<string, number>();
  private readonly lamps: Lamp[] = [];
  /** Shadow lies over whatever is painted so far; lamps shine on everything. */
  private tint: RGB = [255, 255, 255];
  private shade: RGB = [255, 255, 255];
  private gray = false;
  /** Somebody drawn elsewhere, dot by dot, ABGR. */
  private raw: Uint32Array | null = null;
  private last: ((color: readonly [number, number, number], x: number, y: number) => readonly [number, number, number]) | null = null;
  private readonly washes: { color: RGB; much: (x: number, y: number) => number }[] = [];

  /** A sheet that shows part of a room, in room units. */
  constructor(w: number, h: number, x = 0, y = 0) {
    [this.w, this.h, this.ox, this.oy] = [Math.round(w * S), Math.round(h * S), Math.round(x * S), Math.round(y * S)];
    const n = this.w * this.h;
    this.mat = new Uint16Array(n);
    this.lv = new Float32Array(n);
    this.own = new Uint8Array(n);
  }

  /** What color everything is seen in, in the light and in the shade. */
  air(tint: string, shade = tint, gray = false): this {
    [this.tint, this.shade, this.gray] = [rgb(tint), rgb(shade), gray];
    return this;
  }

  /** The same air, for something painted on a sheet of its own. */
  airOf(other: Paint): this {
    [this.tint, this.shade, this.gray] = [other.tint, other.shade, other.gray];
    return this;
  }

  private id(stuff: Stuff): number {
    const key = typeof stuff === 'string' ? stuff : stuff.join();
    let n = this.found.get(key);
    if (n === undefined) {
      n = this.stuff.length;
      const r = typeof stuff === 'string' ? ramp(stuff) : ramp(...stuff);
      this.stuff.push({ ramp: r, tint: null });
      this.found.set(key, n);
    }
    return n;
  }

  // ---- Shapes ----

  /** Points through which a curve goes, as many small steps. */
  static curve(pts: readonly number[], open = false): number[] {
    const n = pts.length / 2;
    const out: number[] = [];
    const at = (i: number, a: number) => pts[(open ? Math.max(0, Math.min(n - 1, i)) : (i + n) % n) * 2 + a];
    for (let i = 0; i < (open ? n - 1 : n); i++) for (let k = 0; k < 6; k++) {
      const t = k / 6;
      for (const a of [0, 1]) {
        const [p, q, r, s] = [at(i - 1, a), at(i, a), at(i + 1, a), at(i + 2, a)];
        out.push(0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t));
      }
    }
    if (open) out.push(pts[n * 2 - 2], pts[n * 2 - 1]);
    return out;
  }

  /** Every pixel inside some points, given in room units. */
  private scan(pts: readonly number[], each: (x: number, y: number) => void): [number, number, number, number] {
    const n = pts.length / 2;
    const X = Array.from({ length: n }, (_, i) => pts[i * 2] * S - this.ox);
    const Y = Array.from({ length: n }, (_, i) => pts[i * 2 + 1] * S - this.oy);
    const [x1, x2, y1, y2] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
    const cuts: number[] = [];
    for (let y = Math.max(0, Math.floor(y1)); y < Math.min(this.h, Math.ceil(y2)); y++) {
      cuts.length = 0;
      const c = y + 0.5;
      for (let i = 0, j = n - 1; i < n; j = i++) if (Y[i] > c !== Y[j] > c) cuts.push(X[i] + ((c - Y[i]) * (X[j] - X[i])) / (Y[j] - Y[i]));
      cuts.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cuts.length; k += 2) for (let x = Math.max(0, Math.ceil(cuts[k] - 0.5)); x < Math.min(this.w, Math.ceil(cuts[k + 1] - 0.5)); x++) each(x, y);
    }
    return [x1, y1, x2, y2];
  }

  private static stamp = new Uint8Array(0);
  /** Anything with a material. */
  fill(pts: readonly number[], stuff: Stuff, tone: Tone = BASE, { grain, edge = 0, ink, soft, glows, holes }: How = {}): this {
    const { w, h, mat, lv, own } = this;
    const m = this.id(stuff);
    const shape = soft ? Paint.curve(pts) : pts;
    const [X, Y] = [shape.filter((_, i) => i % 2 === 0), shape.filter((_, i) => i % 2)];
    const [l, t] = [Math.min(...X) * S - this.ox, Math.min(...Y) * S - this.oy];
    const [wide, tall] = [Math.max(1, Math.max(...X) * S - this.ox - l), Math.max(1, Math.max(...Y) * S - this.oy - t)];
    const on: number[] = [];
    const wants = edge !== 0 || ink;
    if (wants && Paint.stamp.length < w * h) Paint.stamp = new Uint8Array(w * h);
    const mark = Paint.stamp;
    this.scan(shape, (x, y) => {
      if (holes?.(x + this.ox, y + this.oy)) return;
      const i = y * w + x;
      mat[i] = m;
      own[i] = glows ? 2 : 1;
      lv[i] = (typeof tone === 'number' ? tone : tone(x + this.ox, y + this.oy, (x + 0.5 - l) / wide, (y + 0.5 - t) / tall)) + (grain ? grain(x + this.ox, y + this.oy) : 0);
      if (wants) { on.push(i); mark[i] = 1; }
    });
    if (wants) {
      for (const i of on) {
        const x = i % w;
        if (edge) {
          // Light comes from above and a little from the left.
          if (i >= w && !mark[i - w]) lv[i] += edge;
          else if (x && !mark[i - 1]) lv[i] += edge * 0.6;
          if (i + w < w * h && !mark[i + w]) lv[i] -= edge * 1.2;
          else if (x + 1 < w && !mark[i + 1]) lv[i] -= edge;
        }
        if (ink) for (const j of [i - w, i + w, x ? i - 1 : -1, x + 1 < w ? i + 1 : -1]) if (j >= 0 && j < w * h && !mark[j]) { mat[j] = m; lv[j] = j === i - w ? 1 : 0; own[j] = 1; }
      }
      for (const i of on) mark[i] = 0;
    }
    return this;
  }
  box(x: number, y: number, w: number, h: number, stuff: Stuff, tone: Tone = BASE, how: How = {}): this {
    return this.fill([x, y, x + w, y, x + w, y + h, x, y + h], stuff, tone, how);
  }
  oval(x: number, y: number, rx: number, ry: number, stuff: Stuff, tone: Tone = BASE, how: How = {}): this {
    const n = Math.max(10, Math.round((rx + ry) * 2));
    return this.fill(Array.from({ length: n * 2 }, (_, i) => (i % 2 ? y + Math.sin(((i >> 1) / n) * Math.PI * 2) * ry : x + Math.cos(((i >> 1) / n) * Math.PI * 2) * rx)), stuff, tone, how);
  }
  /** A ball: lit from above and the left. */
  ball(x: number, y: number, rx: number, ry: number, stuff: Stuff, how: How = {}, mid = 3.4): this {
    return this.oval(x, y, rx, ry, stuff, (_, __, u, v) => { const [a, b] = [u * 2 - 1, v * 2 - 1]; const z = Math.sqrt(Math.max(0, 1 - a * a - b * b)); return mid + (-a * 0.5 - b * 0.7 + z * 0.55) * 2.6 - 0.6; }, how);
  }
  /** A line so many pixels wide. */
  line(pts: readonly number[], stuff: Stuff, tone: Tone = BASE, wide = 1, { soft, glows }: How = {}): this {
    const m = this.id(stuff);
    const { w, h } = this;
    const all = soft ? Paint.curve(pts, true) : pts;
    const r = (wide - 1) / 2;
    for (let i = 2; i < all.length; i += 2) {
      const [x1, y1, x2, y2] = [all[i - 2] * S - this.ox, all[i - 1] * S - this.oy, all[i] * S - this.ox, all[i + 1] * S - this.oy];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
      for (let k = 0; k <= steps; k++) {
        const [cx, cy] = [x1 + ((x2 - x1) * k) / steps, y1 + ((y2 - y1) * k) / steps];
        for (let b = Math.round(cy - r - 0.5); b <= Math.round(cy + r - 0.5); b++) for (let a = Math.round(cx - r - 0.5); a <= Math.round(cx + r - 0.5); a++) {
          if (a < 0 || b < 0 || a >= w || b >= h) continue;
          const j = b * w + a;
          this.mat[j] = m;
          this.own[j] = glows ? 2 : 1;
          this.lv[j] = typeof tone === 'number' ? tone : tone(a + this.ox, b + this.oy, (k / steps), (b - cy) / (r || 1));
        }
      }
    }
    return this;
  }
  /** Something round and long: lit along the top, dark below. `wide` in pixels. */
  pipe(pts: readonly number[], stuff: Stuff, wide = 3, how: How = {}): this {
    const steep = Math.abs(pts[pts.length - 1] - pts[1]) > Math.abs(pts[pts.length - 2] - pts[0]);
    this.line(pts, stuff, 0, wide + 2, how);
    this.line(pts, stuff, 3.2, wide, how);
    const off = -Math.max(0, (wide - 2) / 2) / S / 1.1;
    return this.line(pts.map((v, i) => v + ((i % 2 === 0) === steep ? off : 0)), stuff, 5.4, Math.max(1, Math.floor(wide / 3)), how);
  }
  dot(x: number, y: number, stuff: Stuff, tone = BASE, glows = false): this {
    return this.px(Math.round(x * S), Math.round(y * S), stuff, tone, glows);
  }
  /** One pixel, counted in pixels. */
  px(x: number, y: number, stuff: Stuff, tone = BASE, glows = false): this {
    const [a, b] = [x - this.ox, y - this.oy];
    if (a < 0 || b < 0 || a >= this.w || b >= this.h) return this;
    const i = b * this.w + a;
    [this.mat[i], this.lv[i], this.own[i]] = [this.id(stuff), tone, glows ? 2 : 1];
    return this;
  }

  // ---- What changes what's there ----

  /** Lighter or darker, where there is anything. */
  tone(pts: readonly number[], by: Tone, { soft, holes }: How = {}): this {
    const shape = soft ? Paint.curve(pts) : pts;
    const [X, Y] = [shape.filter((_, i) => i % 2 === 0), shape.filter((_, i) => i % 2)];
    const [l, t] = [Math.min(...X) * S - this.ox, Math.min(...Y) * S - this.oy];
    const [wide, tall] = [Math.max(1, Math.max(...X) * S - this.ox - l), Math.max(1, Math.max(...Y) * S - this.oy - t)];
    this.scan(shape, (x, y) => {
      if (holes?.(x + this.ox, y + this.oy)) return;
      const i = y * this.w + x;
      if (this.own[i] === 1) this.lv[i] += typeof by === 'number' ? by : by(x + this.ox, y + this.oy, (x + 0.5 - l) / wide, (y + 0.5 - t) / tall);
    });
    return this;
  }
  /** What something standing on the ground takes away from it: darkest in the middle. */
  shadow(x: number, y: number, rx: number, ry: number, by = 2): this {
    return this.tone([x - rx, y - ry, x + rx, y - ry, x + rx, y + ry, x - rx, y + ry], (_, __, u, v) => { const d = Math.hypot(u * 2 - 1, v * 2 - 1); return d > 1 ? 0 : -by * Math.min(1, (1 - d) * 2.2); });
  }
  /** Falls off down a wall, or along it: so many steps at the first edge, and at the other. */
  fall(x: number, y: number, w: number, h: number, from: number, to = 0, sideways = false): this {
    return this.tone([x, y, x + w, y, x + w, y + h, x, y + h], (_, __, u, v) => from + (to - from) * (sideways ? u : v));
  }
  /** Damp, dust and years: patches a step darker or lighter. */
  wear(x: number, y: number, w: number, h: number, by: number, size = 14, seed = 1, much = 0.5): this {
    return this.tone([x, y, x + w, y, x + w, y + h, x, y + h], (a, b) => { const n = cloud(a / size, b / size, seed) * 0.7 + cloud(a / size * 2.7, b / size * 2.7, seed + 1) * 0.3; return n > 1 - much * 0.75 ? by : 0; });
  }
  /** A light in the room. Radius in room units. `flat` squashes it, as on a floor; `up` is how many steps lighter things get. */
  lamp(x: number, y: number, r: number, color: string, power = 0.5, flat = 1, up = 1.6): this {
    this.lamps.push({ x: x * S - this.ox, y: y * S - this.oy, r: r * S, color: rgb(color), power, flat, up });
    return this;
  }
  /** The same lamps, for something painted on a sheet of its own. */
  lampsOf(other: Paint): this {
    for (const l of other.lamps) this.lamps.push({ ...l, x: l.x + other.ox - this.ox, y: l.y + other.oy - this.oy });
    return this;
  }

  /** Mixes a color into everything, when all else is done: as much as the function says, from 0 to 1, in steps. x and y in room units. */
  wash(color: string, much: number | ((x: number, y: number) => number)): this {
    this.washes.push({ color: rgb(color), much: typeof much === 'number' ? () => much : much });
    return this;
  }
  /** What becomes of every pixel in the end, after the lamps and the washes. x and y in pixels. */
  after(how: NonNullable<Paint['last']>): this {
    this.last = how;
    return this;
  }
  /** Puts down a drawing that has colors of its own, by its top left corner in room units. */
  paste(dots: Uint32Array, wide: number, x: number, y: number, within: readonly [x: number, y: number, w: number, h: number] = [0, 0, 1e4, 1e4]): this {
    this.raw ??= new Uint32Array(this.w * this.h);
    for (let i = 0; i < dots.length; i++) {
      if (!(dots[i] >>> 24)) continue;
      const [a, b] = [Math.round(x * S) + (i % wide), Math.round(y * S) + Math.floor(i / wide)];
      if (a < within[0] * S || b < within[1] * S || a >= (within[0] + within[2]) * S || b >= (within[1] + within[3]) * S) continue;
      const [X, Y] = [a - this.ox, b - this.oy];
      if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue;
      this.own[Y * this.w + X] = 3;
      this.raw[Y * this.w + X] = dots[i];
    }
    return this;
  }

  // ---- Words ----

  /** Words centered on a point, or starting there, one dot to a pixel. */
  text(words: string, x: number, y: number, stuff: Stuff, tone = BASE, { font = 'say' as Font, left = false, glows = false, gap = 0, lean = 0, shade = 0 } = {}): this {
    const wide = measure(words, font, gap);
    const tall = { big: 15, say: 10, tiny: 5, scream: 22, shriek: 33, vow: 19, verse: 27 }[font];
    let at = Math.round(x * S - (left ? 0 : wide / 2));
    gap = Math.round(gap);
    const line = Math.round(y * S + tall / 2);
    for (const ch of words) {
      const g = FONTS[font][ch] ?? FONTS[font]['?'];
      const up = Math.round((at - x * S) * lean);
      if (shade) glyph(g, at + 1, line + up + 1, (a, b) => { const i = (b - this.oy) * this.w + a - this.ox; if (a >= this.ox && a - this.ox < this.w && b >= this.oy && b - this.oy < this.h) this.lv[i] -= shade; });
      glyph(g, at, line + up, (a, b) => this.px(a, b, stuff, tone, glows));
      at += g[0] + gap;
    }
    return this;
  }
  /** One of the big signs, by its middle. The tone is asked for each dot, with how far down the letters it is. NaN leaves a dot as it was. */
  sign(name: Sign, x: number, y: number, stuff: Stuff, tone: number | ((v: number, x: number, y: number) => number) = BASE, { glows = false, dx = 0, dy = 0, fat = 0 } = {}): this {
    const g = SIGNS[name];
    const [l, t] = [Math.round(x * S - g[3] / 2) + dx, Math.round(y * S - g[4] / 2) + dy];
    glyph([g[0], 0, 0, g[3], g[4], g[5]], l, t, (a, b) => {
      const v = (b - t) / g[4];
      const s = typeof tone === 'number' ? tone : tone(v, a, b);
      if (Number.isNaN(s)) return;
      for (let j = -fat; j <= fat; j++) for (let i = -fat; i <= fat; i++) if (!fat || Math.abs(i) + Math.abs(j) <= fat * 1.5) this.px(a + i, b + j, stuff, s, glows);
    });
    return this;
  }

  // ---- Done ----

  /** Settles every pixel, and hands over the picture. Empty places stay clear. */
  finish(out = new Uint8ClampedArray(this.w * this.h * 4)): Uint8ClampedArray {
    const { w, h, mat, lv, own, lamps } = this;
    for (const s of this.stuff) s.tint = s.ramp.map((c, i) => lit(c, blend(this.shade, this.tint, Math.min(1, i / BASE))));
    const n = w * h;
    const steps = new Int8Array(n);
    const [R, G, B] = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
    for (const l of lamps) {
      const ry = l.r * l.flat;
      for (let y = Math.max(0, Math.floor(l.y - ry)); y < Math.min(h, l.y + ry); y++) for (let x = Math.max(0, Math.floor(l.x - l.r)); x < Math.min(w, l.x + l.r); x++) {
        const d = Math.hypot((x - l.x) / l.r, (y - l.y) / ry);
        if (d >= 1) continue;
        const i = y * w + x;
        if (!own[i]) continue;
        // In rings, as light is in drawings, with their edges broken up.
        const a = l.power * (Math.round(((1 - d) ** 1.7 + settle(x + this.ox, y + this.oy) * 0.09) * 9) / 9);
        if (a <= 0) continue;
        if (own[i] === 1) lv[i] += a * l.up;
        const k = own[i] === 1 ? a : a * 0.3;
        R[i] += l.color[0] * k; G[i] += l.color[1] * k; B[i] += l.color[2] * k;
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (own[i]) steps[i] = Math.max(0, Math.min(STEPS - 1, Math.round(lv[i] + settle(x + this.ox, y + this.oy))));
    }
    // No specks: a pixel that matches nothing around it joins them.
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (own[i] !== 1) continue;
      const s = steps[i];
      const [a, b, c, d] = [steps[i - 1], steps[i + 1], steps[i - w], steps[i + w]];
      if (a !== s && b !== s && c !== s && d !== s && a === b && c === d && mat[i - 1] === mat[i] && mat[i + w] === mat[i]) steps[i] = a;
    }
    for (let i = 0; i < n; i++) {
      if (!own[i]) continue;
      const s = this.stuff[mat[i]];
      const o = i * 4;
      const from = own[i] === 3 ? [this.raw![i] & 255, (this.raw![i] >> 8) & 255, (this.raw![i] >> 16) & 255] : null;
      let [r, g, b] = from ?? (own[i] === 2 ? s.ramp : s.tint!)[steps[i]];
      if (R[i] || G[i] || B[i]) {
        // Colored light does most for what's already light.
        r += R[i] * (0.16 + (r / 255) * 0.75); g += G[i] * (0.16 + (g / 255) * 0.75); b += B[i] * (0.16 + (b / 255) * 0.75);
        // And takes away from what it isn't.
        const most = Math.max(R[i], G[i], B[i]);
        const k = Math.min(0.55, most / 255 * 0.6);
        r *= 1 - k * (1 - R[i] / most); g *= 1 - k * (1 - G[i] / most); b *= 1 - k * (1 - B[i] / most);
      }
      if (this.gray) r = g = b = r * 0.34 + g * 0.5 + b * 0.16;
      for (const { color, much } of this.washes) {
        const [x, y] = [(i % w) + this.ox, Math.floor(i / w) + this.oy];
        const a = Math.max(0, Math.min(1, Math.round((much(x / S, y / S) + settle(x, y) * 0.07) * 14) / 14));
        r += (color[0] - r) * a; g += (color[1] - g) * a; b += (color[2] - b) * a;
      }
      if (this.last) [r, g, b] = this.last([r, g, b], (i % w) + this.ox, Math.floor(i / w) + this.oy);
      out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = 255;
    }
    return out;
  }
}

/** Every dot of a letter, or of a sign. */
export function glyph([, gx, gy, gw, gh, dots]: Glyph, x: number, y: number, each: (x: number, y: number) => void): void {
  for (let i = 0; i < gw * gh; i++) if (parseInt(dots[i >> 2], 16) & (8 >> (i & 3))) each(x + gx + (i % gw), y + gy + Math.floor(i / gw));
}
export const measure = (words: string, font: Font = 'say', gap = 0): number => [...words].reduce((n, ch) => n + (FONTS[font][ch] ?? FONTS[font]['?'])[0] + gap, 0);
export { chance, cloud, FONTS, SIGNS };

// ---- Grain, in pixels ----

/** Boards lying flat, so many pixels high, with the grain running along them. */
export const boards = (tall: number, seed = 1, long = 180) => (x: number, y: number): number => {
  const row = Math.floor(y / tall);
  const f = ((y % tall) + tall) % tall;
  const cut = Math.floor((x + chance(row, 0, seed) * long) / long);
  if (f === 0) return -2.2;
  if (Math.floor(x + chance(row, 0, seed) * long) % long === 0) return -2;
  if (f === 1) return 0.9;
  const own = (chance(row, cut, seed + 1) - 0.5) * 1;
  const g = cloud(x / 26 + row * 7, y / 1.6, seed + 2);
  const knot = Math.hypot((x - (cut + chance(cut, row, seed + 5)) * long) / 2.2, f - tall / 2);
  return own + (g > 0.66 ? -0.9 : g < 0.24 ? 0.6 : 0) + (knot < 2 && chance(cut, row, seed + 6) > 0.6 ? -2 : 0);
};
/** The same, standing up. */
export const planks = (wide: number, seed = 1, long = 400) => { const b = boards(wide, seed, long); return (x: number, y: number) => b(y, x); };
/** Bricks, each with its own idea of the color. */
export const bricks = (wide = 18, tall = 8, seed = 1) => (x: number, y: number): number => {
  const row = Math.floor(y / tall);
  const at = x + (row & 1) * (wide >> 1);
  const col = Math.floor(at / wide);
  const [u, v] = [((at % wide) + wide) % wide, ((y % tall) + tall) % tall];
  if (v === 0 || u === 0) return -1.9;
  const n = chance(col, row, seed);
  return (n > 0.86 ? 1.1 : n < 0.16 ? -1.1 : (n - 0.5) * 0.9) + (v === 1 ? 0.8 : v === tall - 1 ? -0.5 : 0) + (u === 1 ? 0.4 : 0) + (chance(x, y, seed + 2) > 0.94 ? -0.9 : 0);
};
/** Tiles on a wall. */
export const tiles = (size = 16, seed = 1) => (x: number, y: number): number => {
  const [u, v] = [x % size, y % size];
  if (u === 0 || v === 0) return -1.6;
  const n = chance(Math.floor(x / size), Math.floor(y / size), seed);
  const shine = u + v > 4 && u + v < 8 && u < 6 ? 1 : 0;
  return (u === 1 || v === 1 ? 0.7 : 0) + (u === size - 1 || v === size - 1 ? -0.5 : 0) + (n > 0.88 ? -0.9 : n < 0.1 ? 0.6 : 0) + shine;
};
/** Rough: stucco, rust, old paint. */
export const rough = (much = 1, size = 3, seed = 1) => (x: number, y: number): number => (cloud(x / size, y / size, seed) - 0.5) * 1.6 * much + (chance(x, y, seed) > 0.97 ? -much : 0);
/** Brushed metal. */
export const brushed = (much = 1, seed = 1) => (x: number, y: number): number => (cloud(x / 30, y / 1.3, seed) - 0.5) * 1.3 * much;
