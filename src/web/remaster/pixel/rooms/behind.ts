/** Behind the screen: 320 by 136, all timber and wiring. */
import { type Paint, S, STUFF, type Stuff, chance, cloud, planks, rough } from '../paint.ts';
import { drift } from '../live.ts';
import { type Art, gravel, grass, sky } from './art.ts';
import { stud } from './indoors.ts';

const NEAR = ['#090b22', '#0d122e', '#121a3a', '#192644', '#22344e', '#2f4858', '#446462', '#6a8a70'];
const BEAM = ['#150e1e', '#271a2a', '#3c2a38', '#563e46', '#725650', '#90705e', '#b29274', '#dcc098'];
const wire = (p: Paint, pts: number[], stuff: Stuff, wide = 2) => void p.line(pts, stuff, 0, wide + 2, { soft: true }).line(pts, stuff, 3.6, wide, { soft: true }).line(pts.map((v, i) => (i % 2 ? v : v - 0.5)), stuff, 6, 1, { soft: true });
const beam = (p: Paint, x1: number, y1: number, x2: number, y2: number, w: number) => {
  const l = Math.hypot(x2 - x1, y2 - y1);
  const [nx, ny] = [((y2 - y1) / l) * (w / 2), (-(x2 - x1) / l) * (w / 2)];
  p.fill([x1 - nx, y1 - ny, x1 + nx, y1 + ny, x2 + nx, y2 + ny, x2 - nx, y2 - ny], BEAM, (x, y) => { const d = ((x / S - x1) * nx + (y / S - y1) * ny) / (w * w * 0.25); const a = ((x / S - x1) * ny - (y / S - y1) * nx) / w; return 3.8 - Math.sign(nx || 1) * d * 1.5 + (cloud(a / 5, d * 3 + w, 3) > 0.66 ? -1.2 : 0); }, { ink: true, edge: 0.8 });
};
const lever = (p: Paint, on: boolean) => {
  p.box(78.5, 46.5, 13.5, 22, STUFF.night, 1.4, { ink: true, edge: -1 }).box(83.5, 49, 3.5, 17, STUFF.night, 0);
  const y = on ? 50 : 61;
  p.box(84, Math.min(57, y), 2.5, Math.abs(57 - y) + 2, STUFF.chrome, (_, __, u) => 5.4 - u * 3, { ink: true }).box(80.5, y - 2, 9.5, 6, on ? STUFF.red : STUFF.steel, (_, __, ___, v) => 5.6 - v * 3, { ink: true, edge: 1 });
  if (on) p.box(89.5, 48, 1.5, 1.5, '#a8ff70', 6, { glows: true }).lamp(90, 48.8, 7, '#8aff5a', 0.7); else p.box(89.5, 48, 1.5, 1.5, STUFF.red, 2);
};

export const behind: Art = {
  air: 'behind',
  light: { tint: '#b4b0e0', shade: '#7a72c0', rim: '#93acff', from: -1, ground: 0.6 },
  lamps: [{ x: 16, y: 84, r: 70, color: '#8a9cff', power: 0.5 }, { x: 200, y: 84, r: 60, color: '#ffb070', power: 0.5 }],
  layers: [{
    depth: 1,
    paint: (p) => {
      p.air('#c4b8e8', '#8074c8');
      p.box(0, 0, 320, 96, STUFF.oldWood, (_, __, ___, v) => 2.1 + v * 1.7, { grain: planks(18, 7, 260) }).wear(0, 0, 320, 92, -0.8, 30, 5, 0.5).fall(0, 0, 320, 26, -1.6, 0);
      for (let x = 9; x < 320; x += 18) for (const y of [11, 47, 84]) stud(p, x - 5, y + (x % 3), STUFF.night);
      // Rails that the boards are nailed to.
      for (const y of [24, 60]) p.box(0, y, 320, 5, BEAM, (x, b) => 3.3 + (cloud(x / 40, b / 2, 4) > 0.64 ? -1.1 : 0), { edge: 1.3, ink: true }).fall(0, y + 5.5, 320, 4, -1.6, -0.4);
      gravel(p, 320, 92);
      p.fall(0, 92, 320, 9, -2.6, -0.4);
      // The way out.
      p.fill([0, 37, 31, 39, 32.5, 102, 0, 102], BEAM, 3, { ink: true, edge: 1.4 });
      const out = new (p.constructor as new (w: number, h: number) => Paint)(28, 62);
      sky(out, 28, 50, { stars: 1.4 });
      out.air('#c0bcf0', '#8a84d4');
      for (let a = 0; a < 28; a += 0.5) { const h = 44 - 6 * cloud(a / 8, 2, 9) - 2 * cloud(a / 1.6, 3, 9); out.box(a, h, 0.5, 30, NEAR, (_, __, ___, v) => 3.6 - v * 3); }
      const d = out.finish();
      p.paste(new Uint32Array(d.buffer), out.w, 0, 41);
      grass(p, 0, 32, 103, 15, 6, NEAR, 4.4);
      // What holds the whole thing up, mostly habit.
      beam(p, 58, 0, 154, 92, 5);
      beam(p, 252, 0, 160, 92, 5);
      for (const x of [55, 157, 255]) {
        p.shadow(x, 99, 15, 3.4, 2.4);
        beam(p, x, -4, x, 98, 9);
        for (const y of [13, 51, 86]) p.oval(x, y, 1.6, 1.6, STUFF.chrome, (_, __, u, v) => 5.6 - (u + v) * 2, { ink: true });
        p.box(x - 7, 94, 14, 6, STUFF.steel, (_, __, u) => 4 - u * 2, { ink: true, edge: 1, grain: rough(0.8, 3, x) });
      }
      // The hole, seen from the wrong side. The night of a different film is in it.
      const hole = [200, 15, 207, 19, 208, 28, 204, 34, 214, 36, 221, 44, 220, 52, 212, 50, 212, 60, 216, 79, 206, 80, 202, 66, 198, 80, 187, 79, 191, 60, 189, 51, 181, 53, 179, 46, 186, 37, 197, 34, 193, 27, 194, 19];
      p.fill(hole.map((v, i) => v + (i % 2 ? (v < 50 ? -1.5 : 1) : v < 200 ? -1.5 : 1.5)), BEAM, (x, y) => 6 + (chance(x >> 1, y >> 1, 2) - 0.5) * 3, { ink: true });
      p.fill(hole, ['#1c2a6b', '#3a3f86', '#5c5098', '#8a5f9e', '#bc7690', '#e49470', '#f8bc78', '#ffe4a4'], (x, y, _, v) => v * 7.6 + (chance(x, y, 9) > 0.99 && v < 0.5 ? 4 : 0), { glows: true });
      for (const pts of [[208, 26, 216, 20, 218, 23, 223, 17], [181, 50, 173, 58, 170, 56], [214, 78, 222, 83], [187, 78, 180, 84, 182, 87]]) p.line(pts, BEAM, 6.4).line(pts.map((v) => v + 0.5), BEAM, 0);
      p.lamp(200, 48, 56, '#ff9a5a', 0.6).lamp(200, 104, 50, '#ff9a5a', 0.55, 0.3, 1.8);
      // The breaker box, and everything that has been added to it since.
      wire(p, [84, -2, 86, 12, 82, 24, 84, 34], STUFF.steel, 3);
      wire(p, [112, -2, 108, 18, 110, 34], STUFF.red, 2);
      wire(p, [100, -2, 103, 14, 98, 34], STUFF.gold, 2);
      wire(p, [92, 70, 90, 86, 97, 95, 88, 101], STUFF.steel, 2);
      wire(p, [104, 70, 106, 82, 126, 90, 154, 84], STUFF.gold, 2);
      p.fall(74, 73, 48, 4, -1.6).box(72, 32, 48, 40, STUFF.teal, (_, __, u, v) => 4.6 - u * 1.2 - v * 0.8, { ink: true, edge: 1.5, grain: rough(0.5, 8, 5) }).box(75, 35, 42, 34, STUFF.teal, (_, __, u, v) => 4.2 - u * 0.8 - v * 0.8, { edge: -1.3, grain: rough(0.4, 7, 6) });
      p.fill([83, 38, 109, 37.5, 109.5, 53, 83.5, 53.5], STUFF.gold, (_, __, u) => 5.6 - u, { ink: true, edge: 1 }).fill([98, 39, 90.5, 46.5, 95, 46.5, 92.5, 52, 101, 44.5, 96.5, 44.5], STUFF.night, 0);
      p.text('ZAP', 96, 61, STUFF.red, 3.6, { gap: 1, shade: 1.6 }).box(112.5, 48, 4, 9, STUFF.chrome, (_, __, u) => 5.4 - u * 2, { ink: true });
      for (const [x, y] of [[74, 34], [117, 34], [74, 69], [117, 69]]) stud(p, x, y);
      // Somebody lives here.
      p.shadow(284, 103, 38, 6, 3);
      p.box(257, 75, 55, 27.5, STUFF.wood, (x, y) => 4.1 + (cloud(x / 24, y / 1.4, 8) > 0.64 ? -1.1 : 0) + ((y - 150) % 14 === 0 ? -2.6 : (y - 150) % 14 === 1 ? 1 : 0), { ink: true, edge: 1.2 });
      for (const x of [258, 306]) p.box(x, 75.5, 5, 26.5, STUFF.wood, (_, __, u) => 5.4 - u * 2, { ink: true }).dot(x + 2, 79, STUFF.steel, 6).dot(x + 2, 98, STUFF.steel, 6);
      p.fill([268, 84, 272, 82.5, 278, 84, 285, 82.5, 292, 84, 299, 83, 301, 87, 299.5, 94, 292, 95.5, 284, 94.5, 276, 95.5, 269, 94, 267, 89], STUFF.night, 0.4, { ink: true }).text('SNACKS', 284.5, 79, STUFF.night, 0.6, { font: 'tiny', gap: 1 });
      p.fill([297, 105, 304, 102, 308, 105, 303, 108], STUFF.red, 4, { ink: true, edge: 1 }).box(261, 104.5, 8, 4, STUFF.glass, 5, { ink: true, edge: 1 }).oval(276, 107.5, 3, 1.2, STUFF.paper, 5, { ink: true });
      for (let i = 0; i < 16; i++) p.ball(250 + chance(i, 1, 9) * 62, 107 + chance(i, 2, 9) * 9, 1, 0.9, ['#6a3a2c', '#a8683c', '#d89c50', '#f0c470', '#fae09a', '#fff2c8', '#fffce8', '#ffffff'], {}, 4);
      p.lamp(8, 76, 52, '#7a90ff', 0.6).lamp(20, 108, 52, '#7a90ff', 0.5, 0.3);
    },
  }],
  objects: {
    breakers: (p) => {
      p.box(72, 32, 48, 40, STUFF.night, 2.4, { ink: true, edge: 1.3 }).box(74, 34, 44, 36, STUFF.steel, (_x, y) => 2.6 - (y / S - 34) * 0.02, { edge: -1.2, grain: rough(0.4, 5, 3) }).box(95.5, 34, 1, 36, STUFF.night, 0.4);
      p.box(75.5, 36, 19, 8, STUFF.paper, 5.6, { ink: true }).text('PLAY', 85.5, 40, STUFF.night, 1, { font: 'tiny' }).box(97.5, 36, 20, 8, STUFF.paper, 5.6, { ink: true }).text('BOOTH', 108, 40, STUFF.night, 1, { font: 'tiny' });
      p.fill([120, 32, 130, 28, 130, 76, 120, 72], STUFF.teal, (_, __, u) => 5.4 - u * 2, { ink: true, edge: 1.3 }).box(122, 46, 5, 9, STUFF.paper, 4, { holes: (_, y) => y % 4 === 0 });
      lever(p, true);
      p.box(100, 46.5, 14, 22, STUFF.night, 1, { ink: true, edge: -1 });
      for (const y of [49, 63.5]) p.box(102.5, y, 9, 3, STUFF.chrome, (_, __, ___, v) => 6 - v * 3, { ink: true });
      for (const [x, c] of [[76, STUFF.red], [93.5, STUFF.gold], [116, STUFF.teal]] as const) p.line([x, 70, x - 0.5, 66, x + 1, 62, x, 57], c, 4.6, 1, { soft: true });
    },
    playSwitch: (p) => { p.box(77, 45.5, 17, 24, STUFF.steel, 2.4); lever(p, false); },
    fuseSocket: (p) => void p.box(104, 51, 6, 13, STUFF.lamp, (_, __, u) => 6.6 - Math.abs(u - 0.35) * 3, { ink: true, glows: true }).line([107, 52, 106, 57, 108, 60, 107, 63.5], STUFF.red, 4, 1, { glows: true }).box(102.5, 49, 9, 3, STUFF.chrome, (_, __, ___, v) => 6 - v * 3, { ink: true }).box(102.5, 63.5, 9, 3, STUFF.chrome, (_, __, ___, v) => 6 - v * 3, { ink: true }).lamp(107, 57.6, 17, '#ffe08a', 0.9),
  },
  live: (l, t) => {
    const blink = Math.sin(t * 0.9) > 0.94 || Math.sin(t * 2.3 + 1) > 0.985;
    const look = Math.sin(t * 0.37) > 0 ? 0.5 : -0.5;
    for (const x of [279, 288]) {
      if (blink) l.box(x - 1.5, 89, 3.5, 0.5, '#8a7a3a');
      else l.box(x - 1, 87, 2.5, 4, '#f3dc6a').box(x - 1.5, 87.5, 3.5, 3, '#f3dc6a').box(x - 1, 87.5, 1, 1, '#fff6b8').box(x + look, 87.5, 1, 3, '#120d1d').glow(x, 89, 7, '#ffe06a', 0.35);
    }
    if (drift(t * 5, 14) > 0.8) { const n = Math.floor(t * 14); l.glow(124, 88, 13, '#9fe4ff', 0.8); let [x, y] = [122, 88]; for (let k = 0; k < 5; k++) { const [a, b] = [x + (chance(n, k, 1) - 0.2) * 4, y + (chance(n, k, 2) - 0.5) * 6]; l.line(x, y, a, b, k % 2 ? '#ffffff' : '#bfeeff'); [x, y] = [a, b]; } }
  },
};
