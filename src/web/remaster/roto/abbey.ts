/** What people wear in an abbey that is stuck at twilight: eight crafts' worth for apprentices, and what the five who teach them have on. */
import { DYE as C, Kit, PART } from './kit.ts';
import { ACROSS } from './drape.ts';
import { type Cloth, type Dab, type V3, add, mixed, mul } from './raster.ts';
import { chance, cloud } from './ramps.ts';
import type { Wear } from './wear.ts';

const set = (d: Dab, k: Kit, hex: string, tone = 0): void => { d.mat = k.mat(hex); d.tone += tone; };
const near = (x: number, at: number, by: number): boolean => Math.abs(x - at) < by;
const wrap = (x: number): number => ((x % 1) + 1) % 1;

const [LINEN, NIGHT, LILAC, HEATHER, SAGE, SERGE, UMBER, SLATE, WOOL, PAGE] = ['#e8d8b0', '#3a4a9c', '#a496dc', '#73479c', '#4c8450', '#4c94a8', '#7c5030', '#565874', '#8c8ba0', '#f4ead2'];
const [HOUR, DEW, INDIGO, DRAB, TEAL, STARS, WAX] = ['#33418c', '#3c7c4c', '#4c3f86', '#80583a', '#4c98a4', '#fff2b0', '#fff6da'];

/** A rope around the waist, with two ends that swing. */
const girdle = (k: Kit, hex: string, { s = 0.22, long = 17, v = 0.84 } = {}): void => {
  const { hips, chest } = k.b;
  const cord: Cloth = (d, a, t) => { d.mat = k.mat(hex); d.tone += Math.sin(t * 40 + a * 9) > 0.2 ? 0.7 : -0.9; };
  const r = k.chestRing(v, 1.12);
  k.r.tube([-1.1, 0, 1.1].map((h, i) => ({ ...r, at: add(r.at, hips.up, h), v: i / 2 })), (d, a) => { d.mat = k.mat(hex); d.tone += Math.sin(a * 190) > 0.1 ? 0.8 : -0.9; }, PART.extra);
  const at = k.onChest(s, v, false, 1.8);
  for (const e of [-1, 1]) {
    const sway = k.drag * 2;
    k.rope([at, add(add(at, hips.side, e * 1.2), hips.up, -long * 0.5), add(add(add(at, hips.side, e * 2 + sway * 0.4), [0, -long + e * 1.6, 0]), chest.out, 1)], [0.9, 0.8, 0.8], cord, PART.extra);
    k.lump(add(add(add(at, hips.side, e * 2 + sway * 0.4), [0, -long + e * 1.6, 0]), chest.out, 1), [1.3, 1.6, 1.2], k.plain(hex, 0), PART.extra);
  }
  k.lump(at, [1.7, 1.5, 1.2], k.plain(hex, 0), PART.extra);
};
/** Folds in a robe, deeper toward the floor. */
const folds = (d: Dab, a: number, v: number, n: number, much = 1): void => { d.tone += Math.sin(a * Math.PI * 2 * n + cloud(v * 2, a * 6, 3) * 2) * much * Math.min(1, 0.25 + v); };

/** A hood that is down, in a soft heap around the neck. */
const hood = (k: Kit, hex: string, lining: string): void => {
  const { neck, chest } = k.b;
  const c = k.plain(hex, 1.3, 5);
  const ring = (r: number, up: number, back: number, v: number) => ({ at: add(add(neck, chest.up, up), chest.out, back), side: mul(chest.side, r * 1.2), out: mul(chest.out, r), v });
  k.r.tube([ring(5.6, 3.6, -0.6, 0), ring(7, 4.2, -1, 0.25), ring(8.4, 2.4, -1.4, 0.6), ring(8.4, -1, -1.2, 1)], (d, a, v, s, cc) => {
    // Open at the throat.
    if (cc > 0.2 && Math.abs(s) < 0.1 + v * 0.16) { d.gone = true; return; }
    if (v < 0.2) { set(d, k, lining); d.tone -= 0.8; } else c(d, a, v, s, cc);
  }, PART.neck);
  const bag = add(add(neck, chest.out, -7.6 - k.drag * 0.4), chest.up, -2);
  k.lump(bag, [7.6, 6, 3.8], (d, a, v, s, cc) => { c(d, a, v, s, cc); if (v > 0.62) { set(d, k, lining, -0.8); } else if (v > 0.52) d.tone += 1; }, PART.extra);
};
/** A cloak that hangs from the shoulders by itself. See drape.ts. */
const cloak = (k: Kit, outside: string, inside: string, { long = 72, hem = 96, paint }: { long?: number; hem?: number; paint?: (d: Dab, a: number, v: number) => void } = {}): void => {
  const { neck, chest } = k.b;
  const [out, lining] = [k.mat(outside), k.mat(inside)];
  const sew = (round: number, high: number, wide: number, deep: number): V3[] => Array.from({ length: ACROSS }, (_, i) => {
    const a = ((i / (ACROSS - 1)) * 2 - 1) * round * Math.PI;
    return add(add(add(add(neck, chest.up, high), chest.out, -1.6), chest.side, Math.sin(a) * wide), chest.out, -Math.cos(a) * deep);
  });
  k.cape([sew(0.86, 3.4, 7.4, 6.4), sew(0.68, -1, 16.6, 9)], { long, top: 54, hem }, (d, a, v) => {
    d.mat = d.inside ? lining : out;
    d.tone += Math.sin(a * 19 + v) * 0.55 * Math.min(1, v * 3) + (d.inside ? 0.8 : 0) + (v > 0.975 ? -1 : 0);
    if (!d.inside) paint?.(d, a, v);
  });
};
/** Something small and bright, somewhere in a repeating cloth of them. */
const stars = (d: Dab, k: Kit, x: number, y: number): void => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const n = chance(i, j, 7);
  if (n < 0.45) return;
  const [u, v] = [x - i - 0.3 - chance(i, j, 8) * 0.4, y - j - 0.3 - chance(j, i, 9) * 0.4];
  const big = n > 0.84 ? 0.34 : 0.16;
  if (Math.abs(u) * Math.abs(v) < 0.006 && Math.max(Math.abs(u), Math.abs(v)) < big) set(d, k, n > 0.7 ? STARS : C.white, 1.8);
};
const robeLegs = (color: string) => ({ color, from: 0.7, wide: [6, 4.8, 4.2] as const });

// ---- What they were given at the gate ----

const apprentices: Record<string, Wear> = {
  candlekeeper: {
    top: LINEN, legs: robeLegs(UMBER), sleeve: { color: LINEN, to: 0.95, wide: [5.2, 6, 7.6], paint: (d, k, _s, _c, v) => { if (v > 0.86) set(d, k, C.gold, near(v, 0.9, 0.012) ? 1.6 : 0); } }, shoe: { kind: 'shoe', color: UMBER }, girth: 1.1,
    hem: { color: LINEN, drop: 35, flare: 4.6, folds: 6, paint: (d, k, s, c, v) => { if (v > 0.9) set(d, k, C.gold, near(v, 0.94, 0.012) ? 1.6 : 0); else if (c > 0) for (const [x, y, l] of [[0.34, 0.2, 0.16], [0.44, 0.34, 0.1], [-0.2, 0.5, 0.12]]) if (near(s, x, 0.035) && v > y && v < y + l) set(d, k, WAX, 1.6); } },
    chest: (d, k, s, c, v) => {
      folds(d, s * 0.25, v, 7, 0.5);
      if (c <= 0) return;
      // A flame, stitched over the heart.
      const [x, y] = [(s - 0.42) * 9, (v - 0.34) * 24];
      if (Math.hypot(x, y * 0.62 - 0.3) < 1.5 - Math.max(0, -y) * 0.3) set(d, k, Math.hypot(x, y * 0.7 - 0.8) < 0.7 ? STARS : '#e8843a', 1);
      // And wax, which nobody stitched.
      for (const [a, b, l] of [[-0.3, 0.24, 0.1], [-0.42, 0.3, 0.16], [0.06, 0.52, 0.08]]) if (near(s, a, 0.035) && v > b && v < b + l) set(d, k, WAX, 1.5);
    },
    collar: { color: C.gold, deep: 1.6 },
    more: (k) => girdle(k, '#c8922c'),
  },
  bellringer: {
    top: SERGE, legs: { color: SLATE, wide: [6.2, 4.8, 4.2], paint: (d, k, s, c, v) => { if (v > 0.6 && (near(wrap(v * 9 + s * 0.5), 0.5, 0.12) || near(wrap(v * 9 - s * 0.5), 0.5, 0.12)) && c > -0.6) set(d, k, C.gold, 0.4); } },
    sleeve: { color: SERGE, to: 0.95, wide: [5, 4.5, 4.2], cuff: C.chestnut }, shoe: { kind: 'boot', color: C.chestnut }, girth: 1.06,
    hem: { color: SERGE, drop: 17, flare: 4, folds: 5, paint: (d, k, _s, _c, v) => { if (v > 0.84) set(d, k, C.gold, near(v, 0.92, 0.03) ? -0.9 : 0.5); } },
    chest: (d, k, s, c, v) => {
      if (near(v, 0.87, 0.045)) { set(d, k, C.chestnut, near(v, 0.87, 0.03) ? 0 : -1); if (c > 0 && near(s, 0, 0.13)) set(d, k, C.gold, near(s, 0, 0.06) && near(v, 0.87, 0.02) ? -2 : 1); return; }
      if (c <= 0) return;
      // A bell. It has been through the wash and still rings a little.
      const y = (v - 0.26) / 0.34;
      if (y > 0 && y < 1) { const w = y < 0.72 ? 0.1 + y * 0.2 : 0.25 + (y - 0.72) * 0.5; if (Math.abs(s) < w) set(d, k, C.gold, 1.2 - Math.abs(s + 0.08) * 6 - (near(y, 0.74, 0.04) ? 2 : 0)); } else if (y >= 1 && y < 1.14 && near(s, 0, 0.06)) set(d, k, C.ink, 1);
    },
    collar: { color: C.gold, deep: 1.8 },
    more: (k) => { const { neck, chest } = k.b; for (const e of [-1, 1]) k.rope([add(add(neck, chest.side, e * 4), chest.up, 1), k.onChest(e * 0.24, 0.12, false, 1), k.onChest(0, 0.27, false, 1)], [0.7, 0.7, 0.7], k.plain(C.gold, 0), PART.extra); },
  },
  nightgarden: {
    top: SAGE, legs: { color: SLATE, from: 0.46, wide: [6.4, 5, 4.4], paint: (d, k, _s, c, v) => { if (near(v, 0.5, 0.07) && c > 0) set(d, k, '#6c5a44', -0.3); } }, sleeve: { color: SAGE, to: 0.66, wide: [5.6, 6, 6], cuff: '#37653f' }, shoe: { kind: 'boot', color: C.chestnut }, girth: 1.14,
    hem: { color: SAGE, drop: 24, flare: 5, folds: 5, paint: (d, k, s, c, v) => { if (c > 0 && Math.abs(s) < 0.56) { set(d, k, '#c8ac74'); if (Math.abs(s) > 0.5) d.tone -= 1.4; if (cloud(s * 4, v * 4, 5) > 0.62) set(d, k, '#8c7450'); } else if (v > 0.94) d.tone -= 1; } },
    chest: (d, k, s, c, v) => {
      // Smocking: a great many small stitches, done while waiting for something to open.
      if (v > 0.1 && v < 0.3 && c > 0 && Math.abs(s) < 0.66) d.tone += near(wrap(s * 7 + Math.floor(v * 24) * 0.5), 0.5, 0.2) ? 1.1 : -0.6;
      if (near(v, 0.86, 0.035)) return set(d, k, '#8c7040', -0.3);
      if (c > 0 && v > 0.4 && Math.abs(s) < 0.58) { set(d, k, '#c8ac74'); if (Math.abs(s) > 0.52 || v < 0.43) d.tone -= 1.4; if (near(Math.abs(s), 0.36, 0.02) && v > 0.6) d.tone -= 1.6; if (Math.abs(s) < 0.36 && near(v, 0.6, 0.016)) d.tone -= 2; }
    },
    collar: { color: '#37653f', deep: 2.6 },
    more: (k) => {
      const { chest, hips } = k.b;
      // Moonflowers in the pocket, and they're awake.
      for (const [s, h, n] of [[-0.24, 5, 1], [0.04, 7.4, 2], [0.26, 4.4, 3]]) {
        const from = k.onChest(s, 0.62, false, 1.4);
        const top = add(add(from, chest.up, h), chest.side, s * 4 + Math.sin(k.t * 1.3 + n) * 0.3);
        k.rope([from, top], [0.6, 0.5], k.plain('#4c9c54', 0), PART.extra);
        for (let q = 0; q < 5; q++) { const a = q * 1.257 + n; k.lump(add(add(add(top, chest.side, Math.cos(a) * 1.7), chest.up, Math.sin(a) * 1.7), chest.out, 0.6), [1.4, 1.4, 0.8], (d) => { d.mat = k.mat('#eef0ff'); d.tone += 1; }, PART.extra); }
        k.lump(add(top, chest.out, 1.3), 0.9, k.plain(C.yellow, 0), PART.extra);
      }
      // Trowel, on a string.
      const at = k.onChest(-0.9, 0.9, false, 1.6);
      k.rope([at, add(at, hips.up, -5)], [0.8, 0.8], k.plain(UMBER, 0), PART.extra); k.rope([add(at, hips.up, -5), add(at, hips.up, -8), add(at, hips.up, -12)], [1.6, 1.9, 0.3], k.plain(C.chalk, 0), PART.extra, 0.4);
    },
  },
  starcloak: {
    top: LILAC, legs: robeLegs(SLATE), sleeve: { color: LILAC, to: 0.95, wide: [5, 5.2, 6], paint: (d, k, _s, _c, v) => { if (v > 0.88) set(d, k, NIGHT); } }, shoe: { kind: 'shoe', color: C.black }, girth: 1.04,
    hem: { color: LILAC, drop: 34, flare: 3, folds: 6, paint: (d, k, _s, _c, v) => { if (v > 0.92) set(d, k, NIGHT); else if (near(v, 0.88, 0.014)) set(d, k, STARS, 0.6); } },
    chest: (d, k, s, c, v) => { folds(d, s * 0.25, v, 6, 0.5); if (near(v, 0.86, 0.035)) return set(d, k, NIGHT, near(v, 0.86, 0.012) ? 2 : 0); if (c > 0 && near(s, 0, 0.04)) set(d, k, NIGHT); },
    more: (k) => {
      cloak(k, NIGHT, '#8c7cc8', { paint: (d, a, v) => { stars(d, k, a * 9 + 20, v * 12); if (v > 0.93 && v < 0.96) set(d, k, STARS, 0.4); } });
      hood(k, NIGHT, '#8c7cc8');
      // Held shut by a small moon.
      const at = k.onChest(0, 0.1, false, 2.6);
      k.lump(at, [2.4, 2.4, 1.1], (d, _a, _v, s, c) => { d.mat = k.mat(C.gold); d.tone += s > 0.1 && c > 0 ? 1.6 : -0.4; }, PART.extra);
    },
  },
  glassmaker: {
    top: SLATE, legs: { color: '#484a62', from: 0.46, wide: [6.3, 5, 4.4] }, sleeve: { color: SLATE, to: 0.95, wide: [5.1, 4.6, 4.2], paint: (d, k, _s, _c, v) => { if (v > 0.6) { set(d, k, UMBER); if (near(wrap(v * 9), 0.5, 0.08)) d.tone -= 1.4; } } }, shoe: { kind: 'boot', color: UMBER }, girth: 1.06,
    hem: { color: SLATE, drop: 24, flare: 3, stiff: true, paint: (d, k, s, c, v) => { if (c < -0.1 && near(s, 0, 0.04)) d.tone -= 2; if (c > 0 && Math.abs(s) < 0.74) leaded(d, k, s * 11, v * 24 + 40, Math.abs(s) > 0.68 || v > 0.95); } },
    chest: (d, k, s, c, v) => {
      if (c > 0 && v > 0.2 && Math.abs(s) < 0.5 + v * 0.2) return leaded(d, k, s * 11, v * 30 + 6, v < 0.23 || Math.abs(s) > 0.46 + v * 0.2);
      if (v <= 0.22 && near(Math.abs(s), 0.48, 0.07)) return set(d, k, UMBER, 0.4);
      // Straps, crossed behind.
      if (c < 0 && near(Math.abs(s), Math.abs(v - 0.42) * 1.5, 0.08) && v < 0.86) set(d, k, UMBER, 0.3);
      if (near(v, 0.88, 0.035) && c < 0.2) set(d, k, UMBER);
    },
    collar: { color: '#484a62', deep: 2.4 },
    // Grozing pliers, which live in the belt.
    more: (k) => { const at = k.onChest(0.96, 0.86, false, 1.4); const up = k.b.hips.up; k.rope([add(at, up, 3), add(at, up, -7)], [0.9, 1.4], k.plain(C.chalk, 0), PART.extra, 0.6); },
  },
  weaver: {
    top: SLATE, legs: robeLegs(UMBER), sleeve: { color: SLATE, to: 0.95, wide: [4.9, 4.6, 5] }, shoe: { kind: 'shoe', color: UMBER }, girth: 1.02,
    hem: { color: SLATE, drop: 33, flare: 5.4, folds: 7, paint: (d, k, _s, _c, v, a) => { if (near(v, 0.84, 0.03)) set(d, k, HEATHER, Math.sin(a * 200) > 0 ? 1.4 : 0); if (near(v, 0.91, 0.012)) set(d, k, LILAC); } },
    chest: (d, k, s, _c, v) => { folds(d, s * 0.25, v, 6, 0.5); if (near(v, 0.88, 0.03)) set(d, k, HEATHER); },
    more: (k) => shawl(k, [LILAC, '#dcd2ee', HEATHER], 27),
  },
  scribe: {
    top: WOOL, legs: robeLegs(C.chestnut), shoe: { kind: 'shoe', color: C.chestnut }, girth: 1.08,
    sleeve: { color: WOOL, to: 0.95, wide: [5.2, 5.8, 7], paint: (d, k, s, c, v) => { if (v > 0.9) return set(d, k, PAGE); if (v > 0.62 && cloud(v * 16, Math.atan2(s, c) * 2, 9) > 0.64) set(d, k, C.ink, 0.6); } },
    hem: { color: WOOL, drop: 35, flare: 4, folds: 7, paint: (d, k, s, c, v) => { if (c > 0) for (const [x, y, r] of [[-0.3, 0.16, 0.07], [0.42, 0.4, 0.05], [-0.14, 0.62, 0.04]]) if (Math.hypot(s - x, (v - y) * 2.2) < r * 2 || (near(s, x + 0.06, 0.02) && v > y && v < y + r * 3)) set(d, k, C.ink, 0.8); } },
    chest: (d, k, s, c, v) => {
      folds(d, s * 0.25, v, 7, 0.5);
      if (c > 0 && Math.hypot((s + 0.32) * 5, (v - 0.56) * 12) < 0.7 + Math.sin(Math.atan2(v - 0.56, s + 0.32) * 7) * 0.16) set(d, k, C.ink, 0.6);
      if (c > 0 && near(s, -0.2, 0.022) && v > 0.56 && v < 0.74) set(d, k, C.ink, 0.6);
    },
    collar: { color: PAGE, deep: 3.6 },
    more: (k) => {
      girdle(k, C.chestnut, { s: -0.4, long: 11 });
      const { hips, chest } = k.b;
      // A page tucked in the belt, and a quill that belongs to somebody else.
      const at = k.onChest(0.46, 0.8, false, 2);
      const page = k.mat(PAGE);
      k.rope([add(at, hips.up, 6), at, add(at, hips.up, -5)], [3.4, 3.3, 3.2], (d, _a, v, s, c) => { d.mat = page; d.tone += 0.5; if (c > 0 && near(wrap(v * 5), 0.5, 0.14) && Math.abs(s) < 0.72) set(d, k, C.ink, 1.4); }, PART.extra, 0.2, chest.out);
      const q = k.onChest(0.78, 0.8, false, 2);
      k.rope([add(q, hips.up, -2), add(add(q, hips.up, 7), chest.side, 1.6), add(add(q, hips.up, 15), chest.side, 4.4)], [0.5, 2.1, 0.4], k.plain(C.white, 0), PART.extra, 0.3, chest.out);
    },
  },
  pilgrim: {
    top: LINEN, legs: { color: WOOL, from: 0.46, wide: [6, 4.8, 4.2], paint: (d, _k, s, _c, v) => { if (near(wrap(v * 9 + s * 0.25), 0.5, 0.07)) d.tone -= 1.5; } }, sleeve: { color: LINEN, to: 0.95, wide: [5, 4.8, 4.8] }, shoe: { kind: 'boot', color: UMBER }, girth: 1.04,
    hem: { color: LINEN, drop: 20, flare: 3.4, folds: 5 },
    chest: (d, k, s, c, v) => { folds(d, s * 0.25, v, 6, 0.5); if (near(v, 0.86, 0.04)) { set(d, k, UMBER); if (c > 0 && near(s, 0.1, 0.12)) set(d, k, C.gold, 1); } },
    more: (k) => {
      // Patched twice, by hand.
      const patch = (d: Dab, a: number, v: number, x: number, y: number, hex: string) => { const [p, q] = [Math.abs(a - x) / 0.15, Math.abs(v - y) / 0.085]; if (Math.max(p, q) < 1) { set(d, k, hex); if (Math.max(p, q) > 0.8 && Math.sin((a * 90 + v * 110)) > 0) set(d, k, C.ink, 1.4); } };
      cloak(k, HEATHER, '#b49ac8', { long: 62, hem: 90, paint: (d, a, v) => { patch(d, a, v, 0.34, 0.68, '#c8b07c'); patch(d, a, v, -0.42, 0.5, '#9c5c84'); if (v > 0.9 && cloud(a * 9, v * 5, 4) > 0.5) set(d, k, '#6c5444', -0.2); } });
      hood(k, HEATHER, '#b49ac8');
      const { hips, chest } = k.b;
      // A scallop shell, for having come from somewhere.
      const at = k.onChest(0, 0.11, false, 2.6);
      k.lump(at, [2.7, 2.5, 1], (d, a) => { d.mat = k.mat(PAGE); d.tone += Math.sin(a * 44) > 0 ? 1 : -0.8; }, PART.extra);
      // And a satchel, for going on.
      const bag = add(k.onChest(-0.94, 0.98, false, 2.4), hips.up, -3);
      k.lump(bag, [3.4, 5, 5], (d, _a, v) => { d.mat = k.mat('#9c6c40'); if (near(v, 0.56, 0.04)) d.tone -= 2; }, PART.extra);
      k.rope([k.onChest(0.62, 0.06, false, 1.6), k.onChest(0, 0.42, false, 1), k.onChest(-0.7, 0.8, false, 1.4), add(bag, chest.out, 2)], [1, 1, 1, 1], k.plain('#6c4428', 0), PART.extra, 0.5, chest.out);
    },
  },
};

const GLASS = ['#58b4cc', '#cc4848', '#ecb440', '#8c54b8', '#58ac68'];
/** Leaded glass, as near as cloth can get. */
function leaded(d: Dab, k: Kit, x: number, y: number, edge: boolean): void {
  const [u, v] = [(x + y) / 7.4 + 40, (y - x) / 7.4 + 40];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  if (edge || Math.min(u - i, v - j) < 0.13) { set(d, k, C.ink, 0.5); return; }
  set(d, k, GLASS[Math.floor(chance(i, j, 21) * 5)], 1.5 - (u - i + v - j) * 1.2);
}
/** Woven around the shoulders and pinned in front. `deep` is how far the point comes down behind. */
function shawl(k: Kit, [a1, a2, a3]: [string, string, string], deep: number): void {
  const { neck, chest } = k.b;
  const cloth: Cloth = (d, a, v) => {
    const [x, y] = [a * 30, v * 13];
    const t = (Math.floor(x + y) + 200) % 4;
    const u = (Math.floor(x - y) + 200) % 4;
    set(d, k, t === 0 ? a2 : u === 0 ? a3 : a1, 0);
    d.tone += (Math.floor(x * 2) + Math.floor(y * 2)) % 2 ? 0.35 : -0.35;
    if (v > 0.9) { set(d, k, a2); d.tone += Math.sin(a * 330) > 0 ? 0.8 : -2; }
  };
  const ring = (r: number, up: number, back: number, v: number, wide = 1.3) => ({ at: add(add(neck, chest.up, up), chest.out, back), side: mul(chest.side, r * wide), out: mul(chest.out, r), v });
  const down = deep / 27;
  k.r.tube([ring(5, 3.6, -0.6, 0, 1.1), ring(6.4, 2.4, -0.8, 0.14, 1.2), ring(9.2, -1.4, -0.8, 0.34, 1.62), ring(10.2, -6 * down, -0.8, 0.56, 1.7), ring(10.8, -11 * down, -0.8, 0.78, 1.62), ring(11.2, -16 * down, -0.9, 1, 1.56)], (d, a, v, s, c) => {
    // Shorter at the sides than in front or behind, and crossed over.
    const low = 0.84 + 0.16 * Math.abs(c) - (c > 0 ? 0 : -0.02);
    if (v > low) { d.gone = true; return; }
    if (c > 0 && v > 0.5 && Math.abs(s) < (v - 0.5) * 0.9) { d.gone = true; return; }
    cloth(d, a, v / low, s, c);
    if (c > 0 && near(s, (v - 0.2) * 0.3, 0.03)) d.tone -= 2;
  }, PART.skirt);
  const at = add(k.onChest(0, 0.24, false, 3.4), chest.up, 0);
  k.lump(at, [1.9, 1.9, 1], (d, _a, _v, s) => { d.mat = k.mat(C.gold); d.tone += s < 0 ? 1.4 : 0; }, PART.extra);
}

// ---- Who was here already ----

const teachers: Record<string, Wear> = {
  /** The Keeper's: the color of the hour, and the hour has been the same one for a while. */
  hourrobe: {
    top: HOUR, legs: robeLegs(C.black), sleeve: { color: HOUR, to: 0.93, wide: [5.6, 6.6, 8.4], paint: (d, k, _s, _c, v) => { if (v > 0.84) set(d, k, C.gold, near(v, 0.885, 0.014) ? -1.4 : 0.3); } }, shoe: { kind: 'shoe', color: UMBER }, glove: '#efe4cc', girth: 1.16,
    holds: [[17, -9, 13], null],
    hem: { color: HOUR, drop: 37, flare: 5, folds: 6, paint: (d, k, s, c, v) => { if (c > 0 && Math.abs(s) < 0.13) set(d, k, C.gold, near(Math.abs(s), 0.11, 0.02) ? -1.4 : near(wrap(v * 5), 0.5, 0.1) && Math.abs(s) < 0.06 ? 1.8 : 0.2); if (v > 0.92) set(d, k, C.gold, near(v, 0.955, 0.012) ? -1.4 : 0.3); } },
    chest: (d, k, s, c, v) => { folds(d, s * 0.25, v, 6, 0.6); if (c > 0 && Math.abs(s) < 0.15) set(d, k, C.gold, near(Math.abs(s), 0.13, 0.02) ? -1.4 : 0.2); },
    more: (k) => {
      hood(k, HOUR, '#6c78c4');
      girdle(k, '#c8922c', { s: -0.36, long: 19 });
      const h = k.b.hands[0];
      const [x, , z] = add(h.at, h.up, 3);
      const wood = k.plain('#8c6038', 1, 9);
      const top = h.at[1] + 36;
      k.rope([[x, 1, z], [x, h.at[1] - 12, z], [x, h.at[1] + 14, z], [x, top, z]], [1.2, 1.3, 1.3, 1.4], wood, PART.extra);
      // The candle is on the end of it. He has never been seen to light it.
      k.lump([x, top, z], [3.6, 1, 3.6], k.plain(C.gold, 0), PART.extra);
      k.rope([[x, top + 1, z], [x, top + 9, z]], [1.8, 1.6], (d, a) => { d.mat = k.mat(WAX); d.tone += 1 + (chance(Math.floor(a * 9), 1, 3) > 0.7 ? -1 : 0); }, PART.extra);
      const lean = Math.sin(k.t * 5) * 0.5;
      k.rope([[x, top + 9.5, z], [x + lean * 0.4, top + 12, z], [x + lean, top + 16.4 + Math.sin(k.t * 7) * 0.6, z]], [0.9, 1.7, 0.1], (d, _a, v) => { d.mat = k.mat(v < 0.5 ? '#fff0a0' : '#f8a838'); d.tone += 3; }, PART.brim);
    },
  },
  /** The Gardener's: it is always a little wet, and has never been rained on. */
  dewcloak: {
    top: '#7c6a48', legs: { color: '#5c4c40', from: 0.46, wide: [6.6, 5.2, 4.6] }, sleeve: { color: '#8c9c5c', to: 0.72, wide: [5.6, 5.4, 5.2], cuff: '#5c6c3c' }, shoe: { kind: 'boot', color: UMBER }, glove: '#5c9c50', girth: 1.14,
    holds: [[6, -14, 15], [-6, -15, 15]],
    hem: { color: '#7c6a48', drop: 24, flare: 3.6, folds: 4, paint: (d, k, s, _c, v) => { if (v > 0.7 && cloud(s * 5, v * 6, 2) > 0.5) set(d, k, '#4c7c44'); } },
    chest: (d, k, _s, _c, v) => { if (near(v, 0.86, 0.04)) set(d, k, UMBER); },
    more: (k) => {
      cloak(k, DEW, '#74a45c', { long: 66, hem: 92, paint: (d, a, v) => { const n = chance(Math.floor(a * 26 + 60), Math.floor(v * 30), 4); if (n > 0.93) set(d, k, '#dcfff0', 2); else if (v > 0.8 && cloud(a * 8, v * 8, 6) > 0.55) set(d, k, '#6c9c44'); } });
      hood(k, DEW, '#74a45c');
      // A flower made of glass, in a pot, because it doesn't know.
      const { hands, chest } = k.b;
      const at = add(add(mul(add(hands[0].at, hands[1].at), 0.5), chest.out, 3), chest.up, -1);
      const clay = k.plain('#c0683c', 0.6);
      k.rope([at, add(at, [0, 7, 0], 1)], [3, 4.4], clay, PART.extra); k.rope([add(at, [0, 6.4, 0]), add(at, [0, 8.6, 0])], [5, 5], k.plain('#d4804c', 0), PART.extra);
      const top = add(at, [Math.sin(k.t * 1.1) * 0.4, 18, 0]);
      const glass = (d: Dab, tone: number) => { d.mat = k.mat('#2c6c94', '#3c8cb4', '#5cb0d0', '#84d0e4', '#acecf4', '#d4fcfc', '#f4ffff', '#ffffff'); d.tone += tone; };
      k.rope([add(at, [0, 8, 0]), top], [0.7, 0.6], (d) => glass(d, 0.4), PART.extra);
      k.rope([add(at, [0, 10, 0]), add(at, [3.6, 13.4, 0]), add(at, [6.4, 13, 0])], [0.4, 1.6, 0.2], (d) => glass(d, 0), PART.extra, 0.4);
      for (let q = 0; q < 6; q++) { const a = q * 1.047; k.lump(add(add(add(top, chest.side, Math.cos(a) * 2.7), chest.up, Math.sin(a) * 2.7), chest.out, 0.4), [2, 2, 1], (d, _a, v, s) => glass(d, v > 0.5 && s < 0 ? 2.6 : 0.6), PART.brim); }
      k.lump(add(top, chest.out, 1.4), 1.3, k.plain(C.gold, 0), PART.extra);
    },
  },
  /** The Weaver's own work. It took longer than she says. */
  loomshawl: {
    top: INDIGO, legs: robeLegs(C.black), sleeve: { color: INDIGO, to: 0.95, wide: [5, 5, 5.6], paint: (d, k, _s, _c, v) => { if (v > 0.88) set(d, k, '#d8a8e0'); } }, shoe: { kind: 'shoe', color: UMBER }, girth: 1.08,
    holds: [[10, -11, 15], [-10, -11, 15]],
    hem: { color: INDIGO, drop: 37, flare: 5.4, folds: 7, paint: (d, k, _s, _c, v, a) => { if (near(v, 0.8, 0.045)) set(d, k, near(wrap(a * 24), 0.5, 0.26 - Math.abs(v - 0.8) * 4) ? C.gold : HEATHER, 0.4); if (v > 0.94) set(d, k, HEATHER); } },
    chest: (d, _k, s, _c, v) => folds(d, s * 0.25, v, 6, 0.5),
    more: (k) => {
      shawl(k, ['#b88cdc', C.gold, HEATHER], 36);
      // Between her hands, a thread. You can see it if you don't look at it.
      const { hands, chest } = k.b;
      const [p, q] = [add(hands[0].at, hands[0].up, 5), add(hands[1].at, hands[1].up, 5)];
      const light = (d: Dab) => { d.mat = k.mat('#fff4b8'); d.tone += 3; };
      for (const h of [0, 2.6]) k.rope([0, 0.25, 0.5, 0.75, 1].map((t) => add(add(mixed(p, q, t), chest.up, h - Math.sin(t * Math.PI) * (2.4 - h * 1.6) + Math.sin(k.t * 3 + t * 5) * 0.3), chest.out, 1)), [0.45, 0.45, 0.45, 0.45, 0.45], light, PART.brim);
    },
  },
  /** The Archivist's: all pockets, all full. */
  chartrobe: {
    top: DRAB, legs: robeLegs(C.brown), sleeve: { color: DRAB, to: 0.94, wide: [5.2, 5.6, 6.4], paint: (d, k, s, _c, v) => { if (v > 0.9) set(d, k, PAGE); else if (v > 0.7 && cloud(v * 14, s * 3, 5) > 0.66) set(d, k, C.ink, 0.5); } }, shoe: { kind: 'shoe', color: C.black }, girth: 1.06,
    holds: [[2, -13, 15], [-9, -16, 14]],
    hem: { color: DRAB, drop: 35, flare: 3.6, folds: 6, paint: (d, _k, s, c, v) => { if (c > 0 && near(Math.abs(s), 0.52, 0.24) && near(v, 0.24, 0.016)) d.tone -= 2; } },
    chest: (d, k, s, c, v) => { folds(d, s * 0.25, v, 6, 0.4); if (near(v, 0.88, 0.035)) set(d, k, '#4c3424'); if (c > 0 && near(s, 0, 0.03)) d.tone -= 1.6; },
    collar: { color: PAGE, deep: 3.4 },
    more: (k) => {
      // An armful of sky, rolled up, and one of them coming undone.
      const { chest } = k.b;
      const mid = add(k.onChest(-0.1, 0.56, false, 4), chest.out, 1);
      [[-4.6, 0, 26, PAGE], [0, 4, 31, '#e0cc9c'], [4.6, 1, 24, '#c8d4e8']].forEach(([x, z, l, hex], i) => {
        const at = add(add(mid, chest.side, x as number), chest.out, (z as number) * 0.6);
        const dir: V3 = add(mul(chest.up, 0.86), chest.side, 0.5 - i * 0.14);
        const half = (l as number) / 2;
        k.rope([add(at, dir, -half * 0.7), add(at, dir, half * 1.3)], [2.9, 2.9], (d, a, v) => { d.mat = k.mat(hex as string); d.tone += Math.sin(a * 12.5) * 0.7; if (near(v, 0.44, 0.05)) set(d, k, i === 1 ? NIGHT : C.red, 0.4); }, PART.brim);
        k.lump(add(at, dir, half * 1.3), [2.5, 0.9, 2.1], (d, _a, _v, s) => { d.mat = k.mat(hex as string); d.tone += near(Math.abs(s), 0.5, 0.2) ? -1.8 : 0.4; }, PART.brim);
      });
    },
  },
  /** The Bell-Ringer's sea coat. There was a sea job before this one. */
  seacoat: {
    top: TEAL, legs: { color: SLATE, from: 0.46, wide: [7, 5.8, 5.2] }, sleeve: { color: TEAL, to: 0.96, wide: [6.4, 5.8, 5.4], paint: (d, k, _s, _c, v) => { if (v > 0.82) { d.tone += 0.6; if (near(v, 0.83, 0.016)) d.tone -= 2.4; } if (near(v, 0.89, 0.012)) set(d, k, C.gold); } }, shoe: { kind: 'boot', color: UMBER }, girth: 1.42,
    hem: { color: TEAL, drop: 21, flare: 3.2, stiff: true, paint: (d, k, s, c, v) => { if (c > 0) { if (near(s, 0.24, 0.03)) d.tone -= 1.8; for (const x of [-0.06, 0.42]) if (Math.hypot((s - x) * 11, (v - 0.3) * 20) < 0.9) set(d, k, C.gold, 1.4); } else if (near(s, 0, 0.03)) d.tone -= 2; } },
    chest: (d, k, s, c, v) => {
      if (near(v, 0.88, 0.05)) { set(d, k, UMBER, near(v, 0.88, 0.036) ? 0 : -1); if (c > 0 && near(s, 0.1, 0.14)) set(d, k, C.gold, near(s, 0.1, 0.08) && near(v, 0.88, 0.022) ? -2 : 1); return; }
      if (c <= 0) return;
      if (near(s, 0.24, 0.025) && v > 0.3) d.tone -= 1.6;
      if (v < 0.32) { const w = 0.1 + (0.32 - v) * 1.5; if (Math.abs(s) < w * 0.5) return set(d, k, C.chalk, Math.sin(s * 60) > 0 ? 0.3 : -0.8); if (Math.abs(s) < w + 0.1) { d.tone += 0.9; if (Math.abs(s) > w + 0.04) d.tone -= 2.6; } }
      for (const y of [0.42, 0.6, 0.77]) for (const x of [-0.14, 0.42]) if (Math.hypot((s - x) * 10, (v - y) * 26) < 0.9) set(d, k, C.gold, (s - x) < 0 ? 1.8 : 0);
    },
    collar: { color: TEAL, deep: 4 },
    more: (k) => {
      // A coil of bell rope over one shoulder, and it hangs the way rope does.
      const { chest, hips } = k.b;
      const hemp: Cloth = (d, a, v) => { d.mat = k.mat('#d8b070'); d.tone += Math.sin(v * 130 + a * 12) > 0.1 ? 0.8 : -1; };
      for (const [q, w] of [[0, 0], [1, 1.8]]) k.rope([k.onChest(0.6, 0.02, true, 1.6), k.onChest(0.62, 0, false, 1.4 + q), k.onChest(0.2, 0.34, false, 1.6 + q), k.onChest(-0.4, 0.66, false, 2 + q), add(k.onChest(-0.86, 0.94, false, 2.4 + q), hips.up, -w)], [1.5, 1.5, 1.5, 1.5, 1.5], hemp, PART.extra, 1, chest.out);
      k.rope([k.onChest(0.6, 0.02, true, 1.6), k.onChest(0, 0.45, true, 1.6), k.onChest(-0.8, 0.9, true, 1.8)], [1.5, 1.5, 1.5], hemp, PART.extra, 1, chest.out);
      const low = add(k.onChest(-0.94, 0.98, false, 3), hips.up, -5);
      for (const r of [4.6, 3]) k.rope(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.283; return add(add(low, chest.out, Math.cos(a) * r), hips.up, Math.sin(a) * r * 1.3); }), Array(13).fill(1.4), hemp, PART.extra, 1, chest.side);
    },
  },
};
export const abbey: Record<string, Wear> = { ...apprentices, ...teachers };
