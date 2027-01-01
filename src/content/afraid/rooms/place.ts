/** What everything at Tender Machines has in common: it's all round at the corners, and it all cost more than it looks. x counts double-wide pixels, as everywhere in room art. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, CREAM, CYAN, DARK, DUSK, INK, LIGHT, MID, MIDNIGHT, MOSS, NAVY, PALE, PINE, PURPLE, SILVER, TAN, UMBER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';

/** Indoors: a pale wall, slats of real wood below it, and a floor that somebody polishes. */
export function inside(w: number, wall: number[] = [SILVER, WHITE, CREAM], slats: number[] = [TAN, WOOD], floor: number[] = [SILVER, LIGHT, MID]): Canvas {
  const c = new Canvas(w, 136, BLACK);
  c.ramp(0, 0, w, 104, wall);
  c.rect(0, 0, w, 5, BLACK).rect(0, 1, w, 3, slats[0]).pool(w / 2, 4, w * 0.6, 26, 1);
  c.rect(0, 80, w, 24, BLACK).ramp(0, 81, w, 22, slats);
  for (let x = 1; x < w; x += 3) c.rect(x, 81, 0.5, 22, UMBER);
  c.rect(0, 103, w, 1, BLACK).ramp(0, 104, w, 32, floor);
  // The lights, upside down, in the polish.
  for (let x = 12; x < w; x += 34) c.pool(x, 116, 9, 9, 1);
  return c.shade(0, 104, w, 2, -1).rect(0, 122, w, 1, step1(floor));
}
const step1 = (floor: number[]) => floor[floor.length - 1];

/** A box with its corners taken off. Everything here is this shape. */
export const soft = (c: Canvas, x: number, y: number, w: number, h: number, fill: number[] | number, edge = BLACK): Canvas => {
  const colors = typeof fill === 'number' ? [fill, fill] : fill;
  return c.rect(x + 1, y, w - 2, h, edge).rect(x, y + 2, w, h - 4, edge).rect(x + 0.5, y + 1, w - 1, h - 2, edge)
    .ramp(x + 0.5, y + 2, w - 1, h - 4, colors).rect(x + 1, y + 1, w - 2, 1, colors[0]).rect(x + 1, y + h - 2, w - 2, 1, colors[colors.length - 1]);
};

/** An arched door, 20 wide and 72 high, a little open. `glow` is what is on the other side. */
export function arch(c: Canvas, x: number, [frame, dark]: [number, number], glow: number[], label = '', ink = BLACK): Canvas {
  c.oval(x + 9.5, 44, 9.5, 12, BLACK).rect(x, 44, 20, 60, BLACK).oval(x + 9.5, 44, 9, 11, frame).rect(x + 0.5, 44, 19, 60, frame);
  c.oval(x + 9.5, 46, 7, 10, BLACK).rect(x + 2.5, 46, 15, 58, BLACK).oval(x + 9.5, 46, 6.5, 9, dark).rect(x + 3, 46, 14, 58, dark);
  c.ramp(x + 6, 48, 7.5, 40, glow).rect(x + 6, 47, 7.5, 1, BLACK).rect(x + 6, 88, 7.5, 1, BLACK).rect(x + 5.5, 47, 0.5, 42, BLACK).rect(x + 13.5, 47, 0.5, 42, BLACK).rect(x + 7, 49, 1, 36, WHITE);
  c.rect(x + 15, 72, 1, 7, AMBER).speck(x + 15, 72, WHITE);
  if (label) c.text(x + 10 - label.length * 2, 24, label, ink);
  return c.pool(x + 10, 110, 12, 6, 1);
}

/** Out: 20 wide and 72 high. */
export const wayOut = (c: Canvas, x = 4): Canvas => {
  soft(c, x, 32, 20, 74, [TAN, WOOD]);
  soft(c, x + 3, 38, 14, 40, [CYAN, PALE, WHITE]);
  return c.rect(x + 10, 39, 0.5, 38, BLACK).rect(x + 15, 82, 2, 6, BLACK).rect(x + 15.5, 83, 1, 4, AMBER).rect(x + 5, 24, 11, 8, BLACK).rect(x + 5.5, 25, 10, 6, MOSS).text(x + 5, 25, 'OUT', WHITE).shade(x, 104, 20, 3, -1);
};

/** Something in a pot. They're all real. That's the point of them. */
export function plant(c: Canvas, x: number, y: number, s = 1, leaf: [number, number] = [PINE, MOSS]): Canvas {
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.33;
    const [tx, ty] = [x + Math.cos(a) * 8 * s, y - 14 * s + Math.sin(a) * 18 * s];
    c.line(x, Math.round(y - 10 * s), tx, Math.round(ty), BLACK, 1.5).line(x + 0.5, Math.round(y - 10 * s), tx + 0.5, Math.round(ty), leaf[i % 2], 1);
  }
  const h = Math.round(10 * s);
  return soft(c, x - 3 * s, y - h, 7 * s, h, [WHITE, SILVER]).shade(x - 3 * s, y, 7 * s, 2, -1);
}

/** A lamp like a moon, on a long thread. */
export const globe = (c: Canvas, x: number, y: number): Canvas => c.rect(x + 0.25, 4, 0.5, y - 4, BLACK).pool(x, y, 16, 26, 1).oval(x, y, 3, 6, BLACK).oval(x, y, 2.5, 5, CREAM).oval(x - 0.5, y - 1, 1.5, 3, WHITE);

/** A lot of city, with the lights on, down to `ground`. */
export function city(c: Canvas, ground: number, seed = 1): Canvas {
  c.ramp(0, 0, c.w, ground, [BLACK, NAVY, NAVY, MIDNIGHT, DUSK, PURPLE]);
  for (let i = 0; i < c.w / 4; i++) c.speck(((i * 97 * seed) % (c.w * 2)) / 2, (i * 37) % (ground >> 1), i % 4 ? MID : WHITE);
  for (const [layer, tone] of [[0, MIDNIGHT], [1, NAVY], [2, BLACK]] as const) {
    for (let x = -(seed * 7) % 9, i = 0; x < c.w; i++) {
      const w = 7 + ((i * 13 + layer * 5 + seed) % 9);
      const h = Math.round((ground * (0.62 - layer * 0.14)) * (0.55 + (((i * 29 + layer * 17 + seed * 3) % 23) / 23) * 0.6));
      c.rect(x, ground - h, w, h, tone);
      if (i % 5 === 1) c.rect(x + w / 2, ground - h - 7, 0.5, 7, tone).speck(x + w / 2, ground - h - 7, layer === 2 ? AMBER : CYAN);
      // Some of them have grown gardens on top.
      if (layer === 2 && i % 3 === 0) for (let k = 0; k < w; k += 1) c.rect(x + k, ground - h - 2 - ((k * 5 + i) % 3), 1, 3, k % 2 ? PINE : MOSS);
      for (let wy = ground - h + 4; wy < ground - 3; wy += 5) for (let wx = x + 1; wx < x + w - 1; wx += 2) {
        const roll = (Math.round(wx * 7) + wy * 13 + i * 5 + layer * 3) % 11;
        if (roll < 4) c.rect(wx, wy, 0.5, 2, [YELLOW, CREAM, AMBER, PALE][roll]);
      }
      x += w + (i % 4 === 0 ? 1 : 0);
    }
  }
  return c;
}

/** Something with a screen on it. */
export const screen = (c: Canvas, x: number, y: number, w: number, h: number, glow: number[] = [NAVY, BLUE]): Canvas => soft(c, x, y, w, h, [INK, DARK]).rect(x + 1.5, y + 3, w - 3, h - 6, BLACK).ramp(x + 2, y + 4, w - 4, h - 8, glow).speck(x + 2.5, y + 5, WHITE);

/** A paler wall with a curve in it, for behind the important things. */
export const niche = (c: Canvas, x: number, y: number, w: number, h: number, colors: number[] = [PALE, WHITE]): Canvas => c.oval(x + w / 2 - 0.5, y + 14, w / 2, 14, LIGHT).rect(x, y + 14, w, h - 14, LIGHT).oval(x + w / 2 - 0.5, y + 15, w / 2 - 0.5, 14, colors[0]).ramp(x + 0.5, y + 15, w - 1, h - 15, colors);
