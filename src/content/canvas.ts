import type { Image } from '../format/types.ts';
import { PALETTE } from '../format/screen.ts';

/** Capital letters three double-wide pixels across, for signs inside rooms. */
const TINY: Record<string, string> = {
  A: '757755', B: '656656', C: '744447', D: '655556', E: '746447', F: '746444', G: '744557', H: '557555', I: '722227',
  J: '311157', K: '556655', L: '444447', M: '577555', N: '675555', O: '755557', P: '755744', Q: '755571', R: '755655',
  S: '743117', T: '722222', U: '555557', V: '555552', W: '555775', X: '552255', Y: '557222', Z: '712447',
  '0': '755557', '1': '262227', '2': '711747', '3': '713117', '4': '555711', '5': '744717', '6': '744757', '7': '711222',
  '8': '755757', '9': '755711', '-': '007000', '!': '222202', '?': '711202', '.': '000002', "'": '220000', '/': '112244',
  '<': '124421', '>': '421124', ' ': '000000',
};

/** A picture in double-wide pixels. x counts double-wide pixels, y counts rows. */
export class Canvas {
  readonly w: number;
  readonly h: number;
  private readonly px: Uint8Array;

  constructor(w: number, h: number, fill = 0) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h).fill(fill);
  }

  get(x: number, y: number): number {
    return this.px[y * this.w + x];
  }

  dot(x: number, y: number, c: number): this {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c;
    return this;
  }

  rect(x: number, y: number, w: number, h: number, c: number): this {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.dot(i, j, c);
    return this;
  }

  frame(x: number, y: number, w: number, h: number, c: number): this {
    return this.rect(x, y, w, 1, c).rect(x, y + h - 1, w, 1, c).rect(x, y, 1, h, c).rect(x + w - 1, y, 1, h, c);
  }

  /** Every other pixel, checkerboard fashion: the C64 way to fake a shade. */
  mesh(x: number, y: number, w: number, h: number, c: number): this {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if ((i + j) % 2 === 0) this.dot(i, j, c);
    return this;
  }

  /** An ellipse that looks round on screen when rx is half of ry. */
  oval(cx: number, cy: number, rx: number, ry: number, c: number): this {
    for (let j = -ry; j <= ry; j++) {
      const half = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry)));
      this.rect(cx - half, cy + j, half * 2 + 1, 1, c);
    }
    return this;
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
    const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let i = 0; i <= n; i++) this.rect(Math.round(x1 + ((x2 - x1) * i) / n), Math.round(y1 + ((y2 - y1) * i) / n), w, 1, c);
    return this;
  }

  /** A copy of part of this picture, to draw another state of an object on. */
  cut(x: number, y: number, w: number, h: number): Canvas {
    const out = new Canvas(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.dot(i, j, this.get(x + i, y + j));
    return out;
  }

  /**
   * Squeeze every tile into the C64 color rule. The most used extra color in a tile survives;
   * other pixels move to the closest color the tile still has.
   */
  toImage(shared: readonly number[]): Image {
    const out = this.px.slice();
    for (let ty = 0; ty < this.h; ty += 8) {
      for (let tx = 0; tx < this.w; tx += 4) {
        const counts = new Map<number, number>();
        const cells: number[] = [];
        for (let y = ty; y < ty + 8; y++) for (let x = tx; x < tx + 4; x++) cells.push(y * this.w + x);
        for (const i of cells) if (out[i] < 8 && !shared.includes(out[i])) counts.set(out[i], (counts.get(out[i]) ?? 0) + 1);
        const extra = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
        const allowed = extra === undefined ? shared : [...shared, extra];
        for (const i of cells) if (!allowed.includes(out[i])) out[i] = closest(out[i], allowed);
      }
    }
    return Array.from({ length: this.h }, (_, y) =>
      Array.from(out.subarray(y * this.w, (y + 1) * this.w), (c) => c.toString(16)).join(''));
  }
}

function closest(c: number, allowed: readonly number[]): number {
  const distance = (d: number) => PALETTE[c].reduce((sum, v, i) => sum + (v - PALETTE[d][i]) ** 2, 0);
  return allowed.reduce((best, d) => (distance(d) < distance(best) ? d : best));
}
