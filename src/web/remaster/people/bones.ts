/**
 * How people move. A stride starts from how somebody really walks: a heel lands, the foot stays exactly where it is while the body passes over it,
 * the heel peels off, and the leg swings through. Then the way of walking that belongs to the outfit exaggerates it. Knees follow from the feet.
 * Lengths are room units, and somebody standing is about 54 tall. The ground is at 0, up is negative, and people face right.
 */
import type { Gait } from '../../../cast/gaits.ts';

export type XY = [number, number];
export type View = 'front' | 'back' | 'side';

/** Everything that moves, as plain numbers, so any two poses can be mixed. Limb 0 is nearest when facing right: their own right side. */
export type Pose = Record<Joint, number>;
export type Joint =
  | 'hx' | 'hy' | 'lean' | 'twist' | 'breath' | 'turn' | 'nod'
  | 'x0' | 'y0' | 'p0' | 'x1' | 'y1' | 'p1'
  | 'u0' | 'f0' | 's0' | 'u1' | 'f1' | 's1';

export const THIGH = 11.9;
export const SHIN = 11.3;
export const UPPER = 8.3;
export const FORE = 7.6;
export const SPINE = 16.6;
/** From the ground to the ankle. */
const ANKLE = 2.1;
export const HIP = -(THIGH + SHIN + ANKLE - 0.25);

const rad = Math.PI / 180;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const mixed = (a: Pose, b: Pose, t: number): Pose => {
  const out = {} as Pose;
  for (const k in a) out[k as Joint] = a[k as Joint] + (b[k as Joint] - a[k as Joint]) * t;
  return out;
};

/** How far somebody gets in two steps. */
export const reachOf = (g: Gait): number => Math.max(40, Math.min(58, 26 + g.stride * 0.85 + (g.hop ?? 0) * 3));
/** How much of a stride a foot spends on the ground. */
const grounded = (g: Gait) => (g.hop ? 0.43 : 0.52);

/** The ankle, and how far the toes point up, for a foot some way through its stride. x is from the hip. */
function foot(g: Gait, at: number, long: number): [number, number, number] {
  const phase = ((at % 1) + 1) % 1;
  const down = grounded(g);
  const half = (long * down) / 2;
  let [x, lift, pitch] = [0, 0, 0];
  if (phase < down) {
    x = half - phase * long;
    pitch = phase < 0.07 ? 20 * (1 - phase / 0.07) : -52 * ease((phase - down * 0.55) / (down * 0.45)) ** 1.4;
  } else {
    const t = (phase - down) / (1 - down);
    const [t2, t3] = [t * t, t * t * t];
    const push = -long * (1 - down);
    x = (2 * t3 - 3 * t2 + 1) * -half + (t3 - 2 * t2 + t) * push + (-2 * t3 + 3 * t2) * half + (t3 - t2) * push;
    lift = Math.sin(Math.PI * Math.min(1, t * 1.06)) ** 1.2 * (1.1 + g.lift * 0.13 + g.knee * 0.035);
    pitch = -52 + 72 * ease(t * 1.15);
  }
  // Heels leave the ground around the ball of the foot, and land on their corner.
  const a = Math.abs(pitch) * rad;
  const [px, back, up] = pitch < 0 ? [4.2, 4.2, ANKLE] : [-1.6, -1.6, ANKLE];
  const ax = pitch < 0 ? px - back * Math.cos(a) + up * Math.sin(a) : px + 1.6 * Math.cos(a) - up * Math.sin(a);
  const ay = pitch < 0 ? up * Math.cos(a) + 4.2 * Math.sin(a) : up * Math.cos(a) + 1.6 * Math.sin(a);
  return [x + ax, -(ay + lift), pitch];
}

/** Some way through two steps, from 0 up to 1. */
export function walking(g: Gait, view: View, phase: number): Pose {
  const long = reachOf(g);
  const turn = (p: number) => Math.cos(p * 2 * Math.PI);
  const twice = Math.cos(phase * 4 * Math.PI + 0.25);
  const hop = g.hop ?? 0;
  const [a, b] = [foot(g, phase, long), foot(g, phase + 0.5, long)];
  const crouch = (g.crouch ?? 0) * 0.11;
  // Walking, the hips are lowest when the feet are far apart. Running, that's when they fly.
  const hy = hop ? HIP + 2.4 - twice * (0.9 + hop * 0.55) + crouch : HIP + 1.8 + twice * 0.75 + crouch + long * 0.008;
  const lean = 3 + (g.lean ?? 0) * 2.6;
  const arm = (p: number): [number, number] => {
    const swing = turn(p);
    // The forearm trails the elbow a little, the way anything on a hinge does.
    const late = turn(p - 0.07);
    const upper = (g.carry ?? 0) * 0.9 + g.swing * 0.72 * swing;
    return [upper, upper + 8 + g.elbow * 0.92 + (g.pump * 0.8 + 8) * Math.max(-0.25, late)];
  };
  const arms = [arm(phase + 0.5), arm(phase)];
  if (view === 'side') {
    return {
      hx: 0, hy, lean, twist: turn(phase), breath: 0, turn: -lean * 0.55 + twice * 1.1, nod: 0,
      x0: a[0], y0: a[1], p0: a[2], x1: b[0], y1: b[1], p1: b[2],
      u0: arms[0][0], f0: arms[0][1], s0: 1, u1: arms[1][0], f1: arms[1][1], s1: 1,
    };
  }
  // Seen along the way somebody walks, a step is a foot that comes up, and lands a little nearer or further off.
  const toward = view === 'front' ? 1 : -1;
  const side = view === 'front' ? -1 : 1;
  const stand = (f: [number, number, number], way: number): XY => [way * side * (2.5 - Math.abs(f[0]) * 0.02), f[1] + (f[0] / long) * 5 * toward + 0.4];
  const [p, q] = [stand(a, 1), stand(b, -1)];
  const rock = Math.sin(phase * 2 * Math.PI) * (0.6 + g.sway * 0.55);
  const out = (i: number): [number, number, number] => {
    const forward = Math.max(0, turn(phase + (i ? 0 : 0.5))) * (toward > 0 ? 1 : 0.8);
    const behind = Math.max(0, -turn(phase + (i ? 0 : 0.5)));
    const wide = (g.wide ?? 0) * 0.62;
    const bent = Math.min(1, (g.elbow + g.pump * forward + g.swing * 0.5 * forward) / 115);
    return [7 + wide + behind * g.out * 0.3, 2 + wide * 0.35 - forward * 20 - bent * 14, 1 - bent * 0.62 - forward * 0.1];
  };
  const [l, r] = [out(0), out(1)];
  return {
    hx: rock * side, hy: hy + 0.3, lean: -rock * side * 1.1, twist: turn(phase), breath: 0, turn: rock * side * 1.2, nod: twice * 0.25,
    x0: p[0], y0: p[1], p0: a[2], x1: q[0], y1: q[1], p1: b[2],
    u0: l[0], f0: l[1], s0: l[2], u1: r[0], f1: r[1], s1: r[2],
  };
}

/** Nobody stands perfectly still. `t` is in seconds, and `who` keeps people from breathing in step. */
export function standing(g: Gait, view: View, t: number, who: number): Pose {
  const breath = Math.sin(t * 1.7 + who * 2.1) * 0.5 + 0.5;
  // Every now and then the weight goes onto the other leg.
  const wander = Math.sin(t * 0.31 + who * 1.7) + 0.6 * Math.sin(t * 0.173 + who);
  const over = Math.tanh(wander * 3);
  const crouch = (g.crouch ?? 0) * 0.09;
  const lean = (g.lean ?? 0) * 1.5;
  if (view === 'side') {
    const easy = (g.carry ?? 0) * 0.35;
    return {
      hx: 0.3 + over * 0.45, hy: HIP + 0.1 + Math.abs(over) * 0.1 + crouch, lean: lean + 0.5 - over * 0.5, twist: 0, breath, turn: -lean * 0.8 + Math.sin(t * 0.7 + who) * 1.2, nod: 0,
      x0: -1.2, y0: -ANKLE, p0: 0, x1: 1.7, y1: -ANKLE, p1: 0,
      u0: easy - 3 + breath, f0: easy + 9 + g.elbow * 0.22 + breath * 2, s0: 1, u1: easy + 6 - breath, f1: easy + 17 + g.elbow * 0.22, s1: 1,
    };
  }
  const side = view === 'front' ? -1 : 1;
  const wide = (g.wide ?? 0) * 0.3;
  const bent = g.elbow > 60 ? 0.2 : 0;
  return {
    hx: over * 1.35, hy: HIP + 0.3 + crouch + Math.abs(over) * 0.12, lean: over * 2.4, twist: 0, breath, turn: -over * 3.2 + Math.sin(t * 0.6 + who) * 1.3, nod: 0,
    x0: side * (3.2 + Math.max(0, -over * side) * 1.7), y0: -ANKLE + Math.max(0, -over * side) * 0.4, p0: 0, x1: -side * (3.2 + Math.max(0, over * side) * 1.7), y1: -ANKLE + Math.max(0, over * side) * 0.4, p1: 0,
    u0: 8 + wide + breath + over * side * 3, f0: wide * 0.5 - breath - 3, s0: 1 - bent, u1: 8 + wide + breath - over * side * 3, f1: wide * 0.5 - breath - 3, s1: 1 - bent,
  };
}

/** What hands do. Numbers are for the arm nearest the viewer from the side, and for the arm on the left of the picture from the front. */
export type Gesture = 'rest' | 'open' | 'point' | 'both' | 'chin' | 'hip' | 'shrug' | 'reach' | 'cross' | 'raise';
export function gestured(pose: Pose, how: Gesture, view: View, t: number, energy = 1): Pose {
  if (how === 'rest') return pose;
  const beat = Math.sin(t * 7.1) * 5 * energy + Math.sin(t * 3.3 + 1) * 6 * energy;
  const p = { ...pose };
  const near = (u: number, f: number, s = 1) => { p.u0 = u; p.f0 = f; p.s0 = s; };
  const far = (u: number, f: number, s = 1) => { p.u1 = u; p.f1 = f; p.s1 = s; };
  if (view === 'side') {
    if (how === 'open') near(22 + beat * 0.5, 82 + beat);
    if (how === 'point') { near(58 + beat * 0.3, 86 + beat * 0.5); }
    if (how === 'both') { near(18 + beat * 0.5, 74 + beat); far(32 - beat * 0.4, 88 - beat * 0.7); }
    if (how === 'chin') { near(34, 148 + beat * 0.2); far(26, 92); }
    if (how === 'hip') near(-34, 38);
    if (how === 'shrug') { near(10, 96 + beat); far(22, 104 + beat); p.breath += 1; }
    if (how === 'reach') { near(66, 84); p.lean += 5; }
    if (how === 'cross') { near(18, 98); far(24, 92); }
    if (how === 'raise') near(120 + beat, 160 + beat);
    return p;
  }
  if (how === 'open') near(16 + beat * 0.3, 62 + beat, 0.8);
  if (how === 'point') near(38 + beat * 0.3, 104 + beat * 0.6, 0.9);
  if (how === 'both') { near(15 + beat * 0.3, 58 + beat, 0.75); far(15 - beat * 0.3, 58 - beat, 0.75); }
  if (how === 'chin') near(12, -152 + beat * 0.2, 0.95);
  if (how === 'hip') { near(44, -46, 0.95); }
  if (how === 'shrug') { near(16, 78 + beat, 0.75); far(16, 78 - beat, 0.75); p.breath += 1.2; }
  if (how === 'reach') near(12, -10, 0.5);
  if (how === 'cross') { near(14, -84, 0.95); far(14, -76, 0.95); }
  if (how === 'raise') near(120 + beat, 170 + beat);
  return p;
}

const spot = ([x, y]: XY, length: number, angle: number): XY => [x + Math.sin(angle * rad) * length, y + Math.cos(angle * rad) * length];

/** The bend between two ends of a limb. `way` says which side it goes to. */
function bend(a: XY, b: XY, first: number, second: number, way: number): { mid: XY; end: XY } {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const far = Math.hypot(dx, dy) || 0.01;
  const d = Math.min(far, first + second - 0.05);
  const end: XY = [a[0] + (dx / far) * d, a[1] + (dy / far) * d];
  const along = (first * first - second * second + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, first * first - along * along)) * way;
  return { mid: [a[0] + (dx / far) * along + (dy / far) * off, a[1] + (dy / far) * along - (dx / far) * off], end };
}

export interface Bones {
  view: View;
  hip: XY;
  neck: XY;
  /** Degrees the spine tips. */
  lean: number;
  legs: { hip: XY; knee: XY; ankle: XY; pitch: number }[];
  arms: { shoulder: XY; elbow: XY; wrist: XY; angle: number; behind: boolean }[];
  head: { at: XY; turn: number };
}

export function bones(p: Pose, view: View): Bones {
  const hip: XY = [p.hx, p.hy];
  const neck = spot(hip, -(SPINE + p.breath * 0.35), -p.lean);
  const down = (n: number, across: number): XY => {
    const c = spot(neck, n, -p.lean);
    return [c[0] + Math.cos(p.lean * rad) * across, c[1] + Math.sin(p.lean * rad) * across];
  };
  const side = view === 'side';
  // People's own right is on the left of a picture of their front.
  const way = (i: number) => (view === 'front' ? (i ? 1 : -1) : i ? -1 : 1);
  const legs = [0, 1].map((i) => {
    const from: XY = side ? [hip[0] + (i ? -1 : 1) * p.twist * 1.2, hip[1]] : [hip[0] + way(i) * 2.7, hip[1]];
    const ankle: XY = [p[i ? 'x1' : 'x0'] + (side ? 0 : 0), p[i ? 'y1' : 'y0']];
    const { mid, end } = side ? bend(from, ankle, THIGH, SHIN, 1) : { mid: [(from[0] + ankle[0]) / 2 + way(i) * (0.35 + Math.max(0, -p[i ? 'p1' : 'p0']) * 0.004), (from[1] + ankle[1]) / 2 - 0.4] as XY, end: ankle };
    return { hip: from, knee: mid, ankle: end, pitch: p[i ? 'p1' : 'p0'] };
  });
  const arms = [0, 1].map((i) => {
    const [u, f, s] = [p[i ? 'u1' : 'u0'], p[i ? 'f1' : 'f0'], p[i ? 's1' : 's0']];
    if (side) {
      const shoulder = down(2.9, (i ? 1 : -1) * p.twist * 1.1 + (i ? 0.5 : 0));
      const elbow = spot(shoulder, UPPER, u);
      return { shoulder, elbow, wrist: spot(elbow, FORE, f), angle: f, behind: !!i };
    }
    const w = way(i);
    const shoulder = down(3.1 - p.breath * 0.15 - (p.breath > 1 ? p.breath - 1 : 0) * 1.1, w * 5.5);
    const elbow = spot(shoulder, UPPER * (0.55 + 0.45 * Math.min(1, s + 0.25)), u * w - p.lean);
    return { shoulder, elbow, wrist: spot(elbow, FORE * s, f * w), angle: f * w, behind: false };
  });
  return { view, hip, neck, lean: p.lean, legs, arms, head: { at: spot(neck, -1.5 + p.nod, -p.lean), turn: p.lean + p.turn } };
}
