/** The harbor office: 320 by 136. Very tidy, for an office with nothing left to run. */
import { type Paint, STUFF, cloud, rough } from '../../paint.ts';
import type { Art } from '../art.ts';
import { INDOORS, out } from './chowder.ts';
import { standing } from './things.ts';
import { BARN, BRASS, ICE, IRON, NAVY, PAPER, PITCH, SEAGREEN, SHELL, WHITEWASH, cabin, corners, decking, door, hangingLamp, notice, porthole, swing } from './town.ts';

const BLUE = ['#0c1228', '#142040', '#1e3458', '#2c4c6e', '#426882', '#648a98', '#98b8b0', '#dce8c8'];
const FILE = ['#10161c', '#1c262c', '#2c3a3e', '#425452', '#5e7268', '#84967e', '#b2be9c', '#e6ecc8'];
/** A board of hooks. Most of them have a name under them. None of them has yours. */
function rack(p: Paint, hook: boolean): void {
  p.tone([235, 14, 287, 14, 287, 55, 235, 55], -1.3).box(233, 12, 51, 41, PITCH, (_, __, u, v) => 5.2 - u - v, { ink: true, edge: 1.5, grain: rough(0.9, 4) }).box(236, 15, 45, 35, SEAGREEN, (x, y) => 2.6 + (cloud(x / 4, y / 4, 3) - 0.5), { edge: -1 });
  p.box(238, 17, 41, 11, PAPER, 5.6, { ink: true, edge: 1 }).text('NOT', 250, 22.5, NAVY, 1, { font: 'say' }).text('YOU', 268, 22.5, STUFF.red, 2.6, { font: 'say' });
  for (const x of [242, 276]) for (const y of [32, 42]) p.box(x - 1, y - 1, 3, 1.5, BRASS, 5, { ink: true }).line([x, y + 0.5, x, y + 2, x + 1, y + 2.5], BRASS, 6);
  for (const [x, y] of [[242, 34], [276, 44]]) p.line([x, y, x, y + 6], IRON, 6, 1).box(x - 1, y - 0.5, 2.5, 2, IRON, 6, { ink: true });
  if (hook) p.box(258, 30, 4, 1.5, BRASS, 6, { ink: true }).line([260, 31.5, 260, 34, 261.5, 34.5, 262, 33], BRASS, 7);
}

export const office: Art = {
  air: 'office', light: INDOORS, lamps: [{ x: 216, y: 30, r: 120, color: '#ffe0a0', power: 0.4 }, { x: 204, y: 24, r: 40, color: '#90c8d0', power: 0.2 }],
  layers: [{ depth: 1, paint: (p) => {
    p.air('#f6ecd8', '#484c86');
    cabin(p, 320, { paint: BLUE, low: NAVY, rail: BRASS, mid: 3.9, seed: 12 });
    decking(p, 320, 100, ['#10121e', '#1e222e', '#303640', '#464c54', '#60666a', '#808480', '#a8a898', '#d8d4b8'], { seed: 4, mid: 4 });
    // A rug. It has an anchor on it.
    p.fill([150, 110, 276, 110, 292, 130, 138, 130], BARN, (_, __, u, v) => 4.4 - u * 0.8 - v * 0.4, { ink: true, edge: 1, grain: rough(1, 1.5) }).fill([155, 112, 272, 112, 285, 128, 146, 128], BARN, 2.6).fill([157, 113, 270, 113, 282, 127, 149, 127], BARN, 4, { grain: rough(1, 1.5) });
    p.line([215, 115, 215, 125], BRASS, 5, 3).line([208, 117, 222, 117], BRASS, 5, 2).line([200, 121, 205, 124.5, 215, 125.5, 225, 124.5, 230, 121], BRASS, 5, 3, { soft: true });
    door(p, 8, NAVY, { frame: WHITEWASH, lit: false }); out(p);
    // The tides, for the week. They were very sure about it.
    notice(p, 104, 9, 66, 48).text('TIDES', 137.25, 16, NAVY, 1, { font: 'big' });
    for (let r = 0; r < 5; r++) { p.box(108, 23 + r * 6.2, 58, 0.5, NAVY, 4); for (let i = 0; i < 4; i++) p.box(110 + i * 14.4, 25 + r * 6.2, 10 - ((r * 3 + i * 5) % 3) * 1.5, 2.5, r === 4 ? STUFF.red : NAVY, r === 4 ? 4 : 2.6 + ((i + r) % 2)); }
    p.line([107, 20, 125, 31, 148, 41, 168, 55], STUFF.red, 4, 3).line([107, 21, 125, 32, 148, 42, 168, 56], STUFF.red, 2.6, 1);
    porthole(p, 204, 30, 14);
    rack(p, false);
    // The harbor book, on a stand, open at the last page with anything on it.
    p.shadow(78, 105, 15, 2.6, 2.2).fill([68, 105, 72, 102, 84, 102, 88, 105], PITCH, 4, { ink: true, edge: 1 }).box(76, 72, 4, 31, PITCH, (_, __, u) => 6 - u * 3, { ink: true }).ball(78, 86, 3.4, 2.6, PITCH, { ink: true }, 4);
    p.fill([56, 74, 60, 64, 96, 64, 100, 74], PITCH, 4.4, { ink: true, edge: 1.3 }).fill([59, 72, 62, 61, 70, 60, 78, 62.5, 78, 73], PAPER, (_, __, u) => 6.2 - u * 1.6, { ink: true }).fill([97, 72, 94, 61, 86, 60, 78, 62.5, 78, 73], PAPER, (_, __, u) => 4.8 + u * 1.2, { ink: true });
    for (let k = 0; k < 4; k++) p.box(63 - k * 0.5, 63.5 + k * 2, 11 - (k % 2) * 3, 0.5, NAVY, 2).box(81, 63.5 + k * 2, k === 3 ? 4 : 12, 0.5, k === 2 ? STUFF.red : NAVY, 2.6);
    p.line([94, 62, 98, 53, 101, 48], SHELL, 6, 2).line([98, 54, 103, 46], SHELL, 7, 3).box(99, 60, 4, 4, NAVY, 3, { ink: true });
    // The drawers.
    p.shadow(292, 105, 27, 3, 2.4).box(268, 57, 48, 47, FILE, (_, __, u, v) => 4.6 - u * 1.4 - v, { ink: true, edge: 1.5 }).wear(268, 57, 48, 47, -0.9, 9, 5, 0.34);
    for (let k = 0; k < 3; k++) { const y = 60 + k * 14.6; p.box(271, y, 42, 12.5, FILE, (_, __, u, v) => 5.4 - u * 1.4 - v * 0.8, { ink: true, edge: 1.4 }).box(284, y + 2, 16, 4, PAPER, 5.8, { ink: true }).box(286, y + 3.5, 9 - k * 2, 0.5, NAVY, 2).box(287, y + 8, 10, 2, STUFF.chrome, (_, __, u) => 6 - u * 2, { ink: true, edge: 1 }); }
    p.box(287, 46, 29, 10, PITCH, 4, { ink: true, edge: 1.2 }).text('LOST', 301.75, 51.25, BRASS, 6, { font: 'say' });
    // The desk, squared up to the edges of everything.
    p.shadow(216, 106, 44, 3, 2.4);
    p.box(178, 72, 76, 32, PITCH, (_, __, u, v) => 5 - u * 1.2 - v, { ink: true, grain: rough(0.9, 5) });
    for (const x of [182, 226]) for (const y of [77, 91]) p.box(x, y, 24, 11, PITCH, (_, __, u, v) => 5.6 - u * 1.2 - v * 0.8, { ink: true, edge: 1.4, grain: rough(0.9, 6) }).box(x + 8, y + 4.5, 8, 2, BRASS, 5.6, { ink: true, edge: 1 });
    p.box(208, 78, 16, 26, PITCH, 1.4, { ink: true }).box(175, 67.5, 82, 5, STUFF.wood, (_, __, u, v) => 6.4 - v * 2.6 - u * 0.6, { ink: true, edge: 1, grain: rough(1, 7) }).fall(178, 72.5, 76, 4, -1.8, 0);
    // A telephone that has been told not to, an IN, an OUT, and a stamp.
    p.fill([181, 67.5, 183, 62, 195, 62, 197, 67.5], STUFF.red, (_, __, u) => 5.6 - u * 2, { ink: true, edge: 1 }).oval(189, 64.6, 2.6, 2, SHELL, 6, { ink: true }).fill([180, 61.6, 180, 58.6, 198, 58.6, 198, 61.6, 194, 61.6, 193, 60.4, 185, 60.4, 184, 61.6], STUFF.red, 5.6, { ink: true, edge: 1 });
    for (const [x, n] of [[228, 4], [243, 1]]) { for (let k = 0; k < n; k++) p.box(x - 4.6 + (k % 2), 64.4 - k * 1.3, 10, 1.2, PAPER, 6.4, { ink: true }); p.box(x - 6, 65.6, 12.6, 1.8, IRON, 5, { ink: true }); }
    hangingLamp(p, 222, 17, 0.72, '#ffdc98', 118);
    p.lamp(204, 30, 34, '#70b0c8', 0.35); corners(p, 320, 0.55);
    void ICE;
  } }],
  objects: {
    keyRack: (p) => rack(p, true),
    ...standing(['gateKey', 'snowshoes', 'bigBulb', 'boltCutters', 'paidStamp', 'hallPass'], 260, 42),
  },
  live: (l, t) => {
    swing(l, t, 222, 17, '#ffe0a0');
    // The phone would like to ring.
    if (t % 13 < 0.7 && Math.floor(t * 24) % 2) l.box(180, 57.5, 18, 0.5, '#ffb08a', 0.8);
    // Dust, which has been filed.
    for (let i = 0; i < 9; i++) { const u = (t * 0.03 + i * 0.37) % 1; l.box(186 + ((i * 17) % 76) + Math.sin(t * 0.3 + i) * 4, 24 + u * 60, 0.5, 0.5, '#ffeec0', 0.5 * Math.sin(u * Math.PI)); }
  },
};
