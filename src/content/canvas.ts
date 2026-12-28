import type { Image } from '../format/types.ts';
import { colorCode, colorOf } from '../format/screen.ts';

/** Capital letters three units across, for signs inside rooms. */
const TINY: Record<string, string> = {
  A: '757755', B: '656656', C: '744447', D: '655556', E: '746447', F: '746444', G: '744557', H: '557555', I: '722227',
  J: '311157', K: '556655', L: '444447', M: '577555', N: '675555', O: '755557', P: '755744', Q: '755571', R: '755655',
  S: '743117', T: '722222', U: '555557', V: '555552', W: '555775', X: '552255', Y: '557222', Z: '712447',
  '0': '755557', '1': '262227', '2': '711747', '3': '713117', '4': '555711', '5': '744717', '6': '744757', '7': '711222',
  '8': '755757', '9': '755711', '-': '007000', '!': '222202', '?': '711202', '.': '000002', "'": '220000', '/': '112244',
  '<': '124421', '>': '421124', ' ': '000000',
};

/** The next shade down and up from each color, for shadows and light. */
const DARKER = [0, 31, 19, 25, 18, 24, 17, 21, 9, 29, 20, 27, 11, 5, 6, 12, 0, 16, 17, 27, 2, 20, 7, 0, 23, 17, 3, 0, 10, 0, 9, 15, 35, 32, 20, 19];
const LIGHTER = [27, 1, 20, 26, 14, 13, 14, 22, 20, 30, 28, 12, 15, 22, 26, 31, 17, 6, 4, 2, 10, 7, 1, 24, 5, 3, 1, 11, 22, 9, 8, 1, 28, 28, 21, 32];
/** Ordered dither, for soft edges. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

/**
 * A picture. x counts C64 double-wide pixels, so things keep their chunky proportions, but halves are
 * allowed: curves, slopes and shading use real pixels. y counts rows.
 */
export class Canvas {
  readonly w: number;
  readonly h: number;
  /** Real pixels, twice as many across as `w`. */
  private readonly px: Uint8Array;

  constructor(w: number, h: number, fill = 0) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * 2 * h).fill(fill);
  }

  private get(x: number, y: number): number {
    return this.px[y * this.w * 2 + x];
  }

  private put(x: number, y: number, c: number): void {
    if (x >= 0 && y >= 0 && x < this.w * 2 && y < this.h) this.px[y * this.w * 2 + x] = c;
  }

  /** Change every real pixel in an area. */
  private each(x: number, y: number, w: number, h: number, f: (c: number, x: number, y: number) => number): this {
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) {
      for (let i = Math.max(0, Math.round(x * 2)); i < Math.min(this.w * 2, Math.round((x + w) * 2)); i++) this.put(i, j, f(this.get(i, j), i, j));
    }
    return this;
  }

  dot(x: number, y: number, c: number): this {
    return this.rect(x, y, 1, 1, c);
  }

  /** One real pixel. */
  speck(x: number, y: number, c: number): this {
    return this.rect(x, y, 0.5, 1, c);
  }

  rect(x: number, y: number, w: number, h: number, c: number): this {
    return this.each(x, y, w, h, () => c);
  }

  frame(x: number, y: number, w: number, h: number, c: number): this {
    return this.rect(x, y, w, 1, c).rect(x, y + h - 1, w, 1, c).rect(x, y, 1, h, c).rect(x + w - 1, y, 1, h, c);
  }

  /** Every other pixel, checkerboard fashion. */
  mesh(x: number, y: number, w: number, h: number, c: number): this {
    return this.each(x, y, w, h, (was, i, j) => ((i + j) % 2 ? was : c));
  }

  /** Colors from top to bottom, dithered where one becomes the next. */
  ramp(x: number, y: number, w: number, h: number, colors: number[]): this {
    return this.each(x, y, w, h, (_, i, j) => {
      const at = ((j - y) / h) * (colors.length - 1);
      return colors[Math.min(colors.length - 1, Math.floor(at + BAYER[(j % 4) * 4 + (i % 4)]))];
    });
  }

  /** Colors by any rule: `f` says how far along them each real pixel is, from 0 to 1, dithered in between. Null leaves what's there. */
  blend(colors: (number | null)[], f: (x: number, y: number) => number | null): this {
    return this.each(0, 0, this.w, this.h, (was, i, j) => {
      const at = f(i / 2, j);
      if (at === null) return was;
      return colors[Math.min(colors.length - 1, Math.floor(Math.max(0, Math.min(1, at)) * (colors.length - 1) + BAYER[(j % 4) * 4 + (i % 4)]))] ?? was;
    });
  }

  /** Darken (negative) or lighten (positive) what's there, by a number of steps. */
  shade(x: number, y: number, w: number, h: number, by: number): this {
    return this.each(x, y, w, h, (c) => step(c, by));
  }

  /** The same in an ellipse that fades out toward its edge. */
  pool(cx: number, cy: number, rx: number, ry: number, by: number): this {
    return this.each(cx - rx, cy - ry, rx * 2, ry * 2, (c, i, j) => {
      const d = Math.hypot((i / 2 - cx) / rx, (j - cy) / ry);
      return (1 - d) * 2.5 > BAYER[(j % 4) * 4 + (i % 4)] ? step(c, by) : c;
    });
  }

  /** The dark closing in around an ellipse of light, until there's only black. */
  vignette(cx: number, cy: number, rx: number, ry: number): this {
    return this.each(0, 0, this.w, this.h, (c, i, j) => {
      const d = Math.hypot((i / 2 - cx) / rx, (j - cy) / ry);
      return d * 1.6 - 0.6 > BAYER[(j % 4) * 4 + (i % 4)] ? 0 : step(c, -1);
    });
  }

  /** Scattered pixels a shade darker, for dirt and wear. One in every `gap` or so. */
  grain(x: number, y: number, w: number, h: number, gap: number, by = -1): this {
    return this.each(x, y, w, h, (c, i, j) => (((i * 7919) ^ (j * 104729) ^ ((i * j) << 3)) % gap === 0 ? step(c, by) : c));
  }

  /** Light along the top and left, shadow along the bottom and right: something solid. */
  bevel(x: number, y: number, w: number, h: number): this {
    return this.shade(x, y, w, 1, 1).shade(x, y + 1, 0.5, h - 1, 1).shade(x + 0.5, y + h - 1, w - 0.5, 1, -1).shade(x + w - 0.5, y + 1, 0.5, h - 2, -1);
  }

  /** An ellipse that looks round on screen when rx is half of ry. */
  oval(cx: number, cy: number, rx: number, ry: number, c: number): this {
    for (let j = -ry; j <= ry; j++) {
      const half = Math.round((rx * 2 + 1) * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)) / 2;
      this.rect(cx + 0.5 - half, cy + j, half * 2, 1, c);
    }
    return this;
  }

  /** Overexpose: at 0 nothing changes, at 1 everything is one color, and in between it comes through dot by dot. */
  bleach(amount: number, c = 1): this {
    return this.each(0, 0, this.w, this.h, (was, i, j) => (BAYER[(j % 4) * 4 + (i % 4)] < amount ? c : amount > 0.3 ? step(was, 1) : was));
  }

  /** A finished picture, such as somebody from the cast, put on top. Its clear pixels stay clear, and `by` lights or darkens the rest. */
  stamp(image: Image, x: number, y: number, by = 0): this {
    image.forEach((row, j) => [...row].forEach((code, i) => { if (code !== '.') this.put(x * 2 + i, y + j, step(colorOf(code), by)); }));
    return this;
  }

  /** Swap one color for whatever another picture has in the same place, starting at a row. */
  recolor(from: number, to: Canvas, y: number): this {
    return this.each(0, y, this.w, to.h, (c, i, j) => (c === from ? to.get(i, j - y) : c));
  }

  /** Lettering, optionally blown up by whole numbers of pixels across and down. */
  text(x: number, y: number, s: string, c: number, across = 1, down = 1): this {
    [...s].forEach((ch, i) => {
      [...TINY[ch]].forEach((bits, row) => {
        for (let b = 0; b < 3; b++) {
          if ((parseInt(bits, 16) >> (2 - b)) & 1) this.rect(x + (i * 4 + b) * across, y + row * down, across, down, c);
        }
      });
    });
    return this;
  }

  line(x1: number, y1: number, x2: number, y2: number, c: number, w = 1): this {
    const n = Math.max(Math.abs(x2 - x1) * 2, Math.abs(y2 - y1), 1);
    for (let i = 0; i <= n; i++) this.rect(x1 + ((x2 - x1) * i) / n, Math.round(y1 + ((y2 - y1) * i) / n), w, 1, c);
    return this;
  }

  /** A copy of part of this picture, to draw another state of an object on. */
  cut(x: number, y: number, w: number, h: number): Canvas {
    const out = new Canvas(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w * 2; i++) out.put(i, j, this.get(x * 2 + i, y + j));
    return out;
  }

  toImage(): Image {
    return Array.from({ length: this.h }, (_, y) => Array.from(this.px.subarray(y * this.w * 2, (y + 1) * this.w * 2), colorCode).join(''));
  }
}

/** A color some shades darker (negative) or lighter. */
export function step(c: number, by: number): number {
  for (; by < 0; by++) c = DARKER[c];
  for (; by > 0; by--) c = LIGHTER[c];
  return c;
}
