/** The projection booth: 320 by 136, up on the roof, where the light comes from. */
import { INK, type Pen, chance, darker, drift, fade } from '../brush.ts';
import type { Art } from './art.ts';
import { reel } from './things.ts';

const spool = (p: Pen, x: number, y: number, r: number, color: string, turn = 0) => {
  p.oval(x, y, r, r, { fill: color, shade: darker(color), lit: '#ffffff', w: 1 });
  for (let k = 0; k < 3; k++) {
    const a = turn + (k / 3) * Math.PI * 2;
    p.oval(x + Math.cos(a) * r * 0.54, y + Math.sin(a) * r * 0.54, r * 0.3, r * 0.3, { fill: '#241a33', w: 0.6 });
  }
  p.oval(x, y, r * 0.15, r * 0.15, { fill: '#241a33', w: 0.6 });
};
/** The dial, which has more to say than anybody would like. */
const gauge = (p: Pen, state: number) => {
  p.oval(215.5, 64, 6.6, 6.6, { fill: state > 2 ? '#ffe2b0' : '#fbf6e6', ink: INK, w: 1.2, shade: '#c9b7a8' });
  const words = ['', 'COLD', 'WARM', 'HOT', 'SEVEN'][state] ?? '';
  for (let k = 0; k <= 6; k++) {
    const a = Math.PI * (0.85 + (k / 6) * 1.3);
    p.line([215.5 + Math.cos(a) * 5.4, 64 + Math.sin(a) * 5.4, 215.5 + Math.cos(a) * 4.3, 64 + Math.sin(a) * 4.3], k > 4 ? '#c8453d' : '#2a1c2b', 0.6);
  }
  const a = Math.PI * [0, 0.9, 1.35, 1.85, 2.2][state];
  p.line([215.5, 64, 215.5 + Math.cos(a) * 4.6, 64 + Math.sin(a) * 4.6], '#b8303a', 0.8).oval(215.5, 64, 0.9, 0.9, '#2a1c2b').text(words, 215.5, 68, 2.4, '#2a1c2b');
  if (state > 2) p.glow(215.5, 64, 16, '#ff7a4a', 0.4);
};

export function booth(p: Pen): void {
  p.box(0, 0, 320, 92, p.ramp(0, 0, 0, 92, '#2f1f33', '#6d4138', '#93583f'));
  for (let y = 6, r = 0; y < 92; y += 12, r++) {
    p.line([0, y, 320, y], '#2f1b2c', 0.8, { soft: false }).line([0, y + 1, 320, y + 1], fade('#d9925c', 0.5), 0.4, { soft: false });
    for (let x = r % 2 ? 30 : 74; x < 320; x += 88) p.line([x, y, x, y + 12], '#2f1b2c', 0.7, { soft: false }).oval(x - 2, y + 3, 0.4, 0.4, '#2f1b2c').oval(x + 2, y + 3, 0.4, 0.4, '#2f1b2c');
    for (let k = 0; k < 7; k++) p.stroke([k * 47 + r * 9, y + 4, k * 47 + 16 + r * 9, y + 5, k * 47 + 34 + r * 9, y + 3.6], fade('#3a1f2c', 0.5), 0.6);
  }
  p.wash(0, 0, 320, 92, '#150c24', 0.16, 18);
  p.box(0, 90, 320, 46, p.ramp(0, 90, 0, 136, '#5a3436', '#a8623f', '#7c4538'));
  for (const y of [90, 95, 102, 111, 122]) p.line([0, y, 320, y], '#3a1f2c', 0.8, { soft: false }).line([0, y + 1, 320, y + 1], fade('#e09a62', 0.45), 0.4, { soft: false });
  p.dabs(0, 91, 320, 44, 130, ['#3a1f2c', '#d98d58'], [12, 0.5], 0.3);
  // The hatch.
  p.shape([10, 92, 52, 92, 58, 105, 6, 105], { fill: '#140e22', w: 1.1 });
  for (const x of [17, 42]) p.line([x, 73, x, 103], INK, 2.2, { soft: false }).line([x - 0.2, 73, x - 0.2, 103], '#b9bdd3', 1.1, { soft: false });
  for (let y = 79; y < 103; y += 6.6) p.line([17, y, 42, y], INK, 1.9, { soft: false }).line([17, y - 0.2, 42, y - 0.2], '#9ba0bd', 0.9, { soft: false });
  // The rest of the picture, with one missing.
  p.box(67, 19, 90, 36, { fill: '#3b2434', shade: '#221425', w: 1.2 }).box(70, 22, 84, 30, '#1d1226').box(68, 51, 88, 3, { fill: '#93583f', w: 0.7 });
  for (const [x, c, n] of [[81, '#d5604f', '1'], [101, '#5fb0b8', '2'], [141, '#79ab58', '4']] as const) reel(p, x, 42, 8.8, c, n);
  p.box(114, 31, 14, 5.6, { fill: '#f8edd2', w: 0.5 }).text('3?', 121, 34.2, 4.6, '#b8303a').oval(121, 49.4, 6, 1, fade('#6d5a78', 0.5));
  p.shape([72, 61, 100, 60.4, 100.6, 79, 72.4, 79.4], { fill: '#fdf0cf', shade: '#d2b18c', w: 0.8, wob: 0.4 }).oval(86, 61.6, 1, 1, { fill: '#d5474b', w: 0.4 });
  for (let y = 66; y < 77; y += 3) p.line([75, y, 84, y + 0.4, 97 - (y % 2) * 6, y - 0.2], '#5a4a63', 0.6);
  // A calendar that stopped caring.
  p.box(238, 22, 17, 21, { fill: '#f8edd2', shade: '#caa89a', w: 0.7 }).box(238, 22, 17, 6, { fill: '#c8453d', w: 0.5 }).text('JUNE', 246.5, 25.3, 4, '#fff3cf');
  for (let k = 0; k < 12; k++) p.box(240 + (k % 4) * 3.6, 30 + Math.floor(k / 4) * 3.8, 2.4, 2.4, k < 8 ? fade('#c8453d', 0.6) : fade('#5a4a63', 0.3));
  // The window onto the lot.
  p.box(263, 27, 50, 33, { fill: '#5a3436', shade: '#341d2c', lit: '#c07a52', w: 1.2 }).box(267, 31, 42, 25, { fill: p.ramp(0, 31, 0, 56, '#0f1a4a', '#2c2f72', '#7a4a86'), w: 0.8 });
  p.shape([277, 38, 303, 37.6, 303.2, 48, 277, 48.4], { fill: '#8f9ed8', ink: '#141331', w: 1 }).box(281, 48, 2, 5, '#141331').box(298, 48, 2, 5, '#141331').box(267, 52, 42, 4, '#241d3e');
  for (const [x, y] of [[271, 34], [306, 34], [273, 44]]) p.oval(x, y, 0.4, 0.4, '#fff0cc');
  p.line([288, 31, 288, 56], '#5a3436', 1.4, { soft: false });
  projector(p);
  const roll = chance(6);
  for (let i = 0; i < 5; i++) p.line([222 + roll() * 60, 110 + roll() * 16, 230 + roll() * 60, 112 + roll() * 16, 238 + roll() * 60, 108 + roll() * 18], '#1d1226', 0.9);
}

function projector(p: Pen): void {
  p.shadow(210, 105, 46, 6, 0.75);
  for (const [x1, x2] of [[192, 184], [228, 236], [210, 210]]) p.line([x1, 74, x2, 104], INK, 3.6, { soft: false }).line([x1 - 0.3, 74, x2 - 0.3, 104], '#707893', 2, { soft: false });
  p.line([189, 33, 189, 45], INK, 3.4).line([189, 33, 189, 45], '#8a90ac', 1.8).line([226, 34, 226, 45], INK, 3.4).line([226, 34, 226, 45], '#8a90ac', 1.8);
  spool(p, 226, 27, 14, '#b9bfd0', 0.4);
  p.shape([170, 46, 176, 43, 236, 43, 240, 47, 240, 71, 236, 75, 176, 75, 170, 71], { fill: p.ramp(0, 43, 0, 75, '#aebcc6', '#7f8da6', '#4a5474'), shade: '#3a4260', lit: '#e2edf0', w: 1.3 });
  p.box(176, 48, 28, 15, { fill: '#1a1226', ink: INK, w: 1 }).box(178, 50, 24, 11, { fill: p.ramp(0, 50, 0, 61, '#2b1d38', '#140c1f'), ink: null });
  p.shape([240, 50, 254, 48, 257, 50, 257, 63, 254, 65, 240, 62], { fill: '#5b6480', shade: '#343a56', lit: '#a9b4cc', w: 1.1 }).oval(256, 56.5, 2.6, 7, { fill: '#8fc4d6', shade: '#3a5a86', w: 0.9 });
  p.box(176, 66, 22, 5, { fill: '#f8edd2', w: 0.5 }).text('DO NOT', 187, 68.8, 4, '#b8303a');
  for (const [x, c] of [[208, '#d5474b'], [228, '#6fae52']] as const) p.oval(x, 48.6, 1.7, 1.7, { fill: c, w: 0.5, lit: '#ffffff' });
  p.line([232, 70, 238, 62, 242, 64], INK, 2.2).line([232, 70, 238, 62, 242, 64], '#c8453d', 1.2).oval(242, 64, 1.7, 1.7, { fill: '#c8453d', w: 0.5 });
  gauge(p, 1);
}

export const boothArt: Art = {
  air: 'booth',
  light: { tint: '#e2c6bc', rim: '#ffcf8a', from: 1, ground: 0.55 },
  layers: [{ depth: 1, paint: (p) => booth(p) }],
  objects: {
    lamp: (p) => void p.box(178, 50, 24, 11, p.ramp(0, 50, 0, 61, '#fff3b4', '#ffc95c')).oval(190, 55.5, 4.6, 5, { fill: '#fffbe2', w: 0.5 }).glow(190, 55, 40, '#ffd070', 0.75),
    reelOn: (p) => { p.line([198, 38, 200, 46], '#241a33', 1); spool(p, 187, 27, 14, '#6fb7bb', 0.2); },
    sevenOn: (p) => { p.line([198, 38, 200, 46], '#241a33', 1); spool(p, 187, 27, 14, '#fbfaff', 0.9); p.glow(187, 27, 30, '#dfe6ff', 0.4); },
    gauge,
    beam: () => undefined,
  },
  live: (p, t, on) => {
    p.glow(212, 14, 60, '#ffb870', 0.12);
    for (const [id, x] of [['reelOn', 187], ['sevenOn', 187]] as const) {
      // Turning, as long as there's something to turn it.
      if (on[id] && (on.beam || id === 'sevenOn')) spool(p, x, 27, 14, id === 'reelOn' ? '#6fb7bb' : '#fbfaff', t * 1.7);
    }
    if (on.beam || on.sevenOn) {
      const c = on.sevenOn ? '#ffffff' : '#ffeeb8';
      const flicker = 0.8 + 0.2 * drift(t * 16, 5);
      p.g.save();
      p.g.globalCompositeOperation = 'lighter';
      p.g.fillStyle = p.ramp(256, 0, 320, 0, fade(c, 0.65 * flicker), fade(c, 0.25 * flicker));
      p.g.beginPath();
      p.g.moveTo(256, 51);
      p.g.lineTo(288, 40);
      p.g.lineTo(288, 52);
      p.g.lineTo(256, 62);
      p.g.fill();
      p.g.restore();
      p.glow(257, 56, 30, c, 0.7 * flicker);
      for (let i = 0; i < 12; i++) p.oval(258 + ((i * 7 + t * 3) % 30), 46 + ((i * 11) % 12) + Math.sin(t + i) * 2, 0.3, 0.3, 'rgba(255,255,255,0.8)');
    }
    for (let i = 0; i < 9; i++) p.oval((i * 41 + t * 1.6) % 320, 20 + ((i * 23) % 60) + Math.sin(t * 0.6 + i) * 3, 0.35, 0.35, 'rgba(255,220,170,0.35)');
  },
};
