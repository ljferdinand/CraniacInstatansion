/**
 * A character-sized sheet of ink. Parts paint with ink letters rather than colors: a lower-case letter is a color
 * the part names, its capital is the same color in shadow. `k` is black, `w` white, `s` skin and `h` hair.
 */
export const CAST_W = 24;
/** Room on each side for elbows, knees and toes. Dots go from -MARGIN to CAST_W + MARGIN - 1. */
export const MARGIN = 8;
export const CAST_H = 52;
/** The body starts on this row; the head and most hair sit above it. */
export const NECK = 17;

export type View = 'front' | 'side' | 'back';
export const CLEAR = '.';

export class Painter {
  readonly rows: string[][] = Array.from({ length: CAST_H }, () => Array<string>(CAST_W + MARGIN * 2).fill(CLEAR));

  get(x: number, y: number): string {
    return this.rows[y]?.[x + MARGIN] ?? CLEAR;
  }

  dot(x: number, y: number, ink: string): this {
    if (x >= -MARGIN && y >= 0 && x < CAST_W + MARGIN && y < CAST_H) this.rows[y][x + MARGIN] = ink;
    return this;
  }

  each(act: (ink: string, x: number, y: number) => void): this {
    this.rows.forEach((row, y) => row.forEach((ink, i) => {
      if (ink !== CLEAR) act(ink, i - MARGIN, y);
    }));
    return this;
  }

  /** Lay another sheet on top, moved by however much `shift` says for each row. */
  stamp(other: Painter, shift: (y: number) => [number, number]): this {
    return other.each((ink, x, y) => {
      const [dx, dy] = shift(y);
      this.dot(x + dx, y + dy, ink);
    }), this;
  }

  /** Both corners are included. */
  box(x1: number, y1: number, x2: number, y2: number, ink: string): this {
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) this.dot(x, y, ink);
    return this;
  }

  /** The same dots on both sides of the middle, for anything seen from the front or back. */
  both(x1: number, y1: number, x2: number, y2: number, ink: string): this {
    return this.box(x1, y1, x2, y2, ink).box(CAST_W - 1 - x2, y1, CAST_W - 1 - x1, y2, ink);
  }

  /** A run of rows, each given as [left, right]. */
  spans(y: number, runs: readonly (readonly [number, number])[], ink: string): this {
    runs.forEach(([l, r], i) => this.box(l, y + i, r, y + i, ink));
    return this;
  }

  /** Change one ink to another inside a box. */
  swap(x1: number, y1: number, x2: number, y2: number, from: string, to: string): this {
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) if (this.get(x, y) === from) this.dot(x, y, to);
    return this;
  }

  /** Shade the last dot of an ink before its right-hand edge, as if lit from the left. */
  shade(ink: string, y1 = 0, y2 = CAST_H - 1): this {
    const dark = ink.toUpperCase();
    for (let y = y1; y <= y2; y++) {
      for (let x = CAST_W - 1; x > 0; x--) {
        const next = this.get(x + 1, y);
        if (this.get(x, y) === ink && next !== ink && next !== dark && this.get(x - 1, y) === ink) this.dot(x, y, dark);
      }
    }
    return this;
  }
}
