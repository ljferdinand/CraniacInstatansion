/** Shared stone vaults, stained-glass arches, and candlelight for the Abbey of Seven Panes. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BRICK, CREAM, CYAN, DUSK, INK, LIGHT, MID, MIDNIGHT, NAVY, PALE, PURPLE, SILVER, TEAL, WHITE, YELLOW } from '../../palette.ts';

/** Tall abbey wall with recessed gothic stonework and polished slate floor. */
export function abbey(w: number, wall: number[] = [NAVY, MIDNIGHT, DUSK, NAVY], floor = 100): Canvas {
  const c = new Canvas(w, 136, BLACK);
  c.ramp(0, 0, w, floor, wall);
  for (let y = 10; y < floor; y += 10) {
    c.rect(0, y, w, 1, BLACK).shade(0, y + 1, w, 1, 1);
    const offset = ((y / 10) % 2) * 8;
    for (let x = offset; x < w; x += 16) c.rect(x, y, 0.5, 10, BLACK);
  }
  c.grain(0, 0, w, floor, 19);
  // Floor slate with soft reflections
  c.ramp(0, floor, w, 136 - floor, [INK, NAVY, MIDNIGHT, BLACK]);
  for (let y = floor; y < 136; y += 6) {
    c.rect(0, y, w, 1, BLACK);
    for (let x = ((y * 3) % 20); x < w; x += 20) c.rect(x, y, 0.5, 6, BLACK);
  }
  return c.grain(0, floor, w, 136 - floor, 23, 1);
}

/** A tall pointed archway filled with door wood or open twilight. */
export function arch(c: Canvas, x: number, y: number, w: number, h: number, fill: number[] = [BLACK, NAVY]): Canvas {
  // Rows are whole, or a canvas scatters them: the arch rises from the springing line to the point, a row at a time.
  const rise = Math.min(Math.round(w * 0.8), h >> 1);
  const spring = y + rise;
  const width = (row: number, inset: number) => (w - inset * 2) * Math.sqrt(Math.max(0, 1 - ((rise - row) / rise) ** 1.7));
  for (let row = 0; row < rise; row++) {
    const span = Math.max(1, width(row, -1));
    c.rect(x + w / 2 - span / 2, y + row, span, 1, SILVER);
    const inner = width(row, 0.5);
    if (inner > 1) c.rect(x + w / 2 - inner / 2, y + row, inner, 1, BLACK);
    const open = width(row - 1, 1);
    if (open > 1) c.rect(x + w / 2 - open / 2, y + row, open, 1, fill[0]);
  }
  c.rect(x - 1, spring, w + 2, h - rise, MID).rect(x - 1, spring, 0.5, h - rise, SILVER).rect(x, spring, w, h - rise, BLACK);
  return c.ramp(x + 1, spring, w - 2, h - rise, fill);
}

/** Stained-glass lancet or rose window. */
export function stainedRose(c: Canvas, cx: number, cy: number, rx: number, ry: number): Canvas {
  c.oval(cx, cy, rx + 1, ry + 2, BLACK).oval(cx, cy, rx, ry, MIDNIGHT);
  const panes = [AMBER, CYAN, PURPLE, BRICK, PALE, TEAL, YELLOW];
  for (let i = 0; i < 7; i++) {
    const a = (i * Math.PI * 2) / 7 + 0.24;
    c.oval(cx + Math.cos(a + 0.45) * rx * 0.62, Math.round(cy + Math.sin(a + 0.45) * ry * 0.62), Math.max(1.5, rx * 0.19), Math.max(3, Math.round(ry * 0.21)), panes[i % panes.length]);
    c.line(cx, cy, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, BLACK);
  }
  return c.oval(cx, cy, Math.max(2, rx * 0.28), Math.max(4, Math.round(ry * 0.28)), WHITE).pool(cx, cy, rx * 1.8, ry * 1.6, 1);
}

/** A candle or sanctuary flame with chiaroscuro pool. */
export function candle(c: Canvas, x: number, y: number, r = 12): Canvas {
  return c.rect(x - 1, y, 2, 6, CREAM).rect(x - 0.5, y - 3, 1, 3, AMBER).speck(x, y - 4, WHITE).pool(x, y - 2, r, r * 1.4, 1).pool(x, y - 2, r * 0.5, r * 0.7, 1);
}

/** Stone column. */
export function pillar(c: Canvas, x: number, y: number, h: number): Canvas {
  return c.rect(x, y, 6, h, BLACK).ramp(x + 0.5, y, 5, h, [SILVER, MID, INK]).rect(x + 0.5, y, 1, h, LIGHT).rect(x - 1, y, 8, 3, SILVER).rect(x - 1, y + h - 3, 8, 3, MID);
}

/** A small woven scroll/placard. */
export const parchment = (c: Canvas, x: number, y: number, w: number, h: number): Canvas =>
  c.rect(x, y, w, h, BLACK).rect(x + 0.5, y + 1, w - 1, h - 2, CREAM).shade(x + 0.5, y + h - 2, w - 1, 1, -1);

/** A brass bell-bar. */
export const chime = (c: Canvas, x: number, y: number, h: number): Canvas =>
  c.rect(x, y, 2, h, BLACK).rect(x + 0.5, y, 1, h, AMBER).speck(x + 0.5, y + 1, CREAM);
