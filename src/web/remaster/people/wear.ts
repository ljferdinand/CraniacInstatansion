/** The Drive-In's sixteen outfits, cut again for people with elbows. The words and the way of walking stay with the originals in src/cast. */
import { INK, darker } from '../brush.ts';
import { ARM, CLOTH, type Kit, LEG, type Limb, SLEEVE, type Shoe, TROUSER } from './body.ts';

export interface Wear {
  top: string;
  /** Trousers, or shorts that end part of the way down. */
  legs: { color: string; to?: number; wide?: readonly [number, number, number]; sock?: { color: string; from: number } };
  sleeve: { color: string; to: number; wide?: readonly [number, number, number]; cuff?: string };
  shoe: Shoe;
  glove?: string;
  /** What hangs over the legs: how far below the hips, and how much wider at the bottom. */
  hem?: { color: string; drop: number; flare: number; stiff?: boolean };
  girth?: number;
  chest?: (k: Kit) => void;
  skirt?: (k: Kit, edge: (u: number, v: number) => [number, number]) => void;
  arm?: (k: Kit, l: Limb, i: number) => void;
  leg?: (k: Kit, l: Limb, i: number) => void;
  /** On top of the shoulders, over the arms. */
  over?: (k: Kit) => void;
  /** Sticks out behind. */
  tail?: (k: Kit) => void;
}
const C = CLOTH;

/** Two points of a collar, open at the throat. */
const collar = (k: Kit, hex: string, deep = 0.13) => {
  if (k.view === 'front') for (const d of [-1, 1]) k.p.shape(k.on([d * 0.95, -0.03, d * 1.3, 0.035, d * 0.62, deep + 0.03, d * 0.05, deep - 0.02]), { fill: k.c(hex), shade: k.c(darker(hex)), w: 0.45, wob: 0.04 });
  if (k.view === 'back') k.p.shape(k.on([-1.1, -0.03, 1.1, -0.03, 0.9, 0.05, -0.9, 0.05]), { fill: k.c(hex), w: 0.45 });
  if (k.view === 'side') k.p.shape(k.on([-1, -0.03, 0.9, -0.01, 1.1, 0.09, 0.2, 0.07, -1.05, 0.045]), { fill: k.c(hex), shade: k.c(darker(hex)), w: 0.45 });
};
/** Creases where cloth pulls. */
const folds = (k: Kit, hex: string) => {
  const c = darker(hex, 0.5);
  if (k.view === 'side') k.seam([0.3, 0.3, 0, 0.42, -0.2, 0.62], c, 0.35).seam([-0.6, 0.8, 0.1, 0.86, 0.5, 0.84], c, 0.35);
  else k.seam([-0.78, 0.3, -0.62, 0.42, -0.6, 0.56], c, 0.35).seam([0.78, 0.28, 0.66, 0.38, 0.62, 0.5], c, 0.35).seam([-0.7, 0.84, -0.4, 0.89, -0.15, 0.88], c, 0.35);
};

export const wears: Record<string, Wear> = {
  purplejacket: {
    top: C.purple, legs: { color: C.lilac }, sleeve: { color: C.purple, to: 1, cuff: darker(C.purple, 0.2) }, shoe: { kind: 'shoe', color: C.black },
    hem: { color: C.purple, drop: 0.8, flare: 0.4, stiff: true },
    chest(k) {
      if (k.view === 'front') {
        k.patch([-0.42, -0.02, 0.42, -0.02, 0.3, 0.5, 0.34, 1.04, -0.34, 1.04, -0.3, 0.5], C.white).seam([0, 0.12, 0, 0.98], darker(C.white, 0.3), 0.3);
        k.patch([-0.36, 0.9, 0.36, 0.9, 0.36, 1, -0.36, 1], C.ink).dot(0, 0.95, 0.5, C.gold, 0.2);
        for (const d of [-1, 1]) {
          k.p.shape(k.on([d * 0.75, -0.04, d * 1.15, 0.05, d * 0.7, 0.2, d * 0.78, 0.26, d * 0.3, 0.56, d * 0.36, 0.2]), { fill: k.c(darker(C.purple, 0.16)), w: 0.45, wob: 0.05 });
          k.seam([d * 0.31, 0.55, d * 0.36, 1.03], INK, 0.45);
        }
        k.dot(0.62, 0.36, 0.5, C.gold);
      } else if (k.view === 'side') {
        k.patch([0.72, 0, 1.02, 0.12, 1.02, 1, 0.76, 1, 0.66, 0.5], C.white).seam([0.62, 0.02, 0.62, 0.5, 0.74, 1.02], INK, 0.45);
        k.p.shape(k.on([-0.9, -0.05, 0.7, -0.03, 0.72, 0.4, 0.4, 0.12, -1, 0.06]), { fill: k.c(darker(C.purple, 0.16)), w: 0.45 });
      } else { collar(k, darker(C.purple, 0.16)); k.seam([0, 0.6, 0, 1.03], darker(C.purple, 0.55), 0.4); }
      folds(k, C.purple);
    },
  },
  bowling: {
    top: C.yellow, legs: { color: C.green }, sleeve: { color: C.red, to: 0.5, wide: [2.7, 2.7, 2.4] }, shoe: { kind: 'shoe', color: C.brown, sole: C.bone },
    hem: { color: C.yellow, drop: 0.7, flare: 0.5, stiff: true },
    chest(k) {
      if (k.view !== 'side') for (const d of [-1, 1]) k.patch([d * 0.58, 0.07, d * 1.02, 0.12, d * 1.02, 1.04, d * 0.62, 1.04, d * 0.56, 0.5], C.red);
      if (k.view === 'front') {
        k.seam([0, 0.12, 0, 1.03], darker(C.yellow, 0.55), 0.4);
        for (const v of [0.26, 0.45, 0.64, 0.83]) k.dot(0.05, v, 0.36, C.white, 0.2);
        k.seam([0.22, 0.31, 0.3, 0.29, 0.4, 0.32, 0.52, 0.3], C.red, 0.5);
      }
      if (k.view === 'back') {
        // The team emblem: a pin that has seen the ball.
        k.p.blob(k.on([0, 0.2, 0.12, 0.25, 0.1, 0.36, 0.22, 0.52, 0.17, 0.7, 0, 0.74, -0.17, 0.7, -0.22, 0.52, -0.1, 0.36, -0.12, 0.25]), { fill: k.c(C.white), w: 0.45 });
        k.seam([-0.11, 0.34, 0.11, 0.34], C.red, 0.6);
      }
      collar(k, C.red);
      folds(k, C.yellow);
    },
  },
  coveralls: {
    top: C.cyan, legs: { color: C.cyan, wide: [3.5, 3, 2.8] }, sleeve: { color: C.cyan, to: 0.95, wide: [2.4, 2.1, 1.9], cuff: darker(C.cyan, 0.16) }, shoe: { kind: 'boot', color: C.black },
    chest(k) {
      k.patch([-1, 0.83, 1, 0.83, 1, 0.92, -1, 0.92], darker(C.cyan, 0.32));
      if (k.view === 'front') {
        k.seam([0, 0.1, 0, 1.04], darker(C.cyan, 0.55), 0.5);
        k.patch([-0.72, 0.27, -0.22, 0.27, -0.22, 0.38, -0.72, 0.38], C.white, { w: 0.35 }).seam([-0.62, 0.325, -0.5, 0.31, -0.42, 0.335, -0.32, 0.32], C.red, 0.35);
        k.patch([0.22, 0.3, 0.72, 0.3, 0.7, 0.5, 0.24, 0.5], darker(C.cyan, 0.14), { w: 0.35 }).seam([0.58, 0.31, 0.6, 0.18], C.gray, 0.8);
      }
      if (k.view === 'back') k.patch([-0.62, 0.24, 0.62, 0.24, 0.62, 0.44, -0.62, 0.44], C.white, { w: 0.4 }).seam([-0.45, 0.35, -0.2, 0.31, 0.05, 0.36, 0.45, 0.33], C.red, 0.7);
      collar(k, darker(C.cyan, 0.12));
      folds(k, C.cyan);
    },
    leg(k, l, i) {
      if (k.view !== 'back') k.run(l, k.view === 'side' ? 0.5 : 0.1, 0.42, 0.52, darker(C.cyan, 0.5), 0.4);
      if (k.view === 'back' ? i === 0 : k.view === 'side' && i === 0) k.p.blob([...l.at(0.03, -0.6), ...l.at(0.03, 0.1), ...l.at(0.16, 0.2), ...l.at(0.22, -0.3), ...l.at(0.14, -0.7)], { fill: k.c(C.red), shade: k.c(darker(C.red)), w: 0.4 });
    },
  },
  letterman: {
    top: C.red, legs: { color: C.blue }, sleeve: { color: C.bone, to: 0.98, wide: [2.6, 2.3, 2], cuff: C.red }, shoe: { kind: 'sneaker', color: C.white, sole: C.chalk },
    chest(k) {
      for (const [v, c] of [[0.88, C.bone], [0.93, C.red], [0.97, C.bone]] as const) k.patch([-1, v, 1, v, 1, v + 0.045, -1, v + 0.045], c);
      k.seam([-1, 0.87, 1, 0.87], INK, 0.4);
      if (k.view === 'front') {
        k.patch([-0.38, -0.02, 0.38, -0.02, 0.05, 0.2, -0.05, 0.2], C.white);
        k.seam([0, 0.2, 0, 1.03], INK, 0.45);
        for (const v of [0.34, 0.5, 0.66, 0.8]) k.dot(-0.09, v, 0.4, C.bone, 0.2);
        // D, for the Drive-In has no team, and D for that as well.
        k.p.text('D', ...k.T(0.48, 0.38), 5.4, k.c(C.bone), { ink: k.c(darker(C.red, 0.6)), w: 0.35 });
      }
      if (k.view === 'back') k.p.text('GATORS', ...k.T(0, 0.3), 2.9, k.c(C.bone)).text('83', ...k.T(0, 0.53), 5, k.c(C.bone));
      collar(k, C.bone, 0.08);
      folds(k, C.red);
    },
  },
  tracksuit: {
    top: C.blue, legs: { color: C.blue, wide: [3.4, 2.7, 1.9] }, sleeve: { color: C.blue, to: 1, wide: [2.5, 2.2, 1.7], cuff: C.cyan }, shoe: { kind: 'sneaker', color: C.white, sole: C.cyan },
    chest(k) {
      k.patch([-0.98, 0, 0.98, 0, 1, 0.24, 0, 0.31, -1, 0.24], C.cyan).seam([-1, 0.25, 0, 0.32, 1, 0.25], C.white, 0.9);
      if (k.view === 'front') k.seam([0, 0.03, 0, 1.02], C.white, 0.5).dot(0, 0.09, 0.4, C.gray, 0.2);
      k.patch([-1, 0.96, 1, 0.96, 1, 1.05, -1, 1.05], C.cyan);
      collar(k, C.cyan, 0.08);
      folds(k, C.blue);
    },
    arm: (k, l, i) => void k.run(l, k.view === 'side' ? 0 : (k.view === 'front') === !!i ? -0.55 : 0.55, 0.05, 0.92, C.white, 0.75),
    leg: (k, l, i) => void k.run(l, k.view === 'side' ? -0.1 : (k.view === 'front') === !!i ? -0.6 : 0.6, 0.02, 0.96, C.white, 0.75),
  },
  overalls: {
    top: C.orange, legs: { color: C.blue, wide: [3.6, 3, 2.7] }, sleeve: { color: C.orange, to: 0.96, cuff: C.white }, shoe: { kind: 'boot', color: C.brown },
    girth: 1.03,
    chest(k) {
      for (let v = 0.12; v < 0.7; v += 0.14) k.patch([-1, v, 1, v, 1, v + 0.065, -1, v + 0.065], C.white);
      const denim = C.blue;
      if (k.view === 'side') {
        k.patch([-1.02, 0.56, 0, 0.5, 0.5, 0.3, 1.02, 0.3, 1.02, 1.05, -1.02, 1.05], denim, { w: 0.45 }).seam([0.72, 0.32, 0.5, 0.05, 0, 0, -0.7, 0.3, -0.9, 0.56], denim, 1.5);
        return;
      }
      k.p.shape(k.on([-0.52, 0.3, 0.52, 0.3, 0.6, 0.55, 1.02, 0.66, 1.02, 1.05, -1.02, 1.05, -1.02, 0.66, -0.6, 0.55]), { fill: k.c(denim), shade: k.c(darker(denim)), w: 0.5, by: k.by });
      for (const d of [-1, 1]) { k.seam([d * 0.46, 0.33, d * 0.5, 0.16, d * 0.62, 0.02], INK, 2).seam([d * 0.46, 0.33, d * 0.5, 0.16, d * 0.62, 0.02], denim, 1.3); if (k.view === 'front') k.dot(d * 0.44, 0.35, 0.55, C.gold); }
      if (k.view === 'front') k.patch([-0.32, 0.46, 0.32, 0.46, 0.28, 0.66, -0.28, 0.66], darker(denim, 0.15), { w: 0.35 }).seam([-0.3, 0.5, 0.3, 0.5], C.gold, 0.25);
    },
    arm: (k, l) => { for (let t = 0.08; t < 0.86; t += 0.17) k.band(l, t, t + 0.075, C.white, 0.97); },
    leg: (k, l) => void k.band(l, 0.9, 1, darker(C.blue, 0.22), 1.08, 0.45),
  },
  plaid: {
    top: C.red, legs: { color: C.blue }, sleeve: { color: C.red, to: 0.97, wide: [2.6, 2.3, 2], cuff: darker(C.red, 0.3) }, shoe: { kind: 'boot', color: C.brown },
    hem: { color: C.red, drop: 2.6, flare: 1.1 },
    chest(k) {
      for (const u of [-0.8, -0.42, 0, 0.42, 0.8]) k.seam([u, 0.02, u, 1.05], darker(C.red, 0.55), 1.1).seam([u + 0.14, 0.02, u + 0.14, 1.05], C.gold, 0.25);
      for (let v = 0.12; v < 1; v += 0.2) k.seam([-1, v, 1, v], darker(C.red, 0.55), 0.9).seam([-1, v + 0.07, 1, v + 0.07], C.gold, 0.25);
      if (k.view === 'front') {
        k.p.shape(k.on([-0.5, -0.02, 0.5, -0.02, 0.36, 0.5, 0.42, 1.06, -0.42, 1.06, -0.36, 0.5]), { fill: k.c(C.white), shade: k.c(C.chalk), w: 0.5 }).text('ZZZ', ...k.T(0, 0.45), 2.6, k.c(C.slate));
      }
      if (k.view === 'side') k.patch([0.74, 0, 1.03, 0.1, 1.03, 1.05, 0.8, 1.05, 0.7, 0.5], C.white).seam([0.72, 0, 0.7, 0.5, 0.8, 1.05], INK, 0.45);
      collar(k, darker(C.red, 0.12));
    },
    skirt(k, at) {
      for (const u of [-0.7, -0.2, 0.3, 0.8]) if (k.view !== 'front' || Math.abs(u) > 0.5) k.p.line([...at(u, 0), ...at(u, 1)], k.c(darker(C.red, 0.55)), 1, { wob: 0 });
      if (k.view === 'front') k.p.shape([...at(-0.4, -0.2), ...at(0.4, -0.2), ...at(0.45, 0.8), ...at(-0.45, 0.8)], { fill: k.c(C.white), w: 0.45 });
    },
    arm: (k, l) => { for (let t = 0.1; t < 0.85; t += 0.18) k.band(l, t, t + 0.05, darker(C.red, 0.55), 0.96); k.run(l, 0.1, 0.04, 0.86, darker(C.red, 0.55), 0.8); },
    leg(k, l, i) {
      if (i) return;
      // It came like that. It cost extra.
      k.p.blob([...l.at(0.45, -0.5), ...l.at(0.44, 0.6), ...l.at(0.53, 0.55), ...l.at(0.54, -0.45)], { fill: k.c(k.skin.base), w: 0.35 }).line([...l.at(0.49, -0.5), ...l.at(0.49, 0.5)], k.c(C.white), 0.3);
    },
  },
  raincoat: {
    top: C.yellow, legs: { color: C.blue }, sleeve: { color: C.yellow, to: 0.98, wide: [2.8, 2.7, 2.5] }, shoe: { kind: 'boot', color: C.red, sole: C.white },
    hem: { color: C.yellow, drop: 9.5, flare: 2.4 }, girth: 1.12,
    chest(k) {
      const line = darker(C.yellow, 0.42);
      if (k.view === 'front') { k.seam([0.1, 0.05, 0.1, 1.05], INK, 0.5); for (const v of [0.22, 0.5, 0.78]) k.seam([-0.1, v, 0.32, v], C.ink, 1.1).dot(0.1, v, 0.4, C.gray, 0.2); }
      if (k.view === 'back') k.p.blob(k.on([-0.95, 0.02, 0.95, 0.02, 0.8, 0.3, 0, 0.46, -0.8, 0.3]), { fill: k.c(C.yellow), shade: k.c(line), w: 0.5 });
      if (k.view === 'side') k.p.blob(k.on([-0.7, -0.05, -1.5, 0.08, -1.6, 0.26, -1, 0.3, -0.4, 0.14]), { fill: k.c(C.yellow), shade: k.c(line), w: 0.5 });
      collar(k, darker(C.yellow, 0.14), 0.16);
      folds(k, C.yellow);
    },
    skirt(k, at) {
      const line = darker(C.yellow, 0.45);
      if (k.view === 'front') { k.p.line([...at(0.1, 0), ...at(0.13, 1)], INK, 0.5); k.p.line([...at(-0.12, 0.3), ...at(0.33, 0.3)], k.c(C.ink), 1.1); for (const d of [-1, 1]) k.p.line([...at(d * 0.4, 0.12), ...at(d * 0.78, 0.06)], k.c(line), 0.9); }
      k.p.line([...at(-0.6, 0.35), ...at(-0.7, 0.96)], k.c(line), 0.4).line([...at(0.62, 0.4), ...at(0.7, 0.96)], k.c(line), 0.4);
    },
  },
  scout: {
    top: C.khaki, legs: { color: C.green, to: 0.42, wide: [3.6, 3.3, 2.6], sock: { color: C.white, from: 0.66 } }, sleeve: { color: C.khaki, to: 0.46, wide: [2.6, 2.5, 2.2], cuff: darker(C.khaki, 0.2) },
    shoe: { kind: 'boot', color: C.brown },
    chest(k) {
      if (k.view === 'front') {
        k.p.shape(k.on([-0.98, 0.08, -0.55, 0.05, 1, 0.78, 0.96, 0.95]), { fill: k.c(C.green), shade: k.c(darker(C.green)), w: 0.45 });
        // Badges, mostly for eating.
        for (const [u, v, c] of [[-0.55, 0.21, C.gold], [-0.24, 0.35, C.red], [0.08, 0.5, C.white], [0.4, 0.65, C.gold]] as const) k.dot(u, v, 0.85, c, 0.35);
        k.patch([0.3, 0.3, 0.74, 0.3, 0.72, 0.48, 0.32, 0.48], darker(C.khaki, 0.1), { w: 0.35 });
      }
      k.patch([-1, 0.93, 1, 0.93, 1, 1.02, -1, 1.02], C.brown, { w: 0.35 });
      if (k.view === 'front') k.dot(0, 0.975, 0.7, C.gold);
      folds(k, C.khaki);
      if (k.view === 'front') { for (const d of [-1, 1]) k.p.shape(k.on([d * 0.9, -0.04, d * 1.2, 0.05, d * 0.1, 0.22]), { fill: k.c(C.red), shade: k.c(darker(C.red)), w: 0.45 }); k.p.shape(k.on([-0.1, 0.18, 0.1, 0.18, 0.28, 0.42, 0.02, 0.36, -0.2, 0.44]), { fill: k.c(C.red), w: 0.45 }); k.dot(0, 0.2, 0.7, C.gold); }
      if (k.view === 'back') k.p.shape(k.on([-0.95, 0, 0.95, 0, 0.02, 0.4]), { fill: k.c(C.red), shade: k.c(darker(C.red)), w: 0.5 });
      if (k.view === 'side') k.p.shape(k.on([-1.05, -0.03, 0.9, -0.03, 1.1, 0.1, 0.9, 0.34, 0.66, 0.12, -1, 0.14]), { fill: k.c(C.red), shade: k.c(darker(C.red)), w: 0.5 });
    },
  },
  marching: {
    top: C.blue, legs: { color: C.white, wide: [3.2, 2.6, 2.4] }, sleeve: { color: C.blue, to: 0.98, cuff: C.gold }, shoe: { kind: 'shoe', color: C.black }, glove: C.white,
    chest(k) {
      if (k.view === 'front') {
        for (let v = 0.16; v < 0.82; v += 0.13) k.seam([-0.62, v - 0.02, 0, v + 0.03, 0.62, v - 0.02], C.gold, 0.85).dot(-0.62, v - 0.02, 0.5, C.gold).dot(0.62, v - 0.02, 0.5, C.gold);
      } else if (k.view === 'back') k.seam([0, 0.04, 0, 1], darker(C.blue, 0.5), 0.45).seam([-0.4, 0.04, -0.3, 0.9], C.gold, 0.5).seam([0.4, 0.04, 0.3, 0.9], C.gold, 0.5);
      else for (let v = 0.18; v < 0.82; v += 0.13) k.seam([0.45, v - 0.02, 1, v], C.gold, 0.8);
      k.patch([-1, 0.91, 1, 0.91, 1, 1, -1, 1], C.white, { w: 0.4 });
      if (k.view === 'front') k.dot(0, 0.955, 0.8, C.gold);
      k.patch([-1.1, -0.06, 1.1, -0.06, 1.05, 0.03, -1.05, 0.03], C.gold, { w: 0.4 });
    },
    leg: (k, l, i) => void k.run(l, k.view === 'side' ? -0.05 : (k.view === 'front') === !!i ? -0.7 : 0.7, 0.02, 0.98, C.gold, 0.9),
    over(k) {
      const cap = (x: number, y: number, d: number) => {
        for (let n = -2; n <= 2; n++) k.p.line([x + n * 0.75 + d * 0.6, y + 0.4, x + n * 0.8 + d * 0.9, y + 2.6], k.c(C.gold), 0.6, { wob: 0.1 });
        k.p.oval(x + d * 0.4, y, 2.8, 1.1, { fill: k.c(C.gold), shade: k.c(darker(C.gold)), w: 0.45 }, d * 0.25);
      };
      if (k.view === 'side') { const s = k.b.arms[0].shoulder; cap(s[0], s[1] - 1.6, 0); return; }
      for (const d of [-1, 1]) { const [x, y] = k.T(d * 0.98, 0.1); cap(x, y, d); }
    },
  },
  prom: {
    top: C.pink, legs: { color: C.pink, to: 0, sock: { color: C.white, from: 0.8 } }, sleeve: { color: C.pink, to: 0.26, wide: [3.3, 3.4, 2.4] }, shoe: { kind: 'sneaker', color: C.red, sole: C.white },
    hem: { color: C.pink, drop: 11.5, flare: 5 },
    chest(k) {
      if (k.view !== 'side') k.p.shape(k.on([-0.72, -0.03, 0.72, -0.03, 0.52, 0.12, 0, k.view === 'front' ? 0.2 : 0.14, -0.52, 0.12]), { fill: k.c(k.skin.base), w: 0.4, soft: true });
      else k.p.shape(k.on([-0.95, -0.04, 1, -0.04, 1.02, 0.1, 0, 0.09, -0.98, 0.07]), { fill: k.c(k.skin.base), w: 0.4, soft: true });
      k.p.shape(k.on([-1.02, 0.74, 1.02, 0.74, 1.02, 0.95, -1.02, 0.95]), { fill: k.c(C.red), shade: k.c(darker(C.red)), w: 0.5, by: k.by });
      if (k.view === 'front') { k.p.line(k.on([0.35, 0.12, 0.46, 0.24, 0.52, 0.36]), k.c(C.green), 0.5); for (const [u, v] of [[0.36, 0.2], [0.58, 0.22], [0.47, 0.3], [0.47, 0.14]]) k.dot(u, v, 0.72, C.white, 0.3); k.dot(0.47, 0.22, 0.5, C.gold, 0.2); }
      folds(k, C.pink);
    },
    skirt(k, at) {
      for (const [u, a] of [[-0.75, 0.2], [-0.35, 0.1], [0.05, 0.25], [0.45, 0.1], [0.8, 0.3]]) k.p.line([...at(u * 0.8, a), ...at(u, 0.6), ...at(u * 1.02, 0.95)], k.c(darker(C.pink, 0.4)), 0.5);
      k.p.line([...at(-0.98, 0.9), ...at(-0.5, 0.97), ...at(0, 0.9), ...at(0.5, 0.97), ...at(0.98, 0.9)], k.c(C.white), 0.6);
      if (k.view === 'back') {
        const [x, y] = at(0, -0.12);
        k.p.blob([x, y, x - 5, y - 2.6, x - 5.4, y + 1.8], { fill: k.c(C.red), shade: k.c(darker(C.red)), w: 0.5 }).blob([x, y, x + 5, y - 2.6, x + 5.4, y + 1.8], { fill: k.c(C.red), shade: k.c(darker(C.red)), w: 0.5 }).shape([x, y, x - 1.8, y + 6.4, x + 0.2, y + 5.4, x + 2, y + 6.6], { fill: k.c(C.red), w: 0.45 }).oval(x, y, 1.1, 1, { fill: k.c(C.red), w: 0.45 });
      }
    },
  },
  hawaiian: {
    top: C.red, legs: { color: C.bone, to: 0.46, wide: [3.7, 3.4, 2.6], sock: { color: C.white, from: 0.72 } }, sleeve: { color: C.red, to: 0.5, wide: [2.8, 2.8, 2.6] }, shoe: { kind: 'sandal', color: C.brown },
    hem: { color: C.red, drop: 1.8, flare: 0.9 }, girth: 1.08,
    chest(k) {
      if (k.view === 'front') k.patch([-0.36, -0.02, 0.36, -0.02, 0, 0.2], k.skin.base).seam([0, 0.2, 0, 1.05], darker(C.red, 0.55), 0.45);
      for (const [u, v, c] of [[-0.62, 0.24, C.yellow], [0.58, 0.32, C.green], [-0.32, 0.46, C.green], [0.36, 0.56, C.yellow], [-0.68, 0.66, C.yellow], [0.72, 0.8, C.green], [-0.12, 0.76, C.yellow], [0.3, 0.92, C.white], [-0.5, 0.92, C.green]] as const) bloom(k, k.T(u, v), c);
      collar(k, C.red, 0.18);
      folds(k, C.red);
    },
    arm: (k, l) => { bloom(k, l.at(0.16, -0.2), C.yellow); bloom(k, l.at(0.36, 0.3), C.green); },
  },
  skeleton: {
    top: C.ink, legs: { color: C.ink, wide: [2.9, 2.2, 1.7] }, sleeve: { color: C.ink, to: 1, wide: [1.9, 1.6, 1.35] }, shoe: { kind: 'foot', color: C.ink, sole: C.black }, glove: C.ink, girth: 0.94,
    chest(k) {
      const bone = C.white;
      if (k.view === 'side') { for (let v = 0.2; v < 0.62; v += 0.1) k.seam([-0.5, v - 0.03, 0.2, v + 0.02, 0.85, v - 0.02], bone, 0.85); k.seam([-0.55, 0.08, -0.45, 0.4, -0.4, 0.9], bone, 1); return; }
      k.seam([0, 0.1, 0, 0.88], bone, 1.3);
      for (let v = 0.18, w = 0.62; v < 0.62; v += 0.1, w -= 0.035) for (const d of [-1, 1]) k.seam([0, v, d * w * 0.6, v - 0.035, d * w, v + 0.02], bone, 0.95);
      for (const d of [-1, 1]) k.seam([d * 0.1, 0.12, d * 0.72, 0.1], bone, 0.9).p.blob(k.on([d * 0.06, 0.88, d * 0.5, 0.82, d * 0.62, 0.94, d * 0.3, 1.02]), { fill: k.c(bone), ink: null });
    },
    arm: (k, l) => void k.run(l, 0, 0.1, 0.44, C.white, 0.95).run(l, 0, 0.56, 0.95, C.white, 0.95),
    leg: (k, l) => void k.run(l, 0, 0.1, 0.44, C.white, 1.3).run(l, 0, 0.56, 0.94, C.white, 1.2).p.oval(...l.at(0.5, 0), 0.95, 0.85, k.c(C.white)),
  },
  mascot: {
    top: C.green, legs: { color: C.green, wide: [4.2, 3.7, 3.2] }, sleeve: { color: C.green, to: 0.98, wide: [3.1, 2.8, 2.4] }, shoe: { kind: 'boot', color: darker(C.green, 0.2), sole: C.brown }, glove: C.green, girth: 1.3,
    chest(k) {
      if (k.view === 'front') { k.p.blob(k.on([0, 0.12, 0.5, 0.24, 0.66, 0.55, 0.5, 0.92, 0, 1.02, -0.5, 0.92, -0.66, 0.55, -0.5, 0.24]), { fill: k.c(C.yellow), shade: k.c(darker(C.yellow, 0.25)), w: 0.5 }); for (const v of [0.36, 0.54, 0.72, 0.88]) k.seam([-0.5, v - 0.02, 0, v + 0.03, 0.5, v - 0.02], darker(C.yellow, 0.4), 0.45); }
      if (k.view === 'side') k.patch([0.7, 0.16, 1.02, 0.2, 1.02, 0.98, 0.72, 0.98, 0.6, 0.55], C.yellow, { soft: true, w: 0.4 });
      for (const [u, v] of k.view === 'back' ? [[-0.55, 0.3], [0.6, 0.45], [-0.4, 0.66], [0.5, 0.82]] : [[-0.86, 0.36], [0.85, 0.5], [-0.84, 0.74]]) k.dot(u, v, 0.8, darker(C.green, 0.25), 0);
      // A zipper everybody pretends not to see.
      if (k.view === 'back') { k.seam([0.12, 0.04, 0.12, 0.8], C.gray, 0.4); for (let v = 0.1; v < 0.95; v += 0.17) k.p.shape(k.on([-0.16, v + 0.1, 0, v - 0.02, 0.14, v + 0.1]), { fill: k.c(C.yellow), w: 0.45 }); }
    },
    tail(k) {
      if (k.view === 'front') return;
      const wag = Math.sin(k.t * 3) * 0.8;
      const [x, y] = k.b.hip;
      if (k.view === 'back') k.p.blob([x - 3, y - 3, x + 3, y - 3, x + 2.6 + wag, y + 5, x + 1 + wag * 2.4, y + 14, x - 1 + wag * 2, y + 8, x - 2.8, y + 3], { fill: k.c(C.green), shade: k.c(darker(C.green)), w: 0.6 });
      else {
        for (const [d, h] of [[-5.5, -1], [-8.8, 2], [-12, 5.6]]) k.p.shape([x + d - 1.4, y + h + 0.6, x + d - 0.8, y + h - 2.8, x + d + 1.4, y + h - 0.4], { fill: k.c(C.yellow), w: 0.45 });
        k.p.blob([x - 1, y - 5, x - 5, y - 2.4, x - 10, y + 1.4, x - 16, y + 7 + wag, x - 9.4, y + 6.8, x - 4, y + 5, x, y + 3], { fill: k.c(C.green), shade: k.c(darker(C.green)), w: 0.6, by: [0, -1.4] });
      }
    },
    over(k) {
      if (k.view === 'side') for (let v = 0.08; v < 0.9; v += 0.2) k.p.shape(k.on([-0.96, v, -1.6, v + 0.1, -0.98, v + 0.16]), { fill: k.c(C.yellow), w: 0.45 });
    },
  },
  karate: {
    top: C.white, legs: { color: C.white, to: 0.84, wide: [3.6, 3.3, 3.2] }, sleeve: { color: C.white, to: 0.78, wide: [2.8, 2.8, 2.7] }, shoe: { kind: 'bare', color: C.white },
    hem: { color: C.white, drop: 3, flare: 1.4 },
    chest(k) {
      if (k.view === 'front') {
        k.patch([-0.5, -0.02, 0.5, -0.02, 0.06, 0.4], k.skin.base).seam([-0.95, 0, 0.1, 0.44, 0.5, 0.84], INK, 1.9).seam([-0.95, 0, 0.1, 0.44, 0.5, 0.84], C.chalk, 1.3).seam([0.95, 0, 0.12, 0.42], INK, 1.9).seam([0.95, 0, 0.12, 0.42], C.chalk, 1.3);
      } else if (k.view === 'side') k.seam([-0.7, 0, 0.7, 0.04, 1, 0.3], C.chalk, 1.3);
      else k.seam([-0.9, 0.01, 0, 0.05, 0.9, 0.01], C.chalk, 1.4);
      folds(k, C.white);
      k.p.shape(k.on([-1.04, 0.82, 1.04, 0.82, 1.04, 0.92, -1.04, 0.92]), { fill: k.c(C.ink), w: 0.5 });
    },
    skirt(k, at) {
      if (k.view === 'back') return;
      const x = k.view === 'side' ? 0.6 : 0;
      const [a, b] = at(x, -0.7);
      const swing = Math.sin(k.t * 5) * 0.4;
      k.p.shape([a - 0.6, b, a + 0.4, b, a - 1.4 + swing, b + 6, a - 2.8 + swing, b + 5.8], { fill: k.c(C.ink), w: 0.35 }).shape([a - 0.2, b, a + 0.8, b, a + 2.8 + swing, b + 5.2, a + 1.4 + swing, b + 5.6], { fill: k.c(C.ink), w: 0.35 }).oval(a, b, 1.1, 0.9, { fill: k.c(C.ink), w: 0.4 });
    },
  },
  hotdog: {
    top: C.bun, legs: { color: C.black, wide: LEG }, sleeve: { color: C.bun, to: 0 }, shoe: { kind: 'sneaker', color: C.white, sole: C.chalk },
    hem: { color: C.bun, drop: 7, flare: 0.8, stiff: true }, girth: 1.36,
    chest(k) {
      if (k.view === 'back') { k.seam([0, 0.06, 0, 1.05], darker(C.bun, 0.4), 0.6); return; }
      if (k.view === 'side') { k.patch([0.5, 0.04, 1.05, 0.12, 1.06, 1.06, 0.5, 1.06], C.red, { w: 0.45 }); wave(k, 0.78, 0.1, 0.12, 1.05); return; }
      k.patch([-0.5, 0.05, 0.5, 0.05, 0.52, 1.06, -0.52, 1.06], C.red, { w: 0.5 });
      wave(k, 0, 0.24, 0.12, 1.05);
    },
    skirt(k, at) {
      if (k.view === 'back') { k.p.line([...at(0, -0.1), ...at(0, 0.95)], k.c(darker(C.bun, 0.4)), 0.6); return; }
      const [l, r] = k.view === 'side' ? [0.5, 1.03] : [-0.52, 0.52];
      k.p.shape([...at(l, -0.15), ...at(r, -0.15), ...at(r, 0.8), ...at((l + r) / 2, 1.12), ...at(l, 0.8)], { fill: k.c(C.red), shade: k.c(darker(C.red)), w: 0.5, by: k.by });
      const m = (l + r) / 2;
      k.p.line([...at(m + 0.1, -0.2), ...at(m - 0.12, 0.2), ...at(m + 0.12, 0.5), ...at(m, 0.85)], INK, 2).line([...at(m + 0.1, -0.2), ...at(m - 0.12, 0.2), ...at(m + 0.12, 0.5), ...at(m, 0.85)], k.c(C.yellow), 1.4);
    },
  },

  // ---- Only for people who work here, and one who stopped ----

  manager: {
    top: C.white, legs: { color: '#3d3f78', wide: [3.7, 2.9, 2.6] }, sleeve: { color: C.white, to: 0.5, wide: [2.6, 2.6, 2.4], cuff: C.chalk }, shoe: { kind: 'shoe', color: C.black }, girth: 1.14,
    chest(k) {
      if (k.view === 'front') {
        k.seam([0.06, 0.1, 0.06, 1], darker(C.white, 0.35), 0.35);
        k.p.shape(k.on([-0.1, 0.04, 0.1, 0.04, 0.2, 0.62, 0, 0.76, -0.2, 0.62]), { fill: k.c(C.red), shade: k.c(darker(C.red)), w: 0.45 });
        for (const v of [0.24, 0.4, 0.56]) k.seam([-0.12, v + 0.05, 0.12, v - 0.03], C.gold, 0.55);
        k.patch([0.36, 0.3, 0.76, 0.3, 0.74, 0.38, 0.38, 0.38], C.ink, { w: 0.3 }).seam([0.42, 0.34, 0.68, 0.34], C.gold, 0.3);
        for (const c of [[-0.6, C.blue], [-0.52, C.red], [-0.44, C.ink]] as const) k.seam([c[0], 0.24, c[0], 0.34], c[1], 0.55);
        k.patch([-0.7, 0.32, -0.34, 0.32, -0.36, 0.48, -0.68, 0.48], C.chalk, { w: 0.3 });
      }
      if (k.view === 'side') k.p.shape(k.on([0.86, 0.04, 1.04, 0.06, 1.12, 0.6, 0.98, 0.72, 0.88, 0.5]), { fill: k.c(C.red), w: 0.4 });
      k.patch([-1, 0.93, 1, 0.93, 1, 1.03, -1, 1.03], C.ink);
      if (k.view === 'front') k.dot(0, 0.98, 0.75, C.gold);
      collar(k, C.white, 0.11);
      folds(k, C.white);
    },
  },
  counter: {
    top: C.cyan, legs: { color: C.black }, sleeve: { color: C.cyan, to: 0.48, wide: [2.6, 2.6, 2.3], cuff: C.white }, shoe: { kind: 'shoe', color: C.black },
    chest(k) {
      for (const u of [-0.9, -0.7, 0.7, 0.9]) k.seam([u, 0.1, u, 1.04], C.white, 0.6);
      k.p.shape(k.on([-0.54, 0.22, 0.54, 0.22, 0.72, 0.55, 0.9, 1.05, -0.9, 1.05, -0.72, 0.55]), { fill: k.c(C.white), shade: k.c('#cfc8d4'), w: 0.5, by: k.by });
      for (const d of [-1, 1]) k.seam([d * 0.5, 0.24, d * 0.62, 0.03], C.white, 1);
      k.patch([-0.24, 0.34, 0.24, 0.34, 0.24, 0.44, -0.24, 0.44], C.red, { w: 0.35 }).seam([-0.16, 0.39, 0.16, 0.39], C.white, 0.35).seam([0.3, 0.75, 0.5, 0.7, 0.55, 0.8], C.gold, 0.8);
      collar(k, C.white);
    },
  },
  cardigan: {
    top: '#a3569a', legs: { color: C.slate }, sleeve: { color: '#a3569a', to: 0.97, wide: [2.5, 2.2, 1.9], cuff: C.lilac }, shoe: { kind: 'shoe', color: C.brown },
    chest(k) {
      k.patch([-0.4, -0.02, 0.4, -0.02, 0.24, 0.5, 0.2, 1.05, -0.2, 1.05, -0.24, 0.5], C.white);
      for (const d of [-1, 1]) k.seam([d * 0.42, 0, d * 0.24, 0.5, d * 0.2, 1.04], INK, 0.45);
      for (let i = -5; i <= 5; i++) k.dot(i * 0.08, 0.1 - Math.abs(i) * 0.013, 0.45, C.white, 0.25);
      folds(k, '#a3569a');
    },
  },
};

const bloom = (k: Kit, [x, y]: [number, number], hex: string) => {
  for (let a = 0; a < 5; a++) k.p.oval(x + Math.cos(a * 1.257) * 0.85, y + Math.sin(a * 1.257) * 0.85, 0.62, 0.62, { fill: k.c(hex), ink: null, wob: 0 });
  k.p.oval(x, y, 0.4, 0.4, { fill: k.c(hex === C.yellow ? C.white : C.yellow), ink: null, wob: 0 });
};
/** Mustard. */
const wave = (k: Kit, u: number, wide: number, v1: number, v2: number) => {
  const uv: number[] = [];
  for (let v = v1, i = 0; v <= v2; v += 0.09, i++) uv.push(u + (i % 2 ? wide : -wide), v);
  k.seam(uv, INK, 2).seam(uv, C.yellow, 1.4);
};
export { ARM, SLEEVE, TROUSER, LEG };
