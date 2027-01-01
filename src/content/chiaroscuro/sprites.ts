/** The keepers of the Abbey of Seven Panes, and the three Shadow Aspects. */
import type { FrameSet, Image } from '../../format/types.ts';
import {
  type Lamp, type Stuff, BRASS, BRONZE, Easel, FIRE, INDIGO, LEAF, LIVING, MOONLIGHT, NIGHT, OAK, PANES, PAPER, VIOLET_FIRE, billow, chance, cloud, mix,
} from './easel.ts';
import { flame } from './rooms/stone.ts';

/** Somebody who never turns or walks: one picture with the mouth shut, and one with it open. */
const sitter = (w: number, h: number, lamps: Lamp[], draw: (e: Easel, talking: boolean) => void, ambient = { cool: 0.34, warm: 0.1 }): { S: FrameSet } => {
  const picture = (talking: boolean): Image => {
    const e = new Easel(w, h);
    draw(e, talking);
    return e.figure(lamps, ambient);
  };
  const still = picture(false);
  return { S: { stand: still, walk: [still], talk: picture(true) } };
};

const cloth = (cool: number[], warm = cool): Stuff => ({ cool, warm, violet: cool });
const FAIR = cloth([19, 20, 10, 28, 22, 1]);
const TAN = cloth([19, 2, 20, 34, 28, 22]);
const BROWN = cloth([29, 19, 2, 20, 10, 28]);
const DEEP = cloth([29, 19, 35, 2, 20, 34]);
const NAVY_ROBE = cloth([0, 16, 17, 6, 14, 15], [0, 16, 17, 6, 18, 14]);
const GREEN_CLOAK = cloth([0, 16, 23, 24, 5, 13], [0, 29, 23, 24, 5, 7]);
const SHAWL = cloth([0, 17, 18, 4, 14, 33, 26], [0, 17, 18, 4, 33, 28, 22]);
const DRAB = cloth([0, 29, 19, 8, 30, 15], [0, 29, 19, 8, 34, 28]);
const SEA_COAT = cloth([0, 16, 25, 3, 26, 1], [0, 27, 25, 3, 26, 22]);
const SNOW = cloth([11, 12, 15, 31, 1, 1]);
const STRAW = cloth([29, 8, 30, 34, 21, 22]);
const KEY: Lamp = { x: 2, y: 4, z: 26, reach: 46, power: 0.72 };
const MID = 16;

interface Face { skin: Stuff; brow: Stuff; top?: number; wide?: number; talking: boolean; old?: boolean }
/** A face from the front: brows, eyes, nose and mouth, in the same proportions as the kids have. */
function face(e: Easel, { skin, brow, top = 5, wide = 7, talking, old }: Face): void {
  e.fill(MID - wide, top, wide * 2, 14, skin, (x, y) => {
    const [u, v] = [(x + 0.5 - MID) / wide, (y + 0.5 - top - 7) / 7];
    const d = Math.hypot(u / (v > 0.3 ? 1 - (v - 0.3) * 0.45 : 1), v) ** 1.25;
    return d > 1 ? null : { tone: 0.62, nx: u * 0.55, ny: v * 0.4 };
  });
  for (const s of [-1, 1]) {
    const x = s < 0 ? MID - 5 : MID + 2;
    e.fill(x, top + 4, 3, 1, brow, () => ({ tone: 0.7 }));
e.fill(s < 0 ? x : x + 1, top + 6, 2, 2, PAPER, (i) => (i === (s < 0 ? x + 1 : x + 2) ? { of: NIGHT, glow: 0.02 } : { of: MOONLIGHT, glow: 0.98 }));
    if (old) e.dab(x + (s < 0 ? 0 : 2), top + 9, skin, { tone: 0.5 });
    e.dab(x + (s < 0 ? 0 : 2), top + 10, skin, { tone: 0.74 });
  }
  e.fill(MID, top + 7, 1, 3, skin, () => ({ tone: 0.95, nx: -0.4 })).fill(MID + 1, top + 8, 1, 3, skin, () => ({ tone: 0.32 })).dab(MID - 1, top + 10, skin, { tone: 0.38 });
  if (talking) e.fill(MID - 2, top + 11, 4, 3, NIGHT, (x, y) => (y === top + 11 && x > MID - 2 && x < MID + 1 ? { of: PAPER, tone: 0.9 } : { tone: 0.02 }));
  else e.fill(MID - 2, top + 12, 4, 1, skin, () => ({ tone: 0.12 }));
}

/** A robe to the floor, hanging in folds. */
function robe(e: Easel, of: Stuff, { from = 18, to = 50, shoulder = 9, hem = 11.5, folds = 7 }: { from?: number; to?: number; shoulder?: number; hem?: number; folds?: number } = {}): void {
  e.lathe(MID - 0.5, from, to - from, (t) => mix(shoulder * 0.72, shoulder, t * 9) + (hem - shoulder) * t ** 1.4 - Math.sin(Math.min(1, t * 2.2) * Math.PI) * 0.8, of, (u, r) => {
    const t = r / (to - from);
    const k = Math.sin(u * folds + Math.sin(r / 8) * 0.9);
    return (0.8 + k * 0.26 * Math.min(1, t * 2.4)) * (t > 0.95 ? 0.7 : 1);
  });
}
const sleeve = (e: Easel, of: Stuff, from: [number, number], elbow: [number, number], hand: [number, number], skin: Stuff, width = 6): void => {
  e.thing(() => {
    e.stroke([from, elbow, hand], (t) => width * (0.8 + t * 0.35), of, (t, u) => 0.9 * (0.85 + 0.15 * Math.sin(t * 9 + u * 2)));
  }, { edge: 0.4, dx: 1, dy: 2, shadow: 0.6 });
  e.round(hand[0], hand[1], 1.8, 1.8, skin, 0.9);
};
const feet = (e: Easel, of = OAK): void => { for (const x of [MID - 5, MID + 4]) e.round(x, 50, 3.4, 1.6, of, 0.5); };

/** The Keeper: a long white beard, a robe the color of the hour, gloves, and wax on both sleeves. The candle is on the end of the staff. */
export const keeper = sitter(32, 54, [KEY, { x: 27, y: 9, z: 12, reach: 16, power: 0.7 }], (e, talking) => {
  feet(e);
  robe(e, NAVY_ROBE, { to: 51, shoulder: 9.5, hem: 12 });
  // A gold band down the front and around the hem.
  e.fill(MID - 2, 20, 4, 31, BRASS, (x, y) => ({ tone: x === MID - 2 || x === MID + 1 ? 0.45 : (y % 5 === 0 ? 1.1 : 0.75) }));
  e.fill(3, 47, 26, 2, BRASS, (x) => (x > 4 && x < 27 ? { tone: x % 3 ? 0.8 : 0.45, nx: (x - MID) / 14 } : null));
  // The hood, pushed back a little.
  e.thing(() => e.fill(5, 0, 23, 21, NAVY_ROBE, (x, y) => {
    const [u, v] = [(x + 0.5 - MID) / 10.5, (y - 10) / 10.5];
    return Math.hypot(u, v) > 1 ? null : { tone: 0.95 - 0.25 * Math.abs(Math.sin(u * 6)), nx: u * 0.9, ny: v * 0.8 };
  }), { shadow: 1 });
  e.fill(8, 3, 16, 17, NAVY_ROBE, (x, y) => (Math.hypot((x + 0.5 - MID) / 8, (y - 11.5) / 8.5) < 1 ? { tone: 0.12 } : null));
  face(e, { skin: TAN, brow: SNOW, top: 4, talking, old: true });
  e.fill(8, 14, 16, 15, SNOW, (x, y) => {
    const t = (y - 14) / 15;
    const half = 6.8 * (1 - t ** 1.7) + 0.5;
    const u = (x + 0.5 - MID) / half;
    if (Math.abs(u) > 1 || (y < 18 && Math.abs(x + 0.5 - MID) < 3)) return null;
    return { tone: 0.78 + 0.25 * Math.sin(x * 2.1 + t * 4), nx: u * 0.7 };
  });
  e.fill(MID - 4, 15, 8, 1, SNOW, () => ({ tone: 0.95 }));
  // The staff.
  e.thing(() => {
    e.stroke([[27, 14], [27, 52]], 2, OAK, (t) => (Math.floor(t * 30) % 7 === 0 ? 0.5 : 0.95));
    e.lathe(26.5, 12, 3, (_, r) => [3, 2, 1.5][r], BRASS, 0.95);
    e.lathe(26.5, 8, 4, () => 1.2, PAPER, 1);
  }, { shadow: 1 });
  flame(e, 27, 7, 7, 1.7, FIRE, 2);
  sleeve(e, NAVY_ROBE, [7, 23], [5, 32], [12, 35], PAPER);
  sleeve(e, NAVY_ROBE, [24, 23], [26, 29], [26, 32], PAPER);
  for (const [x, y] of [[6, 33], [8, 36], [24, 28], [25, 30]]) e.dab(x, y, PAPER, { tone: 1.1 });
});

/** The Gardener: a hat like a haystack, a cloak with dew on it, and green up to both elbows. */
export const gardener = sitter(36, 52, [{ ...KEY, x: 4 }], (e, talking) => {
  feet(e, BRASS);
  robe(e, OAK, { to: 50, shoulder: 8, hem: 9.5 });
  // The cloak, open down the front.
  e.fill(3, 17, 30, 32, GREEN_CLOAK, (x, y) => {
    const t = (y - 17) / 32;
    const half = mix(6.5, 10, t * 6) + t * 3.2;
    const u = (x + 0.5 - MID) / half;
    if (Math.abs(u) > 1 || Math.abs(u) < 0.2 + t * 0.34 || y > 47 + 2 * cloud(x / 2, 1, 3)) return null;
    return { tone: (chance(x, y, 5) > 0.965 ? 1.5 : 0.86 + 0.25 * Math.sin(u * 9 + t * 2)) * (Math.abs(u) < 0.27 + t * 0.34 ? 1.2 : 1), nx: u * 0.9 };
  });
  e.round(MID - 0.5, 20, 2, 1.6, BRASS, 1.1);
  face(e, { skin: BROWN, brow: OAK, top: 5, talking });
  for (const s of [-1, 1]) e.fill(s < 0 ? 7 : 22, 10, 3, 7, OAK, (_, y) => ({ tone: 0.6 + (y % 2) * 0.3 }));
  e.thing(() => {
    e.fill(1, 1, 31, 9, STRAW, (x, y) => {
      const brim = Math.hypot((x + 0.5 - MID) / 15, (y - 6.5) / 2.6);
      const crown = y < 7 && Math.abs(x + 0.5 - MID) < 7.5 - Math.max(0, 3 - y);
      if (crown && y >= 1) return y === 5 || y === 6 ? { of: GREEN_CLOAK, tone: 0.9 } : { tone: 0.9 + ((x + y) % 2) * 0.16, nx: (x - MID) / 9, ny: -0.3 };
      return brim < 1 ? { tone: (y > 7 ? 0.5 : 0.95) + ((x * 3 + y) % 4 === 0 ? 0.15 : 0), ny: y > 7 ? 0.4 : -0.5 } : null;
    });
  }, { dx: 0, dy: 2, shadow: 0.55 });
  // A glass flower in a pot, held like something asleep.
  sleeve(e, GREEN_CLOAK, [6, 23], [5, 30], [11, 34], LEAF);
  sleeve(e, GREEN_CLOAK, [25, 23], [27, 30], [20, 34], LEAF);
  e.thing(() => e.lathe(15.5, 32, 7, (t) => 4.4 - t * 1.4, BRONZE, (_, r) => (r < 2 ? 1.1 : 0.8)), { dx: 1, dy: 1 });
  e.stroke([[16, 32], [15, 27], [17, 23]], 1, LEAF, 1.1).stroke([[15, 29], [12, 27]], 1, LEAF, 1);
  for (const [dx, dy, g] of [[0, 0, 1], [-1, -1, 0.9], [1, -1, 0.7], [-2, 0, 0.8], [2, 0, 0.55], [0, -2, 0.95], [-1, 1, 0.6], [1, 1, 0.45], [0, -1, 0.6]]) e.dab(17 + dx, 22 + dy, PANES[3], { glow: g });
});

/** The Weaver: a knot of white hair with a shuttle through it, a shawl of her own making, and a thread between her hands that isn't there. */
export const weaver = sitter(32, 52, [KEY], (e, talking) => {
  feet(e);
  robe(e, INDIGO, { to: 50, shoulder: 8, hem: 11.5, folds: 9 });
  e.fill(3, 44, 27, 3, BRASS, (x, y) => (Math.abs(x + 0.5 - MID) < 11.2 && (x + y) % 3 ? { tone: 0.75, nx: (x - MID) / 13 } : null));
  // The shawl: bands of pattern, with a fringe.
  e.thing(() => e.fill(3, 17, 26, 20, SHAWL, (x, y) => {
    const t = (y - 17) / 19;
    const u = (x + 0.5 - MID) / (mix(6, 11, t * 3.4) + 1);
    const low = 35 - Math.abs(x + 0.5 - MID) * 0.55;
    if (Math.abs(u) > 1 || y > low) return null;
    if (y > low - 2) return (x % 2 ? { of: PAPER, tone: 0.75 } : null);
    const band = Math.floor((y + Math.abs(x + 0.5 - MID) * 0.55) / 3) % 4;
    const at = (x + (y % 2)) % 4;
    return { of: band === 1 ? BRASS : band === 3 ? PAPER : SHAWL, tone: band % 2 ? (at < 2 ? 0.85 : 0.4) : 0.88 + 0.15 * Math.sin(x), nx: u * 0.85, ny: t < 0.2 ? -0.4 : 0 };
  }), { dx: 0, dy: 2, shadow: 0.6 });
  e.thing(() => {
    e.round(MID - 0.5, 3, 4.6, 3, SNOW, (u) => 0.85 + 0.2 * Math.sin(u * 9));
    e.fill(7, 3, 18, 13, SNOW, (x, y) => { const d = Math.hypot((x + 0.5 - MID) / 8.6, (y - 10.5) / 8); return d > 1 ? null : { tone: 0.72 + 0.25 * Math.sin(Math.atan2(y - 3, x - MID) * 14), nx: (x - MID) / 10, ny: -0.3 }; });
  }, { shadow: 1 });
  e.stroke([[9, 5], [23, 1]], 1, BRASS, 1.1);
  face(e, { skin: FAIR, brow: SNOW, top: 5, wide: 6, talking, old: true });
  sleeve(e, INDIGO, [7, 25], [4, 32], [9, 33], FAIR, 5);
  sleeve(e, INDIGO, [24, 25], [27, 32], [22, 30], FAIR, 5);
  e.stroke([[10, 32], [13, 34], [17, 33], [21, 29]], 1, FIRE, 1, (t) => 0.65 + 0.35 * Math.sin(t * 3.1));
});

/** The Archivist: spectacles, ink, and an armful of sky. */
export const archivist = sitter(34, 52, [KEY], (e, talking) => {
  feet(e);
  robe(e, DRAB, { to: 50, shoulder: 8.5, hem: 10.5 });
  e.fill(MID - 1, 20, 2, 28, DRAB, () => ({ tone: 0.35 }));
  for (const y of [38, 42, 46]) e.dab(MID + 2, y, BRASS, { tone: 1.1 });
  e.thing(() => e.fill(7, 16, 18, 5, PAPER, (x, y) => (Math.abs(x + 0.5 - MID) < 5 + (y - 16) && (y < 19 || Math.abs(x + 0.5 - MID) > 2) ? { tone: 0.85 + 0.12 * (x % 2), ny: -0.3 } : null)), { shadow: 1 });
  // Hair that has been pushed back with inky hands.
  e.thing(() => e.fill(5, 0, 23, 15, OAK, (x, y) => {
    const a = Math.atan2(y - 10, x + 0.5 - MID);
    const d = Math.hypot((x + 0.5 - MID) / 9, (y - 9.5) / 8.4);
    return d > 0.94 + 0.16 * cloud(a * 7, 1, 7) ? null : { tone: 0.72 + 0.3 * Math.sin(a * 16), nx: (x - MID) / 11, ny: -0.4 };
  }), { shadow: 1 });
  face(e, { skin: DEEP, brow: OAK, top: 5, talking });
  for (const x0 of [MID - 6, MID + 1]) e.fill(x0, 10, 5, 4, BRASS, (x, y) => (x === x0 || x === x0 + 4 || y === 10 || y === 13 ? { tone: 1.1 } : null));
  e.dab(MID, 11, BRASS, { tone: 1 }); e.dab(MID - 1, 11, BRASS, { tone: 1 });
  // The sky, rolled up, with labels on.
  for (const [x1, y1, x2, y2] of [[10, 37, 24, 20], [6, 33, 27, 27], [8, 38, 30, 31], [11, 41, 26, 38]]) e.thing(() => {
    e.stroke([[x1, y1], [x2, y2]], 4, PAPER, (t) => (Math.abs(t - 0.45) < 0.05 ? 0.3 : 0.88));
    e.round(x2, y2, 1.6, 1.9, PAPER, (u, v) => (Math.hypot(u, v) < 0.6 ? 0.2 : 1));
  }, { dx: 1, dy: 1, edge: 0.3 });
  sleeve(e, DRAB, [7, 23], [5, 33], [15, 37], DEEP);
  sleeve(e, DRAB, [25, 23], [28, 32], [21, 33], DEEP);
});

/** The Bell-Ringer: built like a door, in a sea coat, with a rope over one shoulder and wool in both ears. */
export const ringer = sitter(34, 52, [KEY], (e, talking) => {
  for (const x of [MID - 5, MID + 4]) { e.fill(x - 3, 40, 7, 9, DRAB, (i) => ({ tone: 0.7, nx: (i - x) / 4 })); e.round(x, 49, 4, 2.4, OAK, 0.7); }
  e.lathe(MID - 0.5, 17, 27, (t) => 8 + 4 * Math.min(1, t * 5) - t * 0.6, SEA_COAT, (u, r) => 0.78 * (Math.abs(u) < 0.05 ? 0.4 : 1) * (r === 26 ? 0.5 : 1) * (0.92 + 0.14 * Math.sin(u * 8)));
  for (const y of [24, 29, 36, 40]) for (const s of [-1, 1]) e.round(MID - 0.5 + s * 4, y, 0.9, 0.9, BRASS, 1.1);
  e.fill(4, 32, 24, 3, OAK, (x, y) => (Math.abs(x + 0.5 - MID) < 12 ? { of: Math.abs(x - MID) < 2 ? BRASS : OAK, tone: y === 33 ? 0.95 : 0.6, nx: (x - MID) / 14 } : null));
  // The collar, turned up against the wind.
  e.thing(() => e.fill(6, 13, 20, 8, SEA_COAT, (x, y) => (Math.abs(x + 0.5 - MID) < 9.5 - (y - 13) * 0.35 && Math.abs(x + 0.5 - MID) > (y - 13) * 0.35 ? { tone: 1, nx: (x - MID) / 11, ny: y === 13 ? -0.6 : 0 } : null)), { shadow: 1 });
  face(e, { skin: TAN, brow: OAK, top: 4, wide: 8, talking });
  e.fill(8, 14, 16, 6, OAK, (x, y) => { const d = Math.hypot((x + 0.5 - MID) / 7.6, (y - 13) / 6.4); return d > 1 || (Math.abs(x + 0.5 - MID) < 3 && y < 18) ? null : { tone: 0.7 + 0.3 * chance(x, y, 9), nx: (x - MID) / 9 }; });
  if (!talking) e.fill(MID - 2, 16, 4, 1, TAN, () => ({ tone: 0.12 }));
  e.thing(() => {
    e.fill(7, 0, 18, 8, INDIGO, (x, y) => (Math.hypot((x + 0.5 - MID) / 8.8, (y - 7) / 7) < 1 ? { of: y > 4 ? SEA_COAT : INDIGO, tone: 0.85 + (x % 2) * 0.16 - (y === 5 ? 0.4 : 0), nx: (x - MID) / 10, ny: -0.3 } : null));
    e.round(MID - 0.5, 0.6, 1.8, 1.4, PAPER, 0.95);
  }, { dx: 0, dy: 1, shadow: 0.7 });
  for (const x of [7, 24]) e.round(x, 11, 1.8, 2.4, PAPER, 0.95);
  // The rope.
  e.thing(() => e.stroke([[8, 18], [13, 25], [20, 33], [25, 40]], 3, STRAW, (t) => (Math.floor(t * 26) % 3 ? 1 : 0.45)), { dx: 1, dy: 1 });
  sleeve(e, SEA_COAT, [5, 22], [3, 31], [6, 38], TAN, 7);
  sleeve(e, SEA_COAT, [27, 22], [30, 31], [26, 38], TAN, 7);
  e.thing(() => { for (const r of [5.5, 3.5]) for (let a = 0; a < 6.3; a += 0.15) e.dab(26 + Math.cos(a) * r * 0.7, 43 + Math.sin(a) * r, STRAW, { tone: Math.floor(a * 7) % 3 ? 1 : 0.5 }); }, { shadow: 1 });
});

/** The Velvet Moth: wings like somebody's best curtains, and eyes on them that do all the looking. */
export const moth = sitter(40, 56, [{ x: 20, y: 24, z: 30, reach: 40, power: 0.35, hue: 'cool' }], (e, talking) => {
  const open = talking ? 1 : 0.9;
  e.fill(0, 0, 40, 56, INDIGO, (x, y) => {
    const u = Math.abs(x + 0.5 - 20) / open;
    const fore = 1 - Math.hypot((u - 10) / 10.5, (y - 19 + (u - 10) * 0.55) / 13.5);
    const hind = 1 - Math.hypot((u - 7) / 8.5, (y - 37 - (u - 7) * 0.5) / 11.5);
    const ragged = (cloud(u, y / 2, 11) - 0.5) * 0.14;
    const f = fore + ragged > 0;
    if (!f && hind + ragged < 0) return null;
    const k = f ? fore : hind;
    const [ex, ey, er] = f ? [12.5, 17, 4.4] : [8, 39, 3.2];
    const eye = Math.hypot(u - ex, y - ey) / er;
    if (eye < 0.4) return { of: NIGHT, glow: 0.03 };
    if (eye < 0.8) return { of: FIRE, glow: talking ? 0.78 : 0.6 };
    if (eye < 1.08) return { of: NIGHT, glow: 0.05 };
    if (k < 0.1) return { of: PAPER, tone: (y + Math.floor(u)) % 3 ? 0.55 : 0.2 };
    if (k < 0.2) return { tone: 0.16 };
    if (k > 0.3 && k < 0.42) return { of: VIOLET_FIRE, glow: 0.24 + 0.18 * chance(x, y, 12) };
    return { tone: 0.55 + 0.4 * billow(u / 3, y / 3, 13) + (Math.abs(Math.sin(Math.atan2(y - 26, u) * 9)) < 0.14 ? 0.35 : 0), nx: (cloud(x, y, 14) - 0.5) * 0.5 };
  });
  e.thing(() => {
    e.lathe(19.5, 17, 30, (t) => 3.4 * Math.sin(0.6 + t * 2.3) ** 0.8, INDIGO, (_, r) => (r % 5 < 1 ? 0.35 : 1));
    for (let i = 0; i < 46; i++) { const a = chance(i, 1, 15) * 6.28; const d = chance(i, 2, 15) * 3.6; e.dab(19.5 + Math.cos(a) * d * 1.2, 18 + Math.sin(a) * d, PAPER, { tone: 0.45 + chance(i, 3, 15) * 0.5 }); }
    e.round(19.5, 12, 3.6, 3.4, INDIGO, 1);
  }, { shadow: 1, edge: 0.3 });
  for (const s of [-1, 1]) {
    const spine = Array.from({ length: 7 }, (_, i) => [19.5 + s * (1.5 + i * 1.5), 9 - Math.sin(i / 3.2) * 7 + i * 0.3] as const);
    e.stroke(spine, 1, PAPER, 0.95);
    for (const [x, y] of spine.slice(2)) e.dab(x + s, y + 2, PAPER, { tone: 0.6 });
    e.fill(19.5 + s * 2 - 1, 11, 2, 2, LIVING, () => ({ glow: talking ? 1 : 0.8 }));
  }
}, { cool: 0.5, warm: 0 });

/** The Hollow Choir: three masks of pale glass, and nobody behind them, holding one chord. */
export const choir = sitter(40, 58, [], (e, talking) => {
  const mask = (cx: number, cy: number, n: number) => {
    e.fill(cx - 8, cy + 3, 17, 55 - cy, INDIGO, (x, y) => {
      const t = (y - cy - 3) / (52 - cy);
      const u = (x - cx - Math.sin(t * 4 + n) * 2 * t) / (4.5 + t * 2.5);
      if (Math.abs(u) > 1 || t > 1 - 0.3 * cloud(x / 2, n, 16)) return null;
      return { tone: (0.95 + 0.4 * Math.sin(u * 5 + n)) * (1 - t * 0.55), nx: u * 0.6 };
    });
    e.thing(() => e.fill(cx - 7, cy - 9, 15, 19, LIVING, (x, y) => {
      const [u, v] = [(x - cx) / 6.3, (y - cy) / 8.6];
      const d = Math.hypot(u / (v > 0 ? 1 - v * v * 0.35 : 1), v);
      if (d > 1) return null;
      const [dx, dy] = [Math.abs(x - cx), y - cy];
      if (dy === -1 && dx > 1 && dx < 5) return { of: NIGHT, glow: 0.05 };
      if (dy === 0 && (dx === 2 || dx === 4)) return { of: NIGHT, glow: 0.3 };
      if (talking ? Math.hypot(dx / 1.9, (dy - 5) / 2.4) < 1 : dy === 5 && dx < 2) return { of: NIGHT, glow: 0.03 };
      const nose = x === cx && dy > -1 && dy < 3 ? 0.14 : x === cx + 1 && dy > 0 && dy < 3 ? -0.26 : 0;
      return { glow: Math.max(0.3, Math.min(1, 0.9 - u * 0.24 - d ** 4 * 0.24 + nose - (dy === -4 && dx > 1 && dx < 5 ? 0.2 : 0))) };
    }), { edge: 0.15, dx: 2, dy: 2, shadow: 0.5 });
  };
  mask(20, 10, 2);
  mask(8, 20, 0);
  mask(32, 22, 4);
}, { cool: 0.62, warm: 0 });

/** The Glass Eclipse: a dark pane with silver fire all around it. */
export const eclipse = sitter(40, 56, [], (e, talking) => {
  const [cx, cy, r] = [19.5, 24, 12];
  // What's left of a frame, and the wisp it stands on.
  e.fill(10, 36, 20, 20, SHAWL, (x, y) => { const t = (y - 36) / 20; const half = 4.5 * (1 - t) + 0.6; const u = (x - cx - Math.sin(t * 6) * 2.4) / half; return Math.abs(u) > 1 ? null : { tone: 0.9 * (1 - t * 0.5) + 0.2 * Math.sin(u * 4), nx: u * 0.6 }; });
  e.fill(0, 0, 40, 50, MOONLIGHT, (x, y) => {
    const q = Math.hypot(x - cx, (y - cy) * 0.86);
    if (q < r) {
      // Someone is in there, a long way down.
      const star = chance(x, y, 18) > 0.975;
      const edge = q > r - 1.4;
      const who = Math.hypot((x - cx) / 2, (y - 25) / 2.6) < 1 || (y > 27 && y < 34 && Math.abs(x - cx) < 1.6 + (y - 27) * 0.3);
      return { of: NIGHT, glow: edge ? 0.34 : who ? (talking ? 0.5 : 0.3) : star ? 0.8 : 0.02 };
    }
    const a = Math.atan2(y - cy, x - cx);
    const tongue = (talking ? 3.4 : 2.4) + 5.6 * cloud(a * 4 + 20, talking ? 2 : 1, 19) ** 2;
    const t = (q - r) / tongue;
    return t > 1 ? null : t > 0.72 ? { of: SHAWL, glow: 0.45 } : { of: a > 0.3 && a < 2.2 ? FIRE : MOONLIGHT, glow: Math.min(1, 1.1 - t * 0.55) };
  });
  // A crack, with light in it.
  e.stroke([[13, 17], [17, 21], [16, 25], [21, 29]], 1, LIVING, 1, (t) => 0.55 - t * 0.25);
}, { cool: 0.6, warm: 0 });

