/** What the places around Slack Harbor have in common. x counts double-wide pixels, as everywhere in room art. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BROWN, CREAM, CYAN, DARK, INK, LIGHT, MID, MIDNIGHT, NAVY, PALE, PINE, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';

/** The sky over a harbor with nothing in it: green and low, with a few stars and a lot of haze. */
export function haze(c: Canvas, ground: number): Canvas {
  c.ramp(0, 0, c.w, ground, [BLACK, NAVY, NAVY, PINE, TEAL, TEAL, PALE]);
  for (let i = 0; i < c.w / 5; i++) c.speck(((i * 97) % (c.w * 2)) / 2, (i * 37) % (ground >> 1), i % 4 ? MID : WHITE);
  for (let i = 0; i < c.w / 20; i++) {
    const [x, y, w] = [(i * 61) % c.w, Math.round(ground * 0.45) + ((i * 23) % Math.round(ground * 0.4)), 16 + ((i * 13) % 18)];
    c.pool(x, y, w, 3, 1);
  }
  return c;
}

export function moon(c: Canvas, x: number, y: number, r = 11): Canvas {
  c.pool(x, y, r * 1.5, r * 3, 1);
  return c.oval(x, y, r / 2, r, CREAM).oval(x - 2, y - Math.round(r * 0.3), 1, 2, SILVER).oval(x + 2, y + Math.round(r * 0.35), 1.5, 3, SILVER).speck(x + 2, y - 5, TAN);
}

/** Where the sea was: wet mud out to the horizon, with puddles that still remember it. */
export function flats(c: Canvas, y: number, h: number): Canvas {
  c.ramp(0, y, c.w, h, [PINE, TEAL, PINE, DARK, INK]).grain(0, y, c.w, h, 7).grain(0, y, c.w, h, 17, 1);
  for (let i = 0; i < c.w / 5; i++) {
    const near = ((i * 29) % 97) / 97;
    const [x, at, w] = [(i * 71) % c.w, y + 2 + Math.round(near * (h - 5)), 3 + near * 12];
    c.rect(x, at, w, 1, TEAL).rect(x + w * 0.2, at + 1, w * 0.6, 1, near > 0.4 ? PALE : CYAN);
  }
  return c.rect(0, y, c.w, 1, PALE);
}

/** A rowboat that has been put down on its side. */
export function stranded(c: Canvas, x: number, y: number, s: number, color: number): Canvas {
  const h = Math.round(9 * s);
  for (let j = 0; j < h; j++) {
    const at = j / h;
    c.rect(x + at * 5 * s, y + j, 22 * s - at * 9 * s, 1, j === 0 || j === h - 1 ? BLACK : j < h * 0.3 ? SILVER : color);
    c.speck(x + at * 5 * s, y + j, BLACK).speck(x + 22 * s - at * 4 * s, y + j, BLACK);
  }
  return c.line(x + 9 * s, y, x + 13 * s, y - 20 * s, BLACK).pool(x + 12 * s, y + h, 14 * s, 3, -1);
}

/** Planks of a pier, running toward whoever is looking. */
export function planks(c: Canvas, y: number, colors = [UMBER, WOOD, WOOD, BROWN]): Canvas {
  c.ramp(0, y, c.w, 136 - y, colors).grain(0, y, c.w, 136 - y, 9);
  for (let r = 0, at = y; at < 136; at += 7 + r, r++) {
    c.rect(0, at, c.w, 1, BLACK).shade(0, at + 1, c.w, 1, 1);
    for (let x = (r * 37) % 46; x < c.w; x += 46) c.rect(x, at, 0.5, 7 + r, BLACK).speck(x - 1, at + 3, LIGHT).speck(x + 1.5, at + 3, LIGHT);
  }
  return c.shade(0, y, c.w, 2, -1);
}

/** Boards, one on top of the other, for the outside of a building. */
export function siding(c: Canvas, x: number, y: number, w: number, h: number, colors: number[]): Canvas {
  c.rect(x, y, w, h, BLACK).ramp(x + 0.5, y + 1, w - 1, h - 1, colors);
  for (let at = y + 5; at < y + h; at += 6) c.rect(x + 0.5, at, w - 1, 1, BLACK).shade(x + 0.5, at + 1, w - 1, 1, 1);
  return c.grain(x + 1, y + 1, w - 2, h - 1, 23);
}

/** A door with a round window in it, 20 wide and 72 high. They were all bought from the same ship. */
export function door(c: Canvas, x: number, base = 104, [dark, light] = [TEAL, PALE], label = '', ink = CREAM): Canvas {
  const y = base - 72;
  c.rect(x, y, 20, 72, BLACK).rect(x + 0.5, y + 1, 19, 71, light).rect(x + 2, y + 4, 16, 68, BLACK).ramp(x + 2.5, y + 5, 15, 67, [light, dark, dark]).bevel(x + 2.5, y + 5, 15, 67);
  c.oval(x + 9.5, y + 22, 5, 10, BLACK).oval(x + 9.5, y + 22, 4.5, 9, AMBER).oval(x + 9.5, y + 22, 3.5, 7, BLACK).oval(x + 9.5, y + 22, 3, 6, YELLOW).oval(x + 9.5, y + 25, 2, 3, CREAM).rect(x + 9.5, y + 16, 0.5, 13, BLACK);
  c.rect(x + 4, y + 42, 12, 24, BLACK).rect(x + 4.5, y + 43, 11.5, 23, dark).bevel(x + 4.5, y + 43, 11.5, 23).rect(x + 15, y + 36, 2, 3, AMBER).speck(x + 15, y + 36, WHITE);
  if (label) c.text(x + 10 - label.length * 2, y - 7, label, ink);
  return c.shade(x, base, 20, 3, -1);
}

export function board(c: Canvas, x: number, y: number, w: number, h: number, fill = CREAM): Canvas {
  return c.rect(x, y, w, h, BLACK).rect(x + 0.5, y + 1, w - 1, h - 2, fill).bevel(x + 0.5, y + 1, w - 1, h - 2);
}

/** Indoors: painted planks over a dado, a rail with rope along it, and a floor. */
export function room(w: number, wall: number[], dado: number[], floor: number[]): Canvas {
  const c = new Canvas(w, 136, BLACK);
  c.ramp(0, 0, w, 100, wall);
  for (let x = 0; x < w; x += 9) c.rect(x, 0, 0.5, 72, BLACK).shade(x + 0.5, 0, 0.5, 72, 1);
  c.rect(0, 0, w, 4, BLACK).rect(0, 1, w, 2, WOOD).rect(0, 70, w, 5, BLACK).rect(0, 71, w, 3, AMBER);
  for (let x = 0; x < w; x += 2) c.speck(x, 71 + (x % 4 ? 1 : 0), CREAM).speck(x + 1, 73, WOOD);
  c.ramp(0, 75, w, 25, dado);
  for (let x = 0; x < w; x += 6) c.rect(x, 75, 0.5, 25, BLACK);
  c.rect(0, 98, w, 2, BLACK).ramp(0, 100, w, 36, floor);
  for (let y = 100, r = 0; y < 136; y += 6 + r, r++) {
    c.rect(0, y, w, 1, BLACK).shade(0, y + 1, w, 1, 1);
    for (let x = (r * 23) % 34; x < w; x += 34) c.rect(x, y, 0.5, 6 + r, BLACK);
  }
  return c.grain(0, 4, w, 132, 21).shade(0, 100, w, 3, -1);
}

export const lampAt = (c: Canvas, x: number, y: number): Canvas =>
  c.rect(x, 0, 0.5, y, BLACK).rect(x - 3, y, 7, 3, BLACK).rect(x - 4, y + 3, 9, 2, DARK).oval(x, y + 6, 1.5, 3, WHITE).pool(x, y + 12, 26, 34, 1);
/** A porthole, with the night in it. */
export const porthole = (c: Canvas, x: number, y: number, r = 14): Canvas =>
  c.oval(x, y, r / 2 + 1, r + 2, BLACK).oval(x, y, r / 2 + 0.5, r + 1, AMBER).oval(x, y, r / 2 - 0.5, r - 1, BLACK).oval(x, y, r / 2 - 1, r - 2, MIDNIGHT).oval(x, y + Math.round(r * 0.45), r / 2 - 2.5, Math.round(r * 0.35), PINE).speck(x - 2, y - 4, WHITE).speck(x + 2, y - 6, PALE);
