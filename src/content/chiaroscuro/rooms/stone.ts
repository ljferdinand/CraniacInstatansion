/** What the abbey is built of: coursed walls, worn floors, clustered piers, pointed arches, leaded glass and candles. */
import { type Dab, type Easel, type Lamp, type Stuff, BRASS, DAYBREAK, FIRE, IRON, LEAF, MOONLIGHT, NIGHT, OAK, PALE_STONE, PANES, PAPER, SEA, SKY, SLATE, STONE, VIOLET_FIRE, billow, chance, cloud, ease, mix } from '../easel.ts';

/** Coursed masonry. No two stones are the same size, shade or shape, and damp has been at all of them. */
export function wall(e: Easel, x: number, y: number, w: number, h: number, { tone = 0.55, salt = 0, of = STONE }: { tone?: number; salt?: number; of?: Stuff } = {}): Easel {
  const tops = [0];
  while (tops.at(-1)! < h) tops.push(tops.at(-1)! + 7 + Math.floor(chance(tops.length, 1, salt) * 5));
  const joints = tops.map((_, r) => {
    const ends = [-Math.floor(chance(r, 2, salt) * 18)];
    while (ends.at(-1)! < w) ends.push(ends.at(-1)! + 12 + Math.floor(chance(ends.length, r + 9, salt) * 17));
    return ends;
  });
  /** Which stone each row, and each pixel along it, belongs to. */
  const course = Array.from({ length: h }, (_, v) => tops.findLastIndex((t) => v >= t));
  const along = joints.map((ends) => Array.from({ length: w }, (_, u) => ends.findLastIndex((t) => u >= t)));
  return e.fill(x, y, w, h, of, (px, py) => {
    const [u, v] = [px - x, py - y];
    const r = course[v];
    const ends = joints[r];
    const k = along[r][u];
    const [l, t, right, low] = [u - ends[k], v - tops[r], (ends[k + 1] ?? w) - u - 1, tops[r + 1] - v - 1];
    const wear = billow(px / 9, py / 7, salt + 3);
    const damp = mix(0.68, 1.1, billow(px / 38, py / 30, salt + 5) * 1.4 - 0.2);
    const stone = (0.82 + chance(k, r, salt + 7) * 0.36) * damp * tone;
    // Mortar, and corners that came off.
    const corner = Math.min(l, right) + Math.min(t, low);
    if (l === 0 || t === 0 || (corner < 2 && chance(k * 2 + (l < right ? 0 : 1), r * 2 + (t < low ? 0 : 1), salt + 8) > 0.45)) return { tone: tone * 0.3 };
    const crack = chance(k, r, salt + 11) > 0.9 && Math.abs(l - 3 - t * 0.7 - cloud(t / 2, k, salt) * 5) < 0.6;
    if (crack) return { tone: tone * 0.3 };
    return { tone: stone * mix(0.8, 1.16, wear), nx: l === 1 ? -0.4 : right === 0 ? 0.5 : (wear - 0.5) * 0.4, ny: t === 1 ? -0.55 : low === 0 ? 0.5 : (cloud(px / 4, py / 3, salt + 4) - 0.5) * 0.5 };
  });
}

/** Flagstones running back to the wall, polished down the middle by a few hundred years of feet. */
export function flags(e: Easel, top = 100, { tone = 0.62, vx = e.w / 2, shine = 0.35, salt = 20, of = SLATE, size = 30 }: { tone?: number; vx?: number; shine?: number; salt?: number; of?: Stuff; size?: number } = {}): Easel {
  const horizon = top - 62;
  return e.fill(0, top, e.w, e.h - top, of, (x, y) => {
    const z = 62 / (y - horizon + 0.5);
    const row = z * 13;
    const r = Math.floor(row);
    const u = ((x - vx) * z) / size + (r % 2) * 0.5 + 100;
    const k = Math.floor(u);
    const thick = (u - k) * (size / z);
    const deep = ((row - r) / 13) * 62 / (z * z);
    if (thick < 1 || deep < 0.75) return { tone: tone * 0.3, ny: -0.6, gloss: top };
    const wear = billow(x / 14, y / 4, salt);
    return {
      tone: tone * (0.8 + chance(k, r, salt + 2) * 0.35) * mix(0.75, 1.15, wear),
      ny: -0.72, nx: thick < 2 ? -0.5 : (wear - 0.5) * 0.3, gloss: top + shine * mix(0.45, 1.3, cloud(x / 20, y / 6, salt + 5)) * (0.7 + chance(k, r, salt + 3) * 0.6),
    };
  });
}

/** The bottom of a wall: a moulded plinth that catches the light. */
export function plinth(e: Easel, x: number, w: number, top = 100, tone = 0.6): Easel {
  return e.fill(x, top - 6, w, 6, STONE, (px, py) => {
    const r = py - (top - 6);
    return { tone: (r === 5 ? 0.3 : (px + 7) % 34 === 0 ? 0.3 : 1) * tone * (0.85 + chance(Math.floor((px + 7) / 34), 3) * 0.3), ny: r === 0 ? -0.85 : r === 1 ? -0.4 : r === 2 ? 0.7 : 0 };
  });
}

/** A pier of bundled shafts, with a moulded foot and a leafy capital. `cap` is the row its capital starts on. */
export function pier(e: Easel, cx: number, foot: number, cap: number, { half = 9, tone = 0.72, of = STONE }: { half?: number; tone?: number; of?: Stuff } = {}): Easel {
  return e.thing(() => {
    const shafts = [-0.72, 0.72, -0.36, 0.36, 0];
    for (const s of shafts) {
      const r = half * (s === 0 ? 0.36 : Math.abs(s) < 0.5 ? 0.24 : 0.28);
      e.lathe(cx + s * half, cap + 7, foot - cap - 7, () => r, of, (_, row) => tone * mix(0.84, 1.1, cloud(row / 5, s * 9 + cx, 3)) * ((row + Math.round(cx)) % 23 === 0 ? 0.55 : 1));
    }
    // The capital: a slab, two rows of leaves, and a ring.
    e.lathe(cx, cap, 9, (_, r) => [half + 2, half + 2, half + 1, half + 1, half, half, half - 1, half - 1, half][r], of, (u, r) => tone * (r < 2 ? 1.15 : r === 2 ? 0.4 : r === 8 ? 1.05 : ((Math.floor((u + 1) * 5) + (r > 4 ? 1 : 0)) % 2 ? 1.15 : 0.55)));
    e.lathe(cx, foot - 9, 9, (_, r) => [half, half + 1, half, half, half + 1, half + 2, half + 2, half + 3, half + 3][r], of, (_, r) => tone * (r === 3 ? 0.45 : r === 8 ? 0.6 : 1.05));
  }, { dx: 7, dy: 3, shadow: 0.55 });
}

/** The great arches that carry the roof, from capital to capital and up out of sight. */
export function arcade(e: Easel, piers: number[], spring: number, rise: number, tone = 0.62): Easel {
  piers.slice(1).forEach((to, i) => {
    const [cx, half] = [(piers[i] + to) / 2, (to - piers[i]) / 2];
    const at = within(cx, spring, half, rise);
    e.thing(() => e.fill(piers[i], 0, to - piers[i], spring, STONE, (x, y) => {
      const d = at(x, y);
      if (d < 0 || d > 8) return null;
      const s = x < cx ? 1 : -1;
      const lit = ((d % 2.7) / 2.7) * 2 - 1;
      const joint = Math.abs((Math.atan2(spring - y, Math.abs(x - cx)) * half) / 9 % 1) < 0.09;
      return { tone: tone * (d % 2.7 > 2 ? 0.3 : joint ? 0.5 : 1), nx: s * lit * 0.6, ny: lit * 0.6 };
    }), { dx: 2, dy: 4, shadow: 0.6, edge: 0.45 });
  });
  return e;
}

/** How far inside a pointed arch a place is, in pixels. Less than nothing is outside. */
export function within(cx: number, spring: number, half: number, rise: number): (x: number, y: number) => number {
  const r = (rise * rise + half * half) / (2 * half);
  return (x, y) => (y >= spring ? half - Math.abs(x - cx) : r - Math.hypot(x - cx + (x < cx ? -(r - half) : r - half), y - spring));
}

export interface Opening { cx: number; foot: number; top: number; half: number; rise?: number; /** How thick the carved stone around it is. */ trim?: number; tone?: number; of?: Stuff }
/** A pointed doorway or window, deep in the wall, in rings of carved stone. `inside` paints what can be seen through it. */
export function opening(e: Easel, { cx, foot, top, half, rise = Math.round(half * 1.35), trim = 7, tone = 0.8, of = STONE }: Opening, inside: (x: number, y: number, deep: number) => Dab | null, sill = false): Easel {
  const spring = top + rise;
  const at = within(cx, spring, half, rise);
  return e.thing(() => {
    e.fill(cx - half - trim - 1, top - trim - 5, (half + trim + 1) * 2 + 1, foot - top + trim + 5, of, (x, y) => {
      const d = at(x, y);
      if (d > 0) return inside(x, y, d);
      const out = -d;
      if (out > trim) return null;
      // Round mouldings with dark hollows between, cut into wedges around the curve and blocks down the sides.
      const ring = out / (trim / 2.5);
      const across = (ring % 1) * 2 - 1;
      const hollow = ring % 1 > 0.78;
      const along = y >= spring ? (y - spring) / 9 : Math.atan2(spring - y, Math.abs(x - cx)) * (half / 6) + 0.5;
      const cut = Math.abs(along - Math.round(along)) < (y >= spring ? 0.06 : 0.07);
      const side = x < cx ? 1 : -1;
      const up = y >= spring ? 0 : (spring - y) / (half + out);
      const face = across * 0.8;
      return { tone: tone * (hollow ? 0.28 : cut ? 0.45 : 0.85 + chance(Math.round(along) + (side > 0 ? 0 : 50), cx) * 0.25), nx: -side * face * Math.sqrt(Math.max(0, 1 - Math.min(1, up) ** 2)), ny: -face * Math.min(1, up) };
    });
    if (sill) e.block(cx - half - trim, foot, (half + trim) * 2, 4, of, tone * 1.1);
  }, { dx: 3, dy: 1, shadow: 0.7 });
}

/** A way through: dark, with a passage going back into it and a last bit of light on the floor. */
export const passage = (cx: number, foot: number, half: number, hue: 'steps' | 'up' | 'hall' = 'hall') => (x: number, y: number, deep: number): Dab => {
  if (hue === 'steps' || hue === 'up') {
    const from = foot - 34;
    if (y >= from) {
      const [r, n] = [(y - from) % 6, Math.floor((y - from) / 6)];
      const inset = (5 - n) * (half > 14 ? 1.2 : 0.8);
      if (Math.abs(x - cx) < half - inset) return { tone: (r === 0 ? 1.1 : r === 1 ? 0.7 : 0.34) * (hue === 'up' ? 0.5 + n * 0.1 : 0.9 - n * 0.06), ny: r < 2 ? -0.8 : 0.1 };
    }
    return { tone: 0.16 + ((y * 3 + (x >> 3) * 5) % 11 === 0 ? 0 : 0.06) };
  }
  // Another, smaller arch at the far end.
  const inner = within(cx, foot - 30, half * 0.45, half * 0.6)(x, y);
  if (inner > 0) return { of: NIGHT, glow: 0.26 + 0.2 * ease(foot - 45, foot - 8, y) };
  if (inner > -1.5) return { tone: 0.6, nx: x < cx ? 0.5 : -0.5 };
  if (y > foot - 8) return { tone: 0.42, ny: -0.6 };
  return { tone: 0.2 + 0.1 * (deep < 3 ? 1 : 0) + ((Math.floor(y) + (x < cx ? 0 : 4)) % 9 === 0 ? -0.1 : 0), nx: x < cx ? 0.6 : -0.6 };
};

/** The great window: a round eye, seven petals around it, and smaller lights between, all held in cut stone and lead. */
export function rose(e: Easel, cx: number, cy: number, r: number, bright = 1, squash = 1, turn = -Math.PI / 2): Easel {
  return e.fill(cx - r - 7, cy - r * squash - 7, r * 2 + 15, r * 2 * squash + 15, STONE, (x, y) => {
    const [dx, dy] = [x - cx, (y - cy) / squash];
    const d = Math.hypot(dx, dy) / r;
    const spot = d * r;
    if (spot > r + 6) return null;
    const angle = Math.atan2(dy, dx) - turn + Math.PI * 4;
    const facing = (k: number) => ({ nx: (dx / (spot || 1)) * k, ny: (dy / (spot || 1)) * k });
    if (spot > r) {
      const ring = (spot - r) / 3;
      const wedge = Math.abs(((angle * 14) / Math.PI) % 1) < 0.1;
      return { tone: wedge ? 0.4 : 0.9, ...facing(((ring % 1) * 2 - 1) * 0.85) };
    }
    const slice = (Math.PI * 2) / 7;
    const n = Math.floor(angle / slice + 0.5);
    const off = (angle - n * slice) * d * r;
    const along = d * r;
    if (r < 12) {
      // From across the water there's only the glow of it.
      if (spot < 1.6) return { of: FIRE, glow: bright };
      return Math.abs(off) > d * r * 0.42 || spot > r - 1 ? { tone: 0.3 } : { of: PANES[((n % 7) + 7) % 7], glow: 0.66 * bright };
    }
    // The eye.
    if (along < r * 0.235) return along > r * 0.19 ? { tone: 0.8, ...facing(0.6) } : { of: FIRE, glow: Math.min(1, (0.8 + 0.25 * (1 - along / (r * 0.2))) * bright) };
    // A petal: round at the far end, narrow at the near one.
    const petal = (o: number, a: number) => {
      const far = r * 0.7;
      const wide = r * 0.235;
      return a > far ? wide - Math.hypot(o, a - far) : mix(r * 0.07, wide, (a - r * 0.26) / (far - r * 0.26)) - Math.abs(o);
    };
    const p = petal(off, along);
    const glass = (kind: number, salt: number): Dab => {
      // Broken up by lead, and each piece came out of the kiln a little different.
      const [u, v] = [off / (r * 0.2) + n * 9 + 0.5, along / (r * 0.2)];
      const [iu, iv] = [Math.floor(u + (Math.floor(v) % 2) * 0.5), Math.floor(v)];
      const fu = u + (iv % 2) * 0.5 - iu;
      if (r > 20 && (Math.abs(fu * r * 0.2) < 0.7 || (v - iv) * r * 0.2 < 0.8)) return { tone: 0.12 };
      const other = chance(iu, iv, salt) > 0.84 ? (kind + 3) % 7 : kind;
      return { of: PANES[other], glow: Math.min(0.97, (0.42 + chance(iu, iv, salt + 1) * 0.35 + 0.22 * (1 - d)) * bright) };
    };
    if (p > 1.2 && along > r * 0.29) return glass(((n % 7) + 7) % 7, 30);
    if (p > -1 && along > r * 0.235) return { tone: 0.95, nx: off < 0 ? -0.5 : 0.5, ny: -0.2 };
    // A small round light in each corner between two petals.
    const half = angle / slice + 0.5;
    const between = (half - Math.floor(half) < 0.5 ? half - Math.floor(half) : half - Math.floor(half) - 1) * slice * along;
    const small = r * 0.095 - Math.hypot(between, along - r * 0.86);
    if (small > 0.5) return { of: PANES[(((n * 3 + 1) % 7) + 7) % 7], glow: 0.62 * bright };
    if (small > -1) return { tone: 0.85, ...facing(-0.4) };
    return { tone: 0.45 + 0.25 * cloud(x / 3, y / 3, 2) };
  });
}

/** A flame, fat at the bottom and torn at the top. */
export function flame(e: Easel, cx: number, foot: number, h: number, half: number, of: Stuff = FIRE, salt = 0): Easel {
  return e.fill(cx - half - 3, foot - h, half * 2 + 7, h + 1, of, (x, y) => {
    const t = (foot - y) / h;
    const sway = (cloud(t * 3, salt, 4) - 0.5) * half * 1.6 * t;
    const wide = half * Math.sin(Math.min(1, t * 0.86 + 0.16) * Math.PI) ** 0.8 * (1 - t * 0.35) + (half > 3 ? (cloud(t * 6, x / 3, salt + 8) - 0.5) * 2 : 0);
    const d = Math.abs(x - cx - sway) / (wide + 0.35);
    return d > 1 ? null : { glow: Math.min(1, 1.12 - d * 0.55 - t * 0.5) };
  });
}

/** An iron bracket with a candle that has been running for years, and the light it gives. */
export function sconce(e: Easel, x: number, y: number): Lamp {
  e.thing(() => {
    e.stroke([[x, y + 15], [x - 3, y + 13], [x - 3, y + 9], [x, y + 8]], 1, IRON, 0.8);
    e.lathe(x, y + 6, 3, (_, r) => [4, 4, 2][r], BRASS, 0.8);
    e.lathe(x, y, 6, (_, r) => (r > 3 ? 2 : 1), PAPER, 0.95);
    e.stroke([[x + 2, y + 5], [x + 2, y + 9]], 1, PAPER, 0.9);
  }, { dx: 2, dy: 3, shadow: 0.6 });
  flame(e, x, y - 1, 6, 1.4, FIRE, x);
  return { x, y: y - 3, z: 9, reach: 27, power: 0.72 };
}

/** A card or a scrap with writing too small to read. */
export function note(e: Easel, x: number, y: number, w: number, h: number): Easel {
  return e.thing(() => e.fill(x, y, w, h, PAPER, (i, j) => ({ tone: (j - y) % 3 === 2 && i - x > 1 && x + w - i > 2 + chance(j, x) * 4 ? 0.35 : 0.85 - 0.15 * cloud(i / 3, j / 3, 9), ny: j === y ? -0.5 : 0 })), { dx: 1, dy: 1 });
}

/** Planks, each with its own grain. Across when `flat`. */
export const planks = (size: number, tone = 0.6, salt = 0, flat = false) => (x: number, y: number): number => {
  const [a, b] = flat ? [y, x] : [x, y];
  const k = Math.floor(a / size);
  if (((a % size) + size) % size === 0) return tone * 0.35;
  return tone * (0.85 + chance(k, 0, salt) * 0.25) * mix(0.72, 1.15, cloud(a * 1.1 + k * 7, b / 14 + k * 3, salt + 1));
};

export { BRASS, FIRE, IRON, OAK, PALE_STONE, PAPER, SLATE, STONE, VIOLET_FIRE };

// ---- Out of doors ----

export type Mood = 'evening' | 'first light' | 'morning';
/** An evening that has gone on for nine days, or what comes after it. */
export function evening(e: Easel, ground: number, { moon, sun, mood = 'evening', salt = 0 }: { moon?: [number, number, number]; sun?: [number, number, number]; mood?: Mood; salt?: number } = {}): Easel {
  const day = mood === 'evening' ? 0 : mood === 'first light' ? 1 : 2;
  const of = [SKY, SKY, DAYBREAK][day];
  e.fill(0, 0, e.w, ground, of, (x, y) => {
    const t = y / ground;
    // Long flat clouds, lit from wherever the light is.
    const c = ease(0.5, 0.72, billow(x / 46 + y / 30, y / (4 + t * -1.5), salt + 40)) * ease(0.02, 0.3, t);
    const lamp = moon ?? sun;
    const near = lamp ? Math.max(0, 1 - Math.hypot((x - lamp[0]) / 1.5, y - lamp[1]) / (day ? 74 : 46)) : 0;
    const base = [0.05 + 0.5 * t ** 2.1, 0.2 + 0.62 * t ** 1.3, 0.12 + 0.68 * t ** 1.1][day];
    return { glow: Math.min(0.97, base + near * (day ? 0.28 : 0.17) + c * (day ? 0.13 : 0.06 + near * 0.16) - c * 0.05 * (1 - near)) };
  });
  if (!day) {
    for (let i = 0; i < e.w / 3.6; i++) {
      const [x, y] = [Math.floor(chance(i, 1, salt + 41) * e.w), Math.floor(chance(i, 2, salt + 41) ** 1.5 * ground * 0.72)];
      if (moon && Math.hypot(x - moon[0], y - moon[1]) < moon[2] + 9) continue;
      const big = i % 17 === 0;
      e.dab(x, y, MOONLIGHT, { glow: big ? 1 : 0.35 + chance(i, 3) * 0.45 });
      if (big) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) e.dab(x + dx, y + dy, MOONLIGHT, { glow: 0.42 });
    }
  }
  if (moon) {
    const [cx, cy, r] = moon;
    e.fill(cx - r, cy - r, r * 2 + 1, r * 2 + 1, MOONLIGHT, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / (r + 0.3);
      if (d > 1) return null;
      const seas = ease(0.48, 0.66, billow((x - cx) / (r * 0.55) + 9, (y - cy) / (r * 0.55) + 4, 6));
      const rim = ((x - cx) * 0.55 + (y - cy) * 0.55) / r;
      return { glow: Math.min(1, 0.95 - seas * 0.24 - Math.max(0, rim) * 0.4 - (d > 0.92 ? 0.1 : 0)) };
    });
    // One thin cloud crosses it. It has been crossing it since Tuesday.
    e.fill(cx - r - 14, cy + 2, r * 2 + 34, 6, SKY, (x, y) => (Math.abs(y - cy - 4 - Math.sin(x / 9) * 1.2) < 1.7 * Math.sin(((x - cx + r + 14) / (r * 2 + 34)) * Math.PI) - 0.4 ? { of: MOONLIGHT, glow: 0.34 } : null));
  }
  if (sun) {
    const [cx, cy, r] = sun;
    e.round(cx, cy, r, r, FIRE, 1, (d) => 1.15 - d * 0.28);
  }
  return e;
}

/** The silver sea, running back to where it just stops. */
export function sea(e: Easel, top: number, foot: number, path: number, bright = 1): Easel {
  return e.fill(0, top, e.w, foot - top, SEA, (x, y) => {
    const t = (y - top) / (foot - top);
    const z = 4 + t * 26;
    const swell = cloud(x / z + y * 3.1, y * 0.9, 50);
    const glitter = Math.max(0, 1 - Math.abs(x - path - (cloud(y / 2, 1, 51) - 0.5) * 20) / (14 + t * 60));
    const crest = swell > 0.66 - glitter * 0.28 ? 0.2 + glitter * 0.55 : 0;
    return { glow: Math.min(0.95, (y === top ? 0.5 : 0.24 + 0.12 * (1 - t) + crest) * bright) };
  });
}

/** Rough grass: dark between the tufts, with the tips catching whatever light there is. */
export function grass(e: Easel, top: number, { tone = 0.62, salt = 60, path }: { tone?: number; salt?: number; path?: (x: number, y: number) => number } = {}): Easel {
  e.fill(0, top, e.w, e.h - top, LEAF, (x, y) => {
    const d = path ? path(x, y) : -1;
    if (d > 0) {
      // Flat stones sunk in it.
      const z = 1 + (y - top) / 26;
      const r = Math.floor((y - top) / (3.2 * z));
      const u = x / (13 * z) + r * 0.43 + chance(r, 4, salt) * 0.3;
      const k = Math.floor(u);
      if ((u - k) * 13 * z > 1.4 && (((y - top) / (3.2 * z)) % 1) * 3.2 * z > 0.95 && d > chance(k, r, salt) * 0.5) return { of: SLATE, tone: tone * (0.95 + chance(k, r, salt + 1) * 0.4), ny: -0.6, nx: (cloud(x / 4, y / 2, salt) - 0.5) * 0.5 };
      return { tone: tone * 0.34, ny: -0.4 };
    }
    return { tone: tone * mix(0.35, 1.05, billow(x / 7, y / 3, salt)), ny: -0.5, nx: (cloud(x / 2, y, salt + 3) - 0.5) * 0.9 };
  });
  for (let i = 0; i < e.w * 0.9; i++) {
    const [x, y] = [chance(i, 1, salt + 4) * e.w, top + 2 + chance(i, 2, salt + 4) * (e.h - top)];
    if (path && path(x, y) > -0.1) continue;
    const h = 2 + chance(i, 3, salt) * (2 + (y - top) / 9);
    const lean = (chance(i, 4, salt) - 0.4) * 3;
    e.stroke([[x, y], [x + lean * 0.3, y - h * 0.6], [x + lean, y - h]], 1, LEAF, (t) => tone * (0.5 + t * 0.9));
  }
  return e;
}

/** Ivy and moss, which have been gaining. `where` says how thick, from 0 to 1. */
export function ivy(e: Easel, x: number, y: number, w: number, h: number, where: (x: number, y: number) => number, salt = 70): Easel {
  return e.thing(() => e.fill(x, y, w, h, LEAF, (i, j) => {
    const [a, b] = [Math.floor(i / 3 + (Math.floor(j / 3) % 2) * 0.5), Math.floor(j / 3)];
    const [u, v] = [((i + (b % 2) * 1.5) % 3) - 1, (j % 3) - 1];
    if (billow(i / 6, j / 6, salt) * 0.8 + chance(a, b, salt) * 0.3 > where(i, j) || e.open(i, j)) return null;
    return { tone: 0.5 + chance(a, b, salt + 1) * 0.5 - (u > 0.6 && v > 0.6 ? 0.35 : 0), nx: u * 0.5, ny: v * 0.6 - 0.1 };
  }), { edge: 0.55, dx: 1, dy: 2, shadow: 0.7 });
}
