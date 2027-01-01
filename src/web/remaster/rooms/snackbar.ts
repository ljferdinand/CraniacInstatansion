/** The snack bar: 320 by 136, and warmer than anything it sells. */
import { type Pen, chance, darker, drift, fade } from '../brush.ts';
import type { Art } from './art.ts';
import { type Food, food } from './things.ts';

/** A floor of tiles that runs away from us, toward a point above the middle. */
export function tiles(p: Pen, ground: number, light: string, dark: string, grout: string, cell = 22): void {
  p.box(0, ground, 320, 136 - ground, light);
  const rows = [0, 5, 11.5, 20, 31, 46].map((y) => ground + y);
  const at = (x: number, y: number) => 160 + (x - 160) * (0.74 + ((y - ground) / 48) * 0.5);
  for (let r = 0; r < rows.length - 1; r++) {
    for (let i = -4; i < 20; i++) {
      const [x1, x2, y1, y2] = [i * cell, (i + 1) * cell, rows[r], rows[r + 1]];
      if ((i + r) % 2) p.shape([at(x1, y1), y1, at(x2, y1), y1, at(x2, y2), y2, at(x1, y2), y2], { fill: dark, ink: null, wob: 0 });
    }
    p.line([0, rows[r], 320, rows[r]], grout, 0.35, { soft: false });
  }
  for (let i = -4; i < 20; i++) p.line([at(i * cell, ground), ground, at(i * cell, 136), 136], grout, 0.35, { soft: false, wob: 0 });
  p.wash(0, ground, 320, 136 - ground, '#1a0f28', 0.12, 16).dabs(0, ground, 320, 136 - ground, 90, ['#1a0f28', '#fff2d0'], [3, 0.8], 0.16);
}

/** The way back to the lot, with the night standing in it. */
export function wayOut(p: Pen, x: number, y: number, frame: string, words = 'OUT'): void {
  p.box(x, y, 40, 104 - y, { fill: frame, shade: darker(frame), w: 1.1 }).box(x + 4, y + 4, 32, 100 - y, { fill: p.ramp(0, y, 0, 104, '#101a4a', '#2c2f72', '#5b3f86', '#33284d'), w: 0.8 });
  p.within([x + 4, y + 4, x + 36, y + 4, x + 36, 104, x + 4, 104], () => {
    for (const [dx, dy, r] of [[10, 9, 0.5], [21, 16, 0.4], [29, 8, 0.55], [14, 27, 0.35], [31, 24, 0.4]]) p.oval(x + dx, y + dy, r, r, '#fff0cc');
    p.shape([x, 86, x + 8, 81, x + 15, 84, x + 24, 79, x + 32, 83, x + 40, 80, x + 40, 104, x, 104], { fill: '#141331', ink: null, soft: true }).box(x, 90, 40, 14, '#33284d').dabs(x + 4, 90, 32, 13, 24, ['#6d6190', '#1f1936'], [1.6, 0.6]);
  });
  p.box(x + 7, y - 10.5, 26, 8.4, { fill: '#2b1e44', w: 0.8 }).text(words, x + 20, y - 6, 6.6, '#ffcf70').glow(x + 20, y - 6, 16, '#ff9a4a', 0.3);
}

export const snackBar: Art = {
  air: 'snackBar',
  light: { tint: '#fff2dc', rim: '#fff0c0', from: 1, ground: 0.4 },
  layers: [{
    depth: 1,
    paint: (p) => {
      p.box(0, 0, 320, 92, p.ramp(0, 0, 0, 90, '#6d3a34', '#a8583f', '#c77a4c'));
      for (let x = 0; x < 320; x += 15) p.line([x, 8, x, 86], '#6a3338', 0.6, { soft: false }).line([x + 0.9, 8, x + 0.9, 86], '#e09a62', 0.4, { soft: false });
      p.wash(0, 8, 320, 80, '#f0b06a', 0.12, 18).wash(0, 8, 320, 80, '#3a1b30', 0.1, 14);
      for (let i = 0, roll = chance(8); i < 26; i++) p.oval(roll() * 320, 14 + roll() * 66, 0.9 + roll(), 1.4 + roll(), fade('#5a2a30', 0.35));
      // A ceiling with tubes in it, and a strip of paper that has caught its share of flies.
      p.box(0, -2, 320, 12, { fill: '#3a2338', w: 0.9 });
      for (const x of [58, 196]) p.box(x, 6, 74, 4, { fill: '#fffbe6', w: 0.7 }).glow(x + 37, 10, 70, '#fff0c0', 0.36, 0.6);
      p.line([152, 10, 153, 30], '#d9a04c', 1.6).dabs(151.5, 14, 2.4, 15, 9, '#1a1222', [0.9, 0.7], 1);
      p.box(0, 83, 320, 6, { fill: '#efe5d2', shade: '#b4a5ae', w: 0.8 });
      tiles(p, 89, '#f1e3cd', '#c2433f', '#7a4a52');
      p.g.fillStyle = p.ramp(0, 89, 0, 100, 'rgba(35,15,40,0.55)', 'rgba(35,15,40,0)');
      p.g.fillRect(0, 89, 320, 11);
      wayOut(p, 8, 31, '#8a4a3c');
      // A poster for paper, starring a roll of it.
      p.shape([57, 24, 111, 23.4, 111.6, 64, 57.4, 64.4], { fill: p.ramp(0, 24, 0, 64, '#5fb0b8', '#cfe8d2', '#fff3cf'), w: 1, wob: 0.4 }).text('New! 2-Ply', 84, 31, 9, '#b8303a', { font: 'Oleo Script', ink: '#fffaf0', w: 0.7 });
      p.oval(84, 49, 10, 10, { fill: '#fffdf6', shade: '#c9bfd0', w: 0.9 }).oval(84, 49, 3.4, 3.4, { fill: '#a98a6a', w: 0.6 }).shape([91, 49, 99, 50, 100, 60, 97, 59, 94, 60, 92, 56], { fill: '#fffdf6', shade: '#c9bfd0', w: 0.7 });
      p.line([78, 44, 79.4, 43], '#2a1c2b', 0.8).line([88, 43, 89.6, 44], '#2a1c2b', 0.8).text('for the long show', 84, 61, 4.2, '#2a3a6d', { font: 'Mali' });
      for (const x of [59, 109]) p.oval(x, 26, 0.8, 0.8, { fill: '#d9483f', w: 0.3 });
      // The menu.
      p.box(136, 13, 88, 20.5, { fill: '#241a36', ink: '#e8b85a', w: 1.2 }).text('HOT DOGS', 164, 18.6, 6.2, '#ffcf70', { squeeze: 46 }).text('30', 212, 18.6, 6, '#ff8a6a').text('WARM ICE', 164, 27.4, 6.2, '#bfe8ea', { squeeze: 46 }).text('45', 212, 27.4, 6, '#ff8a6a');
      p.line([190, 18.8, 204, 18.8], '#7d6a8c', 0.4, { soft: false }).line([190, 27.6, 204, 27.6], '#7d6a8c', 0.4, { soft: false });
      // Paper cones for a machine that died.
      p.shadow(133, 74, 14, 2, 0.4);
      p.box(121.5, 44, 23, 29, { fill: '#8fcfd6', shade: '#4f8fa4', lit: '#dff5ec', w: 1 }).box(124.5, 47, 17, 8, { fill: '#e9f8fa', w: 0.6 }).text('Sno', 133, 51.4, 6.6, '#c8453d', { font: 'Oleo Script' });
      for (let k = 0; k < 5; k++) p.shape([128, 57 + k * 2.9, 138, 57 + k * 2.9, 133.8, 67 + k * 2, 132.2, 67 + k * 2], { fill: '#fdf6e6', shade: '#d2bfbd', w: 0.5 });
      // The counter, and behind it the reason for the smell.
      p.shadow(176, 105, 66, 4, 0.6);
      p.box(121, 78, 110, 26, { fill: p.ramp(0, 78, 0, 104, '#d2504a', '#a83547', '#6d2440'), w: 1.1 });
      for (let x = 128; x < 230; x += 11) p.line([x, 80, x, 103], '#6d2440', 0.6, { soft: false }).line([x + 0.9, 80, x + 0.9, 103], '#f08a74', 0.4, { soft: false });
      p.shape([116, 72, 236, 72, 239, 78, 113, 78], { fill: '#f3f0ea', shade: '#a5a1bb', lit: '#ffffff', w: 1.1, by: [0, 2] });
      p.box(182, 65, 8, 7, { fill: '#c8453d', shade: '#7c2341', w: 0.6 }).box(191.5, 65.6, 5, 6.4, { fill: '#e8b85a', shade: '#a8703a', w: 0.6 }).line([193.8, 65, 193.8, 62], '#e8b85a', 1.1);
      popcorn(p);
      // Where they keep everything they've run out of.
      p.shadow(280, 104, 30, 3.5, 0.6);
      p.box(255, 39, 50, 65, { fill: p.ramp(255, 0, 305, 0, '#aeb9c9', '#8d99b3', '#5d6688'), w: 1.1 });
      for (const x of [258, 281]) p.box(x, 43, 21, 57, { fill: '#93a0ba', shade: '#5d6688', lit: '#d8e0ea', w: 0.8 });
      p.text('SUP', 268.5, 53, 7.2, '#2a2c4a').text('PLY', 291.5, 53, 7.2, '#2a2c4a').box(276, 70, 1.8, 7, { fill: '#e8c870', w: 0.5 }).box(282.4, 70, 1.8, 7, { fill: '#e8c870', w: 0.5 });
      p.glow(206, 60, 40, '#ffd47a', 0.3);
    },
  }],
  objects: {
    cabinet: (p) => {
      p.box(257, 41, 46, 61, { fill: '#241a33', w: 1 });
      p.box(258, 63, 44, 2.6, { fill: '#7d88a8', shade: '#4a5272', w: 0.5 }).box(258, 85, 44, 2.6, { fill: '#7d88a8', shade: '#4a5272', w: 0.5 });
      p.box(286, 75, 11, 10, { fill: '#a8794e', shade: '#6d4638', w: 0.7 }).oval(265, 98, 5, 3, { fill: '#c9bfd0', w: 0.5 }).line([290, 57, 296, 62.6], '#c9bfd0', 0.5);
      for (const s of [-1, 1]) p.shape(s < 0 ? [257, 41, 247, 37, 247, 105, 257, 102] : [303, 41, 313, 37, 313, 105, 303, 102], { fill: '#93a0ba', shade: '#5d6688', lit: '#d8e0ea', w: 1 });
    },
    ...Object.fromEntries((['pickles', 'sardines', 'marshmallows', 'licorice'] as Food[]).map((id) => [id, (p: Pen) => food(p, id, 278, 63.2)])),
  },
  live: (p, t) => {
    // It never stops.
    p.within([203, 45, 225, 45, 225, 62, 203, 62], () => {
      for (let i = 0; i < 9; i++) {
        const u = (t * (0.9 + (i % 3) * 0.2) + i * 0.37) % 1;
        p.oval(206 + ((i * 47) % 17) + Math.sin(i) * u * 3, 60 - 4 * u * (1 - u) * (9 + (i % 4) * 2.5), 1.3, 1.2, { fill: '#fff6da', shade: '#e2b765', w: 0.35 });
      }
    });
    p.glow(214, 52, 24, '#ffcf70', 0.24 + 0.05 * drift(t * 7, 3));
    if (drift(t * 11, 9) > 0.8) { p.g.fillStyle = 'rgba(30,15,45,0.10)'; p.g.fillRect(0, 0, 320, 136); }
  },
};

function popcorn(p: Pen): void {
  p.box(200, 35, 28, 37, { fill: '#c8453d', shade: '#7c2341', lit: '#ff9a7a', w: 1 }).text('Pop!', 214, 40, 7.4, '#fff3cf', { font: 'Oleo Script' });
  p.box(203, 45, 22, 17, { fill: p.ramp(0, 45, 0, 62, '#fff2c4', '#ffd98a'), w: 0.7 });
  const roll = chance(12);
  for (let i = 0; i < 46; i++) p.oval(204.5 + roll() * 19, 56 + roll() * 5.4, 1.4, 1.2, { fill: roll() > 0.4 ? '#fff6da' : '#f9df92', shade: '#e2b765', w: 0.3 });
  p.line([205, 47, 205, 60], '#ffffff', 0.6).box(202, 64.6, 24, 5.4, { fill: '#93304a', w: 0.5 });
}
