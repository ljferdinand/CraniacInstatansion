/** What people wear to Slack Harbor: six outfits for the kids, and what the neighbors have on. */
import { DYE as C, type Dab, Kit, PART, type V3 } from './kit.ts';
import { add, mul } from './raster.ts';
import { chance, cloud } from './ramps.ts';
import type { Wear } from './wear.ts';

const set = (d: Dab, k: Kit, hex: string, tone = 0): void => { d.mat = k.mat(hex); d.tone += tone; };
const near = (x: number, at: number, by: number): boolean => Math.abs(x - at) < by;
const wrap = (x: number): number => ((x % 1) + 1) % 1;
const NAVY = '#2c3c74';
const WOOL = '#ddd0b0';
const SEA = '#3f8f94';
const SHELL = '#d23a30';
/** Denim that has sat on things. */
const worn = (d: Dab, c: number, s: number, v: number): void => { if (Math.abs(s) > 0.975) d.tone -= 1; if (c > 0.35 && v > 0.1 && v < 0.62) d.tone += 0.4; if (v > 0.965) d.tone += 0.8; };
/** Rope, knitted: two strands that cross, and cross back. */
const cable = (d: Dab, x: number, v: number): boolean => { if (Math.abs(x) > 1) return false; const a = Math.sin(v * 30) * 0.55; d.tone += near(x, a, 0.34) ? 1.1 : near(x, -a, 0.34) ? 0.2 : -1.3; return true; };
const purl = (d: Dab, s: number, v: number): void => { d.tone += Math.floor(s * 11 + 40) % 2 === Math.floor(v * 26) % 2 ? 0.35 : -0.45; };
const rib = (d: Dab, a: number): void => { d.tone += Math.sin(a) > 0 ? 0.5 : -0.8; };
/** A double row of brass, and the sea has been at it. */
const brass = (d: Dab, k: Kit, s: number, v: number, x: number, from: number, to: number, every = 0.2): void => { const n = wrap((v - from) / every); if (v > from && v < to && Math.hypot((Math.abs(s) - x) * 9, (n - 0.4) * every * 32) < 0.95) set(d, k, C.gold, near(n, 0.33, 0.1) ? 2.4 : 0.8); };
const strips = (d: Dab, k: Kit, v: number, n: number, hex: string): void => { const u = wrap(v * n); if (u > 0.5) set(d, k, hex); if (near(u, 0.5, 0.07) || u < 0.06) d.tone -= 0.5; };

/** The same coat, for somebody who works aboard. */
const RUST = '#a4542c';
const ashoreOnly: Record<string, Wear> = {
  sailor: {
    top: C.white, legs: { color: C.white, wide: [6.4, 5.2, 7], paint: (d, k, _s, c, v) => { if (near(c, 1, 0.012)) d.tone += 0.8; if (v > 0.93) set(d, k, C.blue); } }, sleeve: { color: C.white, to: 0.7, wide: [4.9, 4.6, 4.6], cuff: C.blue, paint: (d, k, _s, _c, v) => strips(d, k, v, 7, C.blue) }, shoe: { kind: 'shoe', color: C.brown },
    chest: (d, k, s, c, v) => {
      if (c > 0 && v < 0.34 && Math.abs(s) < 0.36 * (1 - v / 0.36)) { if (v > 0.2) set(d, k, C.white, -0.6); else d.mat = 1; return; }
      strips(d, k, v, 7, C.blue);
      // The collar comes down in front to a knot, and behind to a square with somebody to talk to on it.
      const flap = c > 0 ? Math.abs(s) < 0.72 * (1 - v / 0.4) + 0.06 && v < 0.38 : v < 0.44 && Math.abs(s) < 0.8;
      if (flap) { set(d, k, C.blue, 0.3); const rim = c > 0 ? near(Math.abs(s), 0.72 * (1 - v / 0.4) - 0.04, 0.03) : near(v, 0.38, 0.018) || near(Math.abs(s), 0.72, 0.03); if (rim) set(d, k, C.white, 0.6); }
      if (v > 0.95) set(d, k, C.white);
    },
    more: (k) => {
      const at = k.onChest(0, 0.38, false, 1.4);
      const red = k.plain(C.red, 1.2, 4);
      for (const d of [-1, 1]) k.rope([at, add(add(at, k.b.chest.side, d * 2), k.b.chest.up, -5), add(add(add(at, k.b.chest.side, d * 2.8), k.b.chest.up, -10), k.b.chest.out, -k.drag * 0.6)], [1.1, 2, 0.5], red, PART.extra, 0.4, k.b.chest.out);
      k.lump(at, [1.8, 1.6, 1.2], red, PART.extra);
    },
  },
  waders: {
    top: C.blue, legs: { color: C.green, wide: [8.2, 7.2, 6.4], paint: (d, _k, s, c, v) => { if (cloud(s * 4, v * 9, 4) > 0.66) d.tone -= 1; if (c > 0.2 && near(v, 0.48, 0.06)) d.tone += near(v, 0.43, 0.012) || near(v, 0.53, 0.012) ? -1.6 : 0.5; } }, shoe: { kind: 'boot', color: C.slate, sole: C.black }, girth: 1.16,
    sleeve: { color: C.blue, to: 0.9, wide: [5, 4.4, 4], cuff: '#2c4488', paint: (d, k, s, _c, v) => { const [x, y] = [wrap(s * 1.5), wrap(v * 7)]; if (x < 0.3 || y < 0.3) set(d, k, '#2c4488', x < 0.3 && y < 0.3 ? -0.8 : 0.3); } },
    chest: (d, k, s, c, v) => {
      const bib = c > 0 ? 0.26 + Math.max(0, Math.abs(s) - 0.56) * 1.3 : 0.44;
      const strap = near(Math.abs(s), c > 0 ? 0.5 : 0.3, 0.1) && v < bib;
      if (strap) { set(d, k, C.slate, near(wrap(v * 14), 0.5, 0.1) ? -0.6 : 0.4); if (c > 0 && near(v, bib - 0.05, 0.03)) set(d, k, C.gold, 1.6); return; }
      if (v > bib) {
        set(d, k, C.green); if (v < bib + 0.03) d.tone += 1.1; if (cloud(s * 5, v * 6, 7) > 0.68) d.tone -= 0.8;
        // A pocket, with flies in it, none of which ever caught anything.
        if (c > 0 && Math.abs(s) < 0.4 && v > 0.44 && v < 0.74) { d.tone -= 0.4; if (v < 0.48 || near(Math.abs(s), 0.38, 0.03) || v > 0.72) d.tone += 1.2; for (const [x, y, hex] of [[-0.2, 0.57, C.red], [0.05, 0.62, C.white], [0.24, 0.56, C.gold]] as const) if (Math.hypot((s - x) * 9, (v - y) * 24) < 1) set(d, k, hex, 1); }
        if (near(v, 0.9, 0.03)) set(d, k, C.slate); return;
      }
      const [x, y] = [wrap(s * 2.6), wrap(v * 5)]; if (x < 0.3 || y < 0.3) set(d, k, '#2c4488', x < 0.3 && y < 0.3 ? -0.8 : 0.3);
      if (c > 0 && near(s, 0, 0.04)) d.tone -= 1.2;
    },
    collar: { color: C.blue, deep: 2.8 },
  },
  lifevest: {
    top: C.orange, legs: { color: C.blue, to: 0.42, wide: [7.2, 6.8, 6], paint: (d, k, s) => { if (near(Math.abs(s), 0.96, 0.06)) set(d, k, C.white); } }, sleeve: { color: C.cyan, to: 0.44, wide: [5.2, 5.4, 5], cuff: C.white }, shoe: { kind: 'sandal', color: C.white }, girth: 1.18,
    hem: { color: C.blue, drop: 5, flare: 1, stiff: true },
    chest: (d, k, s, c, v) => { if (v > 0.9) set(d, k, C.blue); void s; void c; },
    more: (k) => {
      const { neck, chest } = k.b;
      // Four fat pads, three straps, and a whistle that somebody has asked them to stop.
      const foam: Parameters<Kit['torso']>[0] = (d, a, v, s, c) => {
        d.mat = k.mat(C.orange); d.tone += (cloud(a * 9, v * 8, 3) - 0.5) * 0.8;
        if (c > 0 && near(s, 0, 0.05)) d.tone -= 2.6;
        for (const y of [0.34, 0.56, 0.78]) { if (near(v, y, 0.035)) { set(d, k, C.ink, near(v, y - 0.02, 0.012) ? 1.4 : 0.4); if (c > 0 && near(s, 0, 0.14)) set(d, k, C.gray, 1.6); } else if (near(v, y - 0.06, 0.022) || near(v, y + 0.06, 0.022)) d.tone -= 0.9; }
        if (c > 0 && near(s, 0.52, 0.2) && near(v, 0.24, 0.03)) set(d, k, C.white, 0.8);
        if (c < 0 && v > 0.14 && v < 0.27 && Math.abs(s) < 0.62 && near(wrap(s * 3.2), 0.5, 0.32)) set(d, k, C.white, 0.4);
      };
      k.torso(foam, 0.1, 0.86, 1.3, PART.extra);
      const at = (x: number, u: number, o: number): V3 => add(add(add(neck, chest.side, x), chest.up, u), chest.out, o);
      const roll = k.plain(C.orange, 1, 6);
      k.rope([at(-5.6, -6, 7), at(-7.2, 0, 3.4), at(-6.4, 2.6, -2.4), at(0, 3, -6.2), at(6.4, 2.6, -2.4), at(7.2, 0, 3.4), at(5.6, -6, 7)], [2.7, 3.1, 3.3, 3.6, 3.3, 3.1, 2.7], roll, PART.extra, 0.9);
      k.rope([at(3.4, -5, 9), at(4, -9, 10), at(3.4, -12, 10.4)], [0.35, 0.35, 0.35], k.plain(C.white, 0), PART.hand[0]); k.lump(at(3.4, -13, 10.6), [1.7, 1.1, 1.1], k.plain(C.yellow, 0), PART.hand[0]);
    },
  },
  sweater: {
    top: WOOL, legs: { color: C.blue, wide: [6.4, 5, 5.2], paint: (d, _k, s, c, v) => worn(d, c, s, v) }, shoe: { kind: 'boot', color: C.black }, girth: 1.18,
    sleeve: { color: WOOL, to: 0.99, wide: [6, 5.6, 4.8], paint: (d, _k, s, c, v) => { if (v > 0.9) return rib(d, Math.atan2(s, c) * 14); if (!(c > 0 && cable(d, s * 2.6, v))) purl(d, s, v * 0.9); } },
    hem: { color: WOOL, drop: 7, flare: 0.4, stiff: true, paint: (d, _k, _s, _c, _v, a) => rib(d, a * 150) },
    chest: (d, _k, s, c, v) => {
      if (v < 0.05) return;
      // Two cables, a ladder, and a pattern that says which town to send you back to.
      const x = Math.abs(s);
      if (cable(d, (x - 0.5) * 6, v) || (x < 0.14 && cable(d, s * 7, v + 0.05))) return;
      if (near(x, 0.27, 0.07)) { d.tone += wrap(v * 15) < 0.4 ? 0.9 : -0.7; return; }
      purl(d, s, v); void c;
    },
    more: (k) => {
      const { neck, chest } = k.b;
      const ring = (r: number, h: number, v: number) => ({ at: add(add(neck, chest.up, h), chest.out, -0.6), side: mul(chest.side, r * 1.1), out: mul(chest.out, r), v });
      k.r.tube([ring(4.6, 5, 0), ring(6, 5.2, 0.2), ring(6.6, 3, 0.6), ring(6.4, -0.4, 1)], (d, a) => { d.mat = k.mat(WOOL); rib(d, a * 130); }, PART.neck);
    },
  },
  wetsuit: {
    top: C.ink, girth: 0.98, shoe: { kind: 'bare', color: C.white },
    legs: { color: C.ink, to: 0.97, wide: [7.8, 4.7, 3.4], paint: (d, k, s, _c, v, i) => { const q = i ? -s : s; if (q > 0.5) set(d, k, C.cyan, 0.2); if (near(q, 0.5, 0.05)) d.tone += 1; if (v > 0.93) set(d, k, C.yellow); } },
    sleeve: { color: C.ink, to: 0.97, wide: [4.6, 3.6, 2.9], paint: (d, k, s, _c, v, i) => { const q = i ? -s : s; if (v < 0.16) set(d, k, C.yellow); else if (near(v, 0.17, 0.014)) d.tone -= 1; else if (q > 0.62) set(d, k, C.cyan, 0.2); } },
    chest: (d, k, s, c, v) => {
      const x = Math.abs(s);
      if (v < 0.14 && x > 0.4) set(d, k, C.yellow);
      else if (x > 0.7 - v * 0.16) { set(d, k, C.cyan, 0.2); if (x < 0.75 - v * 0.16) d.tone += 1; } else d.tone += c > 0 && near(s, -0.3, 0.07) ? 1.5 : 0;
      if (c > 0 && Math.hypot((s - 0.28) * 7, (v - 0.27) * 19) < 1.5) { set(d, k, C.yellow, 0.4); if (near(wrap((v - 0.2) * 10 + Math.sin(s * 30) * 0.12), 0.7, 0.2)) set(d, k, C.ink); }
      if (c < 0 && near(s, 0, 0.05) && v < 0.86) set(d, k, C.gray, Math.sin(v * 150) > 0 ? 1.4 : -0.5);
    },
    more: (k) => {
      const { neck, chest } = k.b;
      const ring = (r: number, h: number, v: number) => ({ at: add(add(neck, chest.up, h), chest.out, -0.6), side: mul(chest.side, r * 1.1), out: mul(chest.out, r), v });
      k.r.tube([ring(4.7, 4, 0), ring(5.4, 3.6, 0.3), ring(6, 0, 1)], k.plain(C.ink, 0.5), PART.neck);
      const at = k.onChest(0, 0.1, true, 0.8); k.rope([at, add(at, chest.up, -7), add(add(at, chest.up, -15), chest.out, -1 - k.drag)], [0.5, 0.5, 0.6], k.plain(C.yellow, 0), PART.extra);
    },
  },
  lobster: {
    top: SHELL, legs: { color: SHELL, wide: [6.8, 5.8, 5.2], paint: (d, k, _s, _c, v) => plates(d, k, v * 6) }, sleeve: { color: SHELL, to: 0.98, wide: [5.6, 5, 4.6], paint: (d, k, _s, _c, v) => plates(d, k, v * 5) }, shoe: { kind: 'boot', color: C.orange, sole: C.brown }, girth: 1.2,
    hem: { color: SHELL, drop: 7, flare: 0.6, stiff: true, paint: (d, k, s, c, v) => { if (c > 0 && Math.abs(s) < 0.56) { set(d, k, C.pink); if (near(v, 0.5, 0.1)) set(d, k, C.orange, -0.4); } else plates(d, k, v * 1.6); } },
    chest: (d, k, s, c, v) => {
      if (c > 0 && Math.abs(s) < 0.58 && v > 0.08) { set(d, k, C.pink, 0.3); const u = wrap(v * 6.4 + s * s * 0.5); if (u < 0.16) { set(d, k, C.orange, -0.8); } else if (u < 0.3) d.tone += 0.9; if (near(Math.abs(s), 0.55, 0.05)) d.tone -= 1.6; return; }
      plates(d, k, v * 6.4 + Math.abs(s) * 0.3);
    },
    more: (k) => {
      const { hips, chest, hands } = k.b;
      const red = k.plain(SHELL, 1, 5);
      const claw = k.plain('#ea5a3c', 1, 6);
      // Claws. He is asked about them, and shows you.
      for (const i of [0, 1] as const) {
        const h = hands[i]; const d = i ? -1 : 1; const snap = 1 + 0.5 * Math.max(0, Math.sin(k.t * 2.6 + i * 2));
        k.lump(add(h.at, h.up, 4), [5.4, 7.4, 8], (x, a, v) => { claw(x, a, v, 0, 0); if (chance(Math.floor(a * 16), Math.floor(v * 7), 5) > 0.86) x.tone += 1.2; }, PART.hand[i], h);
        const tip = (q: number, along: number, r: number): V3 => add(add(add(h.at, h.up, along), h.out, q), h.side, d * r);
        k.rope([tip(3.6, 8, 0), tip(7 + snap, 14, 0), tip(5.6 + snap, 20, 0), tip(2 + snap * 0.6, 24, 0)], [5, 4.6, 3, 0.4], claw, PART.hand[i], 0.8);
        k.rope([tip(-3.6, 8, 0), tip(-5.8 - snap * 0.6, 13.6, 0), tip(-3.6 - snap * 0.5, 19, 0)], [3.6, 2.9, 0.4], claw, PART.hand[i], 0.8);
      }
      // Three pairs of spare legs, stuffed.
      for (const [n, v] of [0.36, 0.56, 0.76].entries()) for (const d of [-1, 1]) { const at = k.onChest(d * 0.97, v, false, 0.5); const w = Math.sin(k.t * 5 + n * 1.3 + d) * 0.5 - k.drag * 0.5; k.rope([at, add(add(at, chest.side, d * 6), chest.up, 1.8 + w), add(add(at, chest.side, d * 10), chest.up, -3.8 + w)], [1.9, 1.7, 0.6], k.plain(C.orange, 0.6, n), PART.extra); }
      // And a tail.
      const s = k.drag + Math.sin(k.t * 2.6) * 0.5;
      const tail: V3[] = [[0, 3, -6], [0, -4, -10 - s], [0, -12, -12 - s * 1.6], [0, -18, -11 - s * 2]].map(([x, y, z]) => add(add(add(hips.at, hips.side, x), hips.up, y), hips.out, z));
      k.rope(tail, [8, 7.4, 6, 4.6], (d, a, v) => { red(d, a, v, 0, 0); plates(d, k, v * 5); }, PART.extra, 0.6, hips.out);
      for (const x of [-1.5, -0.5, 0.5, 1.5]) k.rope([tail[3], add(add(tail[3], hips.side, x * 3.6), hips.up, -4), add(add(tail[3], hips.side, x * 5), hips.up, -7.6 + Math.abs(x))], [1.2, 2.6, 1.6], red, PART.extra, 0.35, hips.out);
    },
  },

  // ---- Only for people who live there ----

  peacoat: {
    top: NAVY, legs: { color: C.slate, wide: [6.8, 5.6, 5.2] }, sleeve: { color: NAVY, to: 0.97, wide: [5.6, 5.1, 4.9], paint: (d, k, _s, _c, v) => { if (near(v, 0.82, 0.016) || near(v, 0.87, 0.016) || near(v, 0.92, 0.016)) set(d, k, C.gold, 0.6); } }, shoe: { kind: 'boot', color: C.black }, girth: 1.28,
    hem: { color: NAVY, drop: 12, flare: 2.6, stiff: true, paint: (d, k, s, c, v) => { if (c > 0) { if (near(s, 0.3, 0.03)) d.tone -= 1.8; brass(d, k, s, v, 0.3, -0.1, 0.3, 0.5); } } },
    chest: (d, k, s, c, v) => {
      if (c <= 0) { if (near(s, 0, 0.025)) d.tone -= 1.4; return; }
      const open = 0.26 * (1 - v / 0.34);
      if (v < 0.34 && Math.abs(s) < open) return set(d, k, C.white);
      if (v < 0.42 && Math.abs(s) < open + 0.42 * Math.min(1, (0.46 - v) * 4)) { d.tone += 0.9; if (Math.abs(s) > open + 0.42 * Math.min(1, (0.46 - v) * 4) - 0.07) d.tone -= 2.6; }
      if (near(s, 0.3, 0.025) && v > 0.4) d.tone -= 1.5;
      brass(d, k, s, v, 0.3, 0.42, 1.04);
    },
    collar: { color: NAVY, deep: 3.8 },
  },
  harborsuit: {
    top: '#4c5270', legs: { color: '#4c5270', wide: [6.2, 4.9, 4.4], paint: (d, _k, _s, c) => { if (near(c, 1, 0.014)) d.tone += 1.2; } }, sleeve: { color: '#4c5270', to: 0.93, wide: [4.8, 4.2, 3.8] }, shoe: { kind: 'shoe', color: C.black }, girth: 1,
    hem: { color: '#4c5270', drop: 8, flare: 1.2, stiff: true, paint: (d, _k, s, c, v) => { if (c > 0) { if (near(s, 0.05 - v * 0.14, 0.045)) d.tone -= 2; if (near(Math.abs(s), 0.58, 0.17) && near(v, 0.15, 0.03)) d.tone -= 1.5; } } },
    chest: (d, k, s, c, v) => {
      if (c <= 0) { if (near(s, 0, 0.025)) d.tone -= 1; return; }
      const open = 0.46 * (1 - v / 0.7);
      if (v < 0.7 && Math.abs(s) < open) {
        set(d, k, C.white, Math.abs(s) > open - 0.07 ? -1.6 : 0);
        // Red, and straight down, and held there by a clip.
        if (Math.abs(s) < 0.1 + v * 0.07) { set(d, k, C.red, v < 0.1 ? 0.8 : 0); if (near(v, 0.42, 0.018)) set(d, k, C.gold, 2); } return;
      }
      const lapel = open + 0.24 * Math.min(1, (0.78 - v) * 2.6);
      if (v < 0.76 && Math.abs(s) < lapel) { d.tone += 0.9; if (Math.abs(s) > lapel - 0.07) d.tone -= 2.4; }
      if (near(s, 0.03, 0.04) && v > 0.72) d.tone -= 1.8;
      if (near(s, -0.04, 0.05) && near(v, 0.82, 0.026)) set(d, k, C.ink, 1);
      // A badge that says what he is, in case of an argument.
      if (near(s, 0.6, 0.15) && near(v, 0.33, 0.036)) set(d, k, near(v, 0.33, 0.012) ? C.slate : C.gold, 1.2);
    },
    collar: { color: C.white, deep: 1.9 },
  },
  galley: {
    top: C.white, legs: { color: C.slate, wide: [6.4, 5, 4.4] }, sleeve: { color: C.white, to: 0.56, wide: [5.6, 5.4, 5], cuff: C.chalk }, shoe: { kind: 'shoe', color: C.black }, girth: 1.3,
    hem: { color: C.white, drop: 24, flare: 4, folds: 3, paint: (d, k, s, c, v) => { if (c < 0) set(d, k, C.slate); else if (Math.hypot((s - 0.2) * 7, (v - 0.3) * 5) < 0.8) set(d, k, C.bone); } },
    chest: (d, k, s, c, v) => {
      if (near(v, 0.84, 0.04)) return set(d, k, C.white, -1.4);
      const bib = c > 0 && v > 0.2 && Math.abs(s) < 0.5 + v * 0.12;
      const strap = near(Math.abs(s), 0.46, 0.08) && v <= 0.2;
      if (bib || strap) { set(d, k, C.white, 0.5); if (bib && (v < 0.24 || Math.abs(s) > 0.45 + v * 0.12)) d.tone -= 1.5; if (bib && Math.hypot((s + 0.16) * 8, (v - 0.5) * 18) < 1) set(d, k, C.bone, 0.3); if (bib && Math.hypot((s - 0.1) * 11, (v - 0.64) * 22) < 1) set(d, k, '#b0603c'); return; }
      if (Math.sin(s * 24 + (c > 0 ? 0 : 1)) > 0.4) set(d, k, '#8c3a44');
    },
    collar: { color: '#8c3a44', deep: 2.8 },
    more: (k) => { const at = k.onChest(0, 0.1, false, 1.6); const red = k.plain(C.red, 1, 3); for (const d of [-1, 1]) k.rope([at, add(add(at, k.b.chest.side, d * 2.4), k.b.chest.up, -3.4)], [1, 1.6], red, PART.extra, 0.5, k.b.chest.out); k.lump(at, [1.5, 1.3, 1], red, PART.extra); },
  },
  blazer: {
    top: '#3e7a4c', legs: { color: C.bone, wide: [6.8, 5.6, 5] }, sleeve: { color: '#3e7a4c', to: 0.95, wide: [5.4, 5, 4.6] }, shoe: { kind: 'shoe', color: C.brown }, girth: 1.3,
    hem: { color: '#3e7a4c', drop: 8, flare: 1.8, stiff: true, paint: (d, _k, s, c) => { if (c > 0 && near(s, 0.05, 0.045)) d.tone -= 2; } },
    chest: (d, k, s, c, v) => {
      if (c <= 0) { if (near(s, 0, 0.025)) d.tone -= 1; return; }
      const open = 0.42 * (1 - v / 0.66);
      if (v < 0.66 && Math.abs(s) < open) { set(d, k, C.white, Math.abs(s) > open - 0.07 ? -1.6 : 0); if (near(s, 0, 0.045) && near(wrap(v * 6), 0.5, 0.15)) set(d, k, C.slate); return; }
      const lapel = open + 0.3 * Math.min(1, (0.74 - v) * 2.6);
      if (v < 0.72 && Math.abs(s) < lapel) { d.tone += 0.9; if (Math.abs(s) > lapel - 0.07) d.tone -= 2.4; }
      // ASK ME. Nobody has.
      if (near(s, 0.58, 0.17) && near(v, 0.36, 0.05)) set(d, k, near(v, 0.36, 0.016) && near(s, 0.58, 0.11) ? C.red : C.white, 0.8);
      if (near(s, -0.02, 0.06) && near(wrap((v - 0.7) * 7), 0.5, 0.2) && v > 0.7) set(d, k, C.gold, 1.4);
    },
    collar: { color: C.white, deep: 2 },
    more: (k) => { const at = k.onChest(0, 0.06, false, 2); const red = k.plain(C.red, 1, 3); for (const d of [-1, 1]) k.rope([at, add(at, k.b.chest.side, d * 3), add(at, k.b.chest.side, d * 5.4)], [0.9, 2.2, 2.7], red, PART.extra, 0.5, k.b.chest.out); k.lump(at, [1.3, 1.5, 1.1], red, PART.extra); },
  },
  keeper: {
    top: C.bone, legs: { color: C.slate, wide: [6, 4.8, 4.6], paint: (d, _k, s, c, v) => worn(d, c, s, v) }, shoe: { kind: 'boot', color: C.red, sole: C.white }, girth: 1.34,
    sleeve: { color: C.bone, to: 1.05, wide: [6.8, 7, 6.6], paint: (d, k, _s, _c, v) => { strips(d, k, v, 4.4, SEA); if (v > 0.96) d.tone -= 0.6; } },
    // It was whoever's before. It comes down to the knees.
    hem: { color: C.bone, drop: 19, flare: 3, folds: 2, paint: (d, k, _s, _c, v, a) => { if (v > 0.86) { set(d, k, SEA); rib(d, a * 150); } else strips(d, k, v * 0.78 + 0.1, 3, SEA); } },
    chest: (d, k, s, _c, v) => { strips(d, k, v + s * s * 0.012, 4.6, SEA); if (chance(Math.floor(s * 20 + 30), Math.floor(v * 40), 4) > 0.9) d.tone -= 0.6; },
    more: (k) => {
      const { neck, chest } = k.b;
      const ring = (r: number, h: number, v: number) => ({ at: add(add(neck, chest.up, h), chest.out, -0.4), side: mul(chest.side, r * 1.14), out: mul(chest.out, r), v });
      k.r.tube([ring(5.4, 3, 0), ring(7.4, 2, 0.4), ring(8, -1, 1)], (d, a) => { d.mat = k.mat(SEA); rib(d, a * 120); }, PART.neck);
    },
  },
};
const { peacoat } = ashoreOnly;
export const ashore: Record<string, Wear> = { ...ashoreOnly, purser: { ...peacoat, girth: 1.04, top: RUST, sleeve: { ...peacoat.sleeve, color: RUST }, hem: { ...peacoat.hem!, color: RUST }, collar: { color: RUST, deep: 3.4 } } };
/** A lobster's. */
function plates(d: Dab, k: Kit, v: number): void { const u = wrap(v); if (u < 0.14) { set(d, k, '#7c1c28'); } else if (u < 0.3) d.tone += 1.1; }
