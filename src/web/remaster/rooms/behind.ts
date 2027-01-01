/** Behind the screen: 320 by 136, all timber and wiring. */
import { INK, type Pen, chance, drift, fade } from '../brush.ts';
import { type Art, gravel, grass } from './art.ts';

const beam = (p: Pen, x1: number, y1: number, x2: number, y2: number, w: number) => p.line([x1, y1, x2, y2], INK, w + 1.6, { soft: false }).line([x1, y1, x2, y2], '#5c4a5a', w, { soft: false }).line([x1 - w * 0.25, y1, x2 - w * 0.25, y2], '#8a7078', w * 0.22, { soft: false });

const box = (p: Pen) => {
  p.box(72, 32, 48, 40, { fill: '#5fa3ad', shade: '#33617a', lit: '#b9e3dc', w: 1.2 }).box(75, 35, 42, 34, { fill: null, ink: '#33617a', w: 0.6 });
};

export const behind: Art = {
  air: 'behind',
  light: { tint: '#b3b0dc', rim: '#8fa8ff', from: -1, ground: 0.6 },
  layers: [{
    depth: 1,
    paint: (p) => {
      p.box(0, 0, 320, 96, p.ramp(0, 0, 0, 94, '#251c33', '#4a3440', '#6a4844'));
      for (let x = 0, r = 0; x < 320; x += 18, r++) {
        p.line([x, 0, x, 93], '#191226', 1.1, { soft: false }).line([x + 1.2, 0, x + 1.2, 93], fade('#c98a6a', 0.35), 0.5, { soft: false });
        for (let k = 0; k < 3; k++) p.stroke([x + 5 + k * 4.4, 4 + ((r * 31 + k * 23) % 40), x + 5.6 + k * 4.4, 28 + ((r * 31 + k * 23) % 40), x + 5 + k * 4.4, 52 + ((r * 31 + k * 23) % 40)], fade('#1d1428', 0.55), 0.8);
        if (r % 3 === 1) p.oval(x + 9, 20 + ((r * 37) % 56), 1.7, 2.6, { fill: '#1d1428', ink: fade('#c98a6a', 0.4), w: 0.5 });
      }
      p.wash(0, 0, 320, 92, '#0d0a20', 0.16, 16).wash(0, 0, 320, 92, '#a86a5c', 0.07, 12);
      gravel(p, 320, 92);
      p.box(0, 90, 320, 4, fade('#0d0a1c', 0.6));
      // The way out.
      p.shape([0, 38, 30, 40, 31, 102, 0, 102], { fill: p.ramp(0, 40, 0, 102, '#141c4c', '#2c2f72', '#5b3f86', '#24414a'), w: 1.3 });
      for (const [x, y] of [[7, 49], [18, 56], [24, 46], [11, 64]]) p.oval(x, y, 0.5, 0.5, '#fff0cc');
      grass(p, 0, 30, 102, 13, ['#1b3a45', '#38625a', '#16283c'], 6);
      p.glow(18, 78, 44, '#7a8aff', 0.22);
      // What holds the whole thing up, mostly habit.
      beam(p, 58, 0, 154, 92, 4);
      beam(p, 252, 0, 160, 92, 4);
      for (const x of [50, 152, 250]) { p.shadow(x + 5, 99, 13, 3, 0.6); beam(p, x + 5, -2, x + 5, 98, 8); for (const y of [14, 52, 86]) p.oval(x + 5, y, 1.1, 1.1, { fill: '#aab0cc', w: 0.4 }); }
      // The hole, seen from the wrong side. The night of a different film is in it.
      p.shape([200, 15, 207, 19, 208, 28, 204, 34, 214, 36, 221, 44, 220, 52, 212, 50, 212, 60, 216, 79, 206, 80, 202, 66, 198, 80, 187, 79, 191, 60, 189, 51, 181, 53, 179, 46, 186, 37, 197, 34, 193, 27, 194, 19],
        { fill: p.ramp(0, 15, 0, 80, '#1c2a6b', '#7a5aa6', '#f0a064'), ink: '#0d0918', w: 1.6, wob: 0.8 });
      p.glow(200, 48, 46, '#ffb070', 0.32).oval(199, 24, 0.5, 0.5, '#fff0cc').oval(204, 41, 0.5, 0.5, '#fff0cc');
      for (const pts of [[208, 26, 216, 20, 218, 23], [181, 50, 173, 58], [214, 78, 222, 83], [187, 78, 180, 84, 182, 87]]) p.line(pts, '#c8bfd8', 0.6);
      // The breaker box, and everything that has been added to it since.
      p.line([84, 0, 86, 20, 82, 33], INK, 2.6).line([84, 0, 86, 20, 82, 33], '#454b63', 1.4).line([112, 0, 108, 18, 110, 33], INK, 2).line([112, 0, 108, 18, 110, 33], '#c8453d', 1);
      p.line([92, 71, 90, 86, 97, 95, 88, 101], INK, 2.4).line([92, 71, 90, 86, 97, 95, 88, 101], '#454b63', 1.2).line([104, 71, 106, 82, 126, 88, 154, 84], '#e8b85a', 0.9);
      box(p);
      p.shape([84, 39, 108, 38.4, 108.4, 52, 84.2, 52.4], { fill: '#f7dc7a', shade: '#c99a4e', w: 0.8 }).shape([97.6, 40, 92, 46.6, 95.6, 46.6, 93.6, 51, 100, 44.6, 96.6, 44.6], { fill: '#2a1c2b', ink: null, wob: 0 }).text('ZAP', 95, 60.4, 7.4, '#c8453d', { turn: -0.04 }).box(113, 49, 3, 7, { fill: '#33617a', w: 0.6 });
      p.glow(96, 52, 34, '#9fe4ff', 0.12);
      // Somebody lives here.
      p.shadow(284, 103, 34, 5, 0.75);
      p.shape([257, 76, 311, 75, 312, 102, 256, 102], { fill: '#a3724a', shade: '#5c3a36', lit: '#e0a86c', w: 1.3 });
      for (const y of [82, 88.6, 95.4]) p.line([257, y, 311, y - 0.4], '#4a2c30', 1, { soft: false }).line([257, y + 1, 311, y + 0.6], fade('#f0c084', 0.5), 0.4, { soft: false });
      for (const x of [260, 306]) p.box(x, 77, 3, 24, { fill: '#8a5c40', w: 0.6 });
      p.shape([269, 84, 299, 83.4, 299.6, 94, 268.4, 94.6], { fill: '#0d0918', w: 1, wob: 0.8 }).text('SNACKS', 284, 79.4, 4.2, '#4a2c30');
      p.shape([298, 104, 304, 102, 308, 105, 303, 107], { fill: '#d9483f', shade: '#7c2341', w: 0.6 }).box(262, 105, 6, 3.4, { fill: '#5b9cc0', shade: '#34638f', w: 0.6 });
      const roll = chance(9);
      for (let i = 0; i < 12; i++) p.oval(250 + roll() * 60, 107 + roll() * 9, 1, 0.8, { fill: '#fff3cf', w: 0.25 });
    },
  }],
  objects: {
    breakers: (p) => {
      p.box(72, 32, 48, 40, { fill: '#241c36', w: 1.2 }).box(74, 34, 44, 36, { fill: '#3b3f5c', shade: '#23263f', w: 0.6 }).line([96, 34, 96, 70], INK, 1, { soft: false });
      p.box(76, 36, 18, 8, { fill: '#f8f3e4', w: 0.5 }).text('PLAY', 85, 40.4, 5.2, '#2a1c2b').box(98, 36, 18, 8, { fill: '#f8f3e4', w: 0.5 }).text('BOOTH', 107, 40.4, 4.4, '#2a1c2b');
      p.shape([120, 32, 129, 29, 129, 75, 120, 72], { fill: '#5fa3ad', shade: '#33617a', lit: '#b9e3dc', w: 1.1 });
      lever(p, true);
      p.box(100.5, 47, 13, 21, { fill: '#1a1426', w: 0.8 });
      for (const y of [49.6, 63.6]) p.box(103, y, 8, 2.4, { fill: '#cfd3e0', shade: '#7f849f', w: 0.5 });
      for (const [x, c] of [[78, '#c8453d'], [81, '#e8b85a'], [116, '#5fb0b8']] as const) p.line([x, 70, x - 1, 66, x + 1, 62], c, 0.6);
    },
    playSwitch: (p) => { p.box(77, 46, 16, 23, { fill: '#3b3f5c', ink: null }); lever(p, false); },
    fuseSocket: (p) => void p.box(104.4, 51.4, 5.4, 12.6, { fill: 'rgba(255,235,170,0.9)', w: 0.6 }).line([107, 52, 106, 57, 108, 60, 107, 63.4], '#c8453d', 0.8).box(103, 49.6, 8, 2.8, { fill: '#cfd3e0', w: 0.5 }).box(103, 63.2, 8, 2.8, { fill: '#cfd3e0', w: 0.5 }).glow(107, 57.6, 14, '#ffe08a', 0.55),
  },
  live: (p, t) => {
    const blink = Math.sin(t * 0.9) > 0.94 || Math.sin(t * 2.3 + 1) > 0.985;
    const look = Math.sin(t * 0.37) > 0 ? 0.5 : -0.5;
    for (const x of [279.4, 288.6]) {
      if (blink) p.line([x - 1.8, 89, x + 1.8, 89], '#8a7a3a', 0.5);
      else p.oval(x, 89, 2, 2.2, '#f3dc6a').oval(x + look, 89.2, 0.8, 1.3, '#120d1d').glow(x, 89, 6, '#ffe06a', 0.35);
    }
    if (drift(t * 5, 14) > 0.8) p.glow(124, 86, 10, '#9fe4ff', 0.8).line([122, 86, 125, 83.6, 125.4, 87, 129, 84.6], '#eaffff', 0.5, { soft: false });
  },
};

function lever(p: Pen, on: boolean): void {
  p.box(78.5, 47, 13, 21, { fill: '#1a1426', w: 0.8 }).box(83.4, 50, 3.2, 15, '#0b0813');
  const y = on ? 50 : 61;
  p.line([85, 57.5, 85, y + 2], INK, 3.4, { soft: false }).line([85, 57.5, 85, y + 2], '#9ba0bd', 2, { soft: false }).box(81, y - 1.4, 8, 5, { fill: on ? '#e0503f' : '#7f849f', shade: on ? '#8a2844' : '#454b63', lit: '#ffffff', w: 0.8 });
  if (on) p.oval(89.6, 48.8, 0.9, 0.9, '#c8ff9a').glow(89.6, 48.8, 4, '#9aff7a', 0.6);
}
