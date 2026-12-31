/** What the places in and around Station Zero have in common. x counts double-wide pixels, as everywhere in room art. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, CREAM, CYAN, DUSK, GREEN, LIGHT, MID, MIDNIGHT, NAVY, PALE, PINE, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';

/** A box that came off a plane in pieces: ribbed walls, pipes along the top, and linoleum. It's always warmer looking than it is. */
export function hut(w: number, wall: number[], dado: number[], tiles: [number, number]): Canvas {
  const c = new Canvas(w, 136, BLACK);
  c.ramp(0, 0, w, 72, wall).ramp(0, 74, w, 26, dado);
  for (let x = 0; x < w; x += 5) c.rect(x, 8, 0.5, 64, BLACK).shade(x + 0.5, 8, 0.5, 64, 1).shade(x + 4, 8, 1, 64, -1);
  for (let x = 0; x < w; x += 40) c.rect(x, 0, 2, 100, BLACK).rect(x + 0.5, 0, 1, 100, MID).speck(x + 0.5, 20, WHITE).speck(x + 0.5, 66, WHITE);
  // Pipes. One of them is nearly through.
  c.rect(0, 0, w, 8, BLACK).rect(0, 1, w, 2, LIGHT).rect(0, 1, w, 1, SILVER).rect(0, 5, w, 2, WOOD).rect(0, 5, w, 1, TAN);
  for (let x = 14; x < w; x += 33) c.rect(x, 0, 2, 8, BLACK).rect(x + 0.5, 1, 1, 6, MID);
  c.rect(0, 72, w, 3, BLACK).rect(0, 73, w, 1, TAN).rect(0, 98, w, 2, BLACK);
  for (let r = 0, y = 100; y < 136; y += 6 + r * 2, r++) {
    const h = 6 + r * 2;
    for (let x = -((r * 3) % 8), k = 0; x < w; x += 8, k++) c.rect(x, y, 8, h, tiles[(k + r) % 2]);
    c.rect(0, y, w, 1, BLACK);
  }
  return c.grain(0, 8, w, 128, 19).shade(0, 100, w, 3, -1);
}

/** A bulb in a cage, and the warm it makes. */
export const bulb = (c: Canvas, x: number, y = 8, r = 24): Canvas =>
  c.rect(x - 1, y, 3, 2, BLACK).rect(x - 2, y + 2, 5, 7, BLACK).oval(x, y + 5, 1, 2, WHITE).rect(x - 1.5, y + 8, 4, 1, MID).pool(x, y + 16, r, 34, 1);

/** A bulkhead door, 20 wide and 72 high, with a small round-cornered window. */
export function hatchway(c: Canvas, x: number, [dark, light]: [number, number], label = '', lit = AMBER): Canvas {
  c.rect(x, 32, 20, 72, BLACK).rect(x + 0.5, 33, 19, 71, MID).rect(x + 2, 36, 16, 68, BLACK).ramp(x + 2.5, 37, 15, 66, [light, dark, dark]).bevel(x + 2.5, 37, 15, 66);
  for (const y of [40, 68, 96]) c.speck(x + 1, y, WHITE).speck(x + 18.5, y, WHITE);
  c.rect(x + 6, 44, 8, 16, BLACK).rect(x + 6.5, 45, 7, 14, lit).rect(x + 6.5, 45, 7, 3, YELLOW).rect(x + 9.5, 45, 0.5, 14, BLACK);
  c.rect(x + 4, 70, 5, 4, BLACK).rect(x + 4.5, 71, 4, 2, SILVER).rect(x + 4, 80, 12, 18, BLACK).rect(x + 4.5, 81, 11.5, 17, dark).bevel(x + 4.5, 81, 11.5, 17);
  if (label) {
    const w = label.length * 4 + 1;
    c.rect(x + 9.5 - w / 2, 23, w + 1, 9, BLACK).rect(x + 10 - w / 2, 24, w, 7, CREAM).text(x + 10.5 - w / 2, 25, label, BLACK);
  }
  return c.shade(x, 104, 20, 3, -1);
}
/** The same opening, with nobody holding it shut: `beyond` is the color of whatever is through there. */
export function open(c: Canvas, x: number, beyond: number[]): Canvas {
  return c.rect(x, 32, 20, 72, BLACK).rect(x + 0.5, 33, 19, 71, MID).rect(x + 2, 36, 16, 68, BLACK).ramp(x + 2.5, 37, 15, 67, beyond);
}

export function card(c: Canvas, x: number, y: number, w: number, h: number, fill = CREAM): Canvas {
  return c.rect(x, y, w, h, BLACK).rect(x + 0.5, y + 1, w - 1, h - 2, fill).bevel(x + 0.5, y + 1, w - 1, h - 2);
}
/** Writing that's too small to make out. */
export const scribble = (c: Canvas, x: number, y: number, w: number, n: number, ink = MID): Canvas => {
  for (let i = 0; i < n; i++) c.rect(x, y + i * 3, w - ((i * 5) % 4), 1, ink);
  return c;
};

/** The polar night: stars, and curtains of light that somebody keeps opening and shutting. */
export function night(c: Canvas, ground: number): Canvas {
  c.ramp(0, 0, c.w, ground, [BLACK, BLACK, NAVY, NAVY, MIDNIGHT, BLUE]);
  for (let i = 0; i < c.w / 2; i++) c.speck(((i * 97) % (c.w * 2)) / 2, (i * i * 7 + i * 31) % (ground - 6), i % 4 ? (i % 3 ? MID : PALE) : WHITE);
  for (const [amp, base, len, hue, phase] of [[7, ground * 0.42, 22, [GREEN, TEAL, PINE], 0], [5, ground * 0.62, 16, [PURPLE, DUSK, MIDNIGHT], 2]] as const) {
    for (let x = 0; x < c.w; x += 0.5) {
      const foot = Math.round(base + amp * Math.sin(x / 19 + phase) + 3 * Math.sin(x / 7.3));
      const tall = Math.round(len * (0.55 + 0.45 * Math.sin(x / 2.1 + Math.sin(x / 9) * 3)));
      for (let k = 0; k < tall; k++) if (k < 2 || (k + x * 2) % (k > tall * 0.6 ? 3 : 2) === 0) c.speck(x, foot - k, hue[Math.min(2, Math.floor((k / tall) * 3))]);
    }
  }
  return c;
}

/** Snow, from the horizon to wherever anybody is standing. */
export function snow(c: Canvas, y: number, h = 136 - y): Canvas {
  c.ramp(0, y, c.w, h, [DUSK, BLUE, PALE, SILVER, WHITE, PALE]).rect(0, y, c.w, 1, PALE);
  for (let i = 0; i < c.w / 2; i++) {
    const near = ((i * 29) % 97) / 97;
    const [x, at, w] = [(i * 71) % c.w, y + 3 + Math.round(near * (h - 6)), 3 + near * 14];
    c.shade(x, at, w, 1, -1).shade(x + w * 0.2, at + 1, w * 0.7, 1, 1);
  }
  return c.grain(0, y + 4, c.w, h - 4, 23);
}
/** A drift, up against something. */
export const drift = (c: Canvas, x: number, y: number, rx: number, ry: number): Canvas => {
  for (let k = 0; k < ry; k++) {
    const half = rx * Math.sqrt(1 - ((ry - k) / (ry + 1)) ** 2);
    c.rect(x - half, y - ry + k, half * 2, 1, k < 2 ? WHITE : k < ry * 0.6 ? SILVER : PALE);
  }
  return c;
};

/** The base itself, from outside, however far off: a few boxes on legs, with all the lights on. */
export function base(c: Canvas, x: number, y: number, s: number): Canvas {
  const n = (v: number) => Math.max(1, Math.round(v * s));
  for (const [dx, w, h] of [[-24, 22, 13], [0, 26, 16], [28, 15, 11]]) {
    c.rect(x + dx * s, y - n(h + 4), w * s, n(h), BLACK).ramp(x + dx * s + 0.5, y - n(h + 4) + 1, Math.max(0.5, w * s - 1), Math.max(1, n(h) - 1), [RED, UMBER]).rect(x + dx * s, y - n(h + 4), w * s, n(2), WHITE);
    for (let k = 3; k < w - 3; k += 6) c.rect(x + (dx + k) * s, y - n(h - 2), Math.max(0.5, 3 * s), n(4), YELLOW);
    for (const k of [2, w - 3]) c.rect(x + (dx + k) * s, y - n(4), Math.max(0.5, s), n(4), BLACK);
  }
  return c.rect(x + 13 * s, y - n(38), Math.max(0.5, s * 0.5), n(18), MID).speck(x + 13 * s, y - n(38), RED);
}
/** Barber stripes and a gold ball: the bottom of the world. */
export function thePole(c: Canvas, x: number, top: number, bottom: number, w = 3): Canvas {
  c.rect(x - w / 2 - 0.5, top, w + 1, bottom - top, BLACK);
  for (let y = top; y < bottom; y++) for (let k = 0; k < w; k += 0.5) c.speck(x - w / 2 + k, y, (y + k * 2) % 10 < 5 ? RED : WHITE);
  return c.shade(x + w / 2 - 0.5, top, 0.5, bottom - top, -1).oval(x - 0.5, top - 4, w * 0.9, Math.round(w * 1.8), BLACK).oval(x - 0.5, top - 4, w * 0.75, Math.round(w * 1.5), AMBER).oval(x - 1, top - 6, w * 0.3, 2, YELLOW).speck(x - 1, top - 7, WHITE);
}

/** Ice from the inside. It lets a little light through, from the wrong direction. */
export function ice(c: Canvas, x: number, y: number, w: number, h: number): Canvas {
  c.ramp(x, y, w, h, [NAVY, BLUE, TEAL, CYAN, TEAL, BLUE]);
  for (let i = 0; i < (w * h) / 130; i++) {
    const [a, b, l] = [x + ((i * 47) % w), y + ((i * 31) % h), 4 + (i % 5) * 3];
    c.line(a, b, Math.min(x + w - 1, a + l), Math.max(y, b - l), i % 3 ? PALE : WHITE, 0.5);
  }
  return c.grain(x, y, w, h, 5).grain(x, y, w, h, 11, 1);
}
