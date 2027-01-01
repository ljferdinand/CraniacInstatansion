/**
 * Colors, the way a pixel artist keeps them: not one color with more or less black in it, but a short row of hand-picked neighbors,
 * shadows leaning toward night blue and violet, lights toward lamplight.
 */
export type RGB = readonly [number, number, number];

/** How many steps a ramp has. 0 is for outlines, 4 is the color itself, 7 is a glint. */
export const STEPS = 8;
export const BASE = 4;

const line = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const curve = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
/** Lightness, and two axes of color, as eyes see them (Björn Ottosson's Oklab). */
function lab([r8, g8, b8]: RGB): [number, number, number] {
  const [r, g, b] = [line(r8 / 255), line(g8 / 255), line(b8 / 255)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function unlab(L: number, a: number, b: number): RGB {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const out = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return out.map((v) => Math.round(255 * Math.max(0, Math.min(1, curve(Math.max(0, v)))))) as unknown as RGB;
}

const hexes = new Map<string, RGB>();
export function rgb(hex: string): RGB {
  let c = hexes.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1, 7), 16);
    hexes.set(hex, (c = [n >> 16, (n >> 8) & 255, n & 255]));
  }
  return c;
}
/** Halfway between colors without going gray. */
export function blend(a: RGB, b: RGB, t: number): RGB {
  const [x, y] = [lab(a), lab(b)];
  return unlab(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
}

const DARK = lab(rgb('#1b1140'));
const WARM = lab(rgb('#ffeebc'));
/** How light each step is, next to the color itself. */
const DOWN = [0.3, 0.46, 0.63, 0.82];
const ramps = new Map<string, RGB[]>();
/** A ramp grown from one color. Or several colors, from dark to light, for what deserves picking by hand. */
export function ramp(...hex: string[]): RGB[] {
  const key = hex.join();
  let r = ramps.get(key);
  if (r) return r;
  if (hex.length > 1) {
    const all = hex.map(rgb);
    r = Array.from({ length: STEPS }, (_, i) => {
      const at = (i / (STEPS - 1)) * (all.length - 1);
      const n = Math.min(all.length - 2, Math.floor(at));
      return at === n ? all[n] : blend(all[n], all[n + 1], at - n);
    });
  } else {
    const [L, a, b] = lab(rgb(hex[0]));
    r = Array.from({ length: STEPS }, (_, i) => {
      if (i === BASE) return rgb(hex[0]);
      if (i < BASE) {
        const k = DOWN[i];
        const lean = [0.62, 0.45, 0.29, 0.13][i];
        const rich = 1 + 0.16 * (i > 0 ? 1 : 0);
        return unlab(Math.max(0.1, L * k + 0.03), (a * rich * (1 - lean) + DARK[1] * lean) * (0.55 + k * 0.45), (b * rich * (1 - lean) + DARK[2] * lean) * (0.55 + k * 0.45));
      }
      const up = [0.24, 0.5, 0.82][i - BASE - 1];
      return unlab(L + (Math.max(WARM[0], L) - L) * up, a + (WARM[1] - a) * up * 0.72, b + (WARM[2] - b) * up * 0.72);
    });
  }
  ramps.set(key, r);
  return r;
}

/** What light of some color leaves of a color. */
export const lit = (c: RGB, light: RGB): RGB => [(c[0] * light[0]) / 255, (c[1] * light[1]) / 255, (c[2] * light[2]) / 255];

// ---- Chance that belongs to a place ----

/** From 0 up to 1. */
export function chance(x: number, y = 0, seed = 0): number {
  let h = Math.imul(x | 0, 0x1b873593) ^ Math.imul(y | 0, 0x85ebca6b) ^ Math.imul(seed | 0, 0xc2b2ae35) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 15), 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 13), 0x1b873593);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** The same, changing smoothly in between. */
export function cloud(x: number, y = 0, seed = 0): number {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  let [u, v] = [x - i, y - j];
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const top = chance(i, j, seed) * (1 - u) + chance(i + 1, j, seed) * u;
  return top + (chance(i, j + 1, seed) * (1 - u) + chance(i + 1, j + 1, seed) * u - top) * v;
}
