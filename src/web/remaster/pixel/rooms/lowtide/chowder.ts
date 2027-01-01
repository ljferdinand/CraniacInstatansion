/** The Chowder House: 320 by 136. */
import { type Paint, S, STUFF, type Stuff, chance, cloud, rough } from '../../paint.ts';
import type { Light } from '../../../roto/figure.ts';
import type { Art } from '../art.ts';
import { standing } from './things.ts';
import { BARN, BRASS, DRIFT, ICE, IRON, NAVY, PAPER, PITCH, ROPE, SEAGREEN, SHELL, WHITEWASH, cabin, corners, decking, door, hangingLamp, porthole, starfish, swing } from './town.ts';

/** Inside, by one lamp, with the cold at the window. */
export const INDOORS: Light = { tint: '#ffeacc', shade: '#9c7c9c', rim: '#ffdc9c', from: -1, ground: 0.45 };
const SLATE = ['#0a0e16', '#12181f', '#1b2429', '#263236', '#344244', '#4a5854', '#6c7a70', '#a0aca0'];
const CHALK = ['#5a6464', '#8a9690', '#b4beb2', '#d4dacc', '#eceee0', '#f8f8ee', '#ffffff', '#ffffff'];

/** Something on a wall with a word or two on it, and OUT over the door. */
export function out(p: Paint, x = 28): void {
  p.box(x - 15, 17, 30, 10, STUFF.night, 1.6, { ink: true, edge: 1.2 }).text('OUT', x + 0.5, 22, ['#8a3020', '#f08850', '#ffe0a0'], 6, { font: 'big', glows: true }).lamp(x, 22, 24, '#ff9050', 0.4, 0.8, 1.2);
}
/** A stool, bolted down. It wasn't always. */
function stool(p: Paint, x: number, base: number): void {
  p.shadow(x + 1, base, 8, 1.8, 2.2).oval(x, base - 0.5, 5, 1.4, IRON, 4, { ink: true, edge: 1 }).box(x - 1.25, base - 18, 2.5, 18, STUFF.chrome, (_, __, u) => 6 - u * 4, { ink: true });
  p.box(x - 7, base - 21, 14, 2.5, STUFF.chrome, (_, __, u) => 6 - u * 3, { ink: true }).oval(x, base - 22, 7.4, 2.6, STUFF.red, (_, __, u, v) => 5.6 - u * 1.4 - v * 1.6, { ink: true, edge: 1.2 });
}
/** A tall pot, wider than any stove. */
function pot(p: Paint): void {
  p.shadow(203, 68, 30, 2, 1.8);
  for (const d of [-1, 1]) p.box(202 + d * 26 - 2.5, 46, 5, 7, IRON, 4, { ink: true, edge: 1.3 }).box(202 + d * 26.4 - 1, 48, 2, 3, STUFF.night, 0);
  p.fill([178.5, 41, 225.5, 41, 225, 64, 222, 68, 182, 68, 179, 64], IRON, (x, y, u) => { const b = Math.exp(-(((u - 0.24) / 0.11) ** 2)) * 3.4 + Math.exp(-(((u - 0.86) / 0.07) ** 2)) * 1.4; return 3.2 + b - u * 1.2 + (cloud(x / 2, y / 24, 4) - 0.5) * 0.8; }, { ink: true, edge: 1 });
  for (const y of [46, 61]) p.box(179, y, 46, 1, IRON, (_, __, u) => 5.6 - Math.abs(u - 0.25) * 3);
  // A list of what's in it, which has been revised.
  p.box(190, 50, 24, 9, PAPER, 5.6, { ink: true, edge: 1 }).text('SOON', 202.25, 54.5, NAVY, 1);
  p.oval(202, 41, 24.5, 4, IRON, (_, __, u) => 6.4 - u * 2.6, { ink: true }).oval(202, 41, 22.6, 3.1, PAPER, (x, y, u) => 5 - Math.abs(u - 0.4) * 2 + (cloud(x / 5, y / 1.5, 7) - 0.5) * 2);
  for (const [x, y] of [[192, 40.6], [199, 42], [213, 41], [207, 39.6]]) p.box(x, y, 2.5, 1.2, x % 2 ? BRASS : WHITEWASH, 5, { ink: true });
  p.line([211, 41, 215, 21, 218, 18.5, 219, 21], STUFF.chrome, 5.6, 3);
}
/** A jar, a stack, a bowl: what stands on a counter. */
const cup = (p: Paint, x: number, y: number, stuff: Stuff) => p.oval(x, y - 3.5, 4.6, 1.3, stuff, 6, { ink: true }).fill([x - 4.6, y - 3.5, x + 4.6, y - 3.5, x + 2.8, y, x - 2.8, y], stuff, (_, __, u) => 6 - u * 2.6, { ink: true });

const chest = (p: Paint, open: boolean) => {
  p.shadow(287, 105, 31, 3, 2.6);
  p.box(261, 72, 52, 32, WHITEWASH, (_, __, u, v) => 6 - u * 1.8 - v * 1.3, { ink: true, edge: 1.5 }).wear(261, 72, 52, 32, -1, 13, 5, 0.34).wear(261, 92, 52, 12, -1.5, 6, 8, 0.3);
  p.box(264, 77, 46, 23, WHITEWASH, (_, __, u, v) => 5.8 - u * 1.2 - v, { edge: -1.2 });
  p.text('ICE', 287.5, 88, ['#16405c', '#2c6c88'], 4, { font: 'say' });
  for (const x of [272, 281, 296]) p.fill([x, 104, x + 1.5, 108, x + 3, 104], ICE, 6, { glows: true });
  for (const x of [263, 308]) p.box(x, 101, 4, 4, BRASS, 4, { ink: true });
  if (!open) p.box(259, 65, 56, 8, WHITEWASH, (_, __, u, v) => 6.8 - v * 2.4 - u * 0.8, { ink: true, edge: 1.3 }).box(282, 71, 10, 4.5, STUFF.chrome, 5.6, { ink: true, edge: 1 }).fall(261, 75, 52, 3, -1.3);
};

export const chowder: Art = {
  air: 'chowder', light: INDOORS, lamps: [{ x: 156, y: 30, r: 120, color: '#ffc870', power: 0.45 }, { x: 257, y: 26, r: 40, color: '#90c8d0', power: 0.3 }],
  layers: [{ depth: 1, paint: (p) => {
    p.air('#ffe6c8', '#584880');
    cabin(p, 320, { paint: STUFF.cream, low: BARN, rail: PITCH, mid: 3.7, seed: 4 });
    decking(p, 320, 100, STUFF.oldWood, { seed: 6, mid: 4 });
    porthole(p, 257, 30, 17);
    door(p, 8, BARN, { frame: PITCH, lit: false }); out(p);
    // The menu. The clam is off, and so is everything else.
    p.tone([66, 10, 138, 10, 138, 54, 66, 54], -1.3).box(64, 8, 71, 43, PITCH, (_, __, u, v) => 5 - u - v, { ink: true, edge: 1.4 }).box(67, 11, 65, 37, SLATE, (x, y) => 2 + (cloud(x / 16, y / 5, 3) - 0.3) * 2.4, { edge: -1 });
    p.text('TODAY', 100, 17, CHALK, 6, { font: 'big' }).box(74, 21.5, 51, 0.5, CHALK, 3).text('CHOWDER', 72, 27, BRASS, 6, { font: 'big', left: true }).text('CLAM', 72, 35, CHALK, 3.4, { font: 'big', left: true }).line([70, 36, 86, 34.5, 103, 35.5], STUFF.red, 5, 2).text('WAIT', 72, 43.5, CHALK, 5.4, { font: 'big', left: true });
    p.line([113, 45, 117, 39, 122, 38, 126, 41, 122, 44, 117, 43, 113, 38], CHALK, 3, 1).box(76, 50, 7, 1.5, CHALK, 5, { ink: true }).box(118, 50, 5, 1.5, ICE, 4, { ink: true });
    // What's on the wall: one that got away, and came back, and was mounted.
    p.box(170, 14, 1, 3, IRON, 4).box(224, 14, 1, 3, IRON, 4).oval(197, 20, 30, 5.6, PITCH, (_, __, u, v) => 4.6 - u - v, { ink: true, edge: 1 });
    p.fill([174, 20, 183, 15.6, 200, 15.4, 212, 19, 220, 15, 218, 20, 221, 25, 212, 21.4, 199, 24.4, 183, 24], SEAGREEN, (x, y, u, v) => 6 - v * 3.6 + ((x + (y & 3)) % 5 === 0 ? -0.9 : 0), { ink: true }).oval(181, 19, 1.5, 1.5, SHELL, 6, { ink: true }).dot(181, 19, STUFF.night, 0).line([175, 21.6, 179, 22], STUFF.night, 0, 1);
    starfish(p, 64, 62, 5); p.line([290, 12, 291, 30], ROPE, 4, 1).oval(291, 38, 8, 8, SHELL, (x, y, u, v) => (Math.floor(Math.atan2(y / S - 38, x / S - 291) / 0.785 + 8.2) % 2 ? 5.8 : 1) - u - v * 0.6, { ink: true, edge: 1 }).oval(291, 38, 4.4, 4.4, STUFF.cream, 3, { ink: true });

    // The counter.
    p.box(104, 70, 142, 34, BARN, (_, __, u, v) => 4.2 - u * 1.2 - v * 1.4, { ink: true, grain: rough(0.7, 2) });
    for (let x = 109; x < 240; x += 19) { p.box(x, 77, 15, 21, BARN, 1.7).box(x + 1, 78, 13, 19, BARN, (_, __, u, v) => 4.6 - u - v * 0.8, { edge: 1.3, grain: rough(0.8, 1.4) }); }
    p.box(104, 101, 142, 3, PITCH, 3, { ink: true }).box(101, 66.5, 148, 5, WHITEWASH, (x, y, u, v) => 6.8 - v * 2.6 - u * 0.5 + (cloud(x / 12, y / 2, 5) > 0.68 ? -0.8 : 0), { ink: true, edge: 1 }).fall(104, 72, 142, 5, -2, 0);
    p.box(102, 71.5, 146, 1, BRASS, 5);
    pot(p);
    // Oyster crackers, a bell nobody has to ring, and three bowls in a stack.
    p.fill([114, 67, 113, 58, 115, 55.5, 123, 55.5, 125, 58, 124, 67], STUFF.glass, (_, __, u) => 5.6 - u * 2, { ink: true }).box(115, 60, 8, 6.5, STUFF.cream, (x, y) => 4 + chance(x, y, 2) * 3).box(115, 53.5, 8, 2.5, STUFF.red, 5, { ink: true, edge: 1 });
    cup(p, 135, 67, SHELL); cup(p, 135, 64.6, SHELL); cup(p, 135, 62.2, NAVY);
    chest(p, false);
    for (const x of [118, 232]) stool(p, x, 112);
    // Sawdust, and where a bucket stood.
    for (let i = 0; i < 70; i++) p.px(Math.floor(chance(i, 1, 3) * 640), Math.floor(212 + chance(i, 2, 3) * 56), ROPE, 2 + chance(i, 3, 3) * 3);
    p.oval(70, 122, 9, 2.2, STUFF.oldWood, 2, { holes: (x, y) => Math.hypot((x / S - 70) / 9, (y / S - 122) / 2.2) < 0.8 });
    hangingLamp(p, 157, 22, 0.8, '#ffc068', 120);
    p.lamp(257, 30, 40, '#70b0c8', 0.35); corners(p, 320, 0.55);
    void DRIFT;
  } }],
  objects: {
    ...standing(['bigCork', 'conch', 'oldBoot', 'bakingTrays', 'waterBottle'], 284, 66),
    iceChest: (p) => {
      p.fill([261, 65, 264, 50, 311, 50, 314, 65], WHITEWASH, (_, __, u, v) => 5.6 - u * 1.2 - v, { ink: true, edge: 1.5 }).fill([266, 63, 268, 53, 307, 53, 309, 63], WHITEWASH, (_, __, u, v) => 4 - u + v, { edge: -1 });
      chest(p, true);
      p.fill([261, 66, 313, 66, 310, 76, 264, 76], ICE, (_, __, ___, v) => 2.4 + v * 2, { glows: true, ink: true });
      for (let i = 0; i < 22; i++) { const [x, y] = [264 + chance(i, 1, 9) * 42, 68 + chance(i, 2, 9) * 4.6]; p.fill([x, y + 1, x + 2.5, y - 0.8, x + 5, y + 0.6, x + 4.4, y + 3.6, x + 1, y + 3.8], ICE, (_, __, u, v) => 7 - u * 1.8 - v * 1.6, { ink: true, glows: true }); }
      p.box(259, 72, 56, 4, WHITEWASH, (_, __, u, v) => 6.8 - v * 2 - u * 0.8, { ink: true, edge: 1.2 });
    },
  },
  live: (l, t) => {
    swing(l, t, 157, 22);
    // Steam. Some of it looks around before it goes.
    for (let i = 0; i < 14; i++) { const u = (t * 0.16 + i / 14) % 1; const x = 190 + ((i * 11) % 25) + Math.sin(t * 0.8 + i * 1.7 + u * 5) * (1 + u * 7); l.glow(x, 38 - u * 27, 3 + u * 6, '#fff2dc', 0.24 * Math.sin(u * Math.PI)); l.box(x, 38 - u * 27, 1 + u * 2, 1, '#fff8ea', 0.3 * Math.sin(u * Math.PI)); }
    for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i * 0.27) % 1; if (u < 0.45) l.box(189 + ((i * 13 + Math.floor(t * 0.9 + i * 0.27) * 7) % 26), 40.4, 2, 1, '#fff6da', 0.9); }
    // And now and then, something in there turns over.
    const q = t % 17; if (q < 1.6) { const a = Math.sin((q / 1.6) * Math.PI); l.box(203, 41 - a * 2.6, 5, a * 2.6, '#6a4058').box(204, 41 - a * 2.6, 2, 0.5, '#b87888'); }
  },
};
