/** Inside the film: 320 by 136, in black and white, with weather on the negative. */
import { type Pen, chance, drift, fade } from '../brush.ts';
import type { Art } from './art.ts';

const g = (v: number) => `#${Math.round(v * 255).toString(16).padStart(2, '0').repeat(3)}`;

const column = (p: Pen, x: number) => {
  p.shadow(x + 14, 101, 26, 4.5, 0.6);
  p.box(x, -2, 28, 100, { fill: p.ramp(x, 0, x + 28, 0, g(0.86), g(0.62), g(0.26)), ink: g(0.04), w: 1.2 });
  for (let k = 5; k < 27; k += 5.4) p.line([x + k, 13, x + k, 92], g(0.3), 0.7, { soft: false }).line([x + k + 1, 13, x + k + 1, 92], fade(g(1), 0.35), 0.4, { soft: false });
  for (const [y, h] of [[2, 10], [91, 10]]) p.shape([x - 4, y, x + 32, y, x + 31, y + h, x - 3, y + h], { fill: g(0.8), shade: g(0.42), lit: g(1), ink: g(0.04), w: 1.1 });
  for (let k = 0; k < 6; k++) p.shape([x - 2 + k * 5.7, 10, x + 0.8 + k * 5.7, 4, x + 3.6 + k * 5.7, 10], { fill: g(0.5), ink: g(0.15), w: 0.4 });
};

const signs = (p: Pen) => {
  p.box(91, 13, 146, 34, { fill: p.ramp(91, 13, 237, 47, g(0.72), g(0.55)), shade: g(0.32), lit: g(0.92), ink: g(0.06), w: 1.1 }).dabs(92, 14, 144, 32, 60, [g(0.4), g(0.85)], [2.4, 1], 0.35);
  const c = g(0.1);
  p.line([100, 27, 108, 21, 118, 27, 109, 32, 100, 27], c, 1.1).oval(109, 26.6, 2.8, 2.8, c).line([109, 32, 111, 39, 116, 41], c, 1).line([105, 32, 103, 38], c, 0.9);
  p.shape([132, 34, 134, 26, 139, 22, 142, 18, 146, 18, 148, 21, 145, 22, 146, 29, 142, 35, 130, 38], { fill: c, ink: null }).line([139, 35, 139, 41, 142, 41], c, 0.9).line([143, 34, 143, 41, 146, 41], c, 0.9);
  p.oval(166, 29, 8, 8, { fill: g(0.88), ink: c, w: 1 }).line([169, 24.6, 163.6, 25, 163.6, 29, 168.6, 29.6, 168, 33.6, 162.6, 33.4], c, 1).line([166, 22.6, 166, 35.4], c, 0.8);
  p.oval(195, 29, 8.4, 8.4, { fill: c, ink: null });
  for (let k = 0; k < 5; k++) p.oval(195 + Math.cos(k * 1.257 - 1.5) * 4.8, 29 + Math.sin(k * 1.257 - 1.5) * 4.8, 1.8, 1.8, g(0.72));
  for (const y of [23, 29, 35]) p.line([211, y, 214.6, y - 2.6, 218.2, y, 221.8, y - 2.6, 225.4, y, 229, y - 2.6], c, 1, { soft: false });
};

const coffin = (p: Pen) => {
  p.shadow(162, 104, 66, 5, 0.75);
  p.shape([106, 73, 218, 73, 222, 104, 102, 104], { fill: p.ramp(0, 73, 0, 104, g(0.8), g(0.5), g(0.3)), ink: g(0.04), w: 1.3 });
  p.shape([111, 75, 213, 75, 215, 84, 109, 84], { fill: g(0.07), ink: g(0.04), w: 0.8 }).line([104, 87, 220, 87], g(0.16), 1, { soft: false });
  for (let x = 113; x < 212; x += 13) p.box(x, 90, 8, 10, { fill: g(0.72), shade: g(0.3), ink: g(0.1), w: 0.7 }).oval(x + 4, 94, 1.7, 2, g(0.2)).line([x + 4, 96, x + 4, 99], g(0.2), 0.7);
};

export const tomb: Art = {
  air: 'tomb',
  light: { tint: '#ffffff', rim: '#ffffff', from: 1, ground: 0.6, gray: true },
  layers: [{
    depth: 1,
    paint: (p) => {
      p.box(0, 0, 320, 92, p.ramp(0, 0, 0, 92, g(0.1), g(0.34), g(0.46)));
      const roll = chance(23);
      for (let y = 0, r = 0; y < 91; y += 14, r++) for (let x = (r % 2) * -24; x < 320; x += 48) {
        const v = 0.27 + roll() * 0.17 + y / 700;
        p.box(x + 0.6, y + 0.6, 46.6, 12.6, { fill: g(v), shade: g(v * 0.55), lit: g(v * 1.45), ink: g(0.05), w: 0.7, by: [1, 1], wob: 0.5 });
        if (roll() > 0.72) p.line([x + 8 + roll() * 20, y + 1, x + 14 + roll() * 16, y + 6, x + 10 + roll() * 20, y + 12], g(0.1), 0.5);
      }
      p.box(0, 0, 320, 92, p.ramp(0, 0, 0, 60, 'rgba(0,0,0,0.65)', 'rgba(0,0,0,0)'));
      p.box(0, 90, 320, 46, p.ramp(0, 90, 0, 136, g(0.34), g(0.6), g(0.34))).box(0, 88.6, 320, 2.4, g(0.05)).wash(0, 91, 320, 45, g(0.15), 0.2, 14).dabs(0, 92, 320, 44, 320, [g(0.8), g(0.22), g(0.7)], [2.6, 0.6], 0.5);
      column(p, 56);
      column(p, 244);
      signs(p);
      p.shape([34, 47, 46, 47, 43, 66, 37, 66], { fill: g(0.3), shade: g(0.14), lit: g(0.7), ink: g(0.04), w: 1 }).box(37.6, 66, 5, 6, { fill: g(0.2), ink: g(0.04), w: 0.7 });
      coffin(p);
      // Where the camera is: a bright gap, and an audience beyond it.
      p.shape([284, 22, 322, 18, 322, 102, 284, 100], { fill: g(0.04), ink: g(0.02), w: 1.2 }).shape([288, 27, 322, 23, 322, 98, 288, 96], { fill: p.ramp(0, 25, 0, 98, g(0.95), g(1), g(0.75)), ink: null });
      for (const [x, y, s] of [[293, 80, 1], [303, 84, 1.2], [314, 79, 1.1], [298, 91, 1.4], [311, 93, 1.4]]) p.oval(x, y, 3 * s, 3.6 * s, g(0.05)).blob([x - 6 * s, y + 14, x - 5 * s, y + 5 * s, x, y + 3.4 * s, x + 5 * s, y + 5 * s, x + 6 * s, y + 14], { fill: g(0.05), ink: null });
      p.glow(304, 60, 60, '#ffffff', 0.35).glow(296, 104, 60, '#ffffff', 0.35, 0.22);
    },
  }],
  objects: {
    sarcophagus: (p) => {
      p.shape([106, 59, 218, 59, 223, 73, 101, 73], { fill: p.ramp(0, 59, 0, 73, g(0.95), g(0.62)), shade: g(0.3), lit: g(1), ink: g(0.04), w: 1.3 }).shape([101, 73, 223, 73, 222, 78, 102, 78], { fill: g(0.42), ink: g(0.04), w: 1 });
      p.blob([116, 66, 122, 61, 132, 62, 140, 63, 206, 63, 208, 69, 140, 70, 130, 71, 120, 71], { fill: g(0.8), shade: g(0.45), ink: g(0.08), w: 0.8 }).oval(124, 66, 4.6, 3.4, { fill: g(0.9), ink: g(0.08), w: 0.7 }).line([122, 65, 124, 65], g(0.08), 0.7).line([122, 67.4, 124, 67.4], g(0.08), 0.7);
      for (let x = 146; x < 204; x += 8) p.line([x, 63.4, x - 1, 69.6], g(0.25), 0.8, { soft: false });
    },
  },
  live: (p, t) => {
    const f = drift(t * 11, 1);
    p.blob([36, 47, 34.6, 40, 37, 34 + f, 39.4, 24 + f * 3, 42, 33 - f, 45, 39, 44, 47], { fill: g(0.98), ink: g(0.3), w: 0.5 }).blob([38, 47, 37.6, 41, 39.8, 34 + f * 2, 42, 41, 41.6, 47], { fill: g(0.75), ink: null });
    p.glow(40, 38, 58 + f * 5, '#ffffff', 0.4).glow(40, 38, 20, '#ffffff', 0.5);
  },
  over: (p, t) => {
    // Twenty-four times a second, whether anybody is watching or not.
    const n = Math.floor(t * 12);
    const roll = chance(n * 77 + 3);
    p.g.fillStyle = `rgba(${roll() > 0.5 ? '255,255,255' : '0,0,0'},${0.05 * roll()})`;
    p.g.fillRect(0, 0, 320, 136);
    if (roll() > 0.4) { const x = 40 + Math.floor(n / 9) * 53 % 260; p.line([x, 0, x + roll(), 136], 'rgba(255,255,255,0.4)', 0.3, { soft: false }); }
    for (let i = 0; i < 4; i++) p.oval(roll() * 320, roll() * 136, 0.4 + roll(), 0.4 + roll() * 0.6, roll() > 0.4 ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.7)');
    if (roll() > 0.93) p.line([roll() * 300, roll() * 130, roll() * 40 + 140, roll() * 130, roll() * 300, roll() * 130], 'rgba(0,0,0,0.6)', 0.4);
    const edge = p.g.createRadialGradient(160, 68, 90, 160, 68, 185);
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(1, 'rgba(0,0,0,0.75)');
    p.g.fillStyle = edge;
    p.g.fillRect(0, 0, 320, 136);
  },
};
