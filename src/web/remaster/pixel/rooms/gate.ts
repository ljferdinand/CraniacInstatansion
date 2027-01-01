/** The front gate: 480 by 136, where the road comes in and nobody is allowed to honk. */
import { type Paint, S, STUFF, chance, cloud, planks, rough } from '../paint.ts';
import { drift } from '../live.ts';
import { reel, things } from '../things.ts';
import { type Art, fence, grass, gravel, hills, rut, signpost, sky, trees } from './art.ts';

const FAR = ['#151440', '#1c1a4c', '#242058', '#2e2766', '#3a3074', '#4c3c86', '#65509a', '#8a6cac'];
const MID = ['#0e0f30', '#14153c', '#1a1b48', '#222352', '#2c2d60', '#3a3c70', '#4e5284', '#6c74a0'];
const NEAR = ['#090b22', '#0d122e', '#121a3a', '#192644', '#22344e', '#2f4858', '#446462', '#6a8a70'];
const PHONE = ['#0c1236', '#141d52', '#1e2c70', '#2c408e', '#4058a8', '#6080c2', '#90b0dc', '#d4e8f8'];
const MILK = ['#7a4a40', '#b87e58', '#e0b070', '#f4d490', '#fce8b4', '#fff6d6', '#fffcec', '#ffffff'];

function phone(p: Paint): void {
  p.shadow(104, 106, 28, 5, 2.8);
  p.box(86, 42, 36, 64, PHONE, (_, __, u) => 4.6 - u * 2, { edge: 1.3, ink: true }).box(83, 37, 42, 5.5, PHONE, (_, __, u) => 5 - u * 1.8, { edge: 1.4, ink: true });
  p.box(88.5, 43.5, 31, 7, MILK, (_, __, u) => 6 - Math.abs(u - 0.5) * 2, { ink: true, glows: true }).text('TELEPHONE', 104, 47, PHONE, 1.4, { font: 'tiny', glows: true });
  p.box(89.5, 53, 29, 49, STUFF.glass, (x, y, _u, v) => 2.2 + (1 - v) * 1.8 + ((x + y * 2) % 61 < 12 ? 1.4 : (x + y * 2) % 61 < 15 ? 0 : (x + y * 2) % 61 < 18 ? 1 : 0), { edge: -1 });
  // The telephone itself.
  p.box(96, 55, 16, 26, STUFF.steel, (_, __, u) => 4.6 - u * 2, { edge: 1.4, ink: true }).box(104, 57, 6.5, 4, STUFF.chrome, 5, { ink: true }).box(105, 58.5, 4.5, 0.5, STUFF.night, 0).box(98.5, 74, 11, 5, STUFF.night, 1, { edge: -1 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) p.box(104 + c * 2.25, 63 + r * 2.5, 1.5, 1.5, STUFF.cream, 5.6, { edge: 1 });
  p.fill([97.5, 57, 101.5, 57, 102.5, 59, 101.5, 62, 101, 67, 102.5, 70, 101.5, 73, 97.5, 73, 97, 70, 98.5, 67, 98.5, 62, 97, 59], STUFF.rubber, (_, __, u) => 4.6 - u * 2.6, { ink: true, edge: 1 });
  p.line([99.5, 73, 96.5, 81, 99, 90, 103, 85, 101, 79.5], STUFF.steel, (x, y) => ((x + y) % 3 ? 2 : 5), 2, { soft: true });
  // A phone book on a chain, and everybody's numbers.
  p.fill([92, 88, 98, 87.5, 98.5, 97, 92.5, 97.5], STUFF.gold, 3.6, { ink: true, edge: 1 }).line([95, 82, 95, 88], STUFF.steel, 4);
  for (const [x, y, w] of [[113, 60, 3], [113, 64, 4], [112.5, 69, 3], [91, 62, 3], [91, 68, 4]]) p.box(x, y, w, 0.5, STUFF.cream, 3.6).box(x, y + 1, w - 1, 0.5, STUFF.cream, 2.6);
  p.line([103.5, 53, 103.5, 55], PHONE, 2, 2).box(86, 101, 36, 5, PHONE, 2, { edge: 1 });
  p.lamp(104, 47, 26, '#cfe0ff', 0.55).lamp(104, 107, 40, '#b8d0ff', 0.6, 0.3).lamp(104, 74, 24, '#cfe0ff', 0.3);
}

function marquee(p: Paint): void {
  p.shadow(212, 102, 66, 5, 2.4);
  for (const x of [155, 260]) p.box(x, 58, 7, 45, STUFF.steel, (_, __, u) => 5.4 - u * 3.6, { ink: true }).box(x - 2, 99, 11, 4, STUFF.steel, (_, __, u) => 4.4 - u * 2, { edge: 1, ink: true });
  p.line([162, 92, 260, 64], STUFF.steel, 1, 3).line([162, 91.6, 260, 63.6], STUFF.steel, 3.6, 1);
  p.fill([140, 14, 208, 5, 284, 12, 284, 63, 140, 63], STUFF.red, (_, __, u, v) => 4.8 - v * 1.6 - u * 0.8, { edge: 1.4, ink: true, grain: rough(0.5, 9, 4) });
  p.box(144.5, 16, 135, 43, STUFF.brick, 1.6).box(146, 17.5, 132, 40, MILK, (x, y, u, v) => 5.6 - Math.hypot((u - 0.5) * 1.6, (v - 0.5) * 1.1) * 2 + (x % 88 === 0 ? -1.4 : 0) + (chance(x, y, 4) > 0.996 ? -3 : 0), { glows: true });
  for (let i = 0; i < 4; i++) p.box(146, 26.5 + i * 10, 132, 1, MILK, (_, y) => 2.4 + (y & 1) * 1.6, { glows: true });
  const rail = (words: string, y: number, stuff: typeof STUFF.red | typeof STUFF.night, tone: number, gap = 2) => void p.text(words, 212, y, stuff, tone, { gap, glows: true });
  rail('CURSE OF THE', 21.5, STUFF.night, 1);
  rail('LOOSE THREAD', 31.5, STUFF.red, 2.6);
  rail('REEL 3 TONITE', 41.5, STUFF.night, 1);
  rail('KIDS 1 QUARTER', 51.5, STUFF.night, 1, 1);
  p.sign('nowShowing', 212.5, 11, STUFF.brick, 0.4, { dx: 1, dy: 1 }).sign('nowShowing', 212.5, 11, STUFF.cream, 6);
  // An arrow of bulbs, pointing at the money.
  p.fill([284, 26, 302, 26, 302, 19, 314, 32, 302, 45, 302, 38, 284, 38], STUFF.gold, (_, __, ___, v) => 5.6 - v * 2.4, { edge: 1.4, ink: true }).fill([284, 28.5, 303.5, 28.5, 303.5, 24, 311, 32, 303.5, 40, 303.5, 35.5, 284, 35.5], STUFF.brick, 2.2);
  p.lamp(212, 38, 96, '#ffd890', 0.5, 0.75, 1.4).lamp(212, 106, 92, '#ffcf80', 0.8, 0.26, 2);
}

const shelf = (p: Paint) => {
  p.box(325, 41, 78, 34, STUFF.lamp, (_, __, u, v) => 5.2 - Math.hypot((u - 0.5) * 1.3, v - 0.15) * 2.8, { glows: true, grain: (x) => (x % 16 === 0 ? -0.7 : 0) });
  p.box(326, 63, 76, 2, STUFF.wood, 4, { edge: 1.2 }).tone([326, 65, 402, 65, 402, 67, 326, 67], -1.4);
  for (const [x, h, c] of [[329, 9, STUFF.teal], [334.5, 7, STUFF.red], [340, 10, STUFF.cream]] as const) p.box(x, 63 - h, 5, h, c, (_, __, u) => 5 - u * 2, { edge: 1, ink: true }).box(x + 1, 65 - h, 3, 1.5, STUFF.cream, 5);
  p.box(347, 60, 9, 3, STUFF.purple, 4, { ink: true, edge: 1 }).box(390, 45, 11, 13, STUFF.cream, 5.6, { ink: true }).text('NO', 395.5, 49.5, STUFF.red, 3.4, { font: 'tiny' }).box(392, 53, 7, 0.5, STUFF.night, 2).box(392, 55, 5, 0.5, STUFF.night, 2);
  p.line([364, 41, 364, 45], STUFF.night, 1).fill([360, 47.5, 362, 45, 366, 45, 368, 47.5], STUFF.teal, 4.4, { ink: true, edge: 1 }).ball(364, 48.5, 1.5, 1.6, ['#ffe490', '#ffffff'], {}, 6);
};
function booth(p: Paint): void {
  p.shadow(364, 102, 72, 7, 3);
  p.box(312, 30, 104, 70, STUFF.red, (_, __, u) => 3.6 - u * 0.9, { grain: planks(12, 5), ink: true }).wear(312, 76, 104, 24, -0.9, 9, 6, 0.4).fall(312, 32, 104, 6, -2).fall(312, 90, 104, 10, 0, -1.6);
  // A roof in stripes.
  for (let k = 0; k < 16; k++) {
    const [a, b] = [300 + k * 8, 300 + (k + 1) * 8];
    const up = (x: number) => 364 + (x - 364) * 0.82;
    p.fill([up(a), 16, up(b), 16, b, 30, a, 30], k % 2 ? STUFF.cream : STUFF.red, (_, __, ___, v) => 5.6 - v * 2.2).fill([a, 30, b, 30, b, 33, (a + b) / 2, 35.5, a, 33], k % 2 ? STUFF.cream : STUFF.red, (_, __, u, v) => 3.8 - v * 1.4 - u * 0.6);
  }
  p.box(310, 15, 108, 1.5, STUFF.gold, 5.4, { ink: true }).box(300, 29.5, 128, 0.5, STUFF.brick, 1.4);
  p.box(333, 3, 62, 15, STUFF.purple, 1.6, { edge: 1.8, ink: true }).box(335, 5, 58, 11, STUFF.night, 1.4, { edge: -1 }).sign('tickets', 364, 10.8, ['#2a1420', '#4a2428'], 4);
  p.box(321, 38, 86, 38, STUFF.wood, 3.6, { edge: 1.4, ink: true });
  shelf(p);
  p.fill([314, 75, 414, 75, 417, 79, 417, 81, 311, 81, 311, 79], STUFF.chrome, (_, __, u, v) => (v < 0.35 ? 6 : v < 0.55 ? 4 : 2.4) - u * 0.6, { ink: true, edge: 0.8 });
  p.box(325, 84, 36, 11, STUFF.cream, 5.2, { ink: true, edge: 1 }).text('KIDS 25¢', 343, 89.5, STUFF.night, 2, { font: 'tiny' }).box(366, 84, 42, 11, STUFF.cream, 5.2, { ink: true, edge: 1 }).text('NO REFUNDS', 387, 89.5, STUFF.red, 2.8, { font: 'tiny' });
  p.lamp(364, 58, 60, '#ffcf80', 0.6, 1, 1.3).lamp(364, 105, 78, '#ffc070', 1, 0.28, 2).lamp(364, 12, 40, '#ff9a4a', 0.35);
}

export const gate: Art = {
  air: 'outdoors',
  light: { tint: '#c8c4ec', shade: '#8e88d6', rim: '#ffd49a', from: 1, ground: 0.55 },
  lamps: [{ x: 364, y: 84, r: 84, color: '#ffc878', power: 0.8 }, { x: 212, y: 84, r: 90, color: '#ffd890', power: 0.6 }, { x: 104, y: 84, r: 44, color: '#c0d4ff', power: 0.6 }],
  layers: [
    { depth: 0.25, paint: (p, w) => { sky(p, w, 94, { moon: [30, 24, 7] }); hills(p, w, 93, FAR, 24, 12, 12); } },
    { depth: 0.55, paint: (p, w) => { hills(p, w, 94, MID, 16, 2, 18); trees(p, w, 96, 27, MID, 8, { mid: 3.4 }); } },
    {
      depth: 1,
      paint: (p, w) => {
        p.air('#c4c0f0', '#8c86d4');
        trees(p, w, 94, 16, NEAR, 77, { mid: 3.2, pines: 0.6 });
        gravel(p, w, 91);
        fence(p, 62, w, 92);
        rut(p, [60, 112, 180, 115, 320, 111, 480, 114], 4);
        // The road home. It goes a long way before it gets anywhere.
        p.fill([0, 91, 26, 91, 78, 136, 0, 136], STUFF.steel, (_x, _y, _, v) => 2.2 + v * 0.6, { grain: (x, y) => (chance(x, y, 3) > 0.9 ? 1.1 : chance(x, y, 4) > 0.9 ? -1 : 0) + (cloud(x / 30, y / 7, 6) - 0.5) * 1.4 });
        p.line([26, 91, 78, 136], STUFF.cream, 3.4, 2);
        for (const [y, h, x, wide] of [[93, 2, 4, 1], [98, 3.5, 7, 1.5], [105, 6, 11, 2.2], [116, 10, 18, 3.4]]) p.fill([x, y, x + wide, y, x + wide * 1.2 + h * 0.62, y + h, x + h * 0.62, y + h], STUFF.gold, 4.4, { holes: (a, b) => chance(a >> 1, b >> 1, 6) > 0.9 });
        p.line([10, 124, 16, 119, 22, 121, 28, 115], STUFF.steel, 0.4, 1, { soft: true });
        grass(p, 32, 62, 95, 8, 6, NEAR, 3.4);
        grass(p, 60, w, 93, 6, 9, NEAR, 3.2);
        phone(p);
        marquee(p);
        booth(p);
        p.shadow(446, 100, 12, 2.4, 2).box(444, 78, 4, 22, STUFF.wood, (_, __, u) => 5 - u * 3, { ink: true }).box(423, 56, 48, 25, STUFF.paper, (_, __, u) => 5.4 - u * 0.8, { edge: 1.2, ink: true, grain: rough(0.5, 6, 2) });
        for (const [x, y, a, b] of [[425, 58, 44, 1], [425, 78, 44, 1], [425, 58, 1, 21], [468, 58, 1, 21]]) p.box(x, y, a, b, STUFF.red, 3.6);
        p.text('NO', 447, 64.5, STUFF.red, 3.4).text('HONKING', 447, 73, STUFF.night, 1);
        signpost(p, 446, 32, 'LOT', 57, 1);
        // Tickets that are over.
        for (let i = 0; i < 12; i++) { const [x, y] = [290 + chance(i, 1, 5) * 150, 107 + chance(i, 2, 5) * 24]; p.box(x, y, 3, 1.5, STUFF.gold, 4.8, { edge: 1 }).box(x + 1, y + 0.5, 1, 0.5, STUFF.brick, 2); }
      },
    },
  ],
  objects: {
    // What shows with nobody in the window.
    ticketWindow: (p) => {
      shelf(p);
      p.fill([351, 75, 351, 60, 354, 57, 374, 57, 377, 60, 377, 75], STUFF.wood, (_x, _, u, v) => 3.8 - u * 1.4 - v * 0.6, { ink: true, edge: 1 });
      for (const [x, y] of [[357, 62], [364, 62], [371, 62], [360.5, 68], [367.5, 68]]) p.dot(x, y, STUFF.wood, 1);
    },
    reel: (p) => reel(p, 384, 54, 8.5, STUFF.teal, '3'),
    tickets: (p) => things.tickets(p, 384, 54.5),
  },
  live: (l, t) => {
    for (let i = 0; i < 34; i++) {
      const [x, y] = i < 17 ? [145.5 + i * 8.25, 15 - (i < 8 ? i * 0.1 : (16 - i) * 0.1)] : [145.5 + (i - 17) * 8.25, 60.5];
      const lit = (i + Math.floor(t * 5)) % 4 !== 0;
      l.box(x - 0.5, y - 0.5, 1.5, 1.5, lit ? '#ffe49a' : '#6c2c34').dot(x, y, lit ? '#ffffff' : '#a8503c');
      if (lit && i % 2) l.glow(x, y, 6, '#ffb850', 0.35);
    }
    for (let i = 0; i < 6; i++) { const on = Math.floor(t * 6) % 6 === i; l.box(286.5 + i * 3.5, 31.5, 1.5, 1.5, on ? '#fff6d0' : '#a8642f'); if (on) l.glow(287 + i * 3.5, 32, 6, '#ffb850', 0.5); }
    const weak = drift(t * 8, 31) > 0.86;
    l.put(weak ? 'tickets dim' : 'tickets', 333, 3, 62, 15, (p) => {
      if (!weak) p.sign('tickets', 364, 10.8, ['#8a3418', '#b8501c'], 3, { fat: 1, glows: true });
      p.sign('tickets', 364, 10.8, weak ? ['#6a3420', '#8a4a2a'] : ['#ffa040', '#ffd080', '#fff4d8'], (_, x, y) => 3 + (((x + y) >> 1) % 4), { glows: true });
    });
    if (!weak) l.glow(364, 11, 40, '#ff9a3c', 0.26, 0.5);
    for (let i = 0; i < 5; i++) l.dot(104 + Math.sin(t * (2 + i * 0.6) + i) * 13, 48 + Math.cos(t * (2.6 + i * 0.5) + i * 2) * 7, '#fff0cc', 0.8);
    l.box(90, 53, 28, 48.5, '#cfe4ff', drift(t * 10, 5) > 0.7 ? 0.03 : 0.08);
  },
};
export { S };
