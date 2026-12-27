import type { Canvas } from '../../canvas.ts';

export const [BLACK, WHITE, RED, CYAN, PURPLE, GREEN, BLUE, YELLOW, ORANGE, BROWN, PINK, DARK, MID, , , LIGHT] =
  Array.from({ length: 16 }, (_, i) => i);
/** The in-between shades. */
export const [NAVY, MIDNIGHT, DUSK, MAROON, BRICK, AMBER, CREAM, PINE, MOSS, TEAL, PALE, INK, TAN, UMBER, WOOD, SILVER] =
  Array.from({ length: 16 }, (_, i) => i + 16);

/** Stars, and a sky that pales toward the ground at the given row. */
export function sky(c: Canvas, ground: number): Canvas {
  c.ramp(0, 0, c.w, ground, [BLACK, BLACK, NAVY, MIDNIGHT, BLUE, BLUE, DUSK]);
  for (let i = 0; i < c.w / 2.5; i++) {
    const [x, y] = [((i * 97) % (c.w * 2)) / 2, (i * 37) % (ground - 48)];
    if (i % 9 === 0) c.rect(x - 0.5, y, 1.5, 1, LIGHT).rect(x, y - 1, 0.5, 3, LIGHT).speck(x, y, WHITE);
    else c.speck(x, y, i % 3 ? (i % 5 ? MID : PALE) : WHITE);
  }
  return c;
}

/** Two rows of treetops and a chain-link fence. */
export function fence(c: Canvas, x1: number, x2: number, ground: number): Canvas {
  for (let x = x1; x < x2; x += 0.5) {
    const far = 17 + Math.round(5 * Math.sin(x / 7 + 2) + 3 * Math.sin(x / 1.9));
    c.rect(x, ground - 8 - far, 0.5, far + 8, NAVY);
  }
  for (let x = x1; x < x2; x += 0.5) {
    const h = 8 + Math.round(4 * Math.sin(x / 5) + 3 * Math.sin(x / 2.3) + 1.5 * Math.sin(x * 2.1));
    c.rect(x, ground - 8 - h, 0.5, h + 8, BLACK).rect(x, ground - 8 - h, 0.5, 2, PINE);
  }
  c.grain(x1, ground - 20, x2 - x1, 18, 13, 1);
  for (let x = x1; x < x2; x += 1) for (let y = 0; y < 9; y++) if ((x * 2 + y) % 6 === 0 || (x * 2 - y + 60) % 6 === 0) c.speck(x, ground - 9 + y, MOSS);
  for (let x = x1; x < x2; x += 12) c.rect(x, ground - 13, 1, 13, GREEN).speck(x + 0.5, ground - 12, PINE).rect(x + 0.5, ground - 11, 0.5, 11, MOSS);
  return c.rect(x1, ground - 10, x2 - x1, 1, GREEN);
}

export function gravel(c: Canvas, ground: number): Canvas {
  c.ramp(0, ground, c.w, 136 - ground, [INK, DARK, DARK, DARK, INK]);
  for (let i = 0; i < c.w * 2.2; i++) {
    const [x, y] = [((i * 173) % (c.w * 2)) / 2, ground + 3 + ((i * i * 7 + i * 29) % (132 - ground))];
    c.speck(x, y, i % 3 ? BLACK : MID);
  }
  return c;
}

/** The soft shadow of something standing on the ground. */
export const shadow = (c: Canvas, cx: number, y: number, rx: number, ry = 5): Canvas => c.pool(cx, y, rx, ry, -1).pool(cx, y, rx * 0.8, ry * 0.7, -1);

/** A small sign on a post. */
export function signpost(c: Canvas, x: number, y: number, s: string, ground: number): Canvas {
  const w = s.length * 4 + 3;
  return c.rect(x + (w >> 1) - 1, y, 2, ground - y, BLACK).rect(x + (w >> 1) - 0.5, y, 0.5, ground - y, WOOD).rect(x, y, w, 12, BLACK).rect(x + 1, y + 1, w - 2, 10, CREAM).shade(x + 1, y + 10, w - 2, 1, -1).text(x + 2, y + 3, s, BLACK);
}
