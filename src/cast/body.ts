/** The one body every kid shares: a chest, two jointed arms and two jointed legs, dressed by an outfit. */
import { GAITS, type Gait } from './gaits.ts';
import type { At, Outfit, Region } from './outfits.ts';
import { CLEAR, NECK, Painter, type View } from './painter.ts';

/** Standing still, or some way through a walk, from 0 up to 1. Two steps make a whole walk. */
export type Pose = 'stand' | number;

type Point = readonly [number, number];
const dark = (ink: string) => ink.toUpperCase();
const rad = Math.PI / 180;
/** Where you get to by going some way at an angle: 0 is straight down, 90 straight ahead. */
const reach = ([x, y]: Point, length: number, angle: number): Point => [x + Math.sin(angle * rad) * length, y + Math.cos(angle * rad) * length];

/** Rows below the neck. */
const SHOULDER = 3;
const HIP = 18;
const THIGH = 7;
const SHIN = 7;
const UPPER = 6;
const FORE = 6;

/** Where everything is at one moment, before anybody draws it. */
interface Joints {
  /** Rows the whole upper body has sunk. */
  sink: number;
  legs: { thigh: number; shin: number; rise: number; swing: number }[];
  arms: { upper: number; fore: number; /** 1 at the front of a swing, -1 at the back. */ phase: number }[];
}

function joints(g: Gait, pose: Pose): Joints {
  if (pose === 'stand') {
    const carry = (g.carry ?? 0) * 0.3;
    const arm = { upper: carry - 4, fore: carry + 4 + g.elbow * 0.25, phase: 0 };
    return { sink: 0, legs: [0, 1].map(() => ({ thigh: 0, shin: 0, rise: 0, swing: 0 })), arms: [arm, arm] };
  }
  const crouch = g.crouch ?? 0;
  const legs = [0, 0.5].map((offset) => {
    const at = (pose + offset) * 2 * Math.PI;
    const swing = Math.max(0, -Math.sin(at));
    const thigh = g.stride * Math.cos(at) + (g.lift + g.stride * 0.3) * swing + crouch;
    // The back leg pushes off with its heel up.
    const push = Math.max(0, -Math.cos(at)) * 16;
    return { thigh, shin: thigh - g.knee * swing - crouch * 1.6 - push, rise: 0, swing };
  });
  const tall = legs.map((l) => THIGH * Math.cos(l.thigh * rad) + SHIN * Math.cos(l.shin * rad));
  const hop = Math.round((g.hop ?? 0) * Math.max(...legs.map((l) => l.swing)));
  // Tall hair fills the sheet to the top, so nobody goes higher than standing: they sink less instead.
  const sink = Math.max(0, Math.min(5, Math.round(THIGH + SHIN - Math.max(...tall)) + (g.hop ?? 0) - hop));
  const arms = [0.5, 0].map((offset) => {
    const phase = Math.cos((pose + offset) * 2 * Math.PI);
    const upper = (g.carry ?? 0) + g.swing * phase;
    return { upper, fore: upper + g.elbow + g.pump * Math.max(0, phase), phase };
  });
  return { sink, legs: legs.map((l, i) => ({ ...l, rise: Math.max(0, Math.max(...tall) - tall[i]) })), arms };
}

/** How far the head has moved from where it is when standing. */
export function headShift(outfit: Outfit, view: View, pose: Pose): [number, number] {
  const g: Gait = GAITS[outfit.gait];
  if (pose === 'stand') return [view === 'side' ? Math.sign(g.lean ?? 0) * Math.floor(Math.abs(g.lean ?? 0) / 2) : 0, 0];
  return [view === 'side' ? g.lean ?? 0 : rock(g, view, pose), joints(g, pose).sink];
}

/** Side to side, over whichever foot is down. The left foot on the sheet is the first leg from the front, and the second from behind. */
function rock(g: Gait, view: View, pose: number): number {
  return Math.round(Math.sin(pose * 2 * Math.PI) * g.sway * (view === 'back' ? 1 : -1));
}

export function paintBody(p: Painter, outfit: Outfit, view: View, pose: Pose): void {
  if (view === 'side') side(p, outfit, pose);
  else facing(p, outfit, view, pose);
}

/**
 * A limb through some joints. The outfit is asked for its cloth as if the limb hung straight down, so stripes and cuffs
 * bend with it.
 */
function limb(p: Painter, o: Outfit, region: Region, view: View, through: Point[], width: number, middle: number, top: number, far = false): void {
  const xs = through.map((q) => q[0]);
  const ys = through.map((q) => q[1]);
  const inside = new Map<string, string>();
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
    for (let x = Math.floor(Math.min(...xs) - width); x <= Math.ceil(Math.max(...xs) + width); x++) {
      let best = { off: Infinity, across: 0, along: 0 };
      let before = 0;
      for (let i = 1; i < through.length; i++) {
        const [ax, ay] = through[i - 1];
        const [dx, dy] = [through[i][0] - ax, through[i][1] - ay];
        const length = Math.hypot(dx, dy) || 1;
        const t = Math.max(0, Math.min(length, ((x - ax) * dx + (y - ay) * dy) / length));
        const [ex, ey] = [x - ax - (dx * t) / length, y - ay - (dy * t) / length];
        const off = Math.hypot(ex, ey);
        if (off < best.off) best = { off, across: off * (Math.sign(ex * dy - ey * dx) || 1), along: before + t };
        before += length;
      }
      if (best.off > width / 2) continue;
      const v = Math.round(best.along);
      const ink = o.cloth({ region, view, x: Math.round(middle + best.across), y: top + v, v });
      inside.set(`${x},${y}`, far || best.across > width / 2 - 1 ? dark(ink) : ink);
    }
  }
  // Round off single dots that stick out at a joint.
  for (const at of [...inside.keys()]) {
    const [x, y] = at.split(',').map(Number);
    if ([[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([i, j]) => inside.has(`${i},${j}`)).length < 2) inside.delete(at);
  }
  // A shadow behind the limb keeps it apart from whatever it crosses.
  if (!far) {
    for (const at of inside.keys()) {
      const [x, y] = at.split(',').map(Number);
      for (const [i, j] of [[x - 1, y], [x, y + 1]]) if (!inside.has(`${i},${j}`) && p.get(i, NECK + j) !== CLEAR) p.dot(i, NECK + j, dark(p.get(i, NECK + j)));
    }
  }
  for (const [at, ink] of inside) {
    const [x, y] = at.split(',').map(Number);
    p.dot(x, NECK + y, ink);
  }
}

function hand(p: Painter, o: Outfit, [x, y]: Point, far = false): void {
  const [l, t] = [Math.round(x - 1.5), NECK + Math.round(y - 1)];
  const bare = o.glove ?? 's';
  const ink = far ? dark(bare) : bare;
  p.box(l, t, l + 3, t + 2, ink);
  p.dot(l + 3, t + 2, dark(bare));
}

/** Chest, coat tails and trimmings, all as they hang on somebody standing still. */
function chest(o: Outfit, view: View, spread = 0): Painter {
  const p = new Painter();
  const [l, r] = view === 'side' ? [7, 16] : [5, 18];
  const cloth = (region: At['region'], x: number, v: number, from: number) => p.dot(x, NECK + v, o.cloth({ region, view, x, y: v, v: v - from }));
  for (let v = 0; v <= 17; v++) for (let x = l; x <= r; x++) cloth('torso', x, v, 0);
  if (o.hem) {
    for (let v = 17; v <= o.hem; v++) {
      const flare = ((v - 17) >> 2) + Math.round((spread * (v - 17)) / 14);
      for (let x = l - flare; x <= r + flare; x++) cloth('skirt', x, v, 17);
    }
  }
  o.trim?.(p, view);
  return p;
}

function side(p: Painter, o: Outfit, pose: Pose): void {
  const g: Gait = GAITS[o.gait];
  const { sink, legs, arms } = joints(g, pose);
  const lean = pose === 'stand' ? headShift(o, 'side', pose)[0] : g.lean ?? 0;
  const walking = pose !== 'stand';
  const hip: Point = [11.5, HIP + sink];
  const shoulder: Point = [11.5 + lean * 0.8, SHOULDER + sink];

  const arm = (i: number) => {
    const elbow = reach(shoulder, UPPER, arms[i].upper);
    const wrist = reach(elbow, FORE - 1, arms[i].fore);
    limb(p, o, 'sleeve', 'side', [shoulder, elbow, wrist], o.sleeve ?? 4.2, 11.5, 2, i === 1);
    hand(p, o, reach(wrist, 2, arms[i].fore), i === 1);
  };
  const leg = (i: number) => {
    const { thigh, shin, swing } = legs[i];
    const knee = reach(hip, THIGH, thigh);
    const ankle = reach(knee, SHIN - 1, shin);
    limb(p, o, 'leg', 'side', [hip, knee, ankle], walking ? 6.4 : 8.2, 11.5, 18, walking && i === 1);
    // The foot points down as it leaves the ground and up as it lands.
    const tilt = walking ? Math.tan(Math.max(-40, Math.min(25, swing > 0.1 ? shin * 0.8 : shin > 8 ? 14 : shin * 0.5)) * rad) : 0;
    const [ax, ay] = [Math.round(ankle[0]), Math.min(32, Math.round(ankle[1]) + 1)];
    for (let k = -4; k <= 6; k++) {
      const drop = Math.round(-tilt * k);
      for (let v = 0; v < 3; v++) {
        const y = Math.min(34, ay + v + drop);
        if (k === 6 && v === 0) continue;
        const ink = o.cloth({ region: 'shoe', view: 'side', x: 12 + k, y: 32 + v, v });
        p.dot(ax + k, NECK + y, walking && i === 1 ? dark(ink) : ink);
      }
    }
  };

  if (walking) arm(1);
  if (walking) leg(1);
  leg(0);
  const spread = walking ? Math.abs(Math.sin(legs[0].thigh * rad) - Math.sin(legs[1].thigh * rad)) * 3 : 0;
  p.stamp(chest(o, 'side', spread), (y) => [Math.round(lean * Math.max(0, 1 - (y - NECK) / 17)), sink]);
  arm(0);
}

/** Seen from the front or back. Swings toward you can't be seen, so elbows stick out and hands come up instead. */
function facing(p: Painter, o: Outfit, view: View, pose: Pose): void {
  const g: Gait = GAITS[o.gait];
  const { sink, legs, arms } = joints(g, pose);
  const walking = pose !== 'stand';
  const dx = walking ? rock(g, view, pose) : 0;
  // From the front the kid's near arm and leg, as seen in profile, are on the left of the sheet. From behind they're on the right.
  const order = view === 'back' ? [1, 0] : [0, 1];

  const lift = legs.map((l) => Math.min(9, Math.round(l.rise * 0.9 + l.swing * 2)));
  order.forEach((i, right) => {
    // One foot is always down.
    const up = lift[i] - Math.min(...lift);
    const from = HIP + sink;
    const rows = 32 - up - from;
    const [l, r] = right ? [12, 17] : [6, 11];
    // A lifted knee comes toward the middle.
    const tuck = up > 2 ? (right ? -1 : 1) : 0;
    for (let k = 0; k < rows; k++) {
      const v = Math.floor((k * 14) / rows);
      const shift = Math.round(dx * (1 - k / (32 - from))) + (k > rows / 2 ? tuck : 0);
      for (let x = l; x <= r; x++) {
        const ink = o.cloth({ region: 'leg', view, x, y: HIP + v, v });
        // Between the legs, and under a lifted knee, it's in shadow.
        p.dot(x + shift, NECK + from + k, (x === (right ? 12 : 11) && k > 3) || (up > 3 && k > rows / 2) ? dark(ink) : ink);
      }
    }
    for (let v = 0; v < 3; v++) {
      for (let x = right ? 13 : 4; x <= (right ? 19 : 10); x++) {
        const ink = o.cloth({ region: 'shoe', view, x, y: 32 + v, v });
        p.dot(x + tuck, NECK + 32 - up + v, up > 3 && v === 2 ? dark(ink) : ink);
      }
    }
  });
  if (!walking) p.box(11, NECK + 22, 11, NECK + 31, 'k');

  const body = chest(o, view);
  p.stamp(body, (y) => [Math.round(dx * (y > NECK + 17 ? 1 - (y - NECK - 17) / 8 : 1)), sink]);
  order.forEach((i, right) => {
    const { phase } = arms[i];
    const way = right ? 1 : -1;
    const shoulder: Point = [(right ? 19.6 : 3.4) + dx, SHOULDER + sink];
    const back = walking ? Math.max(0, -phase) : 0;
    const forward = walking ? Math.max(0, phase) : 0;
    const wide = (g.wide ?? 0) * (walking ? 1 : 0.35);
    const upper = 3 + wide + g.out * back;
    // Behind the back the hand tucks toward the hip. In front, the forearm points at you and looks short.
    const fore = wide > 30 ? upper * 0.5 : -(g.out * back * 0.9) - forward * 24;
    const flex = Math.min(1, (g.elbow + g.pump * forward + g.swing * forward * 0.7) / 110);
    const elbow = reach(shoulder, UPPER, upper * way);
    const wrist = reach(elbow, Math.max(1.5, (FORE - 1) * (walking ? 1 - flex * 0.75 : 1)), fore * way);
    limb(p, o, 'sleeve', view, [shoulder, elbow, wrist], o.sleeve ?? 4.2, right ? 20.5 : 2.5, 1);
    hand(p, o, reach(wrist, 2, fore * way));
  });
  // Epaulets and puffed sleeves sit on top of the arms.
  const trim = new Painter();
  o.trim?.(trim, view);
  trim.each((ink, x, y) => {
    if (y < NECK + 4 && (x < 5 || x > 18)) p.dot(x + dx, y + sink, ink);
  });
}
