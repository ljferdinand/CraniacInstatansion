/**
 * From a recording to a body. Only the directions of a real person's bones are kept, and put on the proportions of whoever is being drawn.
 * Lengths are in the pixels of the picture, two to a room unit. People stand on 0 with y up, face +z, and have their left at +x.
 */
import { MOTION } from './motion.ts';
import { type V3, add, cross, dot, mixed, mul, square, sub, unit } from './raster.ts';

export type Clip = keyof typeof MOTION;
/** The points of motion.ts, in order. Left first. */
const AT = { hips: 0, leg: [1, 6], knee: [2, 7], ankle: [3, 8], ball: [4, 9], toe: [5, 10], belly: 11, neck: 12, head: 13, crown: 14, shoulder: [15, 19], elbow: [16, 20], wrist: [17, 21], finger: [18, 22], nose: 23, thumb: [24, 25] } as const;
const POINTS = 26;

export type Points = V3[];
const clips = new Map<Clip, Points[]>();
function unpacked(name: Clip): Points[] {
  let c = clips.get(name);
  if (!c) {
    const { count, data } = MOTION[name];
    const text = atob(data);
    const value = (i: number) => (((text.charCodeAt(i * 2) | (text.charCodeAt(i * 2 + 1) << 8)) << 16) >> 16) / 1000;
    c = Array.from({ length: count }, (_, f) => Array.from({ length: POINTS }, (_, p): V3 => { const i = (f * POINTS + p) * 3; return [value(i), value(i + 1), value(i + 2)]; }));
    clips.set(name, c);
  }
  return c;
}
export const lengthOf = (name: Clip): { count: number; seconds: number; stride: number } => MOTION[name];
/** One traced frame. Frames go round, or stop at the last. */
export function frame(name: Clip, n: number, once = false): Points {
  const all = unpacked(name);
  return all[once ? Math.min(all.length - 1, Math.max(0, n)) : ((n % all.length) + all.length) % all.length];
}
export const between = (a: Points, b: Points, t: number): Points => (t <= 0 ? a : t >= 1 ? b : a.map((p, i) => mixed(p, b[i], t)));
/** The legs of one and the arms, chest and head of another. Standing still while talking, mostly. */
export function joined(legs: Points, rest: Points, t = 1): Points {
  const lift = sub(legs[AT.hips], rest[AT.hips]);
  return legs.map((p, i) => (i >= AT.belly && i <= 25 ? mixed(p, add(rest[i], lift), t) : p));
}

export interface Build {
  thigh: number;
  shin: number;
  spine: number;
  /** Half the distance between shoulders, and between hips. */
  shoulders: number;
  hips: number;
  upper: number;
  fore: number;
}
export const KID: Build = { thigh: 20.6, shin: 20, spine: 23, shoulders: 10.6, hips: 4.5, upper: 16.5, fore: 14.5 };
export const GROWN: Build = { thigh: 21.2, shin: 20.6, spine: 25.5, shoulders: 12, hips: 5.4, upper: 18, fore: 16 };

/** A place and which way is left, up and forward there. */
export interface Frame { at: V3; side: V3; up: V3; out: V3 }
export interface Limb {
  a: V3;
  b: V3;
  c: V3;
  /** Which way the joint bulges: knees forward, elbows back. */
  hint: V3;
}
export interface Bones {
  hips: Frame;
  chest: Frame;
  /** The base of the neck, in the chest's frame. */
  neck: V3;
  head: Frame;
  /** Left, then right. */
  legs: [Limb, Limb];
  feet: [Frame, Frame];
  toes: [V3, V3];
  arms: [Limb, Limb];
  hands: [Frame, Frame];
  thumbs: [V3, V3];
}

const DOWN: V3 = [0, -1, 0];
const framed = (at: V3, side: V3, up: V3): Frame => {
  const u = unit(up);
  const s = square(side, u);
  return { at, side: s, up: u, out: cross(s, u) };
};

export interface Extra {
  /** The head, turned toward whatever they're looking at, and nodding. */
  turn?: number;
  nod?: number;
  /** An arm going somewhere no recording went: how much, and where, from the shoulder in lengths of an arm. */
  reach?: { arm: 0 | 1; much: number; to: V3 };
}

export function bones(p: Points, b: Build, x: Extra = {}): Bones {
  const long = (b.thigh + b.shin) * 1;
  const across = unit(sub(p[AT.leg[0]], p[AT.leg[1]]));
  const middle = mul(add(p[AT.leg[0]], p[AT.leg[1]]), 0.5);
  const hips = framed([0, 0, 0], across, sub(p[AT.neck], middle));
  const chest = framed([0, 0, 0], sub(p[AT.shoulder[0]], p[AT.shoulder[1]]), p[AT.neck].some((v, i) => v !== p[AT.belly][i]) ? sub(p[AT.neck], p[AT.belly]) : sub(p[AT.neck], middle));
  const spine = unit(sub(p[AT.neck], middle));
  const low = unit(sub(p[AT.belly], middle));
  // Two thirds of a back bends at the waist.
  chest.at = add(mul(unit(add(low, spine)), b.spine * 0.45), chest.up, b.spine * 0.15);
  const neck = add(mul(unit(add(low, spine)), b.spine * 0.45), chest.up, b.spine * 0.55);
  const up = unit(add(sub(p[AT.crown], p[AT.neck]), unit(sub(p[AT.head], p[AT.neck])), 0.05));
  let out = square(sub(p[AT.nose], p[AT.head]), up);
  // Chins up: recorded people look where they walk, and drawn ones look where the story is.
  let tall = unit(add(up, [0, 1, 0], 0.9));
  out = square(out, tall);
  if (x.turn || x.nod) {
    const side = cross(tall, out);
    const t = x.turn ?? 0;
    out = unit(add(mul(out, Math.cos(t)), side, Math.sin(t)));
    const n = x.nod ?? 0;
    const o = out;
    out = unit(add(mul(o, Math.cos(n)), tall, -Math.sin(n)));
    tall = unit(add(mul(tall, Math.cos(n)), o, Math.sin(n)));
  }
  const head: Frame = { at: add(add(neck, unit(add(chest.up, tall)), 5), out, 0.8), side: cross(tall, out), up: tall, out };

  const legs = [0, 1].map((i): Limb => {
    const a = add(mul(hips.side, i ? -b.hips : b.hips), hips.up, -1);
    const [t, s] = [unit(sub(p[AT.knee[i]], p[AT.leg[i]])), unit(sub(p[AT.ankle[i]], p[AT.knee[i]]))];
    const knee = add(a, t, b.thigh);
    const bend = sub(t, s);
    return { a, b: knee, c: add(knee, s, b.shin), hint: unit(add(hips.out, bend, 1.2)) };
  }) as [Limb, Limb];
  const feet = [0, 1].map((i): Frame => {
    const d = unit(sub(p[AT.ball[i]], p[AT.ankle[i]]));
    const shin = unit(sub(p[AT.knee[i]], p[AT.ankle[i]]));
    // At rest the ball of the foot is lower than the ankle by about this much.
    const rest = 0.5;
    const top = square(shin, d);
    const fore = unit(add(mul(d, Math.cos(rest)), top, Math.sin(rest)));
    const upright = square(shin, fore);
    return { at: legs[i].c, side: cross(upright, fore), up: upright, out: fore };
  }) as [Frame, Frame];
  const toes = [0, 1].map((i) => unit(add(mul(unit(sub(p[AT.toe[i]], p[AT.ball[i]])), 1), feet[i].out, 0.35))) as [V3, V3];

  const arms = [0, 1].map((i): Limb => {
    const d = i ? -1 : 1;
    // Shrugs and slumps are in the shoulders.
    const high = dot(sub(p[AT.shoulder[i]], p[AT.neck]), chest.up) * long * 0.5;
    const a = add(add(neck, chest.side, d * b.shoulders), chest.up, Math.max(-5, Math.min(1, high - 2.6)));
    let [u, f] = [unit(sub(p[AT.elbow[i]], p[AT.shoulder[i]])), unit(sub(p[AT.wrist[i]], p[AT.elbow[i]]))];
    if (x.reach && x.reach.arm === i && x.reach.much > 0) {
      const to = x.reach.to;
      const [l, all] = [Math.min(0.98, Math.hypot(...to)), b.upper + b.fore];
      const dir = add(add(mul(chest.side, unit(to)[0] * d), chest.up, unit(to)[1]), chest.out, unit(to)[2]);
      const gone = l * all;
      const cos = Math.max(-1, Math.min(1, (b.upper ** 2 + gone ** 2 - b.fore ** 2) / (2 * b.upper * gone)));
      const sag = square(add(DOWN, chest.side, d * 0.5), dir);
      const u2 = unit(add(mul(dir, cos), sag, Math.sqrt(1 - cos * cos)));
      const f2 = unit(sub(mul(dir, gone), mul(u2, b.upper)));
      u = unit(mixed(u, u2, x.reach.much));
      f = unit(mixed(f, f2, x.reach.much));
    }
    const elbow = add(a, u, b.upper);
    return { a, b: elbow, c: add(elbow, f, b.fore), hint: unit(add(mul(sub(u, f), 1.4), add(mul(chest.out, -0.5), chest.side, d * 0.35))) };
  }) as [Limb, Limb];
  const hands = [0, 1].map((i): Frame => {
    const reached = x.reach?.arm === i ? x.reach.much : 0;
    const f = unit(sub(arms[i].c, arms[i].b));
    const dir = unit(mixed(unit(sub(p[AT.finger[i]], p[AT.wrist[i]])), f, 0.35 + reached * 0.6));
    const t = square(sub(p[AT.thumb[i]], p[AT.wrist[i]]), dir);
    return { at: arms[i].c, side: cross(dir, t), up: dir, out: t };
  }) as [Frame, Frame];
  const thumbs = [0, 1].map((i) => unit(add(hands[i].out, hands[i].up, 0.9))) as [V3, V3];

  const all: Bones = { hips, chest, neck, head, legs, feet, toes, arms, hands, thumbs };
  // Down onto the ground, unless the recording was in the air just then.
  const soles = [0, 1].flatMap((i) => [add(add(feet[i].at, feet[i].out, -3.5), feet[i].up, -4.5), add(add(add(feet[i].at, feet[i].out, 6), feet[i].up, -4.5), toes[i], 3.5)]);
  const low2 = Math.min(...soles.map((s) => s[1]));
  const flying = Math.max(0, Math.min(p[AT.ball[0]][1], p[AT.ball[1]][1], p[AT.toe[0]][1], p[AT.toe[1]][1]) - 0.07) * long;
  return moved(all, [0, flying - low2, 0]);
}

function moved(b: Bones, by: V3): Bones {
  const f = (x: Frame): Frame => ({ ...x, at: add(x.at, by) });
  const l = (x: Limb): Limb => ({ a: add(x.a, by), b: add(x.b, by), c: add(x.c, by), hint: x.hint });
  return { ...b, hips: f(b.hips), chest: f(b.chest), neck: add(b.neck, by), head: f(b.head), legs: [l(b.legs[0]), l(b.legs[1])], feet: [f(b.feet[0]), f(b.feet[1])], arms: [l(b.arms[0]), l(b.arms[1])], hands: [f(b.hands[0]), f(b.hands[1])] };
}
