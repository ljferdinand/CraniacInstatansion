/**
 * Cloth that hangs. A cape is a net of small weights, pinned around its owner's shoulders and nowhere else. Gravity pulls it down, the air
 * holds it back when they walk or turn, and legs, arms and a back push it out of their way. Nothing else tells it where to be.
 */
import type { Bones } from './bones.ts';
import type { Kit } from './kit.ts';
import { type V3, add, sub } from './raster.ts';

/** Weights from side to side, and from top to bottom. */
export const ACROSS = 15;
const DOWN = 12;
/** How many rows are sewn to the shoulders. */
const SEWN = 2;
/** Seconds to a step. */
const STEP = 1 / 96;
/** In pixels, and a kid is about a hundred of them. */
const GRAVITY = 720;
/** How fast cloth falls through air before the air holds it. Lower is lighter. */
const FALL = 215;
/** Longer than this between two drawings, and it has come to rest by itself. */
const LOST = 0.5;
/** How hard air that is being walked through ripples it, for every pixel a second. */
const RIPPLE = 3.2;
/** How much it would like to stay spread out, per step. Without this, a cape that got bunched up would stay that way. */
const SPREAD = 0.045;

/** How its owner has moved since the last drawing. */
export interface Moved {
  dt: number;
  /** To the right of the picture, and toward us, in pixels. */
  x: number;
  z: number;
}

export interface Cut {
  /** From collar to hem. */
  long: number;
  /** All the way around, at the shoulders and at the hem. */
  top: number;
  hem: number;
}

/** A round thing that cloth can't be in: two ends and how thick. Then the back, in slices: a middle, and how wide and deep. */
interface Body { limbs: [V3, V3, number][]; back: [V3, V3, V3][]; out: V3; side: V3 }

const between = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export class Drape {
  /** Where every weight is and was: from side to side and then down, as the room sees it, around the spot between its owner's feet. */
  private at: V3[] = [];
  private was: V3[] = [];
  private body: Body | null = null;
  private pins: V3[] = [];
  /** Half as wide as the shoulders it was made for. */
  private half = 0;
  private clock = 0;
  /** Pairs that stay as far apart as they were cut. The last number is how firmly, and `loose` ones may come no closer but may go further. */
  private ties: { a: number; b: number; far: number; firm: number; loose: boolean }[] = [];

  /** Forgets everything, for somebody who is suddenly elsewhere. */
  drop(): void {
    this.at = [];
  }

  /** Lets it hang for as long as has passed. Gives back its rows, in the owner's own space. */
  hang(k: Kit, sewn: V3[][], cut: Cut, yaw: number, moved: Moved | null): V3[][] {
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
    const room = ([x, y, z]: V3): V3 => [c * x + s * z, y, c * z - s * x];
    const pins = sewn.flat().map(room);
    const body = solid(k, room);
    if (!this.at.length || !this.body || !moved || moved.dt > LOST || moved.dt < 0) {
      this.lay(pins, cut, body);
      for (let n = 0; n < 150; n++) this.step(pins, body, 0, 0);
    } else {
      const n = Math.max(1, Math.round(moved.dt / STEP));
      if (moved.dt > 0) for (let i = 1; i <= n; i++) {
        const t = i / n;
        const [p, q] = [this.pins, this.body];
        this.step(pins.map((v, j) => between(p[j], v, t)), {
          limbs: body.limbs.map(([a, b, r], j) => [between(q.limbs[j][0], a, t), between(q.limbs[j][1], b, t), r]),
          back: body.back.map((v, j) => v.map((w, m) => between(q.back[j][m], w, t)) as [V3, V3, V3]),
          out: between(q.out, body.out, t),
          side: between(q.side, body.side, t),
        }, moved.x / n, moved.z / n);
      }
    }
    [this.pins, this.body] = [pins, body];
    return Array.from({ length: DOWN }, (_, j) => this.at.slice(j * ACROSS, (j + 1) * ACROSS).map(([x, y, z]): V3 => [c * x - s * z, y, s * x + c * z]));
  }

  /** As if it had just been put on: straight down from the shoulders. */
  private lay(pins: V3[], cut: Cut, body: Body): void {
    const rest = cut.long / (DOWN - 1);
    const last = pins.slice(-ACROSS);
    const mid = last.reduce((m, p) => add(m, p, 1 / ACROSS), [0, 0, 0] as V3);
    this.at = [...pins];
    this.half = Math.max(...last.map((p) => Math.hypot(p[0] - mid[0], p[2] - mid[2])));
    for (let j = SEWN; j < DOWN; j++) for (let i = 0; i < ACROSS; i++) {
      const wide = 1 + ((j - 1) / (DOWN - 2)) * 0.25;
      const p = sub(last[i], mid);
      this.at.push(add([mid[0] + p[0] * wide, last[i][1] - (j - SEWN + 1) * rest, mid[2] + p[2] * wide], body.out, -1));
    }
    this.was = this.at.map((p) => [...p]);
    this.ties = [];
    const tie = (a: number, b: number, far: number, firm = 1, loose = false) => this.ties.push({ a, b, far, firm, loose });
    for (let j = SEWN - 1; j < DOWN; j++) for (let i = 0; i < ACROSS; i++) {
      const n = j * ACROSS + i;
      const wide = (cut.top + (cut.hem - cut.top) * ((j - 1) / (DOWN - 2))) / (ACROSS - 1);
      if (i < ACROSS - 1 && j >= SEWN) tie(n, n + 1, wide, 0.9);
      if (j < DOWN - 1) {
        tie(n, n + ACROSS, rest);
        if (i < ACROSS - 1) { tie(n, n + ACROSS + 1, Math.hypot(rest, wide), 0.25); tie(n + 1, n + ACROSS, Math.hypot(rest, wide), 0.25); }
      }
      // It would rather not be folded double.
      if (j < DOWN - 2) tie(n, n + ACROSS * 2, rest * 1.9, 0.3, true);
      if (i < ACROSS - 2 && j >= SEWN) tie(n, n + 2, wide * 1.55, 0.25, true);
    }
  }

  private step(pins: V3[], body: Body, x: number, z: number): void {
    const { at, was } = this;
    const [side, mid] = [body.side, body.back[0][0]];
    const keep = 1 - (GRAVITY / FALL) * STEP;
    const fall = GRAVITY * STEP * STEP;
    this.clock += STEP;
    const gust = (Math.min(120, Math.hypot(x, z) / STEP) * RIPPLE + 14) * STEP * STEP;
    for (let n = 0; n < at.length; n++) {
      const [p, q] = [at[n], was[n]];
      const v = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
      // The cloth stays where it was while its owner moves on.
      q[0] = p[0] - x;
      q[1] = p[1];
      q[2] = p[2] - z;
      if (n < pins.length) { [p[0], p[1], p[2]] = pins[n]; continue; }
      p[0] = q[0] + v[0] * keep;
      p[1] += v[1] * keep - fall;
      p[2] = q[2] + v[2] * keep;
      const [i, t] = [n % ACROSS, Math.floor(n / ACROSS) / (DOWN - 1)];
      const wish = ((i / (ACROSS - 1)) * 2 - 1) * this.half * (0.8 + t * 0.45);
      const off = (wish - (p[0] - mid[0]) * side[0] - (p[2] - mid[2]) * side[2]) * SPREAD;
      const wave = Math.sin(this.clock * 11 - t * 7 + i * 0.35) * gust * t;
      p[0] += side[0] * off - body.out[0] * wave;
      p[2] += side[2] * off - body.out[2] * wave;
    }
    for (let round = 0; round < 6; round++) {
      for (const { a, b, far, firm, loose } of this.ties) {
        const [p, q] = [at[a], at[b]];
        const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
        const l = Math.hypot(d[0], d[1], d[2]) || 1e-3;
        if (loose && l > far) continue;
        const [m, n] = [a < pins.length ? 0 : 1, b < pins.length ? 0 : 1];
        if (!(m + n)) continue;
        const u = (((l - far) / l) * firm) / (m + n);
        for (let i = 0; i < 3; i++) { p[i] += d[i] * u * m; q[i] -= d[i] * u * n; }
      }
      if (round % 2) for (let n = pins.length; n < at.length; n++) clear(at[n], body);
    }
  }
}

/** What is under the cloth, in the room's space. */
function solid(k: Kit, room: (p: V3) => V3): Body {
  const b: Bones = k.b;
  const way = (v: V3): V3 => room(v);
  const limbs: Body['limbs'] = [];
  for (const i of [0, 1]) {
    const [arm, leg] = [b.arms[i], b.legs[i]];
    limbs.push([room(arm.a), room(arm.b), 5.8], [room(arm.b), room(arm.c), 5], [room(leg.a), room(leg.b), 7.4], [room(leg.b), room(leg.c), 6]);
  }
  const back = [0.14, 0.3, 0.46, 0.62, 0.78, 0.94, 1.1].map((v): [V3, V3, V3] => { const r = k.chestRing(v, 1, 1.8); return [room(r.at), way(r.side), way(r.out)]; });
  return { limbs, back, out: way(b.chest.out), side: way(b.chest.side) };
}

/** Pushes one weight out of whatever it is in. Mostly backward: a cape belongs behind its owner. */
function clear(p: V3, { limbs, back, out }: Body): void {
  for (const [a, b, r] of limbs) {
    const ab = sub(b, a);
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1)));
    const d: V3 = [p[0] - a[0] - ab[0] * t, p[1] - a[1] - ab[1] * t, p[2] - a[2] - ab[2] * t];
    const l = Math.hypot(...d);
    if (l >= r) continue;
    const deep = r - l;
    const u: V3 = [d[0] / (l || 1) - out[0] * 0.9, (d[1] / (l || 1)) * 0.3, d[2] / (l || 1) - out[2] * 0.9];
    const m = Math.hypot(...u) || 1;
    for (let i = 0; i < 3; i++) p[i] += (u[i] / m) * deep;
  }
  // The nearest slice of a back.
  let [best, near] = [back[0], 1e9];
  for (const s of back) { const h = Math.abs(p[1] - s[0][1]); if (h < near) [best, near] = [s, h]; }
  if (near < 7) {
    const [m, side, front] = best;
    const d = [p[0] - m[0], p[2] - m[2]];
    const s = (d[0] * side[0] + d[1] * side[2]) / (side[0] ** 2 + side[2] ** 2);
    const c = (d[0] * front[0] + d[1] * front[2]) / (front[0] ** 2 + front[2] ** 2);
    const l = Math.hypot(s, c);
    if (l < 1) {
      const [s2, c2] = l > 0.05 ? [s / l, c / l] : [0, -1];
      p[0] = m[0] + side[0] * s2 + front[0] * c2;
      p[2] = m[2] + side[2] * s2 + front[2] * c2;
    }
  }
  if (p[1] < 1.5) p[1] = 1.5;
}
