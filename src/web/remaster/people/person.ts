/** Puts somebody together: bones, clothes, a face and hair, in one pass from the back to the front. */
import type { Head } from '../../../cast/heads.ts';
import { INK, type Pen, darker, rgb, under } from '../brush.ts';
import type { Light } from '../rooms/art.ts';
import { type Bones, type Pose, type View, bones } from './bones.ts';
import { ARM, CLOTH, Kit, LEG, type Limb, SKINS, SLEEVE, type Skin, TROUSER, armLimb, legLimb, shoe } from './body.ts';
import { type Mood, cuts, face, skull } from './faces.ts';
import { type Wear, wears } from './wear.ts';

export interface Look {
  head: Head;
  skin: string;
  hair: string;
  wear: string;
  /** Wrapped from head to foot, instead of all that. */
  bandages?: 'grimy' | 'clean';
  /** Only this much of them shows above whatever they're behind, in room units from the feet. */
  above?: number;
  /** Something no kid has. */
  extra?: 'whiskers' | 'spectacles';
}

const tinted = new Map<string, (hex: string) => string>();
/** Colors as a room's light leaves them. */
export function lamp(light: Light): (hex: string) => string {
  const key = `${light.tint}${light.gray ? 'g' : ''}`;
  let f = tinted.get(key);
  if (!f) {
    const seen = new Map<string, string>();
    f = (hex) => {
      let c = seen.get(hex);
      if (!c) {
        c = under(hex, light.tint);
        if (light.gray) {
          const [r, g, b] = rgb(c);
          const v = Math.round(r * 0.35 + g * 0.5 + b * 0.15).toString(16).padStart(2, '0');
          c = `#${v}${v}${v}`;
        }
        seen.set(hex, c);
      }
      return c;
    };
    tinted.set(key, f);
  }
  return f;
}

/** Draws somebody at 0, 0 facing right. `mirrored` says that the picture will be turned around afterwards, so that light still comes from the right place. */
export function person(p: Pen, look: Look, pose: Pose, view: View, mood: Mood, light: Light, t: number, mirrored = false): Bones {
  const b = bones(pose, view);
  const k = new Kit(p, b, SKINS[look.skin], light.from * (mirrored ? -1 : 1), lamp(light), t);
  if (look.bandages) wrapped(k, look.bandages, mood);
  else dressed(k, look, mood);
  return b;
}

const inHead = (k: Kit, paint: () => void) => {
  const { at, turn } = k.b.head;
  k.p.g.save();
  k.p.g.translate(at[0], at[1]);
  k.p.g.rotate((turn * Math.PI) / 180);
  paint();
  k.p.g.restore();
};

function dressed(k: Kit, look: Look, mood: Mood): void {
  const wear = wears[look.wear];
  const cut = cuts[look.hair];
  const { b, view } = k;
  k.girth = wear.girth ?? 1;
  const side = view === 'side';
  const order = side ? [1, 0] : [0, 1];
  const arm = (i: number) => {
    const bare = armLimb(k, i, ARM);
    const { to, color, wide = SLEEVE, cuff } = wear.sleeve;
    if (to < 0.95) k.flesh(bare.piece(-0.02, 1));
    k.hand(i, wear.glove);
    if (to > 0) {
      const l = armLimb(k, i, wide);
      k.cloth(l.piece(-0.06, to), color, { by: k.by });
      wear.arm?.(k, l, i);
      if (cuff) k.band(l, to - 0.07, to + 0.01, cuff, 1.06, 0.4);
      // Elbows crease on the inside.
      const { shoulder, elbow, wrist } = b.arms[i];
      const turned = (wrist[0] - elbow[0]) * (elbow[1] - shoulder[1]) - (wrist[1] - elbow[1]) * (elbow[0] - shoulder[0]);
      if (to > 0.6 && Math.abs(turned) > 12) k.p.line([...l.at(0.46, turned > 0 ? -0.9 : 0.9), ...l.at(0.51, turned > 0 ? -0.1 : 0.1)], k.c(darker(color, 0.55)), 0.4, { wob: 0 });
    }
  };
  const leg = (i: number) => {
    const { color, to = 1, wide = TROUSER, sock } = wear.legs;
    const bare = legLimb(k, i, LEG);
    if (to < 1) k.flesh(bare.piece(0, 1.02));
    if (sock) k.band(bare, sock.from, 1.02, sock.color, 1.12, 0.45);
    if (wear.shoe.kind !== 'boot') shoe(k, i, wear.shoe);
    if (to > 0) {
      const l = legLimb(k, i, wide);
      k.cloth(l.piece(-0.05, to === 1 ? 0.985 : to), color);
      wear.leg?.(k, l, i);
      if (to === 1 && wide !== LEG) k.p.line([...l.at(0.52, 0.8), ...l.at(0.5, 0.1), ...l.at(0.53, -0.4)], k.c(darker(color, 0.5)), 0.35, { wob: 0 });
    }
    if (wear.shoe.kind === 'boot') shoe(k, i, wear.shoe);
  };

  if (!side || cut.behind) inHead(k, () => cut.behind?.(k, mood));
  if (side) arm(1);
  if (view !== 'back') wear.tail?.(k);
  // Whichever foot is further away goes first.
  const feet = side ? order : b.legs[0].ankle[1] < b.legs[1].ankle[1] ? [0, 1] : [1, 0];
  feet.forEach(leg);
  const edge = wear.hem ? hem(k, wear.hem) : null;
  if (edge) wear.skirt?.(k, edge);
  // A neck, and then the chest over it.
  const { neck } = b;
  const { at } = b.head;
  k.flesh([neck[0] - 1.8, neck[1] + 1.6, at[0] - 1.65, at[1] - 1.4, at[0] + 1.65, at[1] - 1.4, neck[0] + 1.8, neck[1] + 1.6], { w: 0.5, by: [-k.from * 0.9, -1.1] });
  const chest = k.torso();
  k.cloth(chest, wear.top, { w: 0.65, by: [-k.from * 1.6, 0.4] });
  if (wear.chest) k.p.within(k.torso(1.02, -0.05), () => { wear.chest!(k); }, { soft: true });
  k.p.shape(chest, { fill: null, soft: true, w: 0.6, wob: 0.09 });
  if (view === 'back') wear.tail?.(k);
  if (!side) order.forEach(arm);
  inHead(k, () => {
    skull(k, look.head);
    face(k, look.head, mood);
    if (look.extra === 'whiskers') whiskers(k);
    cut.top(k, mood);
    if (look.extra === 'spectacles') spectacles(k);
  });
  if (side) arm(0);
  wear.over?.(k);
}

/** Cloth that hangs over the legs, and swings with the knees. Returns places on it: u from -1 to 1, v from 0 at the hips. */
function hem(k: Kit, h: NonNullable<Wear['hem']>): (u: number, v: number) => [number, number] {
  const { b } = k;
  const [l, r] = [k.T(-1, 0.97), k.T(1, 0.97)];
  const knees = b.legs.map((leg) => leg.hip[0] + (leg.knee[0] - leg.hip[0]) * Math.min(1, h.drop / 11));
  const low = Math.min(l[1], r[1]) + 0.6 + h.drop;
  const give = h.stiff ? 0.4 : 1;
  const left = Math.min(l[0] - h.flare, (Math.min(...knees) - 3.6) * give + (l[0] - h.flare) * (1 - give));
  const right = Math.max(r[0] + h.flare, (Math.max(...knees) + 3.6) * give + (r[0] + h.flare) * (1 - give));
  const at = (u: number, v: number): [number, number] => {
    const s = (u + 1) / 2;
    const [x1, x2] = [l[0] + (r[0] - l[0]) * s, left + (right - left) * s];
    const y1 = l[1] + (r[1] - l[1]) * s;
    return [x1 + (x2 - x1) * (v > 0 ? v ** 0.8 : v * 0.3), y1 + (low - y1) * v + Math.sin(Math.max(0, v) * Math.PI * 0.5) * (1 - u * u) * 0.7];
  };
  const pts: number[] = [];
  for (const v of [-0.12, 0.5, 1]) pts.push(...at(-1, v));
  for (const u of [-0.5, 0, 0.5]) pts.push(...at(u, 1));
  for (const v of [1, 0.5, -0.12]) pts.push(...at(1, v));
  k.cloth(pts, h.color, { by: [-k.from * 1.6, -0.5] });
  return at;
}

function whiskers(k: Kit): void {
  const gray = k.c('#b9b2bd');
  if (k.view === 'front') for (const d of [-1, 1]) k.p.shape([0, -3.3, d * 1.6, -3.5, d * 3.2, -2.6, d * 3.6, -1.6, d * 2, -2, d * 0.3, -2.5], { fill: gray, shade: k.c('#857e90'), w: 0.4, soft: true });
  if (k.view === 'side') k.p.shape([4.9, -3.3, 3.4, -3.5, 1.8, -2.3, 2, -1.4, 3.4, -2.1, 4.8, -2.6], { fill: gray, w: 0.4, soft: true });
}
function spectacles(k: Kit): void {
  if (k.view === 'back') return;
  const gold = k.c(CLOTH.gold);
  for (const x of k.view === 'side' ? [3.4] : [-2.1, 2.1]) k.p.oval(x, -5.7, k.view === 'side' ? 0.9 : 1.85, 1.5, { fill: 'rgba(215,235,255,0.25)', ink: gold, w: 0.5, wob: 0 });
  if (k.view === 'side') k.p.line([2.6, -6, -1, -6.6], gold, 0.45, { wob: 0 });
  else k.p.line([-0.4, -5.9, 0, -6.2, 0.4, -5.9], gold, 0.45, { wob: 0 }).line([-3.9, -5.6, -5.4, -3, -4.6, 1.4], gold, 0.3).line([3.9, -5.6, 5.4, -3, 4.6, 1.4], gold, 0.3);
}

// ---- Bandages ----

const WRAPS = { grimy: { base: '#b3aa9c', dark: '#6b6070', lit: '#d8cfbc' }, clean: { base: '#f1eee6', dark: '#8f8b92', lit: '#ffffff' } };
function wrapped(k: Kit, how: 'grimy' | 'clean', mood: Mood): void {
  const { base, dark } = WRAPS[how];
  const { b, p, view } = k;
  const side = view === 'side';
  const cloth: Skin = { base, shade: dark, lit: base, lip: dark };
  k.girth = 1.02;
  /** Strips around a limb, each at its own idea of an angle. */
  const wind = (l: Limb, count: number, from = 0, to = 1) => {
    for (let i = 0; i < count; i++) {
      const t = from + ((to - from) * (i + 0.5)) / count;
      const tilt = i % 3 === 1 ? 0.05 : -0.035;
      p.line([...l.at(t - tilt, -1), ...l.at(t + 0.012, 0), ...l.at(t + tilt, 1)], k.c(dark), 0.5, { wob: 0.12 });
    }
  };
  const arm = (i: number) => {
    k.hand(i, base);
    const l = armLimb(k, i, [2.2, 1.85, 1.6]);
    k.cloth(l.piece(-0.05, 1.02), base);
    wind(l, 9);
    // One end has come loose, and has plans.
    if (i === 0 && how === 'grimy') {
      const [x, y] = b.arms[0].wrist;
      const s = Math.sin(k.t * 2.3) * 1.4 + mood.drag;
      p.line([x, y, x - 1 + s * 0.3, y + 4, x + 0.6 + s, y + 9, x - 0.8 + s * 1.7, y + 13], INK, 2.1).line([x, y, x - 1 + s * 0.3, y + 4, x + 0.6 + s, y + 9, x - 0.8 + s * 1.7, y + 13], k.c(base), 1.5);
    }
  };
  const leg = (i: number) => {
    shoe(k, i, { kind: 'foot', color: base, sole: dark });
    const l = legLimb(k, i, [3.3, 2.5, 2]);
    k.cloth(l.piece(-0.05, 1.05), base);
    wind(l, 11);
  };
  if (side) arm(1);
  (side ? [1, 0] : b.legs[0].ankle[1] < b.legs[1].ankle[1] ? [0, 1] : [1, 0]).forEach(leg);
  const { neck } = b;
  const { at } = b.head;
  k.cloth([neck[0] - 1.9, neck[1] + 1.6, at[0] - 1.8, at[1] - 1.4, at[0] + 1.8, at[1] - 1.4, neck[0] + 1.9, neck[1] + 1.6], cloth.base, { w: 0.5 });
  k.cloth(k.torso(1, 0.02, 1.06), base, { by: [-k.from * 1.6, 0.4] });
  p.within(k.torso(1.01, 0.02, 1.06), () => {
    for (let i = 0; i < 12; i++) { const v = 0.05 + i * 0.09; const d = i % 3 === 0 ? 0.05 : i % 3 === 1 ? -0.045 : 0.015; k.seam([-1.05, v - d, -0.3, v + 0.012, 0.4, v + 0.004, 1.05, v + d], dark, 0.55); }
    for (const [u, v] of [[-0.4, 0.33], [0.5, 0.62], [-0.2, 0.82]]) k.seam([u, v, u + 0.3, v + 0.03], darker(base, 0.2), 0.9);
  }, { soft: true });
  if (!side) [0, 1].forEach(arm);
  inHead(k, () => {
    const pts = side ? [0.4, -13.1, 3.4, -12, 4.4, -9.6, 4.2, -6.8, 5, -4.4, 4.5, -2.6, 4.2, -0.4, 2.4, 0.4, -1.4, -1.6, -4.4, -3.6, -5.8, -6.8, -5.6, -10, -3.4, -12.4] : [0, -13.1, 3.4, -12.5, 5, -10, 5.2, -7, 4.7, -3.6, 3, -0.6, 0, 0.3, -3, -0.6, -4.7, -3.6, -5.2, -7, -5, -10, -3.4, -12.5];
    k.cloth(pts, base, { by: [-k.from * 1.5, 0.4] });
    p.within(pts, () => {
      for (let i = 0; i < 10; i++) { const y = -12.4 + i * 1.35; const d = i % 3 === 0 ? 0.9 : i % 3 === 1 ? -0.8 : 0.2; p.line([-6, y - d, -1.6, y + 0.2, 2, y - 0.1, 6, y + d], k.c(dark), 0.5); }
      if (view === 'back') return;
      // A gap to look out of, and tired eyes in it.
      const [l, r] = side ? [1.4, 5] : [-4, 4];
      p.shape([l, -7.4, (l + r) / 2, -7.8, r, -7.3, r - 0.2, -5, (l + r) / 2, -4.6, l + 0.2, -5], { fill: '#1b1424', ink: null, soft: true });
      for (const x of side ? [3.2] : [-1.9, 1.9]) {
        if (mood.blink > 0.7) { p.line([x - 1, -6, x + 1, -6], k.c('#d9c98a'), 0.4, { wob: 0 }); continue; }
        p.oval(x, -6.1, 1.15, 0.95, { fill: k.c('#fdf3d0'), ink: null, wob: 0 }).oval(x + mood.lookX * 0.45, -6 + mood.lookY * 0.3, 0.45, 0.55, { fill: '#120d1d', ink: null, wob: 0 }).line([x - 1.2, -6.9, x + 1.2, -6.9 + (side ? 0.2 : 0)], k.c(dark), 0.6, { wob: 0 });
      }
      const o = Math.max(0.12, mood.open);
      p.oval(side ? 3.9 : 0, -2.4, 1.7 * (1 + mood.wide * 0.2), 0.25 + o * 1.4, { fill: '#1b1424', ink: null, wob: 0 });
    }, { soft: true });
    p.shape(pts, { fill: null, soft: true, w: 0.6, wob: 0.09 });
  });
  if (side) arm(0);
}

export type { Pose, View, Mood };
