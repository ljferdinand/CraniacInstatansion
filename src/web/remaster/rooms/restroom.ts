/** The restroom: 320 by 136, regrettably lit. */
import { type Pen, chance, drift, fade } from '../brush.ts';
import type { Art } from './art.ts';
import { tiles, wayOut } from './snackbar.ts';

const stall = (p: Pen, x: number, words: () => void) => {
  p.box(x, 26, 62, 62, { fill: p.ramp(x, 26, x + 62, 88, '#6b6fb4', '#4d5098', '#363a77'), w: 1.1, shade: '#2a2c60', lit: '#9ba2de' });
  p.wash(x + 1, 27, 60, 60, '#1d1f4a', 0.14, 5).box(x + 50, 53, 4, 6.4, { fill: '#dfe3ec', shade: '#8a8fa9', w: 0.6 });
  words();
  p.box(x, 88, 62, 13.5, '#120e22');
};

export const restroom: Art = {
  air: 'restroom',
  light: { tint: '#dcecd8', rim: '#f2ffe0', from: -1, ground: 0.35 },
  layers: [{
    depth: 1,
    paint: (p) => {
      p.box(0, 0, 320, 92, p.ramp(0, 0, 0, 92, '#5c7d78', '#a9c2a8', '#8fae9c'));
      for (let y = 4; y < 92; y += 8) {
        p.line([0, y, 320, y], '#54746f', 0.4, { soft: false });
        for (let x = ((y >> 3) % 2) * 6; x < 320; x += 12) {
          p.line([x, y, x, y + 8], '#54746f', 0.4, { soft: false, wob: 0 });
          if ((x * 5 + y * 3) % 23 < 4) p.box(x + 0.6, y + 0.6, 10.8, 6.8, fade((x + y) % 5 ? '#d9e8c8' : '#4b6c6c', 0.4));
        }
      }
      p.wash(0, 0, 320, 92, '#2b4a4e', 0.12, 18).box(0, 38, 320, 5, { fill: '#3f7d63', shade: '#285347', w: 0.5 }).box(0, 85, 320, 7, { fill: '#3f7d63', shade: '#285347', w: 0.7 });
      // Damp, with ambitions.
      for (const [x, y, r] of [[52, 8, 13], [160, 4, 17], [314, 70, 14]]) p.oval(x, y, r, r * 0.5, fade('#5c6b3c', 0.3)).oval(x + 2, y, r * 0.6, r * 0.3, fade('#3d4a2c', 0.3));
      p.line([158, 0, 158, 14, 164, 30, 162, 52, 166, 78], '#3c5a56', 0.5);
      tiles(p, 92, '#c9d2c0', '#7f9a90', '#4c6662', 20);
      p.oval(114, 119, 17, 3.8, { fill: 'rgba(120,190,200,0.75)', ink: '#456f78', w: 0.5, lit: 'rgba(230,255,250,0.8)' }).line([106, 118.4, 116, 118], '#ffffff', 0.5);
      p.line([228, 126, 234, 121, 240, 122], '#f7f1e6', 1.4).line([240, 122, 246, 126], '#f7f1e6', 1.2);
      wayOut(p, 8, 31, '#3f6d78');
      // A mirror that has given up being one, and the sink under it.
      p.box(64, 21, 40, 35, { fill: '#4a5272', w: 1 }).box(66.5, 23.5, 35, 30, { fill: p.ramp(66, 23, 101, 54, '#3f6d78', '#8fc7bf', '#d6efd8'), w: 0.6 }).line([72, 50, 88, 25], 'rgba(255,255,255,0.7)', 1.8, { soft: false }).line([79, 52, 95, 27], 'rgba(255,255,255,0.45)', 0.8, { soft: false });
      p.line([101, 30, 94, 34, 90, 42, 96, 45], '#33484f', 0.5, { soft: false }).line([94, 34, 101, 38], '#33484f', 0.4, { soft: false }).text('smile!', 84, 49.6, 6, '#c8453d', { font: 'Mali', turn: -0.1 });
      p.shadow(84, 101, 18, 3, 0.4).box(79, 74, 8, 26, { fill: '#d8dcd8', shade: '#93a09f', w: 0.8 });
      p.shape([59, 67, 109, 67, 105, 77, 63, 77], { fill: '#f6f6ee', shade: '#a3b1b0', lit: '#ffffff', w: 1.1 }).oval(84, 69, 17, 1.7, { fill: '#7d8f92', w: 0.5 });
      p.line([84, 67.5, 84, 61, 78, 60.4, 77.6, 63.4], '#120d1d', 2.8).line([84, 67.5, 84, 61, 78, 60.4, 77.6, 63.4], '#d6dbe6', 1.6).oval(91, 64.8, 1.8, 1.4, { fill: '#c8453d', w: 0.5 }).line([66, 70, 65, 75], '#a8794e', 0.7);
      // It hasn't dried anything since spring.
      p.box(124, 44, 26, 18, { fill: '#eceee6', shade: '#98a5a4', lit: '#ffffff', w: 1 }).oval(136, 52, 4, 4, { fill: '#c8453d', shade: '#7c2341', w: 0.6 }).box(133, 61, 9, 4, { fill: '#3b4255', w: 0.7 }).text('PRESS. WAIT. WIPE ON PANTS.', 137, 58.6, 2.4, '#2a3a5a', { squeeze: 23 });
      p.box(166, 17, 146, 8, { fill: '#4a4f86', shade: '#2a2c60', w: 0.9 });
      for (const x of [167, 236, 307]) p.box(x, 25, 6, 77, { fill: '#575ca0', shade: '#30346c', w: 0.8 });
      const ink = '#e4e6ff';
      stall(p, 174, () => {
        p.text('WRAP UR', 199, 36, 6.6, ink, { font: 'Mali', turn: -0.05 }).text('MUMMY', 199, 45, 8, ink, { font: 'Mali', turn: 0.03 }).line([184, 50.6, 214, 49.6], ink, 0.5);
        p.text('call yr mom', 203, 77, 3.8, '#aab0ea', { font: 'Mali', turn: 0.08 }).oval(184, 73, 2.4, 2.4, { fill: null, ink: '#aab0ea', w: 0.4 }).oval(183.2, 72.4, 0.3, 0.3, '#aab0ea').oval(185, 72.4, 0.3, 0.3, '#aab0ea');
      });
      stall(p, 243, () => {
        p.shape([253, 44, 296, 43, 296.6, 60, 253.4, 61], { fill: '#f7dc7a', shade: '#c99a4e', w: 0.9, wob: 0.4 }).text('NOPE', 275, 52.4, 11, '#2a1c2b', { turn: -0.02 });
        for (const [x, y] of [[254.6, 45.4], [295, 44.6]]) p.box(x - 3, y - 1, 6, 2.2, fade('#e9ecf4', 0.75));
        // Boards, for good measure.
        p.shape([244, 72, 304, 66, 304.6, 70.4, 244.4, 76.4], { fill: '#a8794e', shade: '#6d4638', w: 0.8 });
        for (const x of [247, 301]) p.oval(x, x === 247 ? 73.8 : 68.4, 0.6, 0.6, '#2a1c2b');
      });
      const roll = chance(3);
      for (let i = 0; i < 40; i++) p.oval(roll() * 320, roll() * 90, 0.5, 0.9 + roll(), fade('#33484f', 0.3));
      p.box(96, 0, 58, 3.6, { fill: '#f4ffe6', w: 0.6 }).glow(125, 3, 120, '#e4ffd2', 0.22, 0.8);
    },
  }],
  live: (p, t) => {
    // One tap, one drop, all night.
    const u = (t * 0.7) % 1;
    if (u < 0.3) p.oval(77.6, 63.6 + u * 1.2, 0.5, 0.7, '#cfeef2');
    else if (u < 0.42) p.oval(77.6, 64 + ((u - 0.3) / 0.12) ** 2 * 5, 0.45, 0.8, '#cfeef2');
    const bad = drift(t * 13, 7) > 0.55 || drift(t * 0.8, 2) > 0.7;
    if (bad) { p.g.fillStyle = 'rgba(12,28,38,0.24)'; p.g.fillRect(0, 0, 320, 136); } else p.glow(125, 4, 70, '#e4ffd2', 0.12);
  },
};
