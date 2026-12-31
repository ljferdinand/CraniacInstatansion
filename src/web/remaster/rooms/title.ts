/** The title card. */
import { INK, type Pen, darker, drift } from '../brush.ts';
import { type Art, gravel, hills, moon, sky, trees } from './art.ts';

const car = (p: Pen, x: number, y: number, c: string) => {
  p.shadow(x + 25, y + 11, 30, 3, 0.8);
  p.shape([x + 9, y - 1, x + 15, y - 10, x + 18, y - 11, x + 34, y - 11, x + 38, y - 9, x + 42, y - 1], { fill: darker(c, 0.5), w: 0.9 }).box(x + 17, y - 9, 18, 7, { fill: '#ffcf8a', shade: '#a8603a', w: 0.6 });
  // Two heads, close together.
  p.oval(x + 22, y - 4.4, 2, 2.6, '#2a1430').oval(x + 27, y - 4.8, 2, 2.6, '#2a1430');
  p.shape([x, y + 8, x + 1, y + 1, x + 5, y - 1, x + 45, y - 1, x + 50, y + 1, x + 50, y + 8], { fill: c, shade: darker(c, 0.6), lit: '#ffd7a0', w: 1 }).box(x + 4, y + 6.4, 42, 2, { fill: '#cfd3e0', w: 0.4 });
  for (const d of [3, 44]) p.oval(x + d + 1, y + 3.2, 1.9, 1.7, { fill: '#ff6a50', w: 0.5 }).glow(x + d + 1, y + 3.2, 9, '#ff4a3a', 0.5);
  for (const d of [9, 40]) p.box(x + d - 3, y + 7, 7, 4, { fill: '#0f0b18', w: 0.4 });
};

export const title: Art = {
  air: 'outdoors',
  light: { tint: '#ffffff', rim: '#ffffff', from: 1 },
  layers: [{
    depth: 1,
    paint: (p) => {
      sky(p, 320, 118, 1.6);
      moon(p, 268, 26, 13);
      hills(p, 320, 112, '#3b2f6b', 26, 3);
      trees(p, 320, 116, 18, '#17153a', '#2b2a5e', 5);
      gravel(p, 320, 112);
      ([[14, '#8a3a4a'], [82, '#3f7f8a'], [150, '#b8793a'], [218, '#5c4a8c'], [280, '#8a3a4a']] as const).forEach(([x, c]) => car(p, x - 6, 120, c));
      p.box(0, 0, 320, 136, p.ramp(0, 0, 0, 30, 'rgba(8,5,25,0.55)', 'rgba(8,5,25,0)'));
    },
  }],
  live: (p, t) => {
    const on = drift(t * 7, 3) > 0.8 ? 0.45 : 1;
    p.glow(160, 28, 120, '#ff5a7a', 0.45 * on, 0.35);
    p.text('Drive-In', 161.4, 28, 45, '#1a0a24', { font: 'Oleo Script', ink: '#1a0a24', w: 2.6 });
    p.text('Drive-In', 160, 26, 45, on < 1 ? '#9a3a58' : '#ff5f86', { font: 'Oleo Script', ink: INK, w: 1.5 });
    p.text('Drive-In', 159.5, 25.4, 45, on < 1 ? '#c25a70' : p.ramp(0, -30, 0, 40, '#fff0dc', '#ffb0a8', '#ff6f8e'), { font: 'Oleo Script' });
    p.text('of the', 160, 50, 16, '#fff3dc', { font: 'Oleo Script', ink: INK, w: 1.2 });
    p.text('DAMNED', 162, 80.5, 58, '#200a24', { font: 'Creepster', ink: '#200a24', w: 2.4 }).text('DAMNED', 160, 78, 58, p.ramp(0, -40, 0, 40, '#ff9a6a', '#e0402f', '#8a1f3a'), { font: 'Creepster', ink: INK, w: 1.4 });
    p.text('REMASTERED', 160, 104.5, 8, '#8fe6df', { ink: INK, w: 1 });
  },
};
