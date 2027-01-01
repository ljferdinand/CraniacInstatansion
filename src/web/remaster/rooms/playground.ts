/** The playground under the screen: 480 by 136, floodlit until somebody finds the breaker. */
import { INK, type Pen, chance, drift, fade } from '../brush.ts';
import { type Art, fence, grass, hills, moon, signpost, sky, trees } from './art.ts';

const RED = '#d0473f';
function swings(p: Pen): void {
  p.shadow(118, 104, 66, 4.5, 0.5);
  const leg = (x1: number, x2: number) => p.line([x1, 102, x2, 36], INK, 3.6, { soft: false }).line([x1 - 0.2, 102, x2 - 0.2, 36], RED, 2.3, { soft: false }).line([x1 - 0.7, 102, x2 - 0.7, 36], '#ff9a7a', 0.5, { soft: false });
  leg(56, 68);
  leg(84, 71);
  leg(152, 165);
  leg(180, 168);
  p.box(65, 33, 106, 4.4, { fill: RED, shade: '#7c2341', lit: '#ff9a7a', w: 0.9 });
  for (const x of [68, 168]) p.oval(x, 35, 3, 3, { fill: '#e8b85a', w: 0.7 });
}
const swing = (p: Pen, x: number, y: number, by: number) => {
  for (const dx of [0, 15]) p.line([x + dx, 37, x + dx + by, y], '#120d1d', 1).line([x + dx, 37, x + dx + by, y], '#aab0cc', 0.5);
  p.box(x + by - 2, y, 19, 3, { fill: '#e0954a', shade: '#8a4e3a', lit: '#ffd08a', w: 0.8 });
};

function slide(p: Pen): void {
  p.shadow(405, 104, 52, 5, 0.6);
  for (const x of [366, 382]) p.line([x, 40, x, 102], INK, 3.8, { soft: false }).line([x - 0.3, 40, x - 0.3, 102], '#5fb0b8', 2.4, { soft: false });
  for (let y = 48; y < 101; y += 7) p.line([366, y, 382, y], INK, 2.4, { soft: false }).line([366, y - 0.3, 382, y - 0.3], '#b9e3dc', 1.3, { soft: false });
  // His tongue.
  p.shape([386, 47, 398, 45, 410, 66, 422, 86, 436, 94, 450, 95, 451, 101, 434, 101, 416, 95, 402, 74], { fill: p.ramp(386, 45, 450, 100, '#e8604c', RED, '#a83547'), soft: true, w: 1.2, shade: '#7c2341', lit: '#ffb39a', by: [-1, 2] });
  p.line([394, 49, 408, 72, 421, 90, 436, 98], '#8a2844', 0.8).line([432, 98, 432, 104], INK, 1.6).line([446, 99, 446, 104], INK, 1.6);
  // A face that seemed like a good idea to somebody.
  p.blob([358, 34, 352, 30, 353, 22, 360, 20, 364, 25], { fill: '#e8823c', shade: '#a34a32', w: 0.9 }).blob([390, 34, 397, 30, 396, 22, 389, 20, 385, 25], { fill: '#e8823c', shade: '#a34a32', w: 0.9 });
  p.blob([374, 17, 386, 20, 391, 30, 390, 42, 383, 51, 374, 53, 365, 51, 358, 42, 357, 30, 362, 20], { fill: '#f8efe2', shade: '#c0a9b8', lit: '#ffffff', w: 1.2 });
  p.shape([367, 20, 374, 6, 381, 20], { fill: '#6d55b0', shade: '#43357c', w: 0.9 }).oval(374, 6, 2, 2, { fill: '#f3d27a', w: 0.6 });
  for (const x of [367, 381]) p.shape([x - 3.6, 25, x, 21.6, x + 3.6, 25, x, 36], { fill: '#5fb0b8', ink: null }).oval(x, 29, 3, 3.8, { fill: '#fffdf2', w: 0.8 }).oval(x + 0.6, 30, 1.2, 1.8, '#1a1226').oval(x + 0.3, 29.3, 0.4, 0.4, '#ffffff');
  p.oval(374, 36, 3.6, 3.2, { fill: RED, shade: '#8a2844', lit: '#ffb39a', w: 0.8 });
  p.shape([362, 40, 368, 42, 374, 42.8, 380, 42, 386, 40, 383, 48, 374, 51.5, 365, 48], { fill: '#3a1024', w: 1, soft: true });
  for (let k = 0; k < 5; k++) p.box(366 + k * 3.3, 42.4 + Math.sin((k + 0.5) * 0.62) * 0.6, 3, 2.8, { fill: '#fbf3d6', w: 0.4 });
  p.line([362, 40, 360.6, 38.4], INK, 0.9).line([386, 40, 387.4, 38.4], INK, 0.9);
  for (const x of [361.5, 386.5]) p.oval(x, 40, 2.6, 2, fade('#e8604c', 0.55));
}

const pole = (p: Pen, on: boolean) => {
  p.shadow(223, 101, 10, 2.4, 0.6).box(220.5, 13, 4.6, 88, { fill: '#575e88', shade: '#2f3355', w: 0.9 }).line([223, 15, 262, 13.4], INK, 3.2).line([223, 14.7, 262, 13.1], '#7079a3', 1.8);
  p.shape([252, 10, 277, 9, 281, 19, 249, 20], { fill: '#454b70', shade: '#282b4a', lit: '#8590b8', w: 1 }).shape([251, 19.6, 279, 18.8, 276, 23, 254, 23.4], { fill: on ? '#fffbe2' : '#5b6480', w: 0.8 });
};

export const playground: Art = {
  air: 'outdoors',
  light: { tint: '#c4c9ea', rim: '#ffe9ae', from: 1, ground: 0.5 },
  layers: [
    { depth: 0.25, paint: (p, w) => { sky(p, w, 96); moon(p, 330, 18, 6); hills(p, w, 92, '#3b2f6b', 26, 19); } },
    { depth: 0.55, paint: (p, w) => { hills(p, w, 92, '#2a2456', 18, 14); trees(p, w, 94, 32, '#1d1c46', '#2b2a5e', 52); } },
    {
      depth: 1,
      paint: (p, w) => {
        trees(p, w, 94, 16, '#121331', '#26315a', 61);
        fence(p, 0, w, 92);
        p.box(0, 91, w, 45, p.ramp(0, 91, 0, 136, '#2a4a52', '#26444a', '#172a38'));
        p.wash(0, 91, w, 45, '#5a8a5c', 0.12, 26).wash(0, 91, w, 45, '#0c1428', 0.16, 24);
        grass(p, 0, w, 95, 6, ['#2f5a55', '#1b3a45', '#4d7a5e', '#16283c'], 4);
        const roll = chance(17);
        for (let i = 0; i < 230; i++) {
          const [x, y] = [roll() * w, 97 + roll() * 38];
          const tall = 1.4 + (y - 95) * 0.075;
          for (const lean of [-0.8, 0, 0.9]) p.stroke([x, y, x + lean * 0.5, y - tall * 0.6, x + lean * tall * 0.5, y - tall], ['#4d7a5e', '#6d9a66', '#1b3a45', '#38625a'][Math.floor(roll() * 4)], 0.55);
        }
        // Bare earth where feet drag.
        for (const x of [99, 139]) p.oval(x, 104, 16, 3, fade('#6d5a58', 0.75)).oval(x + 2, 104.4, 10, 1.7, fade('#4a3a48', 0.6));
        p.oval(440, 104, 20, 3.4, fade('#6d5a58', 0.7));
        signpost(p, 3, 58, 'LOT', 98, -1);
        swings(p);
        pole(p, true);
        // The back of the screen starts here, and so does the way round it.
        p.box(452, 14, 34, 86, { fill: p.ramp(0, 14, 0, 100, '#4a3b45', '#5c4650', '#2f2438'), w: 1.2 });
        for (let y = 24; y < 100; y += 10) p.line([452, y, 480, y], '#241a30', 0.7, { soft: false });
        p.box(459, 49, 30, 53, { fill: p.ramp(0, 49, 0, 102, '#0c0a20', '#1c1a44'), w: 1.1 });
        p.box(440, 32, 38, 12, { fill: '#e8c98c', shade: '#b98a5c', w: 0.9 }).text('BACK', 459, 38.4, 7.4, '#3a1f2b');
        slide(p);
        p.oval(302, 118, 9, 9, { fill: '#e8b85a', shade: '#a8603a', lit: '#fff0b8', w: 1 }).line([293.4, 116, 302, 119.6, 310.6, 116], '#b8403a', 2.4).line([302, 109, 300, 118, 302, 127], '#8a4e3a', 0.6).shadow(303, 127.6, 11, 2, 0.5);
        p.shape([343, 116, 352, 115, 351, 125, 345, 125.4], { fill: '#5b8fc8', shade: '#33558f', w: 0.8 }).line([343.4, 116, 347, 109, 352, 115], INK, 0.8);
      },
    },
  ],
  objects: {
    // Without the floodlight everything goes blue, and further away.
    darkness: (p) => pole(p, false),
    fireflies: () => undefined,
  },
  live: (p, t, on) => {
    const sway = Math.sin(t * 1.5) * 3;
    swing(p, 92, 82, sway);
    swing(p, 132, 78, Math.sin(t * 1.5 + 1.1) * 1.6);
    if (on.darkness) {
      p.g.save();
      p.g.globalCompositeOperation = 'multiply';
      p.g.fillStyle = '#7d86c6';
      p.g.fillRect(0, 0, 480, 136);
      p.g.restore();
      if (on.fireflies) {
        for (let i = 0; i < 17; i++) {
          const [x, y] = [268 + Math.sin(t * (0.5 + (i % 5) * 0.13) + i * 2.1) * 26, 62 + Math.cos(t * (0.42 + (i % 4) * 0.15) + i * 1.7) * 19];
          const on2 = Math.max(0, Math.sin(t * (1.6 + (i % 3) * 0.4) + i * 2.6));
          p.glow(x, y, 7, '#dcff6a', 0.7 * on2).oval(x, y, 0.6, 0.6, on2 > 0.2 ? '#fbffcc' : '#59663a');
        }
      }
      return;
    }
    const { g } = p;
    const strength = drift(t * 9, 21) > 0.85 ? 0.7 : 1;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = p.ramp(0, 22, 0, 112, `rgba(255,240,180,${0.5 * strength})`, 'rgba(255,220,130,0.05)');
    g.beginPath();
    g.moveTo(254, 23);
    g.lineTo(276, 23);
    g.lineTo(326, 108);
    g.lineTo(204, 108);
    g.fill();
    g.restore();
    p.glow(265, 21, 26, '#fff3c0', 0.8 * strength).glow(265, 106, 76, '#ffe9a4', 0.5 * strength, 0.2);
    for (let i = 0; i < 6; i++) p.oval(265 + Math.sin(t * (2 + i * 0.4) + i * 2) * 13, 28 + Math.cos(t * (2.7 + i * 0.3) + i) * 7, 0.6, 0.3 + 0.3 * Math.abs(Math.sin(t * 22 + i)), '#fffbe2');
  },
};
