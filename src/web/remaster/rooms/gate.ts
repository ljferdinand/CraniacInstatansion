/** The front gate: 480 by 136, where the road comes in and nobody is allowed to honk. */
import { type Pen, chance, darker, drift, fade } from '../brush.ts';
import { type Art, fence, grass, gravel, hills, moon, signpost, sky, trees } from './art.ts';
import { reel, things } from './things.ts';

function phone(p: Pen): void {
  p.shadow(104, 106, 26, 4.5, 0.7);
  p.box(86, 41, 36, 65, { fill: '#2d3a6c', shade: '#1a2047', lit: '#5a6cae', w: 1.1 }).box(83.5, 38, 41, 5, { fill: '#3b4a86', shade: '#232a57', w: 0.9 });
  p.box(89, 43.5, 30, 7, { fill: '#f3f0dc', w: 0.7, shade: '#b9b7c2' }).text('TELEPHONE', 104, 47.3, 4.6, '#27407e', { squeeze: 27 });
  p.box(90, 53, 28, 48, { fill: p.ramp(90, 53, 118, 100, 'rgba(170,205,230,0.6)', 'rgba(70,100,150,0.5)'), w: 0.8 }).line([94, 98, 108, 54], 'rgba(255,255,255,0.35)', 2, { soft: false });
  p.box(97, 55, 14, 25, { fill: '#454b62', shade: '#2a2d42', lit: '#7f87a8', w: 0.9 }).box(105, 57, 4.6, 3.4, { fill: '#c9ccd9', w: 0.4 });
  for (let y = 63; y < 72; y += 2.7) for (let x = 104.6; x < 110; x += 2) p.oval(x, y, 0.6, 0.6, '#dfe3ec');
  p.shape([99, 57, 101.8, 57, 102.2, 61, 101, 62, 101, 67, 102.2, 68, 101.8, 72, 99, 72, 98.6, 68, 99.6, 67, 99.6, 62, 98.6, 61], { fill: '#1b1629', w: 0.7, lit: '#5d5878' }).line([100, 72, 97, 80, 99, 88, 102, 82], '#1b1629', 0.8);
  p.box(101, 74, 7, 4, { fill: '#16121f', ink: '#aab0cc', w: 0.6 });
  p.glow(104, 52, 26, '#cfe4ff', 0.35).glow(104, 104, 30, '#cfe4ff', 0.25, 0.3);
}

function marquee(p: Pen): void {
  p.shadow(212, 102, 64, 4.5, 0.6);
  for (const x of [156, 260]) p.box(x, 58, 6, 44, { fill: '#575e88', shade: '#343860', w: 0.9 });
  p.shape([140, 13, 208, 6, 284, 11, 284, 62, 140, 62], { fill: '#c8453d', shade: '#7c2341', lit: '#ff9a7a', w: 1.2 });
  p.box(146, 17, 132, 41, { fill: p.ramp(0, 17, 0, 58, '#fffbe6', '#fff0c0', '#f7d48c'), w: 0.9 });
  for (const y of [27, 37, 47]) p.line([146, y, 278, y], '#caa06a', 0.45, { soft: false });
  p.text('Now Showing', 212, 11.8, 8.4, '#fff3cf', { font: 'Oleo Script', ink: '#5a1a34', w: 0.6 });
  p.text('CURSE OF THE', 212, 22.6, 8.4, '#2a1c2b', { squeeze: 122 }).text('LOOSE THREAD', 212, 32.6, 9.4, '#b8303a', { squeeze: 126, turn: 0.004 }).text('REEL 3 TONITE', 212, 42.6, 7.6, '#2a1c2b', { squeeze: 112 }).text('KIDS 1 QUARTER', 212, 52.8, 7.4, '#2a3a6d', { squeeze: 112 });
  // An arrow of bulbs, pointing at the money.
  p.shape([284, 26, 302, 26, 302, 20, 313, 32, 302, 44, 302, 38, 284, 38], { fill: '#f0b04c', shade: '#b8703a', lit: '#ffe39a', w: 1 });
  p.glow(212, 38, 90, '#ffdf9a', 0.35, 0.7).glow(212, 106, 80, '#ffdf9a', 0.32, 0.22);
}

function booth(p: Pen): void {
  p.shadow(364, 102, 68, 6, 0.75);
  p.box(312, 30, 104, 70, { fill: p.ramp(0, 30, 0, 100, '#7c2c46', '#c8453d', '#93304a'), w: 1.2 });
  for (let x = 320; x < 414; x += 9) p.line([x, 80, x, 99], '#6a2740', 0.5, { soft: false }).line([x + 0.8, 80, x + 0.8, 99], '#e2705c', 0.35, { soft: false });
  p.shape([300, 32, 312, 17, 416, 17, 428, 32], { fill: '#f3d27a', shade: '#c98a4e', lit: '#fff3c4', w: 1.1 });
  for (let x = 306; x < 420; x += 16) p.shape([x, 32, x + 8, 32, x + 11 - (x - 356) * 0.02, 17, x + 5 - (x - 356) * 0.02, 17], { fill: 'rgba(200,69,61,0.85)', ink: null });
  p.box(334, 5, 60, 13, { fill: '#2b1e44', w: 1, shade: '#170f2b' });
  // The window, with a warm bulb in it and a shelf at the back.
  p.box(322, 39, 84, 36, { fill: '#3a2338', w: 1 }).box(325, 41, 78, 34, { fill: p.ramp(0, 41, 0, 75, '#ffeab0', '#f3bf72', '#c57c50'), ink: null });
  p.box(326, 63, 76, 2, { fill: '#93573f', w: 0.5 });
  for (const [x, h, c] of [[330, 9, '#4f8f96'], [335, 7, '#a83a3a'], [340, 10, '#e8c98c']] as const) p.box(x, 63 - h, 4.4, h, { fill: c, shade: darker(c), w: 0.5 });
  p.box(391, 45, 9, 11, { fill: '#f8edd2', w: 0.5 }).text('NO.', 395.5, 50.6, 4.2, '#b8303a');
  p.line([364, 41, 364, 45], '#3a2338', 0.6).glow(364, 47, 34, '#ffe0a0', 0.6);
  p.shape([316, 75, 412, 75, 415, 80, 313, 80], { fill: '#dfe3ec', shade: '#8a8fa9', lit: '#ffffff', w: 1 });
  p.box(326, 84, 34, 10, { fill: '#f8edd2', w: 0.6, shade: '#caa89a' }).text('KIDS 25', 343, 89.2, 5, '#2a3a6d', { squeeze: 30 }).box(368, 84, 38, 10, { fill: '#f8edd2', w: 0.6, shade: '#caa89a' }).text('NO REFUNDS', 387, 89.2, 5, '#b8303a', { squeeze: 34 });
  p.glow(364, 104, 60, '#ffcf80', 0.45, 0.28);
}

/** What shows with nobody in the window. */
const inside = (p: Pen) => {
  p.box(325, 41, 78, 34, { fill: p.ramp(0, 41, 0, 75, '#ffeab0', '#f3bf72', '#c57c50'), ink: null }).box(326, 63, 76, 2, { fill: '#93573f', w: 0.5 });
  for (const [x, h, c] of [[330, 9, '#4f8f96'], [335, 7, '#a83a3a'], [340, 10, '#e8c98c']] as const) p.box(x, 63 - h, 4.4, h, { fill: c, shade: darker(c), w: 0.5 });
  p.box(391, 45, 9, 11, { fill: '#f8edd2', w: 0.5 }).text('NO.', 395.5, 50.6, 4.2, '#b8303a');
  p.shape([352, 75, 352, 60, 354, 57, 374, 57, 376, 60, 376, 75], { fill: '#7e4a3c', shade: '#50303a', w: 0.8 });
  p.line([364, 41, 364, 45], '#3a2338', 0.6).glow(364, 47, 34, '#ffe0a0', 0.6).glow(364, 60, 30, '#ffe0a0', 0.25);
};

export const gate: Art = {
  air: 'outdoors',
  light: { tint: '#cdc8ea', rim: '#ffd9a0', from: 1, ground: 0.55 },
  layers: [
    { depth: 0.25, paint: (p, w) => { sky(p, w, 96); moon(p, 30, 24, 7); hills(p, w, 92, '#3b2f6b', 22, 12); } },
    { depth: 0.55, paint: (p, w) => { hills(p, w, 92, '#2a2456', 16, 2); trees(p, w, 94, 28, '#1d1c46', '#2b2a5e', 8); } },
    {
      depth: 1,
      paint: (p, w) => {
        trees(p, w, 94, 15, '#121331', '#26315a', 77);
        gravel(p, w, 91);
        fence(p, 62, w, 92);
        // The road home. It goes a long way before it gets anywhere.
        p.shape([0, 91, 26, 91, 78, 136, 0, 136], { fill: p.ramp(0, 91, 0, 136, '#2c274d', '#1a1630'), ink: null });
        p.g.save();
        p.line([26, 91, 78, 136], '#8b83ab', 0.8);
        for (const [y, h, x, wide] of [[94, 3, 6, 1], [100, 5, 10, 1.6], [109, 8, 16, 2.4], [122, 12, 25, 3.4]]) p.shape([x, y, x + wide, y, x + wide * 1.2 + h * 0.62, y + h, x + h * 0.62, y + h], { fill: '#f0b04c', ink: null });
        p.g.restore();
        grass(p, 34, 60, 95, 7, ['#26405a', '#1b2a45', '#3d5b62'], 6);
        grass(p, 60, w, 93, 5, ['#1b2a45', '#26405a', '#141b38', '#3d5b62'], 9);
        phone(p);
        marquee(p);
        booth(p);
        p.box(444, 78, 4, 22, { fill: '#5c3f38', shade: '#352234', w: 0.6 }).box(424, 57, 46, 23, { fill: '#f8f3e4', shade: '#b9b0bd', lit: '#ffffff', w: 1.1 }).box(426, 59, 42, 19, { fill: null, ink: '#b8303a', w: 0.7 });
        p.text('NO', 447, 64.6, 8.5, '#b8303a').text('HONKING', 447, 73, 7.4, '#2a1c2b', { squeeze: 38 });
        signpost(p, 446, 33, 'LOT', 57, 1);
        const roll = chance(5);
        for (let i = 0; i < 9; i++) p.box(290 + roll() * 150, 108 + roll() * 22, 2.4, 1.3, { fill: '#f0a23c', ink: null, wob: 0.3 });
      },
    },
  ],
  objects: {
    ticketWindow: inside,
    reel: (p) => { reel(p, 384, 54, 8.4, '#6fb7bb', '3'); },
    tickets: (p) => things.tickets(p, 384, 54.5),
  },
  live: (p, t) => {
    for (let i = 0; i < 34; i++) {
      const [x, y] = i < 17 ? [146 + i * 8.25, 15 - (8 - Math.abs(i - 8)) * 0.18] : [146 + (i - 17) * 8.25, 60];
      const lit = (i + Math.floor(t * 5)) % 4 !== 0;
      p.oval(x, y, 1, 1, lit ? '#fff0b8' : '#7c3a3e');
      if (lit && i % 2) p.glow(x, y, 5, '#ffcf70', 0.35);
    }
    for (let i = 0; i < 6; i++) p.oval(287 + i * 3.6, 32, 0.9, 0.9, Math.floor(t * 6) % 6 === i ? '#fff6d0' : '#a8542f');
    p.neon('Tickets', 364, 11.6, 10, '#ffb14a', { on: drift(t * 8, 31) > 0.86 ? 0.4 : 1 });
    p.g.globalAlpha = 0.5;
    for (let i = 0; i < 5; i++) p.oval(104 + Math.sin(t * (2 + i * 0.6) + i) * 13, 50 + Math.cos(t * (2.6 + i * 0.5) + i * 2) * 7, 0.5, 0.3, '#fff0cc');
    p.g.globalAlpha = 1;
    p.g.fillStyle = fade('#cfe4ff', 0.04 + 0.03 * drift(t * 10, 5));
    p.g.fillRect(90, 53, 28, 48);
  },
};
