/** The penny arcade: 320 by 136. All of it is switched on, and none of it is plugged in. */
import { type Paint, S, STUFF, type Stuff, chance, cloud, rough } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Light } from '../../../roto/figure.ts';
import type { Art } from '../art.ts';
import { out } from './chowder.ts';
import { BARN, BRASS, DUSK, ICE, IRON, NAVY, PAPER, PITCH, SHELL, cabin, corners, decking, door } from './town.ts';

const LIT: Light = { tint: '#f4dcf0', shade: '#8a6cb4', rim: '#ffb0d8', from: 1, ground: 0.5 };
const OWL = ['#201018', '#3e2224', '#623a2c', '#8a5836', '#b07a44', '#d4a260', '#f0cc8c', '#fff0c8'];
const BULB: Stuff[] = [STUFF.red, STUFF.lamp, ICE, STUFF.purple];
const wire = (x: number) => 9 + 4 * Math.abs(Math.sin(x / 20));
const PRIZES: Stuff[] = [['#4a1a3c', '#74284e', '#a03a60', '#cc5478', '#ec7c94', '#f8a4ac', '#ffcac8', '#fff0ea'], BRASS, ICE, STUFF.red, SHELL];

/** A header with its own bulbs, and a name on it. */
function header(p: Paint, x: number, y: number, w: number, h: number, words: string, stuff: Stuff, ink: Stuff = NAVY, lit = 1): void {
  p.box(x, y, w, h, stuff, (_, __, u, v) => (lit > 4 ? 1.6 : 5.8 - Math.abs(u - 0.5) * 1.6 - v), { ink: true, edge: 1.4, glows: true }).text(words, x + w / 2 + 0.25, y + h / 2 + 0.25, ink, lit, { font: 'big', glows: lit > 4 }).lamp(x + w / 2, y + h / 2, w * 0.8, '#ffc870', 0.5, 0.8, 1.3);
}
const cabinet = (p: Paint, x: number, y: number, w: number, h: number, stuff: Stuff) => p.shadow(x + w / 2, y + h + 1, w * 0.62, 3, 2.4).box(x, y, w, h, stuff, (_, __, u, v) => 5 - u * 1.6 - v * 0.9, { ink: true, edge: 1.6, grain: rough(0.6, 2) }).fall(x + w, y + 4, 3, h - 4, -1.4, -1, true);

export const arcade: Art = {
  air: 'arcade', light: LIT,
  lamps: [{ x: 92, y: 50, r: 60, color: '#ffc070', power: 0.35 }, { x: 166, y: 40, r: 60, color: '#80d0ff', power: 0.3 }, { x: 242, y: 50, r: 60, color: '#60e0d0', power: 0.35 }],
  layers: [{ depth: 1, paint: (p) => {
    p.air('#f0dcf2', '#4a3c8c');
    cabin(p, 320, { paint: DUSK, low: NAVY, rail: BRASS, mid: 3.3, seed: 16 });
    decking(p, 320, 100, BARN, { seed: 8, mid: 3.8 });
    door(p, 8, DUSK, { frame: BRASS, lit: false }); out(p);
    // A string of bulbs, and one that's somebody's eye.
    const line: number[] = []; for (let x = 0; x <= 320; x += 4) line.push(x, wire(x)); p.line(line, IRON, 2, 1);
    for (let x = 5, i = 0; x < 320; x += 10, i++) p.box(x - 0.5, wire(x), 1, 1.5, IRON, 4).ball(x, wire(x) + 3, 1.7, 2, BULB[i % 4], { glows: true, ink: true }, 5.4);

    // KNOWS. He does.
    cabinet(p, 64, 24, 50, 80, BARN); header(p, 65, 25, 48, 10.5, 'KNOWS', BRASS);
    p.box(67, 38, 44, 29, NAVY, (x, y, u, v) => 3 - Math.hypot(u - 0.5, v - 0.4) * 3 + (chance(x >> 1, y >> 1, 4) > 0.985 ? 5 : 0), { ink: true, edge: -1, glows: true });
    for (const d of [-1, 1]) p.fill([89 + d * 22, 38, 89 + d * 12, 38, 89 + d * 17, 48, 89 + d * 19, 60, 89 + d * 22, 66], STUFF.red, (x) => 3.4 + (x % 5) * 0.5, { glows: true, ink: true });
    p.oval(89, 56, 11.6, 11, OWL, (x, y, u, v) => 5.4 - Math.abs(u - 0.4) * 3 - v + ((x + (y & 3) * 2) % 6 < 2 && (y & 3) === 0 ? -1.6 : 0), { ink: true, glows: true });
    for (const d of [-1, 1]) p.fill([89 + d * 3, 48, 89 + d * 9.4, 42.4, 89 + d * 9, 50], OWL, 4.6, { ink: true, glows: true }).oval(89 + d * 4.8, 52.4, 4.6, 4.6, SHELL, 6.2, { ink: true, glows: true }).oval(89 + d * 4.8, 52.4, 1.8, 2.2, STUFF.night, 0, { glows: true }).dot(89 + d * 4.8 - 1, 51, SHELL, 7, true).oval(89 + d * 10.4, 59, 2.6, 6, OWL, 3.4, { ink: true, glows: true });
    p.fill([87, 54.6, 91, 54.6, 89, 58.6], BRASS, 6, { ink: true, glows: true }).line([70, 64, 82, 41], ICE, 5.4, 1, { glows: true }).line([73, 64, 84, 43], ICE, 4, 1, { glows: true });
    p.box(78, 72, 22, 3.5, IRON, 3, { ink: true, edge: 1.2 }).box(80, 73, 18, 1, STUFF.night, 0).fill([82, 73.4, 96, 73.4, 96.4, 80, 82.4, 79.4], PAPER, 6, { ink: true }).box(84, 75.5, 10, 0.5, NAVY, 1).box(84, 77, 7, 0.5, NAVY, 1);
    p.box(70, 84, 38, 15, BARN, 4.4, { ink: true, edge: -1.2 }).text('1c', 89.25, 91.5, BRASS, 6, { font: 'big' }).box(104, 73, 3, 5, BRASS, 5, { ink: true, edge: 1 }).box(105, 74, 1, 3, STUFF.night, 0);

    // PHOTOS. Four for a penny. There were only three of them in there.
    cabinet(p, 130, 20, 72, 84, ['#0a1434', '#12224c', '#1c3868', '#2c5484', '#427498', '#6a9cb0', '#a8ccc4', '#ecf8dc']); header(p, 131, 21, 70, 11.5, 'PHOTOS', STUFF.night, BRASS, 6);
    p.box(135, 36, 38, 51, STUFF.night, 0.6, { ink: true }).fill([135, 36, 173, 36, 173, 84, 170, 85.6, 166, 84, 161, 85.6, 156, 84, 151, 85.6, 146, 84, 141, 85.6, 135, 84], BARN, (x, _, u, v) => 4 + Math.sin(x * 0.62) * 1.7 - v * 1.1 - u * 0.5, { ink: true }).box(134, 35, 40, 1.5, BRASS, 5, { ink: true });
    p.box(135, 89, 38, 14, STUFF.night, 1, { ink: true }).oval(154, 93, 8, 2.2, STUFF.red, 4.4, { ink: true, edge: 1 }).box(152.5, 95, 3, 8, STUFF.chrome, 4, { ink: true });
    p.box(179, 37, 17, 37, STUFF.night, 1, { ink: true, edge: 1 });
    for (let k = 0; k < 4; k++) { const y = 38.5 + k * 8.8; const c = [PRIZES[0], OWL, BARN, STUFF.night][k]; p.box(181, y, 13, 8, k === 3 ? STUFF.chrome : SHELL, k === 3 ? 3.4 : 5.2, { ink: true }).fill([183, y + 8, 184, y + 5.6, 191, y + 5.6, 192, y + 8], [STUFF.red, NAVY, BRASS, STUFF.night][k], k === 3 ? 0 : 4).oval(187.5, y + 3.6, k === 3 ? 3.2 : 2.6, k === 3 ? 3.4 : 2.6, c, k === 3 ? 0 : 5); if (k === 3) p.dot(186, y + 3, STUFF.lamp, 7, true).dot(188.5, y + 3, STUFF.lamp, 7, true); else p.dot(186.5, y + 3.4, STUFF.night, 0).dot(188.5, y + 3.4, STUFF.night, 0); }
    p.box(181, 79, 13, 10, STUFF.night, 0.6, { ink: true, edge: 1 }).box(181, 92, 13, 7, PAPER, 5.4, { ink: true }).text('1c', 187.75, 95.75, NAVY, 1, { font: 'tiny' });

    // GRAB. It never has.
    cabinet(p, 212, 24, 60, 80, ['#2a1028', '#54202c', '#86382c', '#b85a30', '#e08238', '#f8ae50', '#ffd888', '#fff8d8']); header(p, 213, 25, 58, 11, 'GRAB', BRASS, BARN);
    p.box(216, 39, 52, 33, NAVY, (_, __, u, v) => 3.4 - Math.abs(u - 0.5) * 1.6 + v * 1.4, { ink: true, edge: -1, glows: true }).box(216, 41, 52, 1, IRON, 6, { glows: true });
    for (let i = 0; i < 24; i++) { const [x, y] = [219 + ((i * 11) % 47), 70 - (i % 4) * 2.4 - Math.sin(((i * 11) % 47) / 15) * 2.4]; const c = PRIZES[i % 5]; p.ball(x, y, 3.2, 3, c, { ink: true, glows: true }, 4.6); if (i % 3 === 0) p.ball(x - 2.2, y - 2.6, 1.2, 1.2, c, { ink: true, glows: true }, 5).ball(x + 2.2, y - 2.6, 1.2, 1.2, c, { ink: true, glows: true }, 4.4); if (i % 2 === 0) p.dot(x - 1, y - 0.5, STUFF.night, 0, true).dot(x + 1, y - 0.5, STUFF.night, 0, true); }
    p.line([219, 69, 231, 41], ICE, 5.4, 1, { glows: true }).line([222, 69, 234, 41], ICE, 4, 1, { glows: true });
    p.fill([214, 76, 270, 76, 273, 83, 211, 83], IRON, (_, __, u, v) => 5.4 - u * 1.4 - v, { ink: true, edge: 1.2 }).line([224, 80, 223, 73], STUFF.chrome, 6, 2).ball(223, 72.4, 2.4, 2.4, STUFF.red, { ink: true }, 5).oval(236, 79.6, 3, 1.5, STUFF.red, 5.4, { ink: true, edge: 1 }).box(246, 86, 20, 15, STUFF.night, 0.5, { ink: true, edge: 1.2 }).fill([247, 87, 265, 87, 265, 93, 247, 93], IRON, 3.4, { edge: 1.2 }).text('1c', 228, 93.5, NAVY, 1, { font: 'big' });

    // Gum, over the prizes. WIN is more of an instruction.
    p.box(279, 15, 34, 13, PAPER, (_, __, u, v) => 6 - u - v * 0.6, { ink: true, edge: 1.3, glows: true }).text('WIN', 296.25, 21.75, STUFF.red, 3, { font: 'big' });
    p.shadow(294, 105, 22, 3, 2.4).box(276, 73, 37, 31, PITCH, (_, __, u, v) => 5 - u * 1.4 - v, { ink: true, edge: 1.5, grain: rough(0.9, 4) }).box(280, 77, 29, 16, PITCH, (_, __, u, v) => 5.8 - u - v, { ink: true, edge: 1.4, grain: rough(0.9, 5) }).text('PRIZES', 294.5, 82, BRASS, 6, { font: 'tiny' }).box(290, 87, 9, 2.5, BRASS, 6, { ink: true, edge: 1 });
    p.fill([284, 73, 286, 58, 303, 58, 305, 73], STUFF.red, (_, __, u, v) => 5.6 - Math.abs(u - 0.28) * 3.4 - v * 0.6, { ink: true, edge: 1 }).box(291, 62, 7, 6, STUFF.chrome, 5.4, { ink: true, edge: 1 }).box(293.5, 63, 2, 4, STUFF.chrome, 2);
    p.oval(294.5, 45, 14, 13.4, STUFF.glass, (_, __, u, v) => 3 - v + u, { ink: true, glows: true });
    for (let i = 0; i < 64; i++) { const a = chance(i, 1, 8) * 6.28; const r = Math.sqrt(chance(i, 2, 8)) * 11.6; const [x, y] = [294.5 + Math.cos(a) * r, 46.6 + Math.sin(a) * r * 0.9]; if (y > 39 + Math.sin(x) * 1.4) p.ball(x, y, 1.9, 1.8, [STUFF.red, BRASS, ICE, PRIZES[0], SHELL, STUFF.leaf][i % 6], { ink: true, glows: true }, 5); }
    ring(p, 294.5, 45, 14, 13.4); p.line([284.4, 42, 286.4, 37.6, 290, 34.8], ICE, 7, 3, { soft: true, glows: true }).oval(294.5, 31.4, 5, 1.8, STUFF.red, 5, { ink: true, edge: 1 }).box(284, 56.6, 21, 2.5, STUFF.chrome, (_, __, u) => 6.4 - u * 3, { ink: true });
    // Pools of it on the floor.
    p.lamp(89, 112, 50, '#ffb860', 0.6, 0.3, 1.3).lamp(166, 112, 60, '#70b0ff', 0.55, 0.3, 1.3).lamp(242, 112, 56, '#60e8d0', 0.55, 0.3, 1.3).lamp(296, 46, 40, '#ffb0d0', 0.4); corners(p, 320, 0.6);
    void [S, cloud];
  } }],
  live: (l, t) => {
    for (let x = 5, i = 0; x < 320; x += 10, i++) if (Math.sin(t * 2.2 + i * 1.9) > 0.1) l.glow(x, wire(x) + 3, 6, ['#ff6040', '#ffd860', '#80e8e0', '#c080ff'][i % 4], 0.34);
    // He follows you. He only moves when you aren't looking, and you aren't.
    const look = Math.round(Math.sin(t * 0.35) * 3) / 2; for (const d of [-1, 1]) { l.box(89 + d * 4.8 - 2, 50.5, 4, 4, '#faf2de').box(89 + d * 4.8 - 1 + look, 51, 2, 3, '#0a0818').box(89 + d * 4.8 - 1 + look, 51, 0.5, 0.5, '#ffffff'); }
    if (t % 7 < 0.18) l.box(79.6, 48, 18.8, 8.4, '#8a5836').box(79.6, 52, 18.8, 0.5, '#201018');
    // The claw goes along, and down, and thinks better of it.
    const q = (t % 12) / 12; const x = 242 + Math.round(Math.sin(Math.min(1, q * 2.4) * Math.PI * 2) * 32) / 2; const d = q > 0.45 && q < 0.85 ? Math.sin(((q - 0.45) / 0.4) * Math.PI) * 11 : 0;
    l.box(x - 2, 40.5, 4, 2, '#8a94a4').box(x - 0.25, 42, 0.5, 5 + d, '#dce4e6').box(x - 2.5, 47 + d, 5, 1.5, '#b2bcc8').line(x - 2.5, 48.5 + d, x - 4, 52 + d, '#dce4e6').line(x - 4, 52 + d, x - 1.5, 55 + d, '#b2bcc8').line(x + 2.5, 48.5 + d, x + 4, 52 + d, '#b2bcc8').line(x + 4, 52 + d, x + 1.5, 55 + d, '#8a94a4');
    // The booth takes one of nobody.
    const f = t % 19; if (f < 0.12 || (f > 0.3 && f < 0.4)) { l.box(135, 85, 38, 18, '#f4fbff', 0.7); l.glow(154, 92, 50, '#e0f4ff', 0.6, 0.5); }
    l.glow(242, 54, 34, '#70f0e0', 0.1 + 0.04 * drift(t * 3, 2)); l.glow(89, 30, 30, '#ffd080', 0.12); l.glow(242, 30, 32, '#ffd080', 0.12);
  },
};
function ring(p: Paint, x: number, y: number, rx: number, ry: number): void { const pts: number[] = []; for (let a = 0; a <= 32; a++) pts.push(x + Math.cos((a / 32) * 6.2832) * rx, y + Math.sin((a / 32) * 6.2832) * ry); p.line(pts, ICE, 4, 1, { glows: true }); }
