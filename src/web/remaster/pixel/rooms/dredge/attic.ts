/** The attic: 320 by 136, under a roof that leans in to listen. */
import { type Paint, S, STUFF, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import { things } from '../../things.ts';
import type { Art } from '../art.ts';
import { BONE, BRASS, GREENWARE, IRON, MAHOGANY, SIDING, WALNUT, WINE, boardsIn, corners, dust } from './house.ts';

const RAFTER = ['#0c0916', '#171020', '#261a2e', '#39283a', '#523a46', '#725250', '#9a7460', '#ccaa80'];
const CLOTH = ['#2a1834', '#482848', '#6c3c5c', '#94586e', '#ba7c82', '#d8a49a', '#f0ccb8', '#fff0e0'];

function trunk(p: Paint, open: boolean): void {
  const LID = WINE;
  p.shadow(100, 104, 33, 3.6, 3);
  const strap = (x: number, y: number, h: number) => p.box(x, y, 4, h, WALNUT, (_, __, u) => 5.4 - u * 2, { ink: true }).dot(x + 1.5, y + 2, BRASS, 6).dot(x + 1.5, y + h - 2.5, BRASS, 6);
  if (open) {
    p.fill([73, 80, 75, 58, 79, 55, 121, 55, 125, 58, 127, 80], LID, (_, __, u, v) => 3.4 - v * 1.4 - u * 0.5, { ink: true, edge: 1.3 }).fill([77, 79, 79, 60, 81, 58.5, 119, 58.5, 121, 60, 123, 79], BONE, (x, y, _, v) => 3.6 - v * 1.2 + ((Math.floor(x / 7) + Math.floor(y / 7)) & 1 ? 0.8 : 0), { edge: -1.4 });
    // A pocket in the lid, with one glove in it.
    p.fill([88, 62, 112, 62, 112, 73, 88, 73], CLOTH, (_, __, ___, v) => 4.6 - v * 1.4, { ink: true }).fill([97, 62.5, 97.5, 58.5, 99, 60.5, 100, 57.6, 101.2, 60.4, 102.8, 58, 103, 62.5], BONE, 5.6, { ink: true });
    p.box(73, 79, 54, 10, STUFF.night, (_, __, ___, v) => 0.6 + v, { ink: true }).fill([76, 89, 78, 84, 86, 82.5, 96, 84.5, 108, 82.4, 120, 84, 124, 89], CLOTH, (x, y, u, v) => 4.4 - v * 2 - u + (cloud(x / 7, y / 5, 7) - 0.5) * 2, { soft: true });
  }
  p.box(73, 88, 54, 16, LID, (_, __, u, v) => 4.4 - u * 1 - v * 1, { ink: true, edge: 1.3, grain: (x, y) => (cloud(x / 7, y / 7, 9) - 0.5) * 1.4 });
  if (!open) p.fill([73, 87, 73, 78, 76, 74.5, 82, 73, 118, 73, 124, 74.5, 127, 78, 127, 87], LID, (x, y, u, v) => 5.2 - v * 2 - u * 0.8 + (cloud(x / 7, y / 7, 5) - 0.5) * 1.4, { ink: true, edge: 1.2 }).box(72, 86, 56, 2, BRASS, (_, __, u) => 4.6 - u, { ink: true });
  for (const x of [81, 115]) { strap(x, 88, 16); if (!open) strap(x, 74, 12); }
  for (const x of [72, 124]) p.box(x, 100, 4, 4, BRASS, 4.4, { ink: true, edge: 1 }).box(x, 88, 4, 3, BRASS, 4.4, { ink: true, edge: 1 });
  if (!open) p.box(96, 84, 8, 8, BRASS, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1.2 }).box(99.3, 87, 1.4, 3, STUFF.night, 0);
  // Stickers, from places that closed.
  p.fill([87, 92, 95, 91, 96, 97, 88, 98], STUFF.teal, 4.4, { ink: true }).text('SEA', 91.75, 94.5, STUFF.cream, 6, { font: 'tiny' }).oval(109, 96, 4, 3.6, STUFF.gold, 4.4, { ink: true }).text('NO', 109.25, 96, STUFF.red, 2, { font: 'tiny' });
}

/** This house, small enough to look into. Its lights are on. */
function dollhouse(p: Paint): void {
  p.shadow(182, 105, 34, 3.4, 3);
  p.fill([156, 104, 158, 99, 208, 99, 210, 104], GREENWARE, (x, y, _, v) => 4 - v * 1.6 + (chance(x, y, 3) > 0.7 ? 0.9 : 0), { ink: true });
  p.box(159, 67, 46, 33, SIDING, (x, _, u, v) => 5 - u * 1.3 - v * 0.6 + (x % 90 === 0 ? 0 : 0), { ink: true, grain: (_, y) => (y % 5 === 0 ? -1.3 : y % 5 === 1 ? 0.7 : 0) });
  // Its roof, its tower, its chimney.
  p.box(168, 51, 4, 11, STUFF.brick, (x, y) => 4.4 - (y % 4 === 0 ? 1.4 : 0) - (x & 1) * 0.5, { ink: true });
  p.fill([155, 68, 175, 52, 196, 52, 209, 68], WINE, (_, __, u, v) => 5 - u * 1.4 - v * 0.8, { ink: true, edge: 1.2, grain: (x, y) => (y % 5 === 0 || (x + (y / 5 | 0) * 3) % 7 === 0 ? -1.1 : 0) });
  p.box(192, 54, 14, 46, SIDING, (_, __, u) => 5.4 - u * 1.9, { ink: true, grain: (_, y) => (y % 5 === 0 ? -1.3 : y % 5 === 1 ? 0.7 : 0) }).fill([190, 55, 199, 41, 208, 55], WINE, (_, __, u) => 5.4 - u * 2.4, { ink: true, edge: 1, grain: (_, y) => (y % 5 === 0 ? -1.1 : 0) }).line([199, 41, 199, 37], BRASS, 5, 2);
  const win = (x: number, y: number, w: number, h: number, on: boolean) => p.box(x - 1, y - 1, w + 2, h + 2, BONE, 5, { ink: true }).box(x, y, w, h, on ? STUFF.lamp : STUFF.glass, on ? 5.6 : 1.6, { glows: on }).box(x + w / 2 - 0.25, y, 0.5, h, BONE, 3).box(x, y + h / 2, w, 0.5, BONE, 3);
  win(163, 72, 6, 8, true); win(175, 72, 6, 8, false); win(196, 62, 6, 8, true); win(196, 77, 6, 8, false); win(163, 86, 6, 8, false); win(175, 57, 5, 6, true);
  p.box(155.5, 83, 0, 0, BONE, 4).box(180.5, 84, 9, 16, BONE, 5, { ink: true }).box(181.5, 85, 7, 15, WINE, (_, __, u) => 4.6 - u * 1.4, { edge: 1 }).oval(187, 93, 0.6, 0.6, BRASS, 6);
  // Down to the mailbox, with a name that takes tweezers.
  p.box(155.5, 92, 1, 11, WALNUT, 4, { ink: true }).box(152.5, 88, 7, 4.5, STUFF.steel, 5, { ink: true, edge: 1 }).box(158, 85.5, 1, 3, STUFF.red, 5);
  p.box(165, 98, 13, 3.5, BRASS, 4.6, { ink: true }); for (let k = 0; k < 6; k++) p.box(166 + k * 2, 99, 1, 1.5, STUFF.night, 1);
}

export const attic: Art = {
  air: 'attic',
  light: { tint: '#c8cef0', shade: '#7c7ab8', rim: '#dce8ff', from: -1, ground: 0.5 },
  lamps: [{ x: 160, y: 100, r: 90, color: '#b8c8ff', power: 0.35 }, { x: 24, y: 96, r: 60, color: '#ffa850', power: 0.35 }],
  layers: [{
    depth: 1,
    paint: (p) => {
      p.air('#b4b4dc', '#6c68b0');
      // The gable at the back: boards, standing up.
      p.box(0, 0, 320, 100, RAFTER, (_, __, ___, v) => 2.8 + v * 0.8, { grain: (x, y) => { const k = Math.floor(x / 21); const g = cloud(x / 2.2, y / 44 + k * 3, 5); return (x % 21 === 0 ? -2 : x % 21 === 1 ? 0.9 : 0) + (chance(k, 1, 6) - 0.5) * 0.9 + (g > 0.66 ? -0.8 : g < 0.28 ? 0.5 : 0); } });
      boardsIn(p, 320, 98, WALNUT, 41, 3);
      // The roof leans in from both sides, and the beams with it.
      for (const s of [0, 1]) {
        const f = (x: number) => (s ? 320 - x : x);
        p.fill([f(0), 0, f(104), 0, f(0), 78], RAFTER, (x, y) => 2.1 + (Math.floor((x * (s ? -1 : 1) * 0.75 + y + 2000) % 18) === 0 ? -1.4 : 0) + (cloud(x / 30, y / 30, 8) - 0.5) * 1.2);
        p.fill([f(104), 0, f(112), 0, f(0), 85, f(0), 78.5], RAFTER, (_, __, ___, v) => 5 - v * 0.9, { ink: true, edge: 1.4 }).fill([f(112), 0, f(116), 0, f(0), 89, f(0), 85.5], RAFTER, 1);
        for (const k of [22, 52, 82]) p.fill([f(k), 0, f(k + 6), 0, f(k + 6), 78 - (k + 6) * 0.75, f(k), 78 - k * 0.75], RAFTER, (_, __, u) => 4.4 - u * 2, { ink: true, edge: 1 });
      }
      p.box(112, 0, 96, 5, RAFTER, (_, __, ___, v) => 4.6 - v * 2.6, { ink: true, edge: 1.2 });
      p.fall(0, 98, 320, 7, -2, 0);
      // A round window. The moon's in it, leaning in to look.
      p.oval(160, 25, 21, 21, MAHOGANY, (_, __, u, v) => 5.6 - (u + v) * 1.6, { ink: true, edge: 1.4 }).oval(160, 25, 17.5, 17.5, MAHOGANY, 1.4);
      p.oval(160, 25, 16.5, 16.5, ['#a98a9a', '#c4a8a4', '#dcc4ac', '#eedcb8', '#f8eac8', '#fdf3d6', '#fffae6', '#ffffff'], (_x, _y, u, v) => {
        const [a, b] = [u * 2 - 1, v * 2 - 1];
        let n = 4.6 - Math.max(0, a * 0.8 + b * 0.9) * 2;
        for (const [cx, cy, r] of [[-0.4, -0.3, 0.3], [0.4, -0.26, 0.28], [-0.06, 0.5, 0.34], [0.62, 0.3, 0.16], [-0.66, 0.24, 0.15], [0.05, -0.7, 0.14]]) { const d = Math.hypot(a - cx, b - cy) / r; if (d < 1) n -= 1.2; else if (d < 1.2 && a > cx) n += 0.6; }
        return n;
      }, { glows: true });
      p.box(159, 8, 2, 34, MAHOGANY, 2.6).box(143, 24, 34, 2, MAHOGANY, 2.6);
      // It falls on the floor in four pieces.
      p.fill([134, 104, 158, 104, 157, 114, 129, 114], BONE, 0, { holes: () => true });
      for (const pts of [[138, 101, 158, 101, 157.4, 108, 133, 108], [162, 101, 182, 101, 187, 108, 162.6, 108], [131, 110, 157.2, 110, 156.4, 119, 124, 119], [162.8, 110, 189, 110, 196, 119, 163.6, 119]]) p.tone(pts, 1.7);
      // The hatch down, and the light from the landing.
      p.fill([8, 104, 12, 85, 46, 85, 52, 104], RAFTER, 4, { ink: true, edge: 1.2 }).fill([12, 102, 15, 87.5, 43.5, 87.5, 48, 102], STUFF.lamp, (_, __, ___, v) => 0.6 + v * 2.6, { glows: true });
      for (const x of [17, 38]) p.box(x, 74, 3, 29, WALNUT, (_, __, u) => 5.6 - u * 2.6, { ink: true }); for (const y of [79, 88.5, 97.5]) p.box(20, y, 18, 2.5, WALNUT, 4.6, { ink: true, edge: 1 });
      // Boxes of things that were only put up here for now.
      p.shadow(62, 104, 11, 2.6, 2); p.box(57, 64, 12, 9, WALNUT, 3, { ink: true, edge: 1 }).text('XMAS', 63.25, 69, STUFF.night, 0.6, { font: 'tiny' });
      p.box(54, 73, 16, 31, IRON, (_, __, u) => 4.4 - u * 1.8, { ink: true, edge: 1.2 }); for (const y of [76, 85.5, 95]) p.box(56, y, 12, 7, IRON, 3.6, { edge: 1.2, ink: true }).box(60, y + 2.5, 4, 1.5, BRASS, 5);
      trunk(p, false);
      // Paint. The color is called Hush.
      p.shadow(140, 104, 9, 2, 2); p.box(132.5, 91, 14, 13, STUFF.steel, (_, __, u) => 5.6 - u * 3, { ink: true }).oval(139.5, 91, 7, 1.6, GREENWARE, 4.6, { ink: true }).box(133, 95, 13, 6, BONE, (_, __, u) => 5.4 - u * 1.8).text('HUSH', 139.75, 98, GREENWARE, 2, { font: 'tiny' }).fill([134, 91, 136.4, 91.4, 136, 94, 135, 95], GREENWARE, 5, { soft: true }).line([133, 91, 135, 84, 139.5, 82, 144, 84, 146, 91], STUFF.steel, 6, 1, { soft: true });
      dollhouse(p);
      // A wardrobe, locked and humming.
      p.shadow(256, 105, 30, 3.6, 3).fall(280, 40, 5, 62, -1.3, 0, true);
      p.box(233, 40, 46, 64, WALNUT, (_, __, u) => 4.4 - u * 1.4, { ink: true, edge: 1.3, grain: (x, y) => (cloud(x / 2.4, y / 40, 71) > 0.64 ? -0.8 : 0) }).fill([230, 40, 231, 36, 246, 35, 256, 31, 266, 35, 281, 36, 282, 40], WALNUT, (_, __, u, v) => 5.8 - v * 2 - u * 0.8, { ink: true, edge: 1.2 }).oval(256, 35.6, 3, 1.8, BRASS, 4.6, { ink: true });
      for (const x of [235, 256.5]) for (const [y, h] of [[44, 28], [75, 23]]) p.box(x, y, 20, h, WALNUT, 2, { edge: -1.4 }).box(x + 2, y + 2, 16, h - 4, WALNUT, (_, __, u, v) => 4.2 - u * 0.8 - v * 0.6, { edge: 1.2, grain: (a, b) => { const r = Math.hypot((a / S - x - 10) / 1.2, (b / S - y - h / 2) / 2.4); return Math.round(r * 2) % 4 === 0 ? -0.9 : 0; } });
      for (const x of [253.5, 258]) p.ball(x, 73, 1.3, 1.6, BRASS, { ink: true }, 5); p.box(252.8, 77, 2, 3, BRASS, 4, { ink: true }); for (const x of [234, 273]) p.ball(x + 2, 104, 2.6, 1.6, WALNUT, { ink: true }, 3.6);
      // A dress form, about your size. Nobody in it.
      p.shadow(299, 104, 12, 2.4, 2.6); p.line([299, 86, 299, 100], WALNUT, 4.6, 3).line([299, 99, 291, 104], WALNUT, 4, 3).line([299, 99, 307, 104], WALNUT, 3.4, 3).ball(299, 58.6, 2.4, 2.4, WALNUT, { ink: true }, 4);
      p.fill([296.6, 61, 301.4, 61, 302, 64, 306.5, 66, 307, 71, 304.6, 76, 306.6, 84, 306, 87, 292, 87, 291.4, 84, 293.4, 76, 291, 71, 291.5, 66, 296, 64], CLOTH, (_, __, u, v) => 5.6 - Math.abs(u - 0.34) * 4 - v * 0.5, { soft: true, ink: true, edge: 1 }).line([299, 64, 299, 87], CLOTH, 2).line([292.6, 76.6, 305.4, 76.6], CLOTH, 2);
      p.line([296, 63, 294.4, 70, 295, 80], STUFF.gold, 5, 2, { soft: true }).line([302, 63, 304, 72], STUFF.gold, 5, 2); for (let y = 66; y < 80; y += 2) p.dot(294.6, y, STUFF.night, 1);
      // A cobweb. Somebody has labeled it.
      for (const [x, y] of [[40, 0], [31, 9], [18, 17], [0, 24]]) p.line([0, 0, x, y], BONE, 4);
      for (const r of [0.3, 0.55, 0.8]) p.line([40 * r, 0, 31 * r * 0.93, 9 * r * 0.93, 18 * r, 17 * r * 0.95, 0, 24 * r], BONE, 4.4, 1, { soft: true });
      p.line([12, 11, 13, 17], BONE, 4).box(5, 17, 17, 7.5, STUFF.paper, 4.6, { ink: true }).text('KEEP', 13.75, 20.75, STUFF.red, 2.4, { font: 'tiny' });
      p.lamp(160, 25, 70, '#b8c4ff', 0.6, 1, 1.6).lamp(160, 110, 62, '#b0c4ff', 0.62, 0.3, 1.5).lamp(28, 94, 50, '#ff9c48', 0.75, 1, 1.5).lamp(178, 82, 30, '#ffc860', 0.5, 1, 1);
      corners(p, 320, 0.6, '#070518');
    },
  }],
  objects: {
    trunk: (p) => trunk(p, true),
    ...Object.fromEntries(['jokeGlasses', 'tinsel', 'flowerpot', 'bikeBell', 'earmuffs', 'stringLights', 'houseRules', 'cowbell', 'checker', 'domino'].map((id) => [id, (p: Paint) => things[id](p, 100, 79)])),
  },
  live: (l, t) => {
    // Moonlight, in sheets, and everything that floats in it.
    l.beam(147, 14, 158, 12, 172, 112, 128, 112, '#8ea4ff', 0.07).beam(162, 12, 173, 14, 194, 112, 176, 112, '#8ea4ff', 0.06);
    dust(l, t, 128, 20, 66, 90, 26, '#dce4ff');
    // Somebody in the dollhouse goes from window to window.
    const at = Math.floor(t * 0.4) % 5;
    const [x, y, w, h] = [[163, 72, 6, 8], [196, 62, 6, 8], [175, 57, 5, 6], [163, 72, 6, 8], [0, 0, 0, 0]][at];
    if (w) { const u = (t * 0.4) % 1; l.box(x + u * (w - 1.5), y + h * 0.35, 1.5, h * 0.65, '#3a1a20').box(x + u * (w - 1.5), y + h * 0.2, 1, 1, '#3a1a20'); }
    l.glow(182, 76, 22, '#ffc050', 0.14 + 0.06 * drift(t * 3, 4));
    // The wardrobe hums, and its doors know the tune.
    if (Math.sin(t * 0.6) > 0.55) l.box(255.5, 44 + (Math.floor(t * 20) % 2) * 0.5, 0.5, 54, '#ffcf80', 0.16);
  },
};
