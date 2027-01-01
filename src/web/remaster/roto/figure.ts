/** Puts somebody together, and then inks them: which step of which ramp every pixel gets, where lines go, and what the light in the room does. */
import type { Head } from '../../../cast/heads.ts';
import { type Bones, type Extra, GROWN, KID, type Points, bones } from './bones.ts';
import { type Mood, Skull, cuts, skull } from './head.ts';
import { ARM, type Cloth, DYE, Kit, LEG, PART, SKINS, taper } from './kit.ts';
import { face, faceColors } from './face.ts';
import { BASE, type RGB, STEPS, blend, chance, cloud, lit, ramp, rgb } from './ramps.ts';
import { Raster, type V3, add, mul } from './raster.ts';
import { dress, foot, wears } from './wear.ts';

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
  extra?: 'whiskers' | 'spectacles' | 'both';
  grown?: boolean;
}

/** How a place lights whoever stands in it. */
export interface Light {
  /** The color everything is seen in. White changes nothing. */
  tint: string;
  /** What's left in the shadows. */
  shade?: string;
  /** Light along one edge of everybody, and which side it comes from: -1 is the left. */
  rim: string;
  from: number;
  /** How dark shadows on the ground are, from 0 to 1. */
  ground?: number;
  /** Drained of color, as in an old film. */
  gray?: boolean;
}

/** One sheet for everybody: room for a hot dog costume with its arms up. */
export const SHEET = { w: 168, h: 176, x: 84, y: 158 } as const;
const r = new Raster(SHEET.w, SHEET.h, SHEET.x, SHEET.y);
const level = new Float32Array(SHEET.w * SHEET.h);
const steps = new Int8Array(SHEET.w * SHEET.h);
/** How far we look down on people. Just enough to see that they stand on something. */
const ABOVE = 0.13;

const gray = ([a, b, c]: RGB): RGB => { const v = Math.round(a * 0.34 + b * 0.5 + c * 0.16); return [v, v, v]; };
const palettes = new Map<string, Uint32Array>();
const pack = ([a, b, c]: RGB): number => (255 << 24) | (Math.round(c) << 16) | (Math.round(b) << 8) | Math.round(a);
/** A ramp as it looks in some light, ready to be put on a screen, with the color of its lit edge after it. */
export function seen(hex: string[], light: Light): Uint32Array {
  const key = `${hex.join()} ${light.tint} ${light.shade} ${light.rim} ${light.gray}`;
  let p = palettes.get(key);
  if (!p) {
    const [tint, shade, rim] = [rgb(light.tint), rgb(light.shade ?? light.tint), rgb(light.rim)];
    const all = ramp(...hex).map((c, i) => lit(c, blend(shade, tint, Math.min(1, i / BASE))));
    const edge = blend(all[6], rim, 0.62);
    p = Uint32Array.from([...all, edge].map((c) => pack(light.gray ? gray(c) : c)));
    if (palettes.size > 1500) palettes.clear();
    palettes.set(key, p);
  }
  return p;
}

export interface Drawn {
  /** Where they are on the sheet, in its own pixels. */
  mouth: [number, number];
  top: number;
  /** The part of the sheet that has anything on it. */
  box: [x1: number, y1: number, x2: number, y2: number];
}

export class Figure {
  readonly r = r;
  private kit!: Kit;
  private names: Record<string, string[]> = {};

  /** One drawing of somebody, as ABGR pixels the size of a SHEET. */
  draw(out: Uint32Array, look: Look, points: Points, yaw: number, mood: Mood, light: Light, { drag = 0, t = 0, hanging = null, ...x }: Extra & { drag?: number; t?: number; hanging?: Kit['hanging'] } = {}): Drawn {
    const b = bones(points, look.grown || look.bandages ? GROWN : KID, x);
    r.start(yaw, ABOVE);
    const k = (this.kit = new Kit(r, b, drag, t));
    [k.yaw, k.hanging] = [yaw, hanging];
    const skin = SKINS[look.skin];
    k.mat(...skin.ramp);
    this.names = look.bandages ? { ink: ['#1d1326'], white: ['#f7e7a8'], dark: [WRAPS[look.bandages][1]] } : faceColors(skin, look.head.id);
    const s = new Skull(k, look.head);
    if (look.bandages) wrapped(k, s, look.bandages);
    else {
      dress(k, wears[look.wear]);
      skull(s);
      cuts[look.hair](s);
    }
    this.shade(light);
    const put = (this.out = out);
    this.color(put, light);
    this.light = light;
    if (look.bandages) this.stare(s, mood);
    else face(this, s, mood, look.extra);
    return { ...this.measure(b, s), };
  }
  private out!: Uint32Array;
  private light!: Light;

  private shade(light: Light): void {
    const { w, h, depth, part, tone, nx, ny, nz, mat } = r;
    const d = light.from;
    const l = Math.hypot(0.46, 0.6, 0.66);
    const [lx, ly, lz] = [(d * 0.46) / l, -0.6 / l, 0.66 / l];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!part[i]) { steps[i] = -1; continue; }
      const n = nx[i] * lx + ny[i] * ly + nz[i] * lz;
      let v = 3 + 1.75 * n + tone[i] * 0.8;
      // In the shade of an arm, a hat or a chin.
      const sx = x + d * 2;
      const j = (y - 3) * w + sx;
      if (y > 3 && sx >= 0 && sx < w && part[j] && part[j] !== part[i] && depth[j] > depth[i] + 2) v -= 1.25;
      // Further down, less light.
      v -= Math.max(0, (y - SHEET.y + 46) / 46) * 0.55;
      level[i] = v;
      steps[i] = Math.max(1, Math.min(6, Math.round(v)));
      if (v > 6.9) steps[i] = 7;
    }
    // Specks are not drawing. Whatever differs from everything around it gives in.
    for (let pass = 0; pass < 2; pass++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (steps[i] < 0) continue;
      let [same, n, sum] = [0, 0, 0];
      for (const j of [i - 1, i + 1, i - w, i + w]) if (steps[j] >= 0 && mat[j] === mat[i]) { n++; sum += steps[j]; if (steps[j] === steps[i]) same++; }
      if (n >= 3 && !same) steps[i] = Math.round(sum / n);
    }
    // Lines: dark where one thing passes in front of another, and around the side away from the light.
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!part[i]) continue;
      let [edge, behind] = [0, 0];
      for (const j of [i - 1, i + 1, i - w, i + w]) {
        if (!part[j]) edge = 1;
        else if (depth[j] > depth[i] + (part[j] === part[i] ? 5 : 1.6)) behind = Math.max(behind, part[j] === part[i] ? 1 : 2);
      }
      if (edge) {
        const facing = nx[i] * d * 0.8 - ny[i] * 0.5;
        steps[i] = facing > 0.42 ? 8 : facing > 0.05 ? Math.max(1, steps[i] - 1) : Math.max(0, Math.min(1, steps[i] - 2));
      } else if (behind) steps[i] = Math.max(behind === 2 ? 0 : 1, Math.min(steps[i] - (behind === 2 ? 2 : 1), 2));
    }
  }

  private color(out: Uint32Array, light: Light): void {
    const { mat, part } = r;
    const all = this.kit.dyes.map((hex) => (hex.length ? seen(hex, light) : null));
    for (let i = 0; i < out.length; i++) out[i] = part[i] ? all[mat[i]]![steps[i]] : 0;
  }

  /** One dot of a face, unless something is in front of it. */
  stamp(x: number, y: number, z: number, name: string | 1, lv: number, slack: number): void {
    if (x < 1 || y < 1 || x >= SHEET.w - 1 || y >= SHEET.h - 1) return;
    const i = y * SHEET.w + x;
    if (r.part[i] !== PART.head || r.depth[i] > z + slack) return;
    if (name === 1) { this.out[i] = seen(this.kit.dyes[1], this.light)[Math.round(lv)]; return; }
    // Whites of eyes in the shade aren't white.
    const dark = (name === 'white' || name === 'blush') && steps[i] >= 0 && steps[i] < 3 ? 1 : 0;
    const hex = this.names[name];
    const step = name === 'blush' ? BASE + 1 : Math.max(0, Math.min(STEPS - 1, lv - dark));
    this.out[i] = seen(hex, this.light)[step];
  }

  private stare(s: Skull, m: Mood): void {
    // Tired eyes, in a gap that somebody left for them.
    const p = (v: V3) => r.see(v);
    if (p(s.at(0, 10, 8))[2] < p(s.at(0, 10, 0))[2] - 1.5) return;
    for (const d of [-1, 1]) {
      const [a, b] = [p(s.skin(d * 1.8, 12)), p(s.skin(d * 6.2, 12))];
      const count = Math.max(1, Math.round(Math.abs(a[0] - b[0])));
      const x0 = Math.round((a[0] + b[0]) / 2 - count / 2);
      const y = Math.round((a[1] + b[1]) / 2 - 0.5);
      for (let n = 0; n < count; n++) {
        const edge = n === 0 || n === count - 1;
        if (m.blink > 0.5) { this.stamp(x0 + n, y, a[2], 'white', 2, 4); continue; }
        const on = n - Math.max(0, Math.min(count - 2, Math.round(((count - 2) / 2) * (1 + m.lookX))));
        for (let j = edge ? 0 : -1; j <= (edge ? 0 : 1); j++) this.stamp(x0 + n, y + j, a[2], (on === 0 || on === 1) && j >= 0 ? 'ink' : 'white', j < 0 ? 5 : 4, 4);
      }
    }
    const tall = Math.round(1 + m.open * 4);
    const [a, b] = [p(s.skin(-3.4, 4.6)), p(s.skin(3.4, 4.6))];
    const count = Math.max(2, Math.round(Math.abs(a[0] - b[0])));
    const x0 = Math.round((a[0] + b[0]) / 2 - count / 2);
    const y = Math.round((a[1] + b[1]) / 2);
    for (let n = 0; n < count; n++) for (let j = 0; j < ((n === 0 || n === count - 1) ? Math.max(1, tall - 2) : tall); j++) this.stamp(x0 + n, y + j, a[2], 'ink', j ? 4 : 2, 4);
  }

  private measure(b: Bones, s: Skull): Drawn {
    const m = r.see(s.at(0, 5, 9));
    const t = r.see(add(b.head.at, mul(b.head.up, 29)));
    let [x1, y1, x2, y2]: number[] = [SHEET.w, SHEET.h, 0, 0];
    for (let y = 0; y < SHEET.h; y++) for (let x = 0; x < SHEET.w; x++) if (r.part[y * SHEET.w + x]) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
    return { mouth: [m[0], m[1]], top: t[1], box: [x1, y1, x2 + 1, y2 + 1] };
  }
}

// ---- Bandages ----

const WRAPS = { grimy: ['#b5a88c', '#4c3c50'], clean: ['#ece6d8', '#6a6478'] } as const;
function wrapped(k: Kit, s: Skull, how: 'grimy' | 'clean'): void {
  const { b } = k;
  const base = k.mat(WRAPS[how][0]);
  const grime = how === 'grimy';
  /** Strips, each at its own idea of an angle. */
  const wind = (rows: number, seed: number): Cloth => (d, a, v) => {
    d.mat = base;
    const turn = Math.abs(a) * 2;
    let y = v * rows + seed * 0.37;
    const n = Math.floor(y);
    y += (turn - 0.5) * (chance(n, seed) - 0.5) * 1.5;
    const f = y - Math.floor(y);
    const own = chance(Math.floor(y), seed, 2);
    d.tone += f < 0.2 ? -1.9 : f > 0.8 ? 0.8 : (own - 0.5) * 1.2;
    if (grime && cloud(a * 6 + seed, v * 7, seed) > 0.7) d.tone -= 1;
    // Something darker, where a strip has slipped.
    if (chance(Math.floor(y), seed, 9) > 0.86 && Math.abs(a - chance(Math.floor(y), seed, 4) + 0.5) < 0.07 && f > 0.1) { d.mat = k.mat(WRAPS[how][1]); d.tone -= 0.5; }
  };
  for (const i of [0, 1] as const) {
    k.limb(b.legs[i], 0, 1.02, taper(6.4, 4.9, 3.8), wind(13, i + 1), PART.leg[i]);
    foot(k, i, { kind: 'foot', color: WRAPS[how][0] });
    k.limb(b.arms[i], 0, 1, taper(4.3, 3.7, 3.1), wind(11, i + 4), PART.arm[i]);
    k.hand(i, wind(3, i + 7), 1.1);
  }
  k.girth = 1.04;
  k.torso(wind(13, 9), -0.04);
  const { neck, chest, head } = b;
  const top = add(add(head.at, head.up, 4), head.out, -2.4);
  k.r.tube([0, 0.5, 1].map((t) => ({ at: [neck[0] + (top[0] - neck[0]) * t, neck[1] - 3 + (top[1] - neck[1] + 3) * t, neck[2] + (top[2] - neck[2]) * t] as V3, side: mul(chest.side, 4.3), out: mul(chest.out, 4.2), v: t })), wind(3, 2), PART.neck);
  const w = wind(11, 12);
  s.shell((d, a, v, sn, c) => {
    w(d, a, v / 26, sn, c);
    // A gap to look out of, and one to groan from.
    if (c > 0 && Math.abs(v - 12 - sn * 0.4) < 2.9 && Math.abs(sn) < 0.94) { d.mat = k.mat('#1d1326'); d.tone = 0; }
  }, { grow: 0.9, top: 0.9 });
  // One end has come loose, and has plans.
  const loose: Cloth = (d, _a, v) => { d.mat = base; d.tone += Math.sin(v * 30) > 0.5 ? -0.8 : 0.3; };
  const { at } = b.hands[0];
  const sway = Math.sin(k.t * 2.3) * 2 + k.drag * 2;
  k.rope([at, add(at, [-1, -7, -1]), add(at, [sway * 0.6, -15, -2 - sway * 0.4]), add(at, [sway * 1.4, -23, -2 - sway])], [1.2, 1.8, 1.7, 1.2], loose, PART.extra, 0.3);
  if (grime) k.rope([s.at(4, 20, -9), s.at(6, 12, -13 - k.drag), s.at(5, 3, -14 - k.drag * 2), s.at(7, -6, -13 - k.drag * 3)], [1, 1.7, 1.6, 1], loose, PART.extra, 0.3);
}
export { ARM, LEG, DYE };
