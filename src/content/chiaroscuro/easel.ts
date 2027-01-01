/**
 * How the Abbey of Seven Panes is painted. Nothing here draws a line in a color. A brush says what a thing is made of and which way it
 * faces; then lamps are hung, and the light decides which of the game's 36 colors each pixel gets. Coordinates are real pixels, and y is rows.
 */
import type { Image } from '../../format/types.ts';
import { Canvas } from '../canvas.ts';
import { colorCode } from '../../format/screen.ts';

/** Colors from darkest to lightest, by night, by lamplight and by violet fire. */
export interface Stuff { cool: number[]; warm: number[]; violet: number[] }
const stuff = (cool: number[], warm = cool, violet = cool): Stuff => ({ cool, warm, violet });

// 0 black, 16 navy, 17 midnight, 18 dusk, 19 maroon, 20 brick, 21 amber, 22 cream, 23 pine, 24 moss, 25 teal, 26 pale, 27 ink, 28 tan, 29 umber, 30 wood, 31 silver
export const STONE = stuff([0, 16, 17, 18, 12, 15, 31], [0, 29, 19, 8, 34, 21, 22], [0, 16, 17, 18, 4, 14, 33, 15]);
export const PALE_STONE = stuff([0, 16, 17, 25, 15, 31, 1], [0, 29, 8, 34, 21, 22, 1], [0, 16, 18, 14, 15, 26, 1]);
export const SLATE = stuff([0, 16, 27, 11, 25, 12, 15, 26], [0, 27, 29, 8, 20, 34, 21, 22], [0, 16, 17, 18, 4, 14, 26]);
export const OAK = stuff([0, 16, 29, 19, 30, 12, 15], [0, 29, 19, 8, 20, 34, 21, 22], [0, 16, 19, 18, 4, 14, 15]);
export const BRASS = stuff([0, 29, 8, 30, 34, 21, 22, 1], [0, 29, 8, 34, 21, 22, 1], [0, 19, 8, 34, 28, 22, 1]);
export const BRONZE = stuff([0, 16, 29, 8, 30, 34, 21, 22], [0, 29, 19, 8, 34, 21, 22, 1]);
export const IRON = stuff([0, 16, 27, 11, 12, 15, 31, 1], [0, 27, 29, 8, 34, 21, 22], [0, 16, 17, 18, 14, 26, 1]);
export const SILVERY = stuff([0, 17, 11, 12, 15, 31, 1], [0, 29, 12, 15, 21, 22, 1], [0, 17, 18, 14, 15, 26, 1]);
export const LEAF = stuff([0, 16, 23, 24, 5, 13], [0, 29, 23, 24, 5, 7, 22], [0, 16, 23, 24, 25, 3]);
export const BARK = stuff([0, 16, 27, 29, 30, 12, 15], [0, 29, 19, 8, 30, 34, 21], [0, 16, 27, 18, 12, 15]);
export const CLOTH_RED = stuff([0, 16, 19, 35, 20, 32, 28], [0, 19, 35, 32, 20, 28, 22]);
export const PAPER = stuff([0, 17, 18, 15, 31, 22, 1], [0, 8, 34, 21, 22, 22, 1], [0, 17, 18, 14, 31, 1]);
export const INDIGO = stuff([0, 16, 17, 6, 14, 26], [0, 16, 17, 18, 4, 28], [0, 16, 17, 18, 14, 26]);
/** These shine by themselves. */
export const SKY = stuff([0, 16, 17, 6, 18, 4, 10, 28, 21, 22]);
export const NIGHT = stuff([0, 16, 17, 6, 18, 14, 15]);
export const DAYBREAK = stuff([17, 6, 18, 4, 33, 28, 21, 22, 1]);
export const SEA = stuff([0, 16, 17, 25, 3, 26, 1]);
export const FIRE = stuff([19, 2, 20, 34, 21, 22, 1]);
export const VIOLET_FIRE = stuff([17, 18, 4, 14, 33, 26, 1]);
export const MOONLIGHT = stuff([16, 17, 18, 12, 15, 31, 22, 1]);
export const LIVING = stuff([16, 17, 25, 3, 26, 1, 1]);
export const GRAY = stuff([0, 27, 11, 12, 15, 31, 1]);
const GLASS = [[19, 2, 34, 21, 22, 1], [16, 17, 25, 3, 26, 1], [16, 17, 4, 14, 15, 26], [19, 35, 32, 33, 28, 22], [17, 25, 15, 26, 31, 1], [16, 23, 25, 3, 26, 1], [23, 24, 5, 7, 22, 1]].map((g) => stuff(g));
/** The seven panes: amber, sea, violet, rose, pale, teal and leaf. */
export const PANES = GLASS;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
export const mix = (a: number, b: number, t: number): number => a + (b - a) * clamp(t);
/** 0 before a, 1 after b, and a soft step between. */
export const ease = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** The same number from 0 to 1 for the same place, every time. */
export function chance(x: number, y = 0, salt = 0): number {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt + 17, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1103515245);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
/** The same, smooth. */
export function cloud(x: number, y: number, salt = 0): number {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [ease(0, 1, x - i), ease(0, 1, y - j)];
  return mix(mix(chance(i, j, salt), chance(i + 1, j, salt), u), mix(chance(i, j + 1, salt), chance(i + 1, j + 1, salt), u), v);
}
/** Clouds in clouds. */
export const billow = (x: number, y: number, salt = 0): number => cloud(x, y, salt) * 0.55 + cloud(x * 2.1, y * 2.1, salt + 1) * 0.3 + cloud(x * 4.3, y * 4.3, salt + 2) * 0.15;

export type Hue = 'cool' | 'warm' | 'violet';
export interface Lamp { x: number; y: number; /** How far it hangs in front of the wall. */ z?: number; reach: number; power: number; hue?: Hue }
/** A piece of a painting, in pixels. */
export type Part = readonly [x: number, y: number, w: number, h: number];
type Point = readonly [number, number];
/** What a brush leaves on one pixel: how light the stuff is, which way it faces, and whether it shines by itself. */
export interface Dab { tone?: number; nx?: number; ny?: number; glow?: number; of?: Stuff; gloss?: number }

export class Easel {
  readonly w: number;
  readonly h: number;
  private readonly of: Stuff[];
  private readonly tone: Float32Array;
  private readonly nx: Float32Array;
  private readonly ny: Float32Array;
  private readonly shine: Float32Array;
  private readonly gloss: Float32Array;
  /** What's left of the light after shadows have had theirs. */
  private readonly dark: Float32Array;
  private readonly added: Record<Hue, Float32Array>;
  private readonly owner: Uint16Array;
  private turn = 1;
  /** The box that the thing being drawn has reached so far. */
  private box = [0, 0, 0, 0];

  /** Painting stops at this box: left, top, right and bottom. */
  private readonly clip: [number, number, number, number];

  /** If only a `part` is going to be looked at, the rest needn't be painted, beyond what throws a shadow into it. */
  constructor(w: number, h = 136, part: Part = [0, 0, w, h]) {
    [this.w, this.h] = [w, h];
    this.clip = [Math.max(0, part[0] - 12), Math.max(0, part[1] - 12), Math.min(w, part[0] + part[2] + 12), Math.min(h, part[1] + part[3] + 12)];
    const n = w * h;
    this.of = Array<Stuff>(n).fill(STONE);
    this.tone = new Float32Array(n);
    this.nx = new Float32Array(n);
    this.ny = new Float32Array(n);
    this.shine = new Float32Array(n).fill(-1);
    this.gloss = new Float32Array(n);
    this.dark = new Float32Array(n).fill(1);
    this.added = { cool: new Float32Array(n), warm: new Float32Array(n), violet: new Float32Array(n) };
    this.owner = new Uint16Array(n);
  }

  dab(x: number, y: number, of: Stuff, d: Dab): void {
    [x, y] = [Math.round(x), Math.round(y)];
    const c = this.clip;
    if (x < c[0] || y < c[1] || x >= c[2] || y >= c[3]) return;
    const i = y * this.w + x;
    this.of[i] = d.of ?? of;
    this.tone[i] = d.tone ?? 0.6;
    this.nx[i] = d.nx ?? 0;
    this.ny[i] = d.ny ?? 0;
    this.shine[i] = d.glow ?? -1;
    this.gloss[i] = d.gloss ?? 0;
    this.dark[i] = 1;
    this.owner[i] = this.turn;
    const b = this.box;
    if (x < b[0]) b[0] = x;
    if (y < b[1]) b[1] = y;
    if (x > b[2]) b[2] = x;
    if (y > b[3]) b[3] = y;
  }

  /** Whether what's here shines by itself, as the sky does. Ivy can't hold on to it. */
  open(x: number, y: number): boolean {
    return this.shine[y * this.w + x] >= 0;
  }

  /** Every pixel in a box, by any rule. Null leaves what's there. */
  fill(x: number, y: number, w: number, h: number, of: Stuff, f: (x: number, y: number) => Dab | null): this {
    for (let j = Math.max(this.clip[1], Math.floor(y)); j < Math.min(this.clip[3], y + h); j++) {
      for (let i = Math.max(this.clip[0], Math.floor(x)); i < Math.min(this.clip[2], x + w); i++) {
        const d = f(i, j);
        if (d) this.dab(i, j, of, d);
      }
    }
    return this;
  }

  /** Something that stands in front of the rest: a dark edge, and a shadow thrown down and to the right. */
  thing(draw: (e: this) => void, { edge = 0.3, dx = 5, dy = 2, shadow = 0.5 } = {}): this {
    const me = ++this.turn;
    this.box = [this.w, this.h, 0, 0];
    draw(this);
    const [x1, y1, x2, y2] = this.box;
    const [left, right] = [Math.max(0, x1 + Math.min(-1, dx)), Math.min(this.w - 1, x2 + Math.max(1, dx))];
    const [top, low] = [Math.max(0, y1 + Math.min(-1, dy)), Math.min(this.h - 1, y2 + Math.max(1, dy))];
    const mine = (x: number, y: number) => x >= 0 && y >= 0 && x < this.w && y < this.h && this.owner[y * this.w + x] === me;
    for (let y = top; y <= low; y++) {
      for (let x = left; x <= right; x++) {
        if (mine(x, y)) continue;
        const i = y * this.w + x;
        if (mine(x - 1, y) || mine(x + 1, y) || mine(x, y - 1) || mine(x, y + 1)) this.dark[i] *= edge;
        else if (shadow < 1 && mine(x - dx, y - dy)) this.dark[i] *= shadow;
      }
    }
    this.turn++;
    return this;
  }

  /** Darken (below 1) a soft patch: under a table, behind a pillar, in a corner. */
  shadow(cx: number, cy: number, rx: number, ry: number, by = 0.4): this {
    return this.every(cx - rx, cy - ry, rx * 2, ry * 2, (i, x, y) => { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d < 1) this.dark[i] *= mix(by, 1, ease(0.35, 1, d)); });
  }

  /** Any rule for how much light gets to a place. */
  veil(f: (x: number, y: number) => number): this {
    return this.every(0, 0, this.w, this.h, (i, x, y) => { this.dark[i] *= f(x, y); });
  }

  /** Light that lies on things, whichever way they face: a shaft from a window, a glow in the air. */
  cast(hue: Hue, f: (x: number, y: number) => number): this {
    return this.every(0, 0, this.w, this.h, (i, x, y) => { this.added[hue][i] += f(x, y); });
  }

  private every(x: number, y: number, w: number, h: number, f: (i: number, x: number, y: number) => void): this {
    for (let j = Math.max(this.clip[1], Math.floor(y)); j < Math.min(this.clip[3], y + h); j++) for (let i = Math.max(this.clip[0], Math.floor(x)); i < Math.min(this.clip[2], x + w); i++) f(j * this.w + i, i, j);
    return this;
  }

  // ---- Shapes that know which way they face ----

  /** Anything turned on a wheel: a column, a bowl, a bell. `half` is how wide it is at each row. */
  lathe(cx: number, y: number, h: number, half: (t: number, row: number) => number, of: Stuff, tone: number | ((u: number, row: number) => number) = 0.6, gloss = 0): this {
    for (let j = 0; j < h; j++) {
      const r = half(j / Math.max(1, h - 1), j);
      const slope = half(Math.min(1, (j + 1) / Math.max(1, h - 1)), Math.min(h - 1, j + 1)) - half(Math.max(0, (j - 1) / Math.max(1, h - 1)), Math.max(0, j - 1));
      const ny = clamp(-slope * 0.35, -0.85, 0.85);
      for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
        const u = r ? (x - cx) / (r + 0.5) : 0;
        this.dab(x, y + j, of, { tone: typeof tone === 'number' ? tone : tone(u, j), nx: u * 0.95, ny, gloss });
      }
    }
    return this;
  }

  /** A squared block, its edges worn round. */
  block(x: number, y: number, w: number, h: number, of: Stuff, tone: number | ((x: number, y: number) => number) = 0.6, bevel = 1): this {
    return this.fill(x, y, w, h, of, (i, j) => ({
      tone: typeof tone === 'number' ? tone : tone(i - x, j - y),
      nx: i - x < bevel ? -0.75 : x + w - 1 - i < bevel ? 0.75 : 0,
      ny: j - y < bevel ? -0.8 : y + h - 1 - j < bevel ? 0.8 : 0,
    }));
  }

  /** A round stroke through some points, as thick as `width` says along the way: branches, ropes, rails. */
  stroke(points: readonly Point[], width: number | ((t: number) => number), of: Stuff, tone: number | ((t: number, across: number) => number) = 0.6, glow?: (t: number) => number): this {
    const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    const total = lengths.reduce((a, b) => a + b, 0) || 1;
    let gone = 0;
    lengths.forEach((len, i) => {
      const [[x1, y1], [x2, y2]] = [points[i], points[i + 1]];
      const [dx, dy] = [(x2 - x1) / (len || 1), (y2 - y1) / (len || 1)];
      const n = Math.max(1, Math.ceil(len * 2));
      for (let k = 0; k <= n; k++) {
        const t = (gone + (len * k) / n) / total;
        const r = (typeof width === 'number' ? width : width(t)) / 2;
        const [x, y] = [x1 + (dx * len * k) / n, y1 + (dy * len * k) / n];
        for (let s = -r + 0.5; s <= Math.max(r - 0.5, -r + 0.5); s += 0.5) {
          const u = r > 0.5 ? s / r : 0;
          this.dab(x - dy * s, y + dx * s, of, { tone: typeof tone === 'number' ? tone : tone(t, u), nx: -dy * u * 0.9, ny: dx * u * 0.9, glow: glow?.(t) });
        }
      }
      gone += len;
    });
    return this;
  }

  /** A filled outline. */
  shape(points: readonly Point[], of: Stuff, f: (x: number, y: number) => Dab | null): this {
    const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
    const inside = (x: number, y: number) => {
      let is = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [[xi, yi], [xj, yj]] = [points[i], points[j]];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) is = !is;
      }
      return is;
    };
    const [x, y] = [Math.floor(Math.min(...xs)), Math.floor(Math.min(...ys))];
    return this.fill(x, y, Math.ceil(Math.max(...xs)) - x + 1, Math.ceil(Math.max(...ys)) - y + 1, of, (i, j) => (inside(i + 0.5, j + 0.5) ? f(i, j) : null));
  }

  /** An egg, a stone, a cushion: round on every side. */
  round(cx: number, cy: number, rx: number, ry: number, of: Stuff, tone: number | ((u: number, v: number) => number) = 0.6, glow?: (d: number) => number): this {
    return this.fill(cx - rx - 1, cy - ry - 1, rx * 2 + 3, ry * 2 + 3, of, (x, y) => {
      const [u, v] = [(x - cx) / (rx + 0.3), (y - cy) / (ry + 0.3)];
      const d = Math.hypot(u, v);
      return d > 1 ? null : { tone: typeof tone === 'number' ? tone : tone(u, v), nx: u * 0.95, ny: v * 0.95, glow: glow?.(d) };
    });
  }

  // ---- Light ----

  /** Somebody, rather than somewhere: what was never painted stays clear, with a black line around what was. */
  figure(lamps: Lamp[], ambient?: { cool?: number; warm?: number }): Image {
    const there = (x: number, y: number) => x >= 0 && y >= 0 && x < this.w && y < this.h && this.owner[y * this.w + x] > 0;
    return this.light(lamps, ambient).map((row, y) => [...row].map((c, x) => (there(x, y) ? c : there(x - 1, y) || there(x + 1, y) || there(x, y - 1) || there(x, y + 1) ? '0' : '.')).join(''));
  }

  /** Hang the lamps and mix the colors. `ambient` is what's left when there are none. `part` is the piece that's wanted, if not all of it. */
  light(lamps: Lamp[], ambient: { cool?: number; warm?: number; violet?: number } = { cool: 0.2 }, part: Part = [0, 0, this.w, this.h]): Image {
    const [left, top, right, low] = [part[0], part[1], part[0] + part[2], part[1] + part[3]];
    const n = this.w * this.h;
    const level = new Float32Array(n);
    const warmth = new Float32Array(n);
    const violet = new Float32Array(n);
    // A shiny floor needs what's above it, too.
    for (let y = this.clip[1]; y < low; y++) {
      for (let x = Math.max(this.clip[0], left - 3); x < Math.min(this.clip[2], right + 3); x++) {
        const i = y * this.w + x;
        if (this.shine[i] >= 0) { level[i] = this.shine[i]; continue; }
        const [nx, ny] = [this.nx[i], this.ny[i]];
        const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
        // The night comes from up and to the left.
        const night = (ambient.cool ?? 0) * (0.75 - nx * 0.45 - ny * 0.45);
        const sum = { cool: night + this.added.cool[i], warm: (ambient.warm ?? 0) + this.added.warm[i], violet: (ambient.violet ?? 0) + this.added.violet[i] };
        for (const l of lamps) {
          const [dx, dy, dz] = [l.x - x, l.y - y, l.z ?? 14];
          const d2 = dx * dx + dy * dy;
          if (d2 > l.reach * l.reach * 9) continue;
          const d = Math.sqrt(d2 + dz * dz);
          const facing = (nx * dx + ny * dy + nz * dz) / d;
          if (facing > 0) sum[l.hue ?? 'warm'] += ((0.35 + 0.65 * facing) * l.power) / (1 + (d2 / (l.reach * l.reach)) * 2.2);
        }
        const all = sum.cool + sum.warm + sum.violet;
        const bright = all * 1.5;
        // Like film, it takes more and more light to get a little brighter.
        level[i] = this.tone[i] * this.dark[i] * (bright < 0.7 ? bright : 0.7 + (1 - Math.exp(-(bright - 0.7) * 1.1)) * 0.62);
        warmth[i] = all ? sum.warm / all : 0;
        violet[i] = all ? sum.violet / all : 0;
      }
    }
    const out: string[] = [];
    for (let y = top; y < low; y++) {
      let row = '';
      for (let x = left; x < right; x++) {
        const i = y * this.w + x;
        let [v, w, p] = [level[i], warmth[i], violet[i]];
        const shiny = this.gloss[i];
        if (shiny > 0) {
          // A polished floor: whatever stands above its edge, upside down and a little broken up.
          const edge = Math.floor(shiny);
          const up = edge - 1 - (y - edge) * 1.15 + (chance(x >> 2, y, 5) - 0.5) * 3;
          const j = Math.max(0, Math.round(up)) * this.w + clamp(x + Math.round((chance(x >> 3, y, 6) - 0.5) * 3), 0, this.w - 1);
          const more = Math.max(0, level[j] - 0.15) * (shiny - edge) * this.dark[i] * (1 - ((y - edge) / (this.h - edge)) * 0.6);
          if (more > 0) {
            const orange = this.shine[j] >= 0 && (this.of[j] === FIRE) ? 1 : warmth[j];
            [w, p, v] = [(w * v + orange * more) / (v + more), (p * v + violet[j] * more) / (v + more), v + more];
          }
        }
        const grain = BAYER[(y & 3) * 4 + (x & 3)];
        const tip = (grain - 0.5) * 0.35;
        const colors = this.shine[i] >= 0 ? this.of[i].cool : p + tip > 0.45 && p > w * 0.9 ? this.of[i].violet : w + tip > 0.45 ? this.of[i].warm : this.of[i].cool;
        const at = clamp(v, 0, 0.9999) * (colors.length - 1);
        const low = Math.floor(at);
        // Flat color in the middle of each step and dots only where two meet, the way a person would do it.
        row += colorCode(colors[low + ((at - low - 0.5) * 1.9 + 0.5 > grain ? 1 : 0)]);
      }
      out.push(row);
    }
    return out;
  }
}

/** The rest of the game draws on canvases, so a painting can be cut up like one. */
export const canvas = (image: Image): Canvas => new Canvas(image[0].length / 2, image.length).stamp(image, 0, 0);
/** A piece of a painting, by the pixel. */
export const crop = (image: Image, x: number, y: number, w: number, h: number): Image => image.slice(y, y + h).map((r) => r.slice(x, x + w));
