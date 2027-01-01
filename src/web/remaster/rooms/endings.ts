/** Places that only exist once a night has gone wrong. */
import { INK, type Pen, chance, darker, drift, fade, jitter } from '../brush.ts';
import type { Art, Light } from './art.ts';
import { lot } from './lot.ts';

const full = (p: Pen, c: string) => p.box(-4, -4, 328, 144, c);
const plain = (color: string, light: Light): Art => ({ light, layers: [{ depth: 1, paint: (p) => void full(p, color) }] });
const DIM: Light = { tint: '#8d8ab8', rim: '#6a78c8', from: -1, ground: 0.3 };

export const dark = plain('#050309', { ...DIM, tint: '#5a5878' });
export const white: Art = { ...plain('#fffdf6', { tint: '#ffffff', rim: '#ffffff', from: 1 }), noShadows: true };

// ---- Eyes ----

const eye = (p: Pen, x: number, y: number, s: number, t: number, id: number) => {
  if (Math.sin(t * (0.8 + (id % 5) * 0.2) + id * 3) > 0.96) return;
  for (const d of [-1, 1]) p.oval(x + d * 2.7 * s, y, 1.7 * s, 2.1 * s, '#f3dc6a').oval(x + d * 2.7 * s + Math.sin(t * 0.5 + id) * 0.4 * s, y, 0.55 * s, 1.5 * s, '#120d1d');
  p.glow(x, y, 9 * s, '#ffe06a', 0.22);
};
export const eyes: Art = {
  light: DIM,
  layers: [{ depth: 1, paint: (p) => {
    full(p, '#08050e');
    for (let k = 0; k < 7; k++) p.line([0, 14 + k * 19, 320, 12 + k * 19], '#130c1a', 2.4, { soft: false });
  } }],
  objects: { moreEyes: () => undefined },
  live: (p, t, on) => {
    eye(p, 158, 66, 2.6, t, 0);
    const count = [0, 7, 22, 64][on.moreEyes ?? 0];
    for (let i = 0; i < count; i++) eye(p, 12 + ((i * 134) % 296), 10 + ((i * 41) % 118), 0.8 + (i % 4) * 0.35 + (count > 60 ? 0.3 : 0), t, i + 1);
  },
};

// ---- The ride home, seen in the mirror ----

/** Only shapes: any three kids could be sitting there. */
const rider = (p: Pen, x: number, tilt: number, tall = 0) => {
  p.blob([x - 17, 52, x - 15, 41, x - 6, 37.5, x + 6, 37.5, x + 15, 41, x + 17, 52], { fill: '#120c22', ink: '#6d4a86', w: 0.6 }).oval(x + tilt * 2, 29 - tall, 8, 10, { fill: '#120c22', ink: '#6d4a86', w: 0.6 }, tilt * 0.12);
  for (const d of [-1, 1]) p.oval(x + tilt * 2 + d * 3.2, 28 - tall, 1.4, 1, '#d9cfea').oval(x + tilt * 2 + d * 3.2, 28 - tall, 0.6, 0.8, '#120c22');
};
export const ride: Art = {
  air: 'car',
  light: DIM,
  layers: [{ depth: 1, paint: (p) => {
    p.box(0, 0, 320, 92, p.ramp(0, 0, 0, 78, '#080b22', '#141c4c', '#3b2f6b'));
    for (let i = 0, roll = chance(4); i < 60; i++) p.oval(roll() * 320, roll() * 56, 0.3 + roll() * 0.3, 0.3, 'rgba(255,240,210,0.8)');
    p.blob([0, 90, 0, 68, 40, 62, 90, 66, 140, 63, 200, 67, 260, 61, 320, 66, 320, 90], { fill: '#0d0b22', ink: null });
    p.shape([152, 66, 168, 66, 246, 96, 74, 96], { fill: '#1c1834', ink: null });
    // Posts, a dashboard and somebody else's steering wheel.
    p.shape([0, 0, 18, 0, 8, 96, 0, 96], { fill: '#0c0816', w: 1 }).shape([320, 0, 302, 0, 312, 96, 320, 96], { fill: '#0c0816', w: 1 }).box(0, -2, 320, 13, { fill: '#100b1c', w: 1 });
    p.shape([0, 92, 80, 86, 240, 86, 320, 92, 320, 138, 0, 138], { fill: p.ramp(0, 86, 0, 136, '#5c2338', '#170b18'), w: 1.4, lit: '#a84a52' });
    for (const x of [168, 200]) p.oval(x, 106, 10, 10, { fill: '#170f24', ink: '#8a90ac', w: 1.2 }).line([x, 106, x + 5, 100], '#ff6a50', 0.9).glow(x, 106, 13, '#7affc8', 0.22);
    p.box(224, 98, 48, 15, { fill: '#241630', w: 0.9 }).box(228, 101, 26, 6, { fill: '#ffcf80', w: 0.6 }).line([238, 101, 238, 107], '#c8453d', 0.8);
    p.oval(88, 128, 44, 36, { fill: null, ink: INK, w: 6.4 }).oval(88, 128, 44, 36, { fill: null, ink: '#4a3f63', w: 4 }).shape([48, 122, 128, 122, 122, 131, 54, 131], { fill: '#4a3f63', shade: '#282040', w: 1 }).oval(88, 126, 9, 7, { fill: '#6d6190', w: 0.9 });
    p.line([160, 8, 160, 16], INK, 3);
    p.shape([62, 14, 258, 14, 262, 20, 258, 53, 62, 53, 58, 20], { fill: '#8a90ac', shade: '#454b63', lit: '#e6eaf4', w: 1.3 }).shape([66, 17.5, 254, 17.5, 257, 21, 254, 50, 66, 50, 63, 21], { fill: p.ramp(0, 17, 0, 50, '#141c4c', '#4a2f5c', '#7c2c46'), w: 0.8 });
  } }],
  objects: { mirrorGlass: (p, state) => {
    p.within([66, 17.5, 254, 17.5, 257, 21, 254, 50, 66, 50, 63, 21], () => {
      p.box(60, 43, 200, 10, '#5c2338');
      rider(p, 98, 0.6);
      rider(p, 141, -0.3, 1);
      rider(p, 184, 0.2);
      if (state < 2) return;
      // And then again.
      p.blob([209, 52, 210, 40, 217, 36.6, 231, 36.6, 238, 40, 239, 52], { fill: '#a5a0b4', shade: '#5c5674', w: 0.9 }).oval(224, 27, 8.6, 10.6, { fill: '#c9c4d2', shade: '#6d6684', w: 0.9 });
      for (let y = 19; y < 50; y += 3.6) p.line([213, y, 224, y + 1.6, 236, y - 0.6], '#6d6684', 0.6);
      for (const d of [-1, 1]) p.oval(224 + d * 3.2, 26.4, 1.5, 1.8, '#120c1c').oval(224 + d * 3.2, 26.2, 0.4, 0.4, '#fff0cc');
      p.line([236, 40, 244, 46, 242, 50], '#c9c4d2', 1);
    });
  } },
  live: (p, t) => {
    for (let k = 0; k < 6; k++) {
      const u = ((k / 6 + t * 0.32) % 1) ** 2.4;
      p.box(160 - 0.5 - u * 3, 66 + u * 30, 1 + u * 6, 0.8 + u * 5, fade('#f0b04c', 0.25 + 0.6 * u));
    }
    // A lamp goes by.
    const u = (t * 0.22) % 1;
    p.g.fillStyle = `rgba(255,190,110,${0.16 * Math.max(0, Math.sin(u * Math.PI * 2)) ** 4})`;
    p.g.fillRect(0, 0, 320, 136);
  },
};

// ---- A bedroom shelf, weeks later ----

export const bedroom: Art = {
  air: 'house',
  light: DIM,
  layers: [{ depth: 1, paint: (p) => {
    p.box(0, 0, 320, 98, p.ramp(0, 0, 0, 98, '#141a42', '#27285e', '#1c1a44'));
    for (let x = 6; x < 320; x += 18) { p.box(x, 0, 8, 96, fade('#3b3f86', 0.28)); for (let y = 10; y < 96; y += 22) p.oval(x + 13, y + ((x / 18) % 2) * 11, 1.2, 1.2, fade('#8a7ac8', 0.35)); }
    p.box(0, 96, 320, 40, p.ramp(0, 96, 0, 136, '#3a2338', '#160d1e')).box(0, 93, 320, 4, { fill: '#2f2a5a', w: 0.8 });
    p.shape([24, 13, 92, 13, 92, 66, 24, 66], { fill: '#4a3f63', w: 1.2 }).box(28, 17, 60, 45, { fill: p.ramp(0, 17, 0, 62, '#0f1a4a', '#4a4390', '#a8567e'), w: 0.8 }).oval(74, 28, 6, 6, '#fdf0cf').glow(74, 28, 26, '#fff0cc', 0.4).line([58, 17, 58, 62], '#4a3f63', 2.4, { soft: false }).line([28, 40, 88, 40], '#4a3f63', 2.4, { soft: false });
    p.shape([18, 10, 34, 10, 28, 40, 20, 72, 14, 72], { fill: '#5c3f7a', shade: '#33244c', w: 1 }).shape([98, 10, 82, 10, 88, 40, 96, 72, 102, 72], { fill: '#5c3f7a', shade: '#33244c', w: 1 });
    p.shape([40, 97, 92, 97, 146, 134, 76, 134], { fill: fade('#a8b0f0', 0.16), ink: null });
    p.box(130, 57, 168, 5, { fill: '#8a5c4a', shade: '#4a2f38', lit: '#c98a68', w: 1 }).shape([142, 62, 148, 62, 148, 72], { fill: '#5c3a3a', w: 0.7 }).shape([286, 62, 280, 62, 280, 72], { fill: '#5c3a3a', w: 0.7 });
    for (const [x, h, c, w] of [[140, 24, '#8a3a4a', 8], [149, 20, '#3f7f8a', 7], [157, 27, '#3d6a4a', 9], [167, 22, '#a8603a', 7], [268, 25, '#5c4a8c', 8], [277, 20, '#8a6a3a', 9]] as const) p.box(x, 57 - h, w, h, { fill: c, shade: darker(c, 0.5), w: 0.8 }).line([x + 1.6, 57 - h + 4, x + w - 1.6, 57 - h + 4], fade('#fff0cc', 0.5), 0.6);
    p.box(178, 48, 12, 9, { fill: '#e8b85a', shade: '#9a6a3a', w: 0.7 }).oval(184, 45, 4, 4, { fill: '#c98a68', w: 0.7 });
    // It isn't plugged in. Look: there's the plug.
    p.line([218, 57, 214, 70, 219, 88, 208, 98, 205, 110], INK, 1.6).line([218, 57, 214, 70, 219, 88, 208, 98, 205, 110], '#454b63', 0.8).box(202, 110, 6, 5, { fill: '#454b63', w: 0.7 }).line([203.6, 115, 203.6, 118], '#e8b85a', 0.8).line([206.4, 115, 206.4, 118], '#e8b85a', 0.8);
    p.shape([202, 34, 205, 31, 233, 31, 236, 34, 235, 57, 203, 57], { fill: '#98b4b8', shade: '#4f6480', lit: '#d5ebdd', w: 1.2 });
    p.oval(219, 42.6, 9, 8.6, { fill: '#2d3148', w: 0.8 });
    for (let k = -6; k <= 6; k += 2.4) p.line([219 - Math.sqrt(62 - k * k), 42.6 + k, 219 + Math.sqrt(62 - k * k), 42.6 + k], '#98b4b8', 0.8);
    p.oval(228, 53.6, 1.5, 1.5, { fill: '#5c2338', w: 0.5 });
    // Bed, with somebody not asleep in it.
    p.shape([0, 104, 14, 98, 40, 98, 52, 106, 122, 109, 130, 138, 0, 138], { fill: '#4a5aa8', shade: '#262f6b', lit: '#8a9ae0', w: 1.3 }).blob([2, 100, 10, 94, 34, 94, 40, 101, 34, 107, 6, 108], { fill: '#d5d0e8', shade: '#8a84b4', w: 1 });
    p.blob([14, 98, 20, 92, 29, 93, 32, 99, 26, 104, 16, 104], { fill: '#2a1c2b', w: 0.8 });
    for (let k = 0; k < 4; k++) p.line([54 + k * 18, 110, 60 + k * 18, 122, 56 + k * 20, 136], '#262f6b', 0.7);
  } }],
  objects: { speakerGlow: () => undefined },
  live: (p, t, on) => {
    if (!on.speakerGlow) return;
    const f = 0.7 + 0.3 * drift(t * 9, 2);
    p.oval(228, 53.6, 1.6, 1.6, '#ff6a4a').glow(228, 53.6, 12, '#ff4a2a', 0.9 * f).glow(219, 43, 40, '#ffb070', 0.35 * f);
    for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k / 3) % 1; p.oval(219, 42.6, 9 + u * 20, 9 + u * 18, { fill: null, ink: fade('#ffcf9a', 0.3 * (1 - u)), w: 0.6 }); }
  },
};

// ---- The highway ----

export const highway: Art = {
  air: 'outdoors',
  light: DIM,
  layers: [{ depth: 1, paint: (p) => {
    p.box(0, 0, 320, 74, p.ramp(0, 0, 0, 70, '#070a20', '#121944', '#33306b'));
    for (let i = 0, roll = chance(8); i < 130; i++) p.oval(roll() * 320, roll() * 58, 0.25 + roll() * 0.35, 0.3, 'rgba(255,240,210,0.8)');
    p.blob([0, 80, 0, 63, 40, 58, 84, 62, 130, 60, 160, 64, 200, 60, 250, 63, 290, 57, 320, 61, 320, 80], { fill: '#0b0a1e', ink: null });
    p.box(0, 70, 320, 66, p.ramp(0, 70, 0, 136, '#141c30', '#0b1020')).dabs(0, 72, 320, 64, 300, ['#26405a', '#1b2a45', '#070a18'], [4, 0.8], 0.5);
    p.shape([158, 70, 162, 70, 290, 138, 30, 138], { fill: p.ramp(0, 70, 0, 136, '#1c1a33', '#2c274d'), ink: null }).line([158, 70, 30, 138], '#6d6190', 0.9, { soft: false }).line([162, 70, 290, 138], '#6d6190', 0.9, { soft: false });
    for (const [y, h, w] of [[73, 2.4, 0.8], [79, 4, 1.5], [88, 7, 2.6], [102, 11, 4], [122, 16, 6]]) p.shape([160 - w / 2, y, 160 + w / 2, y, 160 + w * 0.75, y + h, 160 - w * 0.75, y + h], { fill: '#c98a3c', ink: null });
    for (const [x, y, s] of [[116, 84, 0.5], [84, 100, 0.8], [36, 124, 1.3], [204, 84, 0.5], [238, 100, 0.8]]) p.box(x, y - 14 * s, 3 * s, 16 * s, { fill: '#8a7a78', shade: '#3a3344', w: 0.7 * s + 0.2 }).box(x, y - 12 * s, 3 * s, 3 * s, '#ff8a5a');
  } }],
  objects: { headlights: () => undefined },
  live: (p, t, on) => {
    const state = on.headlights;
    if (!state) return;
    const [r, gap, y] = [[1, 2.4, 73], [4, 9, 84], [12, 27, 102]][state - 1];
    const f = 1 + 0.03 * drift(t * 12, 4);
    p.glow(160, y + r * 1.8, gap * 4 + r * 4, '#ffe9b0', 0.25 * f, 0.35);
    if (state > 1) {
      const s = r / 12;
      p.shape([160 - 46 * s, y + 14 * s, 160 - 46 * s, y - 14 * s, 160 - 34 * s, y - 22 * s, 160 - 26 * s, y - 48 * s, 160 + 26 * s, y - 48 * s, 160 + 34 * s, y - 22 * s, 160 + 46 * s, y - 14 * s, 160 + 46 * s, y + 14 * s], { fill: '#0b0814', ink: '#3b2f57', w: 1 });
      p.shape([160 - 29 * s, y - 23 * s, 160 - 23 * s, y - 44 * s, 160 + 23 * s, y - 44 * s, 160 + 29 * s, y - 23 * s], { fill: '#120d22', ink: '#3b2f57', w: 0.7 });
      if (state > 2) {
        // Room for three in the back.
        p.line([146, y - 28, 154, y - 31, 162, y - 28], '#3b2f57', 1.2);
        p.oval(141, y - 36, 1, 1.4, '#c9c4d2').oval(146.4, y - 36, 1, 1.4, '#c9c4d2');
        p.box(132, y - 6, 56, 7, { fill: '#241c36', ink: '#4a4066', w: 0.8 });
        for (let k = 136; k < 186; k += 5) p.line([k, y - 5.4, k, y + 0.6], '#4a4066', 0.6);
      }
    }
    for (const x of [160 - gap, 160 + gap]) p.oval(x, y, r * 1.05, r * 1.05, { fill: '#fff6d4', ink: r > 2 ? '#8a90ac' : null, w: r * 0.13 }).glow(x, y, r * 6 * f, '#fff0c0', 0.75).glow(x, y, r * 2.4, '#ffffff', 0.8);
  },
};

// ---- Reel seven: the lot, coming apart in the light ----

export const glare = (amount: number): Art => ({
  light: { tint: '#ffffff', rim: '#ffffff', from: 1, ground: 1 - amount },
  noShadows: true,
  layers: [{ depth: 1, paint: (p) => {
    const { g } = p;
    g.save();
    // The screen, straight ahead.
    g.translate(-592, 0);
    for (const l of lot.layers) l.paint(new (p.constructor as typeof Pen)(g, 7), 960);
    g.restore();
    g.fillStyle = `rgba(255,253,240,${amount * 0.86})`;
    g.fillRect(-4, -4, 328, 144);
    const light = g.createRadialGradient(160, 44, 20, 160, 44, 70 + amount * 260);
    light.addColorStop(0, '#ffffff');
    light.addColorStop(0.35, `rgba(255,255,250,${0.5 + amount * 0.5})`);
    light.addColorStop(1, 'rgba(255,255,250,0)');
    g.fillStyle = light;
    g.fillRect(-4, -4, 328, 144);
  } }],
  live: (p, t) => {
    p.g.save();
    p.g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + t * 0.05;
      const wide = 0.05 + 0.03 * Math.sin(t * 2 + i * 2);
      p.g.fillStyle = `rgba(255,250,230,${0.12 + amount * 0.2})`;
      p.g.beginPath();
      p.g.moveTo(160, 44);
      p.g.lineTo(160 + Math.cos(a - wide) * 340, 44 + Math.sin(a - wide) * 340);
      p.g.lineTo(160 + Math.cos(a + wide) * 340, 44 + Math.sin(a + wide) * 340);
      p.g.fill();
    }
    p.g.restore();
    // Bits of everything, leaving.
    for (let i = 0; i < 70 * amount; i++) {
      const u = (t * (0.18 + (i % 5) * 0.05) + i * 0.137) % 1;
      const a = i * 2.4;
      p.box(160 + Math.cos(a) * (40 + u * 180), 60 + Math.sin(a) * (30 + u * 110), 1 + (i % 3), 0.8 + (i % 2), fade('#3a2a4c', (1 - u) * 0.6));
    }
  },
});

// ---- A stranger's kitchen, two towns over ----

const kitchenPaint = (p: Pen): void => {
  p.box(0, 0, 320, 128, p.ramp(0, 0, 0, 128, '#5c4038', '#8a5f48', '#6d4638'));
  for (let y = 8; y < 104; y += 12) for (let x = 6; x < 320; x += 20) p.oval(x + ((y / 12) % 2) * 10, y, 1.6, 1.6, fade('#e0a86c', 0.4)).line([x + ((y / 12) % 2) * 10, y + 2, x + ((y / 12) % 2) * 10 + 1, y + 5], fade('#6fae52', 0.35), 0.5);
  p.box(96, 30, 128, 54, { fill: '#e8dcc4', shade: '#a8907a', w: 1.2 }).box(101, 35, 118, 45, { fill: p.ramp(0, 35, 0, 80, '#0b1030', '#1c2560', '#4a3f86', '#a8567e'), w: 0.8 });
  p.within([101, 35, 219, 35, 219, 80, 101, 80], () => {
    for (const [x, y] of [[112, 42], [134, 48], [176, 40], [200, 50], [190, 45], [150, 41]]) p.oval(x, y, 0.5, 0.5, '#fff0cc');
    p.blob([96, 84, 96, 73, 120, 70, 150, 74, 180, 71, 206, 74, 226, 70, 226, 84], { fill: '#120d2a', ink: null });
    for (const [x, y] of [[128, 75], [131, 76], [186, 75.4]]) p.box(x, y, 1.2, 1, '#ffcf7a');
  });
  p.line([160, 35, 160, 80], '#e8dcc4', 3, { soft: false }).line([101, 57, 219, 57], '#e8dcc4', 2.6, { soft: false });
  for (const x of [8, 236]) {
    p.box(x, 5, 76, 47, { fill: '#d9a066', shade: '#93603f', lit: '#f3cf94', w: 1.2 });
    for (const d of [4, 40]) p.box(x + d, 9, 32, 39, { fill: null, ink: '#93603f', w: 1 }).oval(x + (d < 20 ? 32 : 44), 30, 1.3, 1.3, { fill: '#e8dcc4', w: 0.5 });
  }
  p.shape([90, 24, 230, 24, 230, 38, 90, 38], { fill: '#c8453d', shade: '#7c2341', w: 1 });
  for (let x = 90; x < 230; x += 10) p.oval(x + 5, 38, 5, 2.6, { fill: '#c8453d', w: 0.7 }).line([x, 25, x, 37], '#7c2341', 0.6);
  p.shape([0, 101, 320, 101, 320, 107, 0, 107], { fill: '#efe5d2', shade: '#b4a5ae', lit: '#ffffff', w: 1 }).box(0, 107, 320, 20, p.ramp(0, 107, 0, 127, '#d9a066', '#a8704a')).box(0, 126, 320, 12, '#241630');
  for (let x = 12; x < 320; x += 62) p.box(x, 109.5, 54, 14.6, { fill: null, ink: '#93603f', w: 0.9 }).oval(x + 46, 114, 1.2, 1.2, { fill: '#e8dcc4', w: 0.5 });
  p.oval(160, 102, 30, 2, { fill: '#8a90ac', w: 0.9 }).line([178, 101, 178, 90, 169, 89, 168, 93], INK, 3).line([178, 101, 178, 90, 169, 89, 168, 93], '#cfd3e0', 1.8);
  for (const x of [232, 242, 252]) p.oval(x, 94, 3.4, 8, { fill: '#e8ecf4', shade: '#8a90ac', w: 0.8 });
  // The radio the last tune comes out of.
  p.box(30, 86, 34, 15, { fill: '#5fa3ad', shade: '#33617a', lit: '#b9e3dc', w: 1 }).oval(40, 93.6, 5, 5, { fill: '#241c36', w: 0.6 }).box(48, 89, 13, 5, { fill: '#ffcf80', w: 0.5 }).line([60, 86, 68, 74], '#cfd3e0', 0.7);
  washer(p);
  p.glow(160, 10, 120, '#ffcf8a', 0.2);
};
/** Somebody washing up, from behind. */
const washer = (p: Pen) => {
  p.blob([143, 138, 142, 104, 145, 95, 153, 91.5, 167, 91.5, 175, 95, 178, 104, 177, 138], { fill: '#a83a4a', shade: '#5c2038', w: 1.2 });
  for (let k = 0; k < 6; k++) p.line([144, 98 + k * 7, 176, 98 + k * 7], fade('#2a1430', 0.45), 1);
  for (const x of [150, 160, 170]) p.line([x, 93, x, 136], fade('#2a1430', 0.4), 1);
  p.blob([143, 98, 136, 104, 137, 107, 146, 104], { fill: '#a83a4a', w: 1 }).blob([177, 98, 184, 104, 183, 107, 174, 104], { fill: '#a83a4a', w: 1 });
  p.box(156, 85, 8, 8, { fill: '#b57850', w: 0.8 }).blob([160, 68, 169, 71, 171, 79, 168, 87, 160, 89.6, 152, 87, 149, 79, 151, 71], { fill: '#4a2f28', shade: '#241720', lit: '#7a5240', w: 1.1 });
};
export const kitchen: Art = {
  air: 'house',
  light: DIM,
  layers: [{ depth: 1, paint: kitchenPaint }],
  objects: { kitchenLight: (p, state) => {
    // It gets here a moment before the sound does.
    const a = [0, 0.35, 0.72, 0.95][state];
    p.box(101, 35, 118, 45, fade('#ffffff', Math.min(1, a + 0.4))).line([160, 35, 160, 80], '#e8dcc4', 3).line([101, 57, 219, 57], '#e8dcc4', 2.6);
    p.box(-4, -4, 328, 144, fade('#fffaf0', a * 0.55)).glow(160, 57, 170, '#ffffff', a);
    p.g.save();
    p.g.globalAlpha = 1 - a * 0.25;
    p.blob([143, 138, 142, 104, 145, 95, 153, 91.5, 156, 86, 151, 86, 149, 79, 151, 71, 160, 68, 169, 71, 171, 79, 168, 86, 164, 86, 167, 91.5, 175, 95, 178, 104, 177, 138], { fill: '#241224', ink: null });
    p.g.restore();
  } },
  live: (p, t, on) => {
    if (on.kitchenLight) return;
    p.glow(54, 91, 12, '#ffcf80', 0.25 + 0.05 * jitter(Math.floor(t * 4), 3));
  },
};
