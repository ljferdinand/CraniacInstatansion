import type { Canvas } from '../../canvas.ts';

export const [BLACK, WHITE, RED, CYAN, PURPLE, GREEN, BLUE, YELLOW, ORANGE, BROWN, PINK, DARK, MID, , , LIGHT] =
  Array.from({ length: 16 }, (_, i) => i);

export type Shared = [number, number, number];
/** Outdoors after dark. */
export const NIGHT: Shared = [BLACK, BLUE, DARK];

/** Stars, and a sky that pales toward the ground at the given row. */
export function sky(c: Canvas, ground: number): Canvas {
  c.mesh(0, ground - 52, c.w, 16, BLUE).rect(0, ground - 36, c.w, 36, BLUE);
  for (let i = 0; i < c.w / 4.5; i++) c.dot((i * 97) % c.w, (i * 37) % (ground - 48), i % 5 ? WHITE : CYAN);
  return c;
}

/** Treetops and a chain-link fence. */
export function fence(c: Canvas, x1: number, x2: number, ground: number): Canvas {
  for (let x = x1; x < x2; x++) {
    const h = 8 + Math.round(4 * Math.sin(x / 5) + 3 * Math.sin(x / 2.3));
    c.rect(x, ground - 8 - h, 1, h + 8, BLACK);
  }
  for (let x = x1; x < x2; x += 4) c.rect(x, ground - 12, 1, 12, GREEN);
  return c.rect(x1, ground - 9, x2 - x1, 1, GREEN);
}

export function gravel(c: Canvas, ground: number): Canvas {
  c.rect(0, ground, c.w, 136 - ground, DARK);
  for (let i = 0; i < c.w * 0.8; i++) c.dot((i * 73) % c.w, ground + 4 + ((i * 29) % (132 - ground)), i % 3 ? BLACK : BLUE);
  return c;
}

/** A small sign on a post. */
export function signpost(c: Canvas, x: number, y: number, s: string, ground: number): Canvas {
  const w = s.length * 4 + 3;
  return c.rect(x + (w >> 1) - 1, y, 2, ground - y, BLACK).rect(x, y, w, 12, BLACK).rect(x + 1, y + 1, w - 2, 10, WHITE).text(x + 2, y + 3, s, BLACK);
}
