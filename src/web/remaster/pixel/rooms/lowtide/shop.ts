/** Gifts of the Sea: 320 by 136. Everything in it used to be out there. */
import { type Paint, S, STUFF, type Stuff, chance, cloud, rough } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { INDOORS, out } from './chowder.ts';
import { BARN, BRASS, DRIFT, DUSK, ICE, IRON, NAVY, PAPER, PITCH, ROPE, SEA, SEAGREEN, SHELL, barnacles, cabin, corners, decking, door, hangingLamp, notice, starfish, swing } from './town.ts';

const GREEN = ['#0c1a20', '#142c2c', '#1e4438', '#2c5f48', '#427c58', '#669a6c', '#9cc08c', '#dcecb8'];
/** A pint of it, at a dollar fifty. */
const pint = (p: Paint, x: number, y: number, i: number) => {
  const sea = [SEA, ICE, SEAGREEN, NAVY][i % 4];
  p.fill([x, y, x, y - 9, x + 1.5, y - 11, x + 8.5, y - 11, x + 10, y - 9, x + 10, y], STUFF.glass, (_, __, u) => 5 - u * 2, { ink: true }).box(x + 1, y - 8 + (i % 3) * 0.5, 8, 7.5, sea, (a, b, u, v) => 5.2 - v * 2 - u * 0.6 + (cloud(a / 4, b / 1.5, i) > 0.64 ? 1.4 : 0), { glows: true }).box(x + 1, y - 13, 8, 2.5, i % 3 ? BRASS : STUFF.red, (_, __, u) => 5.6 - u * 2.4, { ink: true, edge: 1 });
  p.box(x + 3, y - 5, 5, 3, PAPER, 6).box(x + 4, y - 4, 3, 0.5, NAVY, 2).box(x + 1.5, y - 8.5, 0.5, 6, ICE, 7, { glows: true });
};
const card = (p: Paint, x: number, y: number, i: number) => {
  const [a, b] = ([[ICE, NAVY], [BARN, DUSK], [SHELL, SEAGREEN], [BRASS, SEAGREEN]] as [Stuff, Stuff][])[i % 4];
  p.box(x, y, 14, 10.5, PAPER, 6.4, { ink: true }).box(x + 1, y + 1, 12, 8.5, a, (_, __, ___, v) => 4 + v * 2).box(x + 1, y + 6, 12, 3.5, b, (q, r) => 3 + (cloud(q / 5, r, i) > 0.6 ? 1.6 : 0));
  if (i % 3 === 0) p.oval(x + 10, y + 3.4, 1.6, 1.6, BRASS, 6); if (i % 3 === 1) p.fill([x + 4, y + 6, x + 6.5, y + 2, x + 6.5, y + 6], SHELL, 6).box(x + 3, y + 6, 6, 1, BARN, 4); if (i % 3 === 2) p.box(x + 4, y + 2.4, 2, 4, SHELL, 6).box(x + 4, y + 3.4, 2, 1, STUFF.red, 4);
  p.fall(x, y + 9, 15, 2.4, -1.6, 0);
};

export const shop: Art = {
  air: 'shop', light: INDOORS, lamps: [{ x: 148, y: 30, r: 120, color: '#ffd080', power: 0.4 }, { x: 200, y: 92, r: 50, color: '#70c0d8', power: 0.25 }],
  layers: [{ depth: 1, paint: (p) => {
    p.air('#fff0d0', '#4c5688');
    cabin(p, 320, { paint: GREEN, low: PITCH, rail: BRASS, mid: 3.7, seed: 8 });
    decking(p, 320, 100, STUFF.oldWood, { seed: 9, mid: 4 });
    door(p, 8, SEAGREEN, { frame: PITCH, lit: false }); out(p);
    // A net, with what was in it.
    for (let i = 0; i < 9; i++) { p.line([236 + i * 9, 7, 242 + i * 9 - 6, 15, 236 + i * 9, 24 - Math.abs(i - 4) * 1.6, 242 + i * 9, 30 - Math.abs(i - 4) * 2.4], ROPE, 3.4, 1, { soft: true }); p.line([242 + i * 8, 7, 240 + i * 9, 17, 245 + i * 7, 29 - Math.abs(i - 4) * 2.4], ROPE, 2.6, 1); }
    starfish(p, 262, 21, 6); p.ball(292, 20, 5, 5, SEAGREEN, { ink: true }, 4.4).box(287, 19.6, 10, 0.5, ROPE, 4).ball(276, 29, 3.6, 3.6, ['#3a1830', '#7c2c48', '#c05058', '#f09878'], { ink: true }, 4);
    // Shelves of the sea, by the jar.
    for (const [r, y] of [[0, 26], [1, 50]]) {
      p.fall(62, y + 3, 80, 5, -1.8, 0);
      for (let i = 0; i < 6; i++) pint(p, 66 + i * 12.4, y, r * 5 + i);
      p.box(62, y, 79, 3.5, PITCH, (_, __, u, v) => 5.6 - v * 2.6 - u, { ink: true, edge: 1, grain: rough(0.9, 5) }); for (const x of [68, 132]) p.fill([x, y + 3.5, x + 4, y + 3.5, x, y + 9], IRON, 4, { ink: true });
    }
    p.text('THE SEA', 101.5, 61.5, PAPER, 6.4, { font: 'big' });
    notice(p, 156, 9, 78, 27).text('ALL SALES', 195.5, 16.5, STUFF.red, 3.4, { font: 'big' }).text('FINAL', 195.5, 25, STUFF.red, 2.6, { font: 'big' }); for (const [y, w] of [[30, 58], [32.5, 40]]) p.box(166, y, w, 0.5, NAVY, 2);
    // The counter, with a window in it, and shells in the window, and something in one of the shells.
    p.box(139, 70, 126, 34, PITCH, (_, __, u, v) => 5 - u * 1.2 - v * 1.2, { ink: true, grain: rough(0.9, 4) }).box(148, 76, 108, 24, PITCH, 1).box(150, 78, 104, 20, NAVY, (_, __, u, v) => 2.4 + v * 1.4 - Math.abs(u - 0.5), { edge: -1.2, glows: true });
    p.box(150, 93, 104, 5, ROPE, (x, y) => 4.4 + (chance(x, y, 4) - 0.5) * 2.4, { glows: true });
    for (let i = 0; i < 8; i++) {
      const [x, y, s] = [158 + i * 12.4, 93 - (i % 2), i % 4];
      if (s === 0) p.fill([x - 5, y + 1, x - 3, y - 6, x, y - 8, x + 3, y - 6, x + 5, y + 1, x, y + 3], ['#6a2c48', '#a84c60', '#dc8484', '#f8c0a8', '#ffe8d0'], (a, b, u) => 6.4 - u * 2.4 + Math.sin(Math.atan2(b / S - y - 2, a / S - x) * 14) * 1.1, { ink: true });
      if (s === 1) { p.ball(x, y - 2, 5, 4.6, SHELL, { ink: true }, 4.4).line([x + 3, y - 2, x + 1, y - 5, x - 2, y - 3.4, x - 1, y - 0.6, x + 1, y - 1.6], BARN, 4, 1, { soft: true }); }
      if (s === 2) for (let k = 0; k < 5; k++) p.oval(x - 5 + k * 2.4, y + 1 - k * 1.5, 3.4 - k * 0.6, 3 - k * 0.5, BRASS, (_, __, u, v) => 6 - u * 1.6 - v * 2, { ink: true });
      if (s === 3) starfish(p, x, y, 5, STUFF.red);
    }
    p.line([156, 97, 170, 79], ICE, 6, 1, { glows: true }).line([160, 97, 174, 79], ICE, 5, 2, { glows: true }).line([226, 97, 238, 79], ICE, 5, 1, { glows: true });
    p.box(139, 101, 126, 3, PITCH, 2.6, { ink: true }).box(136, 66.5, 132, 5, STUFF.wood, (_, __, u, v) => 6.6 - v * 2.6 - u * 0.6, { ink: true, edge: 1, grain: rough(1, 7) }).fall(139, 72, 126, 4.5, -1.8, 0);
    // A snow globe of a small town with the lights on.
    p.fill([148, 67, 149.5, 61, 161.5, 61, 163, 67], PITCH, (_, __, u) => 6 - u * 2.6, { ink: true, edge: 1.2 }).oval(155.5, 54, 8.4, 8.4, ICE, (_, __, u, v) => 5.6 - Math.hypot(u - 0.3, v - 0.25) * 2.6, { ink: true, glows: true }).fill([148.6, 57.4, 162.4, 57.4, 160, 60.4, 155.5, 61.8, 151, 60.4], SHELL, 6, { glows: true });
    for (const [x, c] of [[151, BARN], [155, SEAGREEN], [159, NAVY]] as [number, Stuff][]) p.box(x - 1.5, 54.6, 3, 3.4, c, 4).fill([x - 2, 54.6, x, 52.4, x + 2, 54.6], SHELL, 6).dot(x - 0.25, 55.6, STUFF.lamp, 6, true);
    p.line([150, 51, 152, 48.4], ICE, 7, 2, { glows: true });
    // The register. It has only ever gone up.
    p.box(233, 55, 25, 12, BRASS, (_, __, u, v) => 5.4 - u * 1.8 - v, { ink: true, edge: 1.4 }).fill([233, 61, 231, 67, 260, 67, 258, 61], BRASS, (_, __, u) => 5.8 - u * 2, { ink: true, edge: 1 }); for (let y = 0; y < 2; y++) for (let x = 0; x < 6; x++) p.box(235 + x * 3.6 - y * 0.4, 62 + y * 2, 2, 1, SHELL, 6);
    p.box(236, 48, 19, 8, BRASS, (_, __, u, v) => 5.6 - u * 1.6 - v, { ink: true, edge: 1.2 }).box(238, 50, 15, 4.5, SHELL, 6).text('1.50', 245.75, 52.25, STUFF.red, 2, { font: 'tiny' });
    // The rack of cards, which turns, by itself, and has since Sunday.
    p.shadow(294, 105, 18, 3, 2.4).box(293, 36, 2.5, 69, STUFF.chrome, (_, __, u) => 6 - u * 4, { ink: true }).oval(294, 104, 15, 2.6, IRON, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1 }).ball(294.25, 35.4, 2.4, 2.4, STUFF.red, { ink: true }, 4.4);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) card(p, 279 + i * 16.5, 41 + r * 13.6, r + i);
    // Walking sticks made out of masts.
    p.shadow(80, 107, 12, 2.6, 2.4); for (const [a, b] of [[74, 74], [79, 71], [84, 73], [88, 76]]) p.line([a + (a - 80) * 0.2, 88, a, b], DRIFT, 5, 3).line([a, b, a + 2.6, b - 2.4, a + 4.6, b], DRIFT, 6, 3);
    p.fill([69, 86, 91, 86, 92.6, 96, 91, 106, 69, 106, 67.4, 96], PITCH, (x, _, u) => 5.4 - Math.abs(u - 0.3) * 3.6 + (x % 8 === 0 ? -1.4 : 0), { ink: true }); for (const y of [89, 101]) p.box(68.4, y, 23.4, 1.5, IRON, (_, __, u) => 6 - u * 3.4, { ink: true });
    barnacles(p, 70, 92, 20, 8, 9, 3);
    hangingLamp(p, 144, 20, 0.8, '#ffd080', 120);
    p.lamp(202, 92, 46, '#58b0d0', 0.4).lamp(202, 110, 60, '#58b0d0', 0.3, 0.3); corners(p, 320, 0.55);
  } }],
  live: (l, t) => {
    swing(l, t, 144, 20, '#ffd888');
    // Every jar has a tide in it. They don't agree.
    for (let i = 0; i < 12; i++) { const [x, y] = [67 + (i % 6) * 12.4, i < 6 ? 26 : 50]; const a = Math.sin(t * (0.5 + chance(i, 1) * 0.6) + i); l.box(x + 3 + a * 3, y - 7.6 + ((i % 6 + (i < 6 ? 0 : 5)) % 3) * 0.5, 2, 0.5, '#eafff0', 0.8); }
    for (let i = 0; i < 7; i++) { const u = (t * 0.13 + i / 7) % 1; l.box(149.5 + ((i * 5) % 12) + Math.sin(t + i) * 0.8, 48 + u * 9, 0.5, 0.5, '#ffffff', 0.9); }
    // One of the shells has legs, and is pricing the exit.
    const go = t % 23; if (go < 4) l.box(206 + Math.round(go * 3) / 2, 95, 4, 1.5, '#c85c48').box(207 + Math.round(go * 3) / 2, 94, 0.5, 1, '#ffe8c0').box(209 + Math.round(go * 3) / 2, 94, 0.5, 1, '#ffe8c0');
    l.glow(202, 90, 40, '#70c8e0', 0.07 + 0.04 * drift(t, 5), 0.5);
  },
};
