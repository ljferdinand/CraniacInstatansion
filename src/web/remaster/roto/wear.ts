/** The Drive-In's sixteen outfits, and what people who work there wear, tailored for solid people. The words, and the ways of walking, stay with the originals in src/cast. */
import { ARM, DYE, Kit, LEG, PART, type V3, letter, taper } from './kit.ts';
import { type Cloth, type Dab, add, cross, mixed, mul, square, sub, unit } from './raster.ts';
import { chance, cloud } from './ramps.ts';
import { ACROSS } from './drape.ts';
import { ashore } from './ashore.ts';
import { abbey } from './abbey.ts';

const C = DYE;
export type Shoe = { kind: 'sneaker' | 'boot' | 'shoe' | 'sandal' | 'bare' | 'foot'; color: string; sole?: string };
type Paint = (d: Dab, k: Kit, s: number, c: number, v: number, a: number) => void;

export interface Wear {
  top: string;
  /** Painted over the color: s from -1 on their right to 1 on their left, c above 0 in front, v from 0 at the neck to 1 at the hips. */
  chest?: Paint;
  /** `from` is where they start, under something long enough that nobody will ever know. */
  legs: { color: string; from?: number; to?: number; wide?: readonly [number, number, number]; sock?: { color: string; from: number }; paint?: (d: Dab, k: Kit, s: number, c: number, v: number, i: number) => void };
  sleeve: { color: string; to: number; wide?: readonly [number, number, number]; cuff?: string; paint?: (d: Dab, k: Kit, s: number, c: number, v: number, i: number) => void };
  shoe: Shoe;
  glove?: string;
  /** What hangs over the legs: how far below the hips, and how much wider at the bottom. */
  hem?: { color: string; drop: number; flare: number; stiff?: boolean; folds?: number; paint?: Paint };
  girth?: number;
  collar?: { color: string; deep: number };
  more?: (k: Kit) => void;
  /** Where the left and the right hand are when they are full: to the left, up and forward from the neck, as the chest turns. */
  holds?: readonly [V3 | null, V3 | null];
}

const set = (d: Dab, k: Kit, hex: string, tone = 0): void => { d.mat = k.mat(hex); d.tone += tone; };
const near = (x: number, at: number, by: number): boolean => Math.abs(x - at) < by;
/** A flower, somewhere in a repeating cloth of them. */
const bloom = (d: Dab, k: Kit, x: number, y: number, seed: number, colors: string[]): void => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const r = Math.hypot(x - i - 0.3 - chance(i, j, seed) * 0.4, (y - j - 0.3 - chance(j, i, seed) * 0.4));
  const color = colors[Math.floor(chance(i, j, seed + 1) * colors.length)];
  if (r < 0.1) set(d, k, C.white, 1); else if (r < 0.3) set(d, k, color);
};
const plaid = (d: Dab, k: Kit, x: number, y: number): void => {
  const [u, v] = [((x % 1) + 1) % 1, ((y % 1) + 1) % 1];
  const bars = (u < 0.34 ? 1 : 0) + (v < 0.34 ? 1 : 0);
  if (bars) set(d, k, '#5c1d38', bars === 2 ? -0.9 : 0.6);
  if (near(u, 0.67, 0.07) || near(v, 0.67, 0.07)) set(d, k, C.gold);
};

export const wears: Record<string, Wear> = {
  purplejacket: {
    top: C.purple, legs: { color: C.lilac, wide: [6.4, 5, 3.9] }, sleeve: { color: C.purple, to: 1, wide: [4.7, 4.1, 3.5], cuff: '#5c2f86' }, shoe: { kind: 'shoe', color: C.black },
    hem: { color: C.purple, drop: 3.5, flare: 1, stiff: true, paint: (d, _k, s, c, _v) => { if (c > 0 && Math.abs(s) < 0.34) d.gone = true; else if (c > 0 && Math.abs(s) < 0.42) d.tone -= 1; } },
    chest: (d, k, s, c, v) => {
      if (c < 0) { if (near(s, 0, 0.06) && v > 0.55) d.tone -= 1.3; return; }
      const open = 0.34 + (v < 0.5 ? 0.12 * (0.5 - v) : 0);
      if (Math.abs(s) < open) { set(d, k, C.white); if (near(s, 0, 0.07)) d.tone -= 1; if (Math.abs(s) > open - 0.13) d.tone -= 1.5; if (v > 0.93) set(d, k, near(s, 0, 0.12) ? C.gold : C.ink); }
      // Lapels you could land on.
      else if (v < 0.52 && Math.abs(s) < open + 0.42 * (1 - v / 0.52) ** 0.6) { set(d, k, '#8f58b8', 0.6); if (Math.abs(s) > open + 0.42 * (1 - v / 0.52) ** 0.6 - 0.1) d.tone -= 2; }
      if (near(s, 0.72, 0.09) && near(v, 0.33, 0.035)) set(d, k, C.gold, 1);
    },
    collar: { color: '#8f58b8', deep: 2.6 },
  },
  bowling: {
    top: C.yellow, legs: { color: C.green, wide: [6.5, 5, 4.2] }, sleeve: { color: C.red, to: 0.48, wide: [5.2, 5.2, 4.8] }, shoe: { kind: 'shoe', color: C.brown, sole: C.bone },
    hem: { color: C.yellow, drop: 4, flare: 1.4, stiff: true, paint: (d, k, s, c) => { if (Math.abs(s) > 0.66) set(d, k, C.red); else if (c > 0 && near(s, 0, 0.05)) d.tone -= 1.4; } },
    chest: (d, k, s, c, v) => {
      if (Math.abs(s) > 0.66) set(d, k, C.red);
      if (near(Math.abs(s), 0.66, 0.04)) d.tone -= 1;
      if (c > 0) {
        if (near(s, 0, 0.05)) d.tone -= 1.3;
        if (near(s, 0.02, 0.07) && v > 0.15 && near((v * 5.2) % 1, 0.5, 0.14)) set(d, k, C.white, 1);
        if (near(v, 0.34, 0.03) && s > 0.24 && s < 0.56) set(d, k, C.red, Math.sin(s * 40) > 0 ? 0 : -0.5);
      } else {
        // The team emblem: a pin that has seen the ball.
        const w = v < 0.2 || v > 0.78 ? 0 : v < 0.34 ? 0.14 : v < 0.44 ? 0.1 : 0.12 + 0.16 * Math.sin(((v - 0.42) / 0.36) * Math.PI);
        if (Math.abs(s) < w) set(d, k, near(v, 0.38, 0.025) ? C.red : C.white);
        else if (Math.abs(s) < w + 0.06 && w) d.tone -= 1.6;
      }
    },
    collar: { color: C.red, deep: 3 },
  },
  coveralls: {
    top: C.cyan, legs: { color: C.cyan, wide: [6.9, 5.8, 5.3], paint: (d, k, s, c, v, i) => { if (v > 0.38 && v < 0.5 && c > 0.3) { d.tone -= 0.7; if (near(v, 0.385, 0.01)) d.tone -= 1; } if (Math.abs(s) > 0.97) d.tone -= 0.8; if (v > 0.95) d.tone -= 0.8; if (i === 1 && c < -0.2 && v > 0.02 && v < 0.2 && s < 0.5 && s > -0.3) set(d, k, C.red, (v * 90) % 2 < 1 ? 0 : -0.6); } },
    sleeve: { color: C.cyan, to: 0.9, wide: [4.9, 4.2, 3.9], cuff: '#3b8296' }, shoe: { kind: 'boot', color: C.black }, girth: 1.03,
    chest: (d, k, s, c, v) => {
      if (near(v, 0.86, 0.035)) { d.tone -= 1.4; if (c > 0 && near(s, 0, 0.1)) set(d, k, C.gray, 1.5); return; }
      if (c > 0) {
        if (near(s, 0, 0.05)) d.tone -= 1.5;
        if (s < -0.24 && s > -0.72 && near(v, 0.33, 0.05)) set(d, k, near(v, 0.33, 0.02) && s < -0.34 && s > -0.62 ? C.red : C.white);
        if (s > 0.26 && s < 0.72 && v > 0.28 && v < 0.48) { d.tone -= v < 0.31 ? 1.8 : 0.5; }
        if (near(s, 0.56, 0.05) && v > 0.2 && v < 0.3) set(d, k, C.gray, 2);
      } else if (Math.abs(s) < 0.6 && v > 0.24 && v < 0.44) set(d, k, near(v, 0.34, 0.035) && Math.abs(s) < 0.45 && Math.sin(s * 30) > -0.6 ? C.red : C.white);
      // Work has been done in these.
      if (cloud(s * 5 + 3, v * 7, 5) > 0.8) d.tone -= 1;
    },
    collar: { color: '#3b8296', deep: 2.6 },
  },
  letterman: {
    top: C.red, legs: { color: C.blue, wide: [6.4, 5, 4.2], paint: jeans }, shoe: { kind: 'sneaker', color: C.white, sole: C.chalk }, girth: 1.06,
    sleeve: { color: C.bone, to: 0.99, wide: [5.1, 4.6, 4.1], cuff: C.red, paint: (d, k, _s, _c, v) => { if (v > 0.93 && near(v, 0.96, 0.012)) set(d, k, C.bone); } },
    chest: (d, k, s, c, v) => {
      if (v > 0.88) { set(d, k, near(v, 0.93, 0.018) || near(v, 1, 0.018) ? C.bone : C.red, Math.sin(s * 40) > 0.2 ? 0 : -0.6); return; }
      if (c > 0) {
        if (v < 0.2 && Math.abs(s) < 0.3 * (1 - v / 0.22)) return set(d, k, C.white);
        if (near(s, 0, 0.05)) d.tone -= 1.5;
        if (near(s, -0.08, 0.05) && near((v * 6) % 1, 0.5, 0.16)) set(d, k, C.bone, 1);
        // D, for the Drive-In has no team, and D for that as well.
        if (letter('D', (s - 0.24) * 6.4, (v - 0.27) * 17)) set(d, k, C.bone, 0.6);
      } else {
        if (near(v, 0.24, 0.035) && Math.abs(s) < 0.62 && Math.sin(s * 34) > -0.5) set(d, k, C.bone);
        if (letter('8', (s * -1 + 0.4) * 8, (v - 0.36) * 15) || letter('3', (s * -1 - 0.04) * 8, (v - 0.36) * 15)) set(d, k, C.bone, 0.5);
      }
    },
    collar: { color: C.bone, deep: 1.6 },
  },
  tracksuit: {
    top: C.blue, legs: { color: C.blue, wide: [6.4, 5, 3.9], paint: (d, k, s, _c, v, i) => stripe(d, k, i ? -s : s, v) },
    sleeve: { color: C.blue, to: 1, wide: [4.8, 4.2, 3.4], cuff: C.cyan, paint: (d, k, s, _c, v, i) => stripe(d, k, i ? -s : s, v) }, shoe: { kind: 'sneaker', color: C.white, sole: C.cyan },
    chest: (d, k, s, c, v) => {
      const edge = 0.27 + 0.05 * (1 - Math.abs(s));
      if (v < edge) set(d, k, C.cyan); else if (v < edge + 0.05) set(d, k, C.white);
      if (c > 0 && near(s, 0, 0.05)) set(d, k, C.white, -0.8);
      if (v > 0.95) set(d, k, C.cyan, Math.sin(s * 40) > 0 ? 0 : -0.6);
    },
    collar: { color: C.cyan, deep: 1.8 },
  },
  overalls: {
    top: C.orange, legs: { color: C.blue, wide: [7, 6, 5.6], paint: (d, k, s, c, v, i) => { jeans(d, k, s, c, v); if (v > 0.9) { d.tone += 1; if (v < 0.915) d.tone -= 2.4; } if (i === 0 && c > 0.5 && near(v, 0.47, 0.045) && Math.abs(s) < 0.6) set(d, k, C.red, Math.sin(s * 20) * Math.sin(v * 200) > 0 ? 0.5 : -0.5); } },
    sleeve: { color: C.orange, to: 0.94, wide: [4.8, 4, 3.5], paint: (d, k, _s, _c, v) => { if ((v * 9) % 1 < 0.42) set(d, k, C.white); } }, shoe: { kind: 'boot', color: C.brown }, girth: 1.05,
    chest: (d, k, s, c, v) => {
      const bib = c > 0 ? (Math.abs(s) < 0.56 ? 0.3 : 0.62) : 0.58 - (Math.abs(s) < 0.3 ? 0.1 : 0);
      const strap = near(Math.abs(s), c > 0 ? 0.48 : 0.34, 0.11) && v < bib + 0.02;
      if (v > bib || strap) {
        set(d, k, C.blue);
        if (v < bib + 0.03 && !strap) d.tone += 1;
        if (c > 0 && near(Math.abs(s), 0.48, 0.09) && near(v, 0.35, 0.03)) set(d, k, C.gold, 1.5);
        if (c > 0 && Math.abs(s) < 0.34 && v > 0.48 && v < 0.68) { d.tone -= 0.8; if (v < 0.51 || Math.abs(s) > 0.28) d.tone += 1.7; }
        if (strap) d.tone += 0.4;
      } else if ((v * 7.5) % 1 < 0.44) set(d, k, C.white);
    },
  },
  plaid: {
    top: C.red, girth: 1.05, shoe: { kind: 'boot', color: C.brown },
    legs: { color: C.blue, wide: [6.4, 5, 4.4], paint: (d, k, s, c, v, i) => {
      jeans(d, k, s, c, v);
      // It came like that. It cost extra.
      if (i === 1 && c > 0.2 && near(v, 0.48, 0.045 * (1 - Math.abs(s) * 0.6))) { d.mat = 1; if (near(v, 0.48, 0.01)) set(d, k, C.white); }
    } },
    sleeve: { color: C.red, to: 0.96, wide: [5, 4.4, 3.9], cuff: '#a02c30', paint: (d, k, s, _c, v) => plaid(d, k, s * 1.4 + 0.3, v * 7) },
    hem: { color: C.red, drop: 9, flare: 2.6, folds: 3, paint: (d, k, s, c, v) => { if (c > 0 && Math.abs(s) < 0.36) d.gone = true; else plaid(d, k, s * 2.4, v * 2 + 0.3); } },
    chest: (d, k, s, c, v) => {
      if (c > 0 && Math.abs(s) < 0.4 - (v < 0.4 ? 0.05 : 0)) { set(d, k, C.white); if (Math.abs(s) > 0.3) d.tone -= 1.6; if ([-0.27, -0.06, 0.15].some((x) => letter('Z', (s - x) * 16, (v - 0.34) * 30))) set(d, k, C.slate); return; }
      plaid(d, k, s * 2.4, v * 5);
      if (c > 0 && Math.abs(s) < 0.47) d.tone -= 1;
    },
    collar: { color: '#a02c30', deep: 2.8 },
  },
  raincoat: {
    top: C.yellow, legs: { color: C.blue, wide: [6.2, 4.8, 4.2], paint: jeans }, sleeve: { color: C.yellow, to: 0.96, wide: [5.4, 5.2, 5] }, shoe: { kind: 'boot', color: C.red, sole: C.white }, girth: 1.14,
    hem: { color: C.yellow, drop: 21, flare: 5.5, folds: 2, paint: (d, k, s, c, v) => { rain(d, k, s, v + 1); if (c > 0) { if (near(s, 0.08, 0.035)) d.tone -= 1.8; if (near(v, 0.34, 0.03) && s > -0.14 && s < 0.28) set(d, k, C.ink); if (Math.abs(s) > 0.38 && Math.abs(s) < 0.76 && near(v, 0.18 - Math.abs(s) * 0.05, 0.05)) d.tone += near(v, 0.14 - Math.abs(s) * 0.05, 0.025) ? -1.8 : 0.5; } } },
    chest: (d, k, s, c, v) => {
      rain(d, k, s, v);
      if (c > 0) { if (near(s, 0.08, 0.04)) d.tone -= 1.8; if (v > 0.16 && near((v * 3.4) % 1, 0.7, 0.09) && s > -0.14 && s < 0.3) set(d, k, C.ink, near(s, 0.08, 0.05) ? 3 : 0); } else if (v < 0.34 && near(v, 0.34 - Math.abs(s) ** 3 * 0.2, 0.03)) d.tone -= 2;
    },
    collar: { color: '#d9a62a', deep: 3.4 },
    // A hood, down, where rain collects.
    more: (k) => { const { neck, chest } = k.b; k.lump(add(add(neck, chest.out, -6), chest.up, -3), [7.4, 4.4, 3.6], k.plain(C.yellow, 1.6, 4), PART.extra); },
  },
  scout: {
    top: C.khaki, legs: { color: C.green, to: 0.42, wide: [7, 6.6, 5.4], sock: { color: C.white, from: 0.66 } }, sleeve: { color: C.khaki, to: 0.44, wide: [5, 5, 4.6], cuff: '#98803f' }, shoe: { kind: 'boot', color: C.brown },
    chest: (d, k, s, c, v) => {
      if (near(v, 0.97, 0.045)) { set(d, k, C.brown); if (c > 0 && near(s, 0, 0.13)) set(d, k, C.gold, 1.4); return; }
      // A sash of badges, mostly for eating.
      const line = (v - 0.08) / 0.78;
      const at = c > 0 ? line * 1.7 - 0.85 : 0.85 - line * 1.7;
      if (near(s, at, 0.2)) {
        set(d, k, C.green);
        const n = Math.floor(line * 5);
        if (c > 0 && near(s, at, 0.1) && near((line * 5) % 1, 0.5, 0.3)) set(d, k, [C.gold, C.red, C.white, C.gold, C.red][((n % 5) + 5) % 5], 0.5);
        else if (Math.abs(s - at) > 0.14) d.tone -= 0.8;
      } else if (c > 0 && s > 0.28 && s < 0.72 && v > 0.28 && v < 0.46) { if (v < 0.33) d.tone += 0.7; if (near(v, 0.33, 0.012) || s > 0.68) d.tone -= 1.4; } else if (c > 0 && near(s, 0, 0.04)) d.tone -= 1;
    },
    more: (k) => {
      const { neck, chest } = k.b;
      const red = k.plain(C.red, 1.4, 9);
      const at = (s: number, u: number, o: number): V3 => add(add(add(neck, chest.side, s), chest.up, u), chest.out, o);
      // A neckerchief, rolled by somebody's own hands.
      for (const d of [-1, 1]) k.rope([at(0, 1, -5), at(d * 5.4, 0.6, -2.6), at(d * 5.6, -1.2, 2), at(d * 2.6, -5, 6), at(0, -7.4, 7)], [1.6, 1.8, 1.8, 1.5, 1.1], red, PART.extra);
      k.rope([at(0, 0, -5.4), at(0, -5, -7), at(0, -11, -7.2)], [6, 3.6, 0.4], red, PART.extra, 0.2, chest.out);
      for (const d of [-1, 1]) k.rope([at(0, -7.4, 7.2), at(d * 1.5, -11, 7.8), at(d * 2.4, -15, 7.4)], [0.9, 1.6, 0.5], red, PART.extra, 0.4, chest.out);
      k.lump(at(0, -7.6, 7.6), [1.3, 1.3, 1], k.plain(C.gold, 0), PART.extra);
    },
  },
  marching: {
    top: C.blue, glove: C.white, shoe: { kind: 'shoe', color: C.black },
    legs: { color: C.white, wide: [6.2, 4.8, 4.3], paint: (d, k, s, c, v, i) => { if (near(i ? -s : s, 0.97, 0.07)) set(d, k, C.gold, (v * 60) % 2 < 1 ? 0.4 : -0.3); else if (near(c, 1, 0.01)) d.tone += 0.8; } },
    sleeve: { color: C.blue, to: 0.97, wide: [4.6, 3.9, 3.3], cuff: C.gold, paint: (d, k, s, _c, v) => { if (near(v, 0.84 + Math.abs(s) * 0.05, 0.014)) set(d, k, C.gold); } },
    hem: { color: C.blue, drop: 5, flare: 1.4, stiff: true, paint: (d, k, s, c, v) => { if (v > 0.8) set(d, k, C.gold); else if (c > 0 && near(s, 0, 0.05)) d.tone -= 1; } },
    chest: (d, k, s, c, v) => {
      if (near(v, 0.93, 0.045)) { set(d, k, C.white); if (c > 0 && near(s, 0, 0.16)) set(d, k, C.gold, 1.2); return; }
      if (c > 0 && v > 0.12 && v < 0.84) {
        const row = (v * 8 + Math.cos(s * 2.3) * 0.5) % 1;
        if (Math.abs(s) < 0.64 && row < 0.36) set(d, k, C.gold, row < 0.16 ? 0.9 : -0.4);
        if (near(Math.abs(s), 0.66, 0.08) && near((v * 8 + 0.1) % 1, 0.3, 0.24)) set(d, k, C.gold, 2);
        if (near(s, 0, 0.045)) d.tone -= 1;
      }
      if (c < 0 && (near(Math.abs(s), 0.36, 0.045) || near(s, 0, 0.03))) set(d, k, near(s, 0, 0.03) ? C.blue : C.gold, near(s, 0, 0.03) ? -1.5 : 0);
    },
    collar: { color: C.gold, deep: 1.2 },
    more: (k) => {
      const { chest, arms } = k.b;
      for (const i of [0, 1] as const) {
        const d = i ? -1 : 1;
        const at = add(add(arms[i].a, chest.up, 3.4), chest.side, d * 1.2);
        const fringe: Cloth = (x, a, v) => { x.mat = k.mat(C.gold); x.tone += Math.floor(a * 26) % 2 ? 0.5 : -1; if (v > 0.9) x.tone -= 1; };
        // Shoulders that arrive before the band does.
        k.r.tube([{ at, side: mul(chest.side, 5.6), out: mul(chest.out, 4.6), v: 0 }, { at: add(at, chest.up, -5), side: mul(chest.side, 6), out: mul(chest.out, 5), v: 1 }], fringe, PART.extra);
        k.lump(at, [5.8, 1.5, 4.8], k.plain(C.gold, 0.5), PART.extra);
      }
    },
  },
  prom: {
    top: C.pink, legs: { color: C.pink, to: 0, sock: { color: C.white, from: 0.84 } }, sleeve: { color: C.pink, to: 0.24, wide: [6.4, 7, 5] }, shoe: { kind: 'sneaker', color: C.red, sole: C.white },
    hem: { color: C.pink, drop: 27, flare: 10, folds: 6, paint: (d, k, _s, _c, v, a) => { if (v > 0.93 - 0.03 * Math.abs(Math.sin(a * 38))) set(d, k, C.white); else if (near(v, 0.88, 0.016)) d.tone -= 0.8; } },
    chest: (d, k, s, c, v) => {
      // A neckline like the top of a heart.
      if (v < (c > 0 ? 0.13 + 0.05 * Math.cos(s * 4.6) * -1 : 0.1) + 0.02) { d.mat = 1; return; }
      if (v > 0.72 && v < 0.94) set(d, k, C.red, near(v, 0.83, 0.02) ? -1 : 0);
      else if (c > 0 && near(Math.abs(s), 0.42 - v * 0.2, 0.035)) d.tone -= 0.9;
    },
    more: (k) => {
      // The corsage was for somebody's wrist. It is where it is.
      for (const [s, v, hex] of [[0.44, 0.24, C.white], [0.6, 0.27, C.white], [0.5, 0.33, C.white], [0.52, 0.27, C.gold]] as const) k.lump(k.onChest(s, v, false, hex === C.gold ? 1.2 : 0.4), 1.4, k.plain(hex, 0), PART.extra);
      const { hips, chest } = k.b;
      const at = add(k.onChest(0, 0.84, true, 1), chest.out, -0.5);
      const red = k.plain(C.red, 2, 3);
      for (const d of [-1, 1]) {
        k.rope([at, add(add(at, hips.side, d * 4.5), hips.up, 2.4), add(add(at, hips.side, d * 9), hips.up, 1)], [1, 3.4, 2.4], red, PART.extra, 0.45, hips.out);
        k.rope([at, add(add(at, hips.side, d * 2.2), hips.up, -7), add(add(add(at, hips.side, d * 3.6), hips.up, -14), hips.out, -3.5 - k.drag)], [0.8, 1.7, 1.9], red, PART.extra, 0.3, hips.out);
      }
      k.lump(at, [1.8, 1.8, 1.4], red, PART.extra);
    },
  },
  hawaiian: {
    top: C.red, legs: { color: C.bone, to: 0.47, wide: [7.2, 6.8, 5.6], sock: { color: C.white, from: 0.74 } }, sleeve: { color: C.red, to: 0.48, wide: [5.4, 5.6, 5.4], paint: (d, k, s, _c, v) => bloom(d, k, s * 1.5 + 7, v * 7, 3, [C.yellow, C.green]) }, shoe: { kind: 'sandal', color: C.brown }, girth: 1.1,
    hem: { color: C.red, drop: 6.5, flare: 2.4, folds: 2, paint: (d, k, s, c, v) => { bloom(d, k, s * 2.1 + (c > 0 ? 4 : 11), v * 1.6 + 6, 3, [C.yellow, C.green, C.yellow]); if (c > 0 && near(s, 0, 0.05)) d.tone -= 1.5; } },
    chest: (d, k, s, c, v) => {
      if (c > 0 && v < 0.24 && Math.abs(s) < 0.34 * (1 - v / 0.25)) { d.mat = 1; return; }
      bloom(d, k, s * 2.1 + (c > 0 ? 4 : 11), v * 5.4, 3, [C.yellow, C.green, C.yellow]);
      if (c > 0 && near(s, 0, 0.05)) d.tone -= 1.5;
    },
    collar: { color: '#dd544a', deep: 3.2 },
  },
  skeleton: {
    top: C.ink, glove: C.ink, girth: 0.95, shoe: { kind: 'foot', color: C.ink, sole: C.black },
    legs: { color: C.ink, wide: [5.6, 4.3, 3.5], paint: (d, k, s, c, v) => bone(d, k, s, c, v) }, sleeve: { color: C.ink, to: 1, wide: [3.9, 3.2, 2.8], paint: (d, k, s, c, v) => bone(d, k, s, c, v) },
    chest: (d, k, s, c, v) => {
      if (near(s, 0, 0.1) && v > 0.08 && v < 0.86) return set(d, k, C.white, (v * 14) % 1 < 0.3 ? -1.6 : 0.4);
      const row = ((v - 0.14) * 9 + Math.abs(s) * (c > 0 ? 0.9 : -0.9) + 10) % 1;
      if (v > 0.14 && v < 0.64 && row < 0.5 && Math.abs(s) < 0.9) return set(d, k, C.white, row < 0.2 ? 0.6 : -0.3);
      if (near(v, 0.09, 0.025)) return set(d, k, C.white);
      if (v > 0.82 && v < 1.02 && Math.abs(s) > 0.12 && Math.abs(s) < 0.72 && !(near(Math.abs(s), 0.42, 0.12) && near(v, 0.93, 0.035))) set(d, k, C.white);
    },
  },
  mascot: {
    top: C.green, legs: { color: C.green, wide: [8.4, 7.4, 6.6], paint: scales }, sleeve: { color: C.green, to: 0.98, wide: [6.2, 5.6, 5], paint: scales }, shoe: { kind: 'boot', color: '#37743f', sole: C.brown }, glove: C.green, girth: 1.34,
    hem: { color: C.green, drop: 9, flare: -2, stiff: true, paint: (d, k, s, c, v) => { if (c > 0 && (s / 0.68) ** 2 + (v / 0.62) ** 2 < 1) set(d, k, '#ecd268', near(((v * 0.34 + s * s * 0.06 + 0.9) * 6.5) % 1, 0.5, 0.11) ? -1.3 : 0); else scales(d, k, s, c, v + 2); } },
    chest: (d, k, s, c, v) => {
      const belly = c > 0 && (s / 0.68) ** 2 + (Math.min(0, v - 0.68) / 0.55) ** 2 < 1;
      if (belly) { set(d, k, '#ecd268', near(((v + s * s * 0.06) * 6.5) % 1, 0.5, 0.11) ? -1.3 : 0); return; }
      scales(d, k, s, c, v);
      // A zipper everybody pretends not to see.
      if (c < 0 && near(s, 0.12, 0.045) && v < 0.85) set(d, k, C.gray, Math.sin(v * 130) > 0 ? 1.5 : -0.5);
    },
    more: (k) => {
      const { hips, chest } = k.b;
      const wag = Math.sin(k.t * 3) * 2 + k.drag;
      const tail: V3[] = [[0, 4, -4], [0, 1, -10], [wag * 0.3, -6, -17], [wag, -13, -24], [wag * 2, -17, -32]].map(([x, y, z]) => add(add(add(hips.at, hips.side, x), hips.up, y), hips.out, z));
      k.rope(tail, [7.5, 6.6, 5, 3.2, 1], (d, _a, v, s, c) => { d.mat = k.mat(C.green); scales(d, k, s, c, v * 2); }, PART.extra, 1, hips.up);
      const spike = (at: V3, up: V3, along: V3, r: number): void => k.r.tube([{ at, side: mul(along, r), out: mul(hips.side, r * 0.5), v: 0 }, { at: add(at, up, r * 1.5), side: mul(along, 0.05), out: mul(hips.side, 0.05), v: 1 }], k.plain(C.yellow, 0), PART.extra);
      for (let n = 0; n < 4; n++) spike(k.onChest(0, 0.16 + n * 0.22, true, -0.5), mul(chest.out, -1), chest.up, 3.2 - n * 0.2);
      for (const n of [1, 2, 3]) spike(add(tail[n], hips.up, [6, 4.4, 2.8][n - 1]), hips.up, mul(hips.out, -1), 2.8 - n * 0.5);
    },
  },
  karate: {
    top: C.white, legs: { color: C.white, to: 0.86, wide: [7, 6.2, 6.4] }, sleeve: { color: C.white, to: 0.8, wide: [5.2, 5.4, 5.8] }, shoe: { kind: 'bare', color: C.white },
    hem: { color: C.white, drop: 10, flare: 3, folds: 2, paint: (d, _k, s, c, v) => { if (c > 0 && near(s, 0.24 + v * 0.1, 0.04)) d.tone -= 2; } },
    chest: (d, k, s, c, v) => {
      if (near(v, 0.86, 0.045)) { set(d, k, C.ink, near(v, 0.83, 0.014) ? 1 : 0); return; }
      if (c > 0) {
        const edge = -0.44 + v * 0.95;
        if (v < 0.42 && s > edge && s < 0.44 - v * 0.95) { d.mat = 1; return; }
        if (near(s, edge, 0.1) || (v < 0.46 && near(s, 0.44 - v * 0.95, 0.1))) d.tone += near(s, edge + 0.05, 0.04) ? -1.6 : 0.8;
      }
      // Creases from being folded, correctly, every night.
      if (near(s, c > 0 ? -0.6 : 0.5, 0.03)) d.tone -= 0.8;
    },
    more: (k) => {
      const { hips } = k.b;
      const at = k.onChest(0.05, 0.87, false, 1.2);
      const belt = k.plain(C.ink, 1, 2);
      k.lump(at, [2, 1.6, 1.3], belt, PART.extra, hips);
      for (const [d, long] of [[-1, 12], [1, 10.5]]) k.rope([at, add(add(at, hips.side, d * 1.6), [0, -1, 0.2], long * 0.5), add(add(at, hips.side, d * 2.8 + k.drag * 0.4), [0, -1, 0.1], long)], [1, 1.2, 1.3], belt, PART.extra, 0.3, hips.out);
    },
  },
  hotdog: {
    top: C.bun, legs: { color: C.black, wide: [5.8, 4.2, 3.2] }, sleeve: { color: C.bun, to: 0 }, shoe: { kind: 'sneaker', color: C.white, sole: C.chalk }, girth: 1.42,
    hem: { color: C.bun, drop: 16, flare: 1.6, stiff: true, paint: (d, k, s, c, v) => dog(d, k, s, c, 1 + v * 0.5) },
    chest: (d, k, s, c, v) => dog(d, k, s, c, v),
  },

  // ---- Only for people who work here ----

  manager: {
    top: C.white, legs: { color: '#3b3f7c', wide: [7, 5.6, 4.9], paint: (d, _k, _s, c) => { if (near(c, 1, 0.012)) d.tone += 1; } }, sleeve: { color: C.white, to: 0.48, wide: [5, 5, 4.7], cuff: C.chalk }, shoe: { kind: 'shoe', color: C.black }, girth: 1.3,
    chest: (d, k, s, c, v) => {
      if (v > 0.92 && v < 1.02) { set(d, k, C.ink); if (c > 0 && near(s, 0, 0.14)) set(d, k, C.gold, 1.4); return; }
      if (v >= 1.02) return set(d, k, '#3b3f7c');
      if (c <= 0) { if (near(v, 0.16, 0.014)) d.tone -= 1; return; }
      const tie = v < 0.12 ? 0.11 : 0.1 + v * 0.14;
      if (v < 0.78 && Math.abs(s) < (v > 0.66 ? tie * (0.78 - v) * 8 : tie)) return set(d, k, (v * 6 + s * 1.4 + 10) % 1 < 0.24 ? C.gold : C.red, v < 0.1 ? -0.8 : 0);
      if (near(s, 0, 0.04)) d.tone -= 1;
      if (s > 0.36 && s < 0.78 && near(v, 0.33, 0.035)) return set(d, k, near(v, 0.33, 0.012) ? C.gold : C.ink);
      if (s < -0.34 && s > -0.72 && v > 0.29 && v < 0.46) { d.tone -= v < 0.315 ? 2 : 0.6; }
      for (const [x, hex] of [[-0.62, C.blue], [-0.53, C.red], [-0.44, C.ink]] as const) if (near(s, x, 0.035) && v > 0.21 && v < 0.31) set(d, k, hex, 0.5);
    },
    collar: { color: C.white, deep: 2.8 },
  },
  counter: {
    top: C.cyan, legs: { color: C.black, wide: [6, 4.8, 4] }, sleeve: { color: C.cyan, to: 0.46, wide: [5, 5, 4.6], cuff: C.white, paint: (d, k, s, _c, _v) => { if (Math.sin(s * 9) > 0.55) set(d, k, C.white); } }, shoe: { kind: 'shoe', color: C.black },
    chest: (d, k, s, c, v) => {
      if (c > 0 && v > 0.2 && Math.abs(s) < (v < 0.55 ? 0.56 : 0.56 + (v - 0.55) * 0.9)) {
        set(d, k, C.white);
        if (near(s, 0, 0.26) && near(v, 0.38, 0.05)) set(d, k, near(v, 0.38, 0.018) && Math.abs(s) < 0.18 ? C.white : C.red);
        if (Math.hypot((s - 0.42) * 9, (v - 0.72) * 24) < 1.6) set(d, k, C.gold, -0.4);
        return;
      }
      if (c > 0 && v <= 0.2 && near(Math.abs(s), 0.5, 0.1)) return set(d, k, C.white);
      if (Math.sin(s * 15 + (c > 0 ? 0 : 1)) > 0.55) set(d, k, C.white);
    },
    collar: { color: C.white, deep: 2.6 },
  },
  cardigan: {
    top: '#a04f94', legs: { color: C.slate, wide: [6.4, 5, 4.2] }, sleeve: { color: '#a04f94', to: 0.96, wide: [4.8, 4.2, 3.7], cuff: C.lilac, paint: knit }, shoe: { kind: 'shoe', color: C.brown },
    chest: (d, k, s, c, v) => {
      if (c > 0 && Math.abs(s) < (v < 0.5 ? 0.44 - v * 0.4 : 0.24)) { set(d, k, C.white); if (v < 0.13 && near(v, 0.09, 0.025) && Math.sin(s * 40) > 0) set(d, k, C.chalk, 2); return; }
      if (c > 0 && Math.abs(s) < (v < 0.5 ? 0.54 - v * 0.4 : 0.34)) return set(d, k, C.lilac, (v * 9) % 1 < 0.2 ? 2 : 0);
      knit(d, k, s, c, v * 3);
    },
  },

  // ---- What people wear to Dredge Hill ----

  pajamas: {
    top: C.cyan, legs: { color: C.cyan, wide: [7, 6, 5.8], paint: (d, k, s, _c, v) => { stripes(d, k, s * 2.6); if (v > 0.95) d.tone -= 0.8; } }, sleeve: { color: C.cyan, to: 0.97, wide: [5, 4.9, 4.8], cuff: C.cyan, paint: (d, k, s) => stripes(d, k, s * 1.9) }, shoe: { kind: 'foot', color: C.pink, sole: '#a84a74' }, girth: 1.08,
    hem: { color: C.cyan, drop: 7, flare: 1.8, folds: 2, paint: (d, k, s, c, v) => { stripes(d, k, s * 4.2); if (c > 0 && near(s, 0, 0.05)) d.tone -= 1.6; if (v > 0.9) d.tone -= 0.6; } },
    chest: (d, k, s, c, v) => {
      if (c > 0 && v < 0.22 && Math.abs(s) < 0.3 * (1 - v / 0.23)) { d.mat = 1; return; }
      stripes(d, k, s * 4.2);
      if (c <= 0) return;
      if (near(s, 0, 0.05)) d.tone -= 1.5;
      if (near(s, 0.1, 0.055) && near((v * 4) % 1, 0.5, 0.11) && v > 0.24) set(d, k, C.ink, 1);
      // A pocket, for a tissue.
      if (s > 0.3 && s < 0.72 && v > 0.3 && v < 0.48) { if (v < 0.32 || s > 0.69 || s < 0.33 || v > 0.465) d.tone -= 1.5; else d.tone += 0.4; }
    },
    collar: { color: C.cyan, deep: 3.2 },
    // Slippers, with the kind of fluff that gathers a house.
    more: (k) => { for (const i of [0, 1] as const) { const f = k.b.feet[i]; k.lump(add(add(f.at, f.out, 5), f.up, -0.6), [3.2, 2.4, 2.6], (d, a, v) => { d.mat = k.mat('#f4a8c4'); d.tone += (chance(Math.floor(a * 20), Math.floor(v * 9), i) - 0.4) * 2; }, PART.shoe[i], f); } },
  },
  cape: {
    top: C.white, legs: { color: C.black, wide: [6, 4.8, 4.1], paint: (d, _k, _s, c) => { if (near(c, 1, 0.012)) d.tone += 1; } }, sleeve: { color: C.white, to: 0.97, wide: [4.5, 4, 3.5], cuff: C.chalk }, shoe: { kind: 'shoe', color: C.black },
    chest: (d, k, s, c, v) => {
      if (near(v, 0.92, 0.06)) { set(d, k, C.red, Math.sin(v * 130) > 0 ? 0.3 : -0.8); return; }
      if (v > 0.98) return set(d, k, C.black);
      if (c > 0) { if (near(s, 0, 0.045)) d.tone -= 1; if (Math.abs(s) < 0.3 && Math.sin(s * 42) > 0.55) d.tone -= 0.8; if (near(s, 0, 0.055) && near((v * 5) % 1, 0.5, 0.13) && v > 0.25) set(d, k, C.ink); }
    },
    collar: { color: C.white, deep: 2.4 },
    more: (k) => {
      const { neck, chest, head } = k.b;
      const [out, lining] = [k.mat('#37325a'), k.mat('#b02a36')];
      // Sewn around the collar and over the shoulders. From there it hangs by itself.
      const sew = (round: number, high: number, wide: number, deep: number) => Array.from({ length: ACROSS }, (_, i) => {
        const a = ((i / (ACROSS - 1)) * 2 - 1) * round * Math.PI;
        return add(add(add(add(neck, chest.up, high), chest.out, -2), chest.side, Math.sin(a) * wide), chest.out, -Math.cos(a) * deep);
      });
      k.cape([sew(0.82, 4, 7, 6), sew(0.62, -0.5, 16, 8.6)], { long: 60, top: 52, hem: 84 }, (d, a, v) => {
        d.mat = d.inside || Math.abs(a) > 0.965 ? lining : out;
        d.tone += Math.sin(a * 21) * 0.5 * Math.min(1, v * 3) + (d.inside ? 1.3 : 0) + (v > 0.975 ? -1 : 0);
      });
      // A collar that stands up for him, or for her, or for whoever it is.
      const top = mixed(neck, head.at, 0.5);
      const up = (r: number, h: number, v: number) => ({ at: add(add(mixed(neck, top, v), chest.up, h), chest.out, -2.4), side: mul(chest.side, r), out: mul(chest.out, r * 0.86), v });
      for (const inside of [false, true]) k.r.tube([up(8, 3, 0), up(11, 8, 0.5), up(14, 14, 1)].map((r) => (inside ? { ...r, side: mul(r.side, 0.93), out: mul(r.out, 0.93) } : r)), (d, _a, v, s, c) => { if (c > 0.2 - v * 0.3 || v > 0.72 + 0.28 * Math.abs(s)) { d.gone = true; return; } d.mat = inside ? lining : out; if (inside) d.tone += 0.6; }, PART.extra);
      const at = k.onChest(0, 0.15, false, 2);
      const red = k.plain(C.red, 1);
      for (const d of [-1, 1]) k.rope([at, add(at, chest.side, d * 3), add(at, chest.side, d * 5.6)], [0.8, 2, 2.6], red, PART.extra, 0.5, chest.out);
      k.lump(at, [1.2, 1.4, 1], red, PART.extra);
    },
  },
  velvet: {
    top: '#4c4a70', legs: { color: C.white, wide: [5.6, 4.2, 3.2] }, sleeve: { color: '#4c4a70', to: 0.97, wide: [5.4, 4.4, 4], paint: (d, k, _s, _c, v) => { if (v > 0.84) { set(d, k, C.bone, Math.sin(v * 150) > 0 ? 0.5 : -0.7); } } }, shoe: { kind: 'shoe', color: C.black },
    hem: { color: '#4c4a70', drop: 24, flare: 8.5, folds: 6, paint: (d, k, _s, _c, v, a) => { const lace = 0.86 - 0.02 * Math.abs(Math.sin(a * 44)); if (v > lace) { set(d, k, C.bone, Math.sin(a * 190) > 0.5 ? -1 : 0.4); } else if (near(v, 0.76, 0.02)) set(d, k, C.black); else if (chance(Math.floor(a * 60), Math.floor(v * 9), 4) > 0.9) d.tone += 0.9; } },
    chest: (d, k, s, c, v) => {
      if (near(v, 0.86, 0.065)) return set(d, k, C.black, near(v, 0.82, 0.02) ? 1 : 0);
      if (c > 0 && near(Math.abs(s), 0.3 - v * 0.14, 0.03) && v > 0.2) d.tone -= 1.3;
      if (c > 0 && near(s, 0, 0.05) && near((v * 7) % 1, 0.5, 0.17) && v > 0.24 && v < 0.78) set(d, k, C.bone, 0.5);
    },
    more: (k) => {
      const { neck, chest, hips } = k.b;
      const lace = (r: number, h: number, v: number) => ({ at: add(add(neck, chest.up, h), chest.out, -0.4), side: mul(chest.side, r * 1.16), out: mul(chest.out, r), v });
      k.r.tube([lace(4.6, 4.6, 0), lace(7.4, 3, 0.4), lace(10.4, -1.6, 0.8), lace(11, -4.6, 1)], (d, a, v) => { if (v > 0.9 && Math.sin(a * 75) < -0.3) { d.gone = true; return; } d.mat = k.mat(C.bone); d.tone += v > 0.8 ? (Math.sin(a * 150) > 0 ? 0.4 : -0.9) : 0.6; }, PART.extra);
      k.lump(k.onChest(0, 0.2, false, 2.6), [1.7, 2.1, 0.9], k.plain(C.red, 0), PART.extra);
      // Tied behind, by somebody else.
      const at = add(k.onChest(0, 0.86, true, 1), chest.out, -0.5);
      const band = k.plain(C.black, 2, 3);
      for (const d of [-1, 1]) { k.rope([at, add(add(at, hips.side, d * 4.6), hips.up, 2.6), add(add(at, hips.side, d * 8.4), hips.up, 0.6)], [1, 3.2, 2.2], band, PART.extra, 0.45, hips.out); k.rope([at, add(add(at, hips.side, d * 2.4), hips.up, -8), add(add(add(at, hips.side, d * 3.8), hips.up, -15), hips.out, -3.5 - k.drag)], [0.8, 1.6, 1.8], band, PART.extra, 0.3, hips.out); }
    },
  },
  trenchcoat: {
    top: C.khaki, legs: { color: C.slate, wide: [6.4, 5, 4.4] }, sleeve: { color: C.khaki, to: 1.02, wide: [6.2, 6, 5.8], paint: (d, k, _s, _c, v) => { if (near(v, 0.86, 0.022)) set(d, k, C.brown); else if (v > 0.95) d.tone -= 0.7; } }, shoe: { kind: 'shoe', color: C.black }, girth: 1.2,
    hem: { color: C.khaki, drop: 31, flare: 7, folds: 3, paint: (d, k, s, c, v) => { if (c > 0) { if (near(s, 0.16 + v * 0.05, 0.035)) d.tone -= 2; if (near(Math.abs(s), 0.58, 0.16) && near(v, 0.24, 0.05)) d.tone += near(v, 0.22, 0.02) ? -1.7 : 0.6; if (near(s, -0.1, 0.05) && near(v, 0.2, 0.04)) set(d, k, C.brown); } else if (near(s, 0, 0.03) && v > 0.3) d.tone -= 2; if (v > 0.97) d.tone -= 0.8; } },
    chest: (d, k, s, c, v) => {
      if (near(v, 0.86, 0.05)) { set(d, k, C.brown, near(v, 0.82, 0.015) ? 1 : 0); if (c > 0 && near(s, 0.08, 0.15) && !near(s, 0.08, 0.07)) set(d, k, C.gold, 1); return; }
      if (c > 0) {
        const open = 0.3 * (1 - v / 0.56);
        const lapel = open + 0.4 * Math.min(1, (0.7 - v) * 2.4);
        if (v < 0.56 && Math.abs(s) < open) return set(d, k, C.ink);
        if (v < 0.66 && Math.abs(s) < lapel) { d.tone += 0.9; if (Math.abs(s) > lapel - 0.09) d.tone -= 2.8; }
        if (near(s, 0.16, 0.035) && v > 0.56) d.tone -= 1.8;
        for (const x of [-0.16, 0.42]) if (near(s, x, 0.055) && (near(v, 0.58, 0.028) || near(v, 0.73, 0.028))) set(d, k, C.brown, 0.8);
      } else if (v < 0.36 && near(v, 0.36 - Math.abs(s) ** 3 * 0.2, 0.03)) d.tone -= 2;
    },
    collar: { color: C.khaki, deep: 4 },
    more: (k) => { const { arms, chest } = k.b; for (const i of [0, 1] as const) { const d = i ? -1 : 1; k.lump(add(add(arms[i].a, chest.up, 5), chest.side, -d * 2.4), [4, 0.9, 2], k.plain('#98803f', 0.3), PART.extra); } },
  },
  suit: {
    top: C.slate, legs: { color: C.slate, wide: [6.6, 5.4, 4.9], paint: (d, _k, _s, c, v) => { if (near(c, 1, 0.012)) d.tone += 1; if (v > 0.96) d.tone -= 0.6; } }, sleeve: { color: C.slate, to: 0.92, wide: [5, 4.5, 4.1], paint: (d, k, s, c, v) => { if (v > 0.86 && v < 0.9 && c < 0 && near(s, 0.3, 0.14)) set(d, k, C.ink, 1.4); } }, shoe: { kind: 'shoe', color: C.black }, girth: 1.06,
    hem: { color: C.slate, drop: 8, flare: 1.4, stiff: true, paint: (d, _k, s, c, v) => { if (c > 0) { if (near(s, 0.05 - v * 0.14, 0.045)) d.tone -= 2; if (near(Math.abs(s), 0.58, 0.17) && near(v, 0.2, 0.07)) d.tone += near(v, 0.15, 0.03) ? -1.6 : 0.6; } else if (near(s, 0, 0.03)) d.tone -= 2; } },
    chest: (d, k, s, c, v) => {
      if (c <= 0) { if (near(s, 0, 0.025)) d.tone -= 1; return; }
      const open = 0.5 * (1 - v / 0.78);
      if (v < 0.78 && Math.abs(s) < open) { set(d, k, C.white, Math.abs(s) > open - 0.07 ? -1.6 : 0); if (Math.abs(s) < 0.1 + v * 0.06) set(d, k, C.ink, v < 0.1 ? 1 : 0); return; }
      const lapel = open + 0.26 * Math.min(1, (0.84 - v) * 2.6);
      if (v < 0.82 && Math.abs(s) < lapel) { d.tone += 0.8; if (Math.abs(s) > lapel - 0.07 || (near(v, 0.36, 0.02) && Math.abs(s) > open + 0.1)) d.tone -= 2.4; }
      if (near(s, 0.04, 0.04) && v > 0.78) d.tone -= 1.8;
      for (const y of [0.86]) if (near(s, -0.03, 0.055) && near(v, y, 0.028)) set(d, k, C.ink, 1);
      if (near(s, 0.64, 0.13) && near(v, 0.4, 0.035)) set(d, k, C.white, 0.6); else if (near(s, 0.64, 0.16) && near(v, 0.45, 0.016)) d.tone -= 1.5;
    },
    collar: { color: C.white, deep: 1.8 },
  },

  // ---- Only for people who live there ----

  apron: {
    top: C.purple, legs: { color: C.ink, wide: [5.6, 4.4, 3.4] }, sleeve: { color: C.purple, to: 0.97, wide: [6.2, 5, 4], cuff: C.chalk }, shoe: { kind: 'shoe', color: C.black }, girth: 1.14,
    hem: { color: C.purple, drop: 37, flare: 9, folds: 5, paint: (d, k, s, c, v) => { if (c > 0.05 && Math.abs(s) < 0.56 && v < 0.86) { set(d, k, C.white, 0.4); if (Math.abs(s) > 0.5 || v > 0.82) d.tone -= 1.2; if (near(s, -0.24, 0.16) && near(v, 0.3, 0.09)) { d.tone += near(v, 0.22, 0.014) ? -2 : near(Math.abs(s + 0.24), 0.155, 0.02) ? -1.2 : 0; } if (Math.hypot((s - 0.2) * 9, (v - 0.55) * 8) < 0.8) set(d, k, '#a8683c', 1.6); } else if (v > 0.96) d.tone -= 1; else if (near(v, 0.9, 0.02)) set(d, k, C.lilac, -0.6); } },
    chest: (d, k, s, c, v) => {
      if (near(v, 0.86, 0.05)) return set(d, k, C.white, Math.sin(s * 30) > 0.4 ? -1 : 0);
      if (c > 0 && v > 0.2 && Math.abs(s) < 0.46 + v * 0.1) { set(d, k, C.white, 0.2); if (v < 0.24 || Math.abs(s) > 0.41 + v * 0.1) d.tone -= 1.1; return; }
      if (near(Math.abs(s), c > 0 ? 0.46 : 0.4, 0.08) && v <= 0.86) return set(d, k, C.white);
      if (chance(Math.floor(s * 9 + 20), Math.floor(v * 11), 5) > 0.8) set(d, k, C.lilac, -0.4);
    },
    collar: { color: C.chalk, deep: 3 },
    more: (k) => {
      k.lump(k.onChest(0, 0.16, false, 1.4), [1.7, 1.7, 0.9], k.plain(C.red, 0), PART.extra);
      const { hips, chest } = k.b;
      const at = add(k.onChest(0, 0.86, true, 1), chest.out, -0.5);
      const w = k.plain(C.white, 1.6, 3);
      for (const d of [-1, 1]) { k.rope([at, add(add(at, hips.side, d * 4), hips.up, 2.4), add(add(at, hips.side, d * 7), hips.up, 0)], [0.8, 2.6, 1.8], w, PART.extra, 0.4, hips.out); k.rope([at, add(add(at, hips.side, d * 2), hips.up, -10), add(add(add(at, hips.side, d * 3), hips.up, -19), hips.out, -3 - k.drag)], [0.7, 1.3, 1.5], w, PART.extra, 0.3, hips.out); }
    },
  },
  jumper: {
    top: '#3f7a46', legs: { color: C.brown, wide: [6.6, 5.2, 4.6] }, sleeve: { color: '#3f7a46', to: 0.97, wide: [5.6, 5, 4.5], cuff: '#2c5c3c', paint: (d, k, s, c, v) => { cable(d, k, s, c, v * 2); if (c < -0.1 && near(v, 0.5, 0.07) && Math.abs(s) < 0.7) set(d, k, '#8a5a34', 0.4); } }, shoe: { kind: 'shoe', color: C.brown }, girth: 1.22,
    chest: (d, k, s, c, v) => {
      if (v > 0.94) return set(d, k, '#2c5c3c', Math.sin(s * 44) > 0 ? 0.4 : -0.7);
      if (c > 0 && v < 0.44 && Math.abs(s) < 0.4 * (1 - v / 0.46)) { set(d, k, C.white); if (near(s, 0, 0.06)) set(d, k, '#8c2c38', 0.5); return; }
      if (c > 0 && v < 0.5 && Math.abs(s) < 0.4 * (1 - v / 0.46) + 0.12) return set(d, k, '#2c5c3c', 0.5);
      cable(d, k, s, c, v);
    },
    collar: { color: C.white, deep: 2.6 },
  },
  bells: {
    top: C.cyan, legs: { color: '#3a5a9c', to: 0.95, wide: [7.4, 6.2, 5.4], paint: (d, k, s, c, v, i) => { jeans(d, k, s, c, v); if (i === 0 && c > 0.3 && near(v, 0.5, 0.05) && Math.abs(s) < 0.6) set(d, k, C.orange, Math.sin(s * 20) > 0 ? 0.4 : -0.4); } }, sleeve: { color: C.cyan, to: 0.92, wide: [5.4, 5.2, 4.8], cuff: C.yellow, paint: (d, k, _s, _c, v) => { if ((v * 7) % 1 < 0.34) set(d, k, C.yellow); } }, shoe: { kind: 'sneaker', color: C.red, sole: C.white }, girth: 1.08,
    chest: (d, k, s, c, v) => {
      if (near(Math.abs(s), c > 0 ? 0.42 : 0.42 - v * 0.36, 0.11)) { set(d, k, C.red, 0.3); if (c > 0 && near(v, 0.8, 0.03)) set(d, k, C.gold, 1.4); return; }
      if (v > 0.93) return set(d, k, v > 0.99 ? '#3a5a9c' : C.cyan, Math.sin(s * 44) > 0 ? 0 : -0.7);
      if ((v * 5.4) % 1 < 0.34) set(d, k, C.yellow); if (c > 0 && near(s, 0, 0.3)) d.tone += Math.sin(s * 40 + v * 30) > 0.5 ? -0.6 : 0;
    },
    collar: { color: C.white, deep: 2.6 },
    more: (k) => {
      const { chest } = k.b;
      const gold = k.plain(C.gold, 0);
      // A bell for every shoulder strap, and one spare.
      for (const [s, v] of [[0.42, 0.34], [-0.42, 0.34], [0.42, 0.56], [-0.42, 0.56], [0.42, 0.78]] as const) { const at = k.onChest(s, v, false, 2.2); const swing = Math.sin(k.t * 9 + s * 5 + v * 9) * 0.3 - k.drag * 0.4; k.r.tube([{ at, side: mul(chest.side, 0.6), out: mul(chest.out, 0.6), v: 0 }, { at: add(add(at, chest.up, -1.6), chest.side, swing), side: mul(chest.side, 1.9), out: mul(chest.out, 1.9), v: 0.6 }, { at: add(add(at, chest.up, -3.6), chest.side, swing * 2), side: mul(chest.side, 2.7), out: mul(chest.out, 2.7), v: 1 }], (d, a, x, y, z) => { gold(d, a, x, y, z); d.tone += x > 0.85 ? -1.4 : y > 0.1 ? 1 : 0; }, PART.extra); }
      const at = k.onChest(0, 0.14, false, 2.2);
      const red = k.plain(C.red, 1);
      for (const d of [-1, 1]) k.rope([at, add(at, chest.side, d * 3.4), add(at, chest.side, d * 6)], [0.9, 2.2, 3], red, PART.extra, 0.5, chest.out);
      k.lump(at, [1.3, 1.5, 1], k.plain(C.gold, 0), PART.extra);
    },
  },

  ...ashore,
  ...abbey,
};

function jeans(d: Dab, _k: Kit, s: number, c: number, v: number): void {
  if (Math.abs(s) > 0.975) d.tone -= 1;
  // Worn pale where knees are.
  if (c > 0.35 && v > 0.1 && v < 0.62) d.tone += 0.5;
  if (v > 0.965) d.tone += 0.9;
}
function stripe(d: Dab, k: Kit, s: number, _v: number): void { if (s > 0.2 && Math.abs(Math.acos(Math.min(1, s)) - 0.05) < 0.5 && (Math.abs(Math.acos(Math.min(1, s)) - 0.05) > 0.16)) set(d, k, C.white); }
function rain(d: Dab, _k: Kit, s: number, v: number): void { if (chance(Math.floor(s * 11), Math.floor(v * 24), 3) > 0.965) d.tone += 2.4; }
function bone(d: Dab, k: Kit, s: number, c: number, v: number): void {
  const t = (v * 2) % 1;
  const w = near(v, 0.5, 0.045) ? 0.5 : t < 0.1 || t > 0.9 ? 0 : t < 0.2 || t > 0.8 ? 0.55 : 0.3;
  if (Math.abs(s) < w || Math.abs(c) < w * 0.7) set(d, k, C.white);
}
function scales(d: Dab, _k: Kit, s: number, _c: number, v: number): void {
  const [x, y] = [s * 4 + (Math.floor(v * 16) % 2) * 0.5, v * 16];
  if (chance(Math.floor(x), Math.floor(y), 7) > 0.8) d.tone -= 1.1;
}
function dog(d: Dab, k: Kit, s: number, c: number, v: number): void {
  if (c < 0) { if (near(s, 0, 0.07)) d.tone -= 2; if (chance(Math.floor(s * 12), Math.floor(v * 24), 2) > 0.94) d.tone += 1.6; return; }
  if (Math.abs(s) < 0.56) {
    set(d, k, C.red, Math.abs(s) > 0.47 ? -1.4 : 0);
    const wave = Math.sin(v * 24) * 0.24;
    if (near(s, wave, 0.12)) set(d, k, C.yellow, near(s, wave - 0.04, 0.05) ? 1 : 0); else if (near(s, wave + 0.06, 0.13)) d.tone -= 1.2;
  } else if (Math.abs(s) < 0.66) d.tone -= 1.4; else if (Math.abs(s) < 0.76) d.tone += 1.2;
}
function stripes(d: Dab, k: Kit, x: number): void { const u = ((x % 1) + 1) % 1; if (u > 0.5) set(d, k, C.white); if (near(u, 0.5, 0.06)) d.tone -= 0.6; }
function cable(d: Dab, _k: Kit, s: number, _c: number, v: number): void { const u = ((s * 3.2 + 9) % 1) - 0.5; d.tone += near(Math.abs(u), 0.24 + Math.sin(v * 26) * 0.1, 0.07) ? 1 : Math.abs(u) < 0.3 ? -0.3 : Math.sin(v * 60) > 0.3 ? -0.8 : 0; }
function knit(d: Dab, _k: Kit, s: number, _c: number, _v: number): void { if (Math.sin(s * 22) > 0.5) d.tone -= 0.7; }

// ---- Getting dressed ----

const SLEEVE = [4.5, 3.9, 3.4] as const;
const TROUSER = [6.5, 5.1, 4.4] as const;

/** Brings a hand to where something is being carried, and the elbow along with it. */
function hold(k: Kit, i: 0 | 1, [x, y, z]: V3): void {
  const { chest, neck, arms, hands } = k.b;
  const arm = arms[i];
  const [upper, fore] = [Math.hypot(...sub(arm.b, arm.a)), Math.hypot(...sub(arm.c, arm.b))];
  const to = add(add(add(neck, chest.side, x), chest.up, y), chest.out, z);
  const far = Math.min(upper + fore - 0.5, Math.hypot(...sub(to, arm.a)));
  const dir = unit(sub(to, arm.a));
  const cos = (upper ** 2 + far ** 2 - fore ** 2) / (2 * upper * far);
  const sag = square(add([0, -1, 0], chest.side, i ? -0.5 : 0.5), dir);
  const b = add(arm.a, unit(add(mul(dir, cos), sag, Math.sqrt(Math.max(0, 1 - cos * cos)))), upper);
  const c = add(arm.a, dir, far);
  arms[i] = { a: arm.a, b, c, hint: unit(add(mul(chest.out, -0.5), sag)) };
  const up = unit(sub(c, b));
  const out = square(chest.up, up);
  hands[i] = { at: c, side: cross(up, out), up, out };
  k.b.thumbs[i] = unit(add(out, up, 0.9));
}

/** Everything below the neck. Material 1 is skin. */
export function dress(k: Kit, wear: Wear): void {
  const { b } = k;
  const skin = k.plain(1, 0);
  k.girth = wear.girth ?? 1;
  wear.holds?.forEach((to, i) => { if (to) hold(k, i as 0 | 1, to); });
  for (const i of [0, 1] as const) {
    // Legs, and what's on them.
    const leg = b.legs[i];
    const { color, from = 0, to = 1, wide = TROUSER, sock, paint } = wear.legs;
    if (to < 1 || wear.shoe.kind === 'bare') k.limb(leg, 0, 1, LEG, skin, PART.leg[i]);
    if (sock) { const m = k.plain(sock.color, 0.4); k.limb(leg, sock.from, 1, (t) => LEG(t) + 0.5, (d, a, v, s, c) => { m(d, a, v, s, c); if (near(v, sock.from + 0.03, 0.012)) set(d, k, C.red); if (v < sock.from + 0.06) d.tone += Math.sin(a * 60) > 0 ? 0 : -0.5; }, PART.leg[i], 'end'); }
    if (to > 0) {
      const m = k.plain(color, 1, i + 3);
      k.limb(leg, from, to === 1 ? 1.01 : to, taper(wide[0] * 0.84, wide[1], wide[2]), (d, a, v, s, c) => { m(d, a, v, s, c); paint?.(d, k, s, c, v, i); }, PART.leg[i]);
    }
    foot(k, i, wear.shoe);

    const arm = b.arms[i];
    const { color: dye, to: end, wide: full = SLEEVE, cuff, paint: print } = wear.sleeve;
    if (end < 0.97) k.limb(arm, 0, 1, ARM, skin, PART.arm[i]);
    k.hand(i, wear.glove ? k.plain(wear.glove, 0) : skin, wear.glove ? 1.08 : 1);
    if (end > 0) {
      const m = k.plain(dye, 1, i + 8);
      k.limb(arm, 0, end, taper(...full), (d, a, v, s, c) => { m(d, a, v, s, c); print?.(d, k, s, c, v, i); if (cuff && v > end - 0.07) { set(d, k, cuff); if (v < end - 0.055) d.tone -= 1.4; } }, PART.arm[i]);
    }
  }
  // Trousers have a seat, whatever the shirt does.
  const legs = wear.legs.to === 0 ? wear.hem!.color : wear.legs.color;
  const [top, seat] = [k.plain(wear.top, 1.1, 2), k.plain(legs, 0.6, 5)];
  k.torso((d, a, v, s, c) => {
    if (v > 1.03 && wear.top !== legs) return seat(d, a, v, s, c);
    top(d, a, v, s, c);
    wear.chest?.(d, k, s, c, v, a);
  }, 0.0);
  if (wear.hem) {
    const { color, drop, flare, stiff, folds, paint } = wear.hem;
    const m = k.plain(color, 0.8, 6);
    k.skirt(drop, flare, (d, a, v, s, c) => { m(d, a, v, s, c); paint?.(d, k, s, c, v, a); }, { stiff, folds, grow: 1.1 });
  }
  // A neck, and a collar around it.
  const { neck, head, chest } = b;
  const top2 = add(add(head.at, head.up, 4), head.out, -2.4);
  const base = add(neck, chest.up, -3);
  k.r.tube([0, 0.3, 0.6, 1].map((t) => ({ at: mixed(base, top2, t), side: mul(chest.side, 4.1 - t * 0.5), out: mul(chest.out, 4 - t * 0.3), v: t })), (d, _a, v) => { d.mat = 1; d.tone -= v > 0.45 ? 1.2 : 0.4; }, PART.neck);
  if (wear.collar) {
    const { color, deep } = wear.collar;
    const m = k.plain(color, 0.5, 7);
    const ring = (r: number, up: number, v: number) => ({ at: add(add(neck, chest.up, up), chest.out, -0.5), side: mul(chest.side, r * 1.14), out: mul(chest.out, r), v });
    k.r.tube([ring(4.6, 3.4, 0), ring(5.2, 3, 0.3), ring(6.1, 1, 0.7), ring(6.9, -deep, 1)], (d, a, v, s, c) => {
      // Open at the throat, with two points.
      if (c > 0 && Math.abs(s) < 0.26 + (1 - v) * 0.12) { d.gone = true; return; }
      if (v > 0.55 && c < 0.55 && deep > 2 && v > 0.8) d.gone = c > -0.2 && c < 0.3;
      m(d, a, v, s, c);
      d.tone += v > 0.88 ? -1 : 0.5;
    }, PART.neck);
  }
  wear.more?.(k);
}

/** A foot in whatever it is in, bending at the toes. */
export function foot(k: Kit, i: 0 | 1, shoe: Shoe): void {
  const f = k.b.feet[i];
  const toe = k.b.toes[i];
  const bare = shoe.kind === 'bare' || shoe.kind === 'sandal';
  const upper = bare ? 1 : k.mat(shoe.color);
  const sole = shoe.sole ?? (shoe.kind === 'foot' ? shoe.color : '#2b2233');
  const big = shoe.kind === 'boot' ? 1.14 : bare || shoe.kind === 'foot' ? 0.9 : 1.04;
  const at = (fore: number, up: number, past = 0): V3 => add(add(add(f.at, f.out, fore), f.up, up), toe, past);
  const ring = (p: V3, w: number, h: number, v: number) => ({ at: p, side: mul(f.side, w * big), out: mul(f.up, h * big), v, box: 2.6 });
  const cloth: Cloth = (d, _a, v, s, c) => {
    d.mat = upper;
    if (bare) {
      if (shoe.kind === 'sandal') { if (c < -0.62) d.mat = k.mat(shoe.color); if (c > -0.2 && (near(v, 0.66, 0.06) || near(v, 0.18, 0.05))) { d.mat = k.mat(shoe.color); } }
      if (v > 0.86 && c > -0.4) d.tone -= Math.sin(s * 16) > 0.55 ? 1.3 : 0;
      return;
    }
    if (c < -0.5) { d.mat = k.mat(sole); d.tone += 0.6; return; }
    if (c < -0.36) { d.tone -= 1.4; return; }
    if (shoe.kind === 'sneaker') { if (c > 0.5 && v > 0.38 && v < 0.72) { d.mat = k.mat(C.white); d.tone += Math.sin(v * 90) > 0 ? 0.6 : -1; } if (v > 0.84) { d.mat = k.mat(C.white); } if (near(v, 0.3, 0.05) && c < 0.5 && c > -0.2) { d.mat = k.mat(shoe.color === C.white ? C.red : C.white); } }
    if (shoe.kind === 'shoe' && v > 0.75 && c > 0.25) d.tone += 1.4;
    if (shoe.kind === 'boot' && near(v, 0.72, 0.03)) d.tone -= 1;
  };
  k.r.tube([ring(at(-4.6, -2.2), 1, 1, 0), ring(at(-4.2, -2), 2.6, 2.7, 0.08), ring(at(-2, -1.4), 3.1, 3.4, 0.2), ring(at(1, -1.4), 3, 3.3, 0.4), ring(at(4, -2.3), 3.5, 2.4, 0.6), ring(at(6, -2.8), 3.7, 1.95, 0.74), ring(at(6, -2.8, 2.6), 3.4, 1.8, 0.86), ring(at(6, -2.9, 4.6), 2.4, 1.5, 0.96), ring(at(6, -3, 5.4), 0.3, 0.3, 1)], cloth, PART.shoe[i]);
  if (shoe.kind === 'boot') k.limb(k.b.legs[i], 0.79, 1, () => 4.6, (d, _a, v) => { d.mat = upper; if (v < 0.825) d.tone += 1; else if (v < 0.835) d.tone -= 1.6; if (v > 0.97) d.tone -= 0.6; }, PART.shoe[i], 'end');
}
export type { Cloth };
