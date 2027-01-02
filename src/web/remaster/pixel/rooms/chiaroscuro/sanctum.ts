/** The sanctum: 320 by 136. The morning is down here, in two pieces, in front of the tallest mirror in the world. */
import { type Paint, S, STUFF, chance, cloud, rough } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { DEEP } from './deep.ts';
import { type Arch, CRYSTAL, FLAG, INDOORS, INK, PALE, PANES, SILVER, STONE, archway, flags, flame, flicker, motes, passage, pier, reflect, wall } from './stone.ts';

const STAIR: Arch = { x: 24, base: 104, half: 15, spring: 62, rise: 22 };
const [CX, CY, RX, RY] = [176, 51, 62, 47];


/** The glass: a room like this one, farther away than it ought to be, with nobody in it. */
function glass(p: Paint, whole: boolean): void {
  p.oval(CX, CY, RX - 7, RY - 7, DEEP, (x, y, u, v) => {
    const [i, j] = [u * 2 - 1, v * 2 - 1];
    const d = Math.hypot(i * 1.15, j * 0.8);
    const fold = Math.sin(x * 0.17 + cloud(x / 20, y / 60, 3) * 5);
    return 1.3 + fold * 0.6 + Math.max(0, 1 - d) * (whole ? 4.4 : 3) + (Math.abs(((d * 11) % 1) - 0.5) < 0.07 ? 0.8 : 0) + (cloud(x / 9, y / 40, 5) - 0.5) * 1.4;
  }, { glows: true });
  for (let i = 0; i < 40; i++) { const q = chance(i, 1, 51) * 6.28; const r = chance(i, 2, 51) ** 0.5; p.dot(CX + Math.cos(q) * r * (RX - 10), CY + Math.sin(q) * r * (RY - 10), PANES[i % 7], 4 + chance(i, 3, 51) * 2, true); }
  p.line([CX - 42, CY - 6, CX - 30, CY - 28], DEEP, 6, 2, { glows: true }).line([CX - 37, CY - 4, CX - 24, CY - 30], DEEP, 5, 1, { glows: true }).line([CX + 34, CY + 22, CX + 42, CY + 7], DEEP, 5, 2, { glows: true });
}
function frame(p: Paint): void {
  const band = (x: number, y: number) => Math.hypot((x / S - CX) / RX, (y / S - CY) / RY);
  p.oval(CX + 2, CY + 3, RX + 3, RY + 2, INK, 0, { holes: (x, y) => band(x - 4, y - 6) < 0.9 });
  p.oval(CX, CY, RX, RY, SILVER, (x, y) => {
    const q = Math.atan2((y / S - CY) / RY, (x / S - CX) / RX);
    const d = (band(x, y) - 0.875) / 0.125;
    const twist = Math.sin(q * 46 + d * 2.6);
    return 4 + Math.sin(d * Math.PI) * 1.2 + twist * 1.3 - ((x / S - CX) / RX + (y / S - CY) / RY) * 0.8 + (cloud(x / 6, y / 6, 8) > 0.66 ? -1.6 : 0);
  }, { ink: true, edge: 0.8, holes: (x, y) => band(x, y) < 0.875 });
  const rim: number[] = []; for (let i = 0; i <= 90; i++) rim.push(CX + Math.cos(i * 0.069813) * (RX - 7.4), CY + Math.sin(i * 0.069813) * (RY - 6)); p.line(rim, SILVER, 1, 2); 
  for (let k = 0; k < 7; k++) { const q = (k / 7) * 6.2832 - 1.5708; const [x, y] = [CX + Math.cos(q) * (RX - 3.6), CY + Math.sin(q) * (RY - 3.2)]; p.oval(x, y, 6, 5.4, SILVER, (_, __, u, v) => 6.4 - (u + v) * 1.8, { ink: true, edge: 1 }).oval(x, y, 4.2, 3.8, PANES[k], (_, __, u, v) => 5.6 - Math.hypot(u - 0.35, v - 0.3) * 3, { ink: true, glows: true }).dot(x - 1.5, y - 1.5, PANES[0], 7, true); }
  // What it stands on.
  for (const d of [-1, 1]) p.fill([CX + d * 20, 93, CX + d * 36, 88, CX + d * 42, 98, CX + d * 50, 105, CX + d * 26, 105], SILVER, (_, __, u, v) => 5 - (d > 0 ? u : 1 - u) * 1 - v * 1.6, { ink: true, edge: 1.2, grain: rough(0.9, 3) });
}
/** One half of the morning. `d` is which; `off` is how far it's drifted. */
function half(p: Paint, d: -1 | 1, off: number, tilt: number): void {
  const jag = [0, -25, 1.6, -19, -1.4, -13, 2, -7, -1.8, -1, 1.6, 5, -1.6, 11, 1.4, 18, 0, 25];
  const out = [d * 7, 18, d * 11, 8, d * 11, -11, d * 6, -20];
  const at = (a: number[]) => a.map((v, i) => (i % 2 ? CY + (v + a[i - 1] * tilt) * 1.16 : CX + d * off + (v - a[i + 1] * tilt) * 1.2));
  p.fill(at([...jag, ...out]), CRYSTAL, (x, y, u, v) => { const w = d < 0 ? 1 - u : u; return 5.9 - w * 1.8 + (w < 0.2 ? 1.6 : 0) - Math.abs(v - 0.45) * 1.2 + (cloud(x / 4, y / 12, 5) - 0.5) * 1.8; }, { ink: true, glows: true });
  p.fill(at([d * 4, -19, d * 6.4, -12, d * 6.4, 9, d * 4, 18, d * 11, 8, d * 11, -11]), CRYSTAL, d < 0 ? 4.4 : 2.6, { glows: true }); p.line(at([d * 6.4, -12, d * 6.4, 9]), CRYSTAL, 7, 1, { glows: true }).line(at([d * 6, -20, d * 6.4, -12, d * 11, -11]), CRYSTAL, 6.4, 1, { glows: true }).line(at([d * 6.4, 9, d * 11, 8]), CRYSTAL, 5.6, 1, { glows: true }).line(at(jag), CRYSTAL, 7, 1, { glows: true });
}
function pedestal(p: Paint): void {
  const x = 116;
  p.shadow(x + 2, 105, 17, 3, 2.8);
  p.box(x - 12, 99, 24, 6, PALE, (_, __, u, v) => 5.4 - u * 2 - v * 1.6, { ink: true, edge: 1 }).box(x - 9.6, 95, 19.2, 4, PALE, (_, __, u, v) => 5.6 - u * 2.2 - v, { ink: true, edge: 1 }).box(x - 7.5, 80, 15, 15, PALE, (q, _, u) => 5.8 - u * 2.6 + Math.sin(u * 22) * 0.9 + (cloud(q / 3, 3, 4) - 0.5), { ink: true });
  p.fill([x - 7.5, 80, x - 13, 75, x + 13, 75, x + 7.5, 80], PALE, (_, __, u, v) => 5.4 - u * 2 - v * 1.6, { ink: true }).oval(x, 74.4, 14.4, 2.6, PALE, (_, __, u) => 6 - u * 2, { ink: true, edge: 1 }).oval(x, 74.2, 9.6, 1.5, INK, (q, r) => 0.8 + (cloud(q / 2, r, 4) > 0.56 ? 1.8 : 0), { ink: true }); p.fall(x - 9, 75.6, 18, 4, -1.4, 0);
}
/** In the floor, a ring of stone, and every sound there ever was. */
function well(p: Paint): void {
  const [x, y] = [284, 98];
  p.shadow(x, y + 4, 36, 7, 2).fill([x - 29, y, x - 28, y + 4, x - 18, y + 8.4, x, y + 10, x + 18, y + 8.4, x + 28, y + 4, x + 29, y], PALE, (q, _r, u, v) => 4.6 - u * 2 - v * 1.4 + (Math.round(q - x * S + 300) % 17 === 0 ? -1.4 : 0), { ink: true, grain: rough(0.8, 3, 5) });
  p.oval(x, y, 30, 7, PALE, (q, r) => { const k = Math.floor((Math.atan2((r / S - y) * 4.3, q / S - x) / 6.2832 + 1) * 22); return 5 - (q / S - x) * 0.03 + (chance(k, 1, 8) - 0.5) * 1.6; }, { ink: true, edge: 1.2 }).oval(x, y + 0.4, 23.5, 4.8, ['#04040f', '#080a20', '#0e1438', '#18245a', '#2a4080', '#4c70a4', '#94bccc'], (q, r, _u, v) => 0.6 + v * 2.6 + (cloud(q / 9, r / 1.4, 3) > 0.62 ? 1.8 : 0), { ink: true, glows: true });
}
function chamber(p: Paint): void {
  p.air('#e4e0f4', '#48489a');
  wall(p, 0, 0, 320, 105, STONE, { mid: 2.5, seed: 31, damp: 0.6 });
  for (const [x, w] of [[24, 34], [288, 40]] as const) { const a: Arch = { x, base: 104, half: w, spring: 40, rise: 34 }; archway(p, a, 5, STONE, { mid: 3.4, steps: 2, seed: x }); }
  // Old writing, all the way round, at the height of somebody's hand.
  for (let x = 62; x < 318; x += 3) { if (Math.abs(x - CX) < RX + 2) continue; p.box(x, 22 + (chance(x, 1, 3) > 0.5 ? 1 : 0), 1.5, 2 + chance(x, 2, 3) * 2, STONE, 4.4).box(x, 24 + chance(x, 3, 3) * 2, 2.4, 0.5, STONE, 4); }
  passage(p, STAIR, { steps: true }); archway(p, STAIR, 6.4, STONE, { mid: 4.1, steps: 3, seed: 4, stones: 6 });
  flags(p, 320, 104, FLAG, { mid: 3, seed: 27, shine: 1.6, to: CX });
  for (const x of [62, 250, 314]) pier(p, x, x === 250 ? 24 : 20, 105, 13, STONE, { mid: 3.5, seed: x });
  for (const x of [62, 250, 314]) for (const d of [-1, 1]) { const y = x === 250 ? 25 : 21; const at = [x, y, x + d * 4, y - 9, x + d * 14, y - 19, x + d * 30, y - 28]; p.line(at, STONE, 1, 7, { soft: true }).line(at, STONE, d < 0 ? 4.6 : 3.4, 5, { soft: true }); }
}
function lights(p: Paint): void {
  p.lamp(CX, CY, 96, '#90d0e8', 0.6, 1, 1.5).lamp(CX, 112, 90, '#90d0e8', 0.75, 0.3, 1.8);
  for (let k = 0; k < 7; k++) { const q = (k / 7) * 6.2832 - 1.5708; p.lamp(CX + Math.cos(q) * 56, CY + Math.sin(q) * 43, 15, PANES[k][4], 0.5, 1, 1); }
}

export const sanctum: Art = {
  air: 'sanctum', light: { ...INDOORS, tint: '#dce8f0', shade: '#4450a0', rim: '#c0f0f4', from: -1 },
  lamps: [{ x: CX, y: 60, r: 120, color: '#90d8ec', power: 0.6 }],
  layers: [{ depth: 1, paint: (p) => {
    chamber(p); frame(p); glass(p, false); half(p, -1, 3.4, 0.05); half(p, 1, 3.6, 0.04); pedestal(p); well(p); lights(p);
    reflect(p, CX - 4, 107, 5, 24, CRYSTAL, 5); reflect(p, CX + 5, 107, 4, 20, CRYSTAL, 4);
    p.wash('#05030f', (x, y) => 0.5 * Math.max(0, (y - 118) / 26) + 0.5 * Math.max(0, 1 - Math.min(x, 320 - x) / 50));
  } }],
  objects: {
    // Nine days of dark, with a mirror in it somewhere.
    gloom: (p, state) => {
      if (state !== 1) return;
      chamber(p); frame(p); glass(p, false); pedestal(p); well(p);
      p.wash('#040310', (x, y) => { const in_ = Math.max(0, Math.min(1, (x - 46) / 40)); const rim = Math.abs(Math.hypot((x - CX) / RX, (y - CY) / RY) - 0.94) < 0.07 ? 0.05 * Math.max(0, Math.sin(Math.atan2(y - CY, x - CX) * 3 + 1)) ** 2 : 0; return in_ * (0.985 - rim); });
    },
    livingMended: (p) => {
      glass(p, true); half(p, -1, 0.3, 0); half(p, 1, 0.3, 0);
      for (let k = 0; k < 9; k++) { const y = CY - 23 + k * 5.8; p.line([CX - 3.4, y + 1, CX + 3.4, y - 1], STUFF.gold, 4, 4, { glows: true }).line([CX - 3.4, y + 1, CX + 3.4, y - 1], STUFF.gold, 7, 2, { glows: true }); }
      for (let k = 0; k < 14; k++) { const q = (k / 14) * 6.2832 + 0.1; const r = k % 2 ? 20 : 27; for (let d = 16; d < r; d += 0.5) { const [x, y] = [CX + Math.cos(q) * d, CY + Math.sin(q) * d * 1.25]; if (Math.hypot((x - CX) / (RX - 8), (y - CY) / (RY - 8)) < 1) p.dot(x, y, PANES[(k >> 1) % 7], 7 - (d - 16) * 0.3, true); } }
      p.lamp(CX, CY, 70, '#fff0d0', 0.5, 1, 1);
    },
    pedestalFire: (p) => { flame(p, 116, 74.6, 2.1); flame(p, 111.6, 74.6, 1.1); flame(p, 120.6, 74.6, 1.2); p.lamp(116, 66, 70, '#ffb050', 0.9, 1, 1.8); },
  },
  live: (l, t, on) => {
    if ((on.gloom ?? 1) === 1 && on.gloom !== 2) {
      // Something's breathing, and it isn't you.
      const b = (t * 0.28) % 1; for (let i = 0; i < 14; i++) { const q = (i / 14) * 6.28; l.dot(236 + Math.cos(q) * b * 15, 84 + Math.sin(q) * b * 5, '#3c3c70', 0.5 * (1 - b)); }
      if (Math.sin(t * 0.5) > 0.9) l.dot(CX - 40, 30, '#5058a0', 0.8, 2); if (Math.sin(t * 0.43 + 2) > 0.92) l.dot(CX + 47, 66, '#5058a0', 0.8, 2);
      return;
    }
    const q = 0.5 + 0.5 * Math.sin(t * 0.8);
    l.glow(CX, CY, on.livingMended ? 54 : 38, on.livingMended ? '#fff0c8' : '#a0ecf4', on.livingMended ? 0.45 + 0.12 * q : 0.22 + 0.12 * q);
    if (on.livingMended) l.glow(CX, CY + 20, 190, '#c07848', 0.3 + 0.05 * q, 0.62);
    if (on.livingMended) for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.2832 - 1.5708 + t * 0.14; l.beam(CX, CY, CX, CY, CX + Math.cos(a) * 130, CY + Math.sin(a) * 110, CX + Math.cos(a + 0.16) * 130, CY + Math.sin(a + 0.16) * 110, PANES[k][4], 0.22 + 0.07 * q); }
    else for (let i = 0; i < 10; i++) { const u = (t * 0.25 + i / 10) % 1; const d = i % 2 ? 1 : -1; l.dot(CX + d * (3.6 - u * 7.2), CY - 20 + i * 4.4 + Math.sin(u * 6) * 1.5, '#ffffff', Math.sin(u * 3.14), 1); }
    if (on.pedestalFire) { flicker(l, t, 116, 74, 2.3); flicker(l, t + 3, 111.6, 74, 1.2); flicker(l, t + 7, 120.6, 74, 1.3); l.glow(116, 66, 46, '#ffb050', 0.22 + 0.06 * drift(t * 4, 1)); }
    for (let i = 0; i < 2; i++) { const u = (t * 0.14 + i * 0.5) % 1; for (let k = 0; k < 40; k++) { const a = (k / 40) * 6.2832; l.dot(284 + Math.cos(a) * u * 21, 98.4 + Math.sin(a) * u * 4, '#a0c8e8', (1 - u) * 0.55); } }
  },
  over: (l, t, on) => { if (on.gloom === 2) motes(l, t, 96, 14, 160, 110, 24, '#e0f8ff', 0.7, -1); },
};
