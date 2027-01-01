/** The cellar: 320 by 136. Something down here is in charge. */
import { type Paint, S, STUFF, chance, cloud } from '../../paint.ts';
import { type Live, drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { weave } from '../art.ts';
import { BONE, BRASS, GREENWARE, IRON, MAHOGANY, STONE, WALNUT, corners, plaque } from './house.ts';

const ROSY = ['#3a1830', '#5c2840', '#844050', '#ac6064', '#cc8878', '#e6b094', '#f6d4b4', '#fff0dc'];
const RUST = ['#1c0c18', '#341820', '#542824', '#783c28', '#a0562e', '#c67a3c', '#e4a45c', '#f8d490'];

/** Fieldstones, no two alike, in rows that gave up being rows. */
const stones = (x: number, y: number): number => {
  const row = Math.floor((y + cloud(x / 34, 1, 3) * 5) / 17);
  const wide = 30 + Math.floor(chance(row, 1, 91) * 12);
  const at = x + chance(row, 2, 91) * 40;
  const col = Math.floor(at / wide);
  const jog = (chance(col, row, 92) - 0.5) * 8;
  const [u, v] = [((at % wide) + wide) % wide, (((y + cloud(x / 34, 1, 3) * 5) % 17) + 17) % 17];
  const e = Math.min(u - Math.max(0, jog) * 0.2, wide - u, v, 17 - v) + (chance(x >> 1, y >> 1, 93) - 0.5) * 1.2;
  if (e < 1.3) return -1.9;
  return (chance(col, row, 94) - 0.5) * 1.8 + (v < 4 ? 0.9 : v > 13 ? -0.7 : 0) + (u < 4 ? 0.3 : u > wide - 4 ? -0.5 : 0) + (cloud(x / 5, y / 5, 95) - 0.5) * 1.5;
};

function furnace(p: Paint): void {
  // As big as a bus, and most of it is further back than that.
  p.shadow(104, 104, 42, 4.4, 3.2);
  const iron = (x: number, y: number) => (cloud(x / 9, y / 9, 12) - 0.5) * 1.8 + (cloud(x / 3, y / 14, 13) > 0.7 ? -0.8 : 0);
  for (const [x, w] of [[84, 15], [113, 12]]) { p.box(x, -2, w, 36, IRON, (_, __, u) => 5.6 - Math.abs(u - 0.28) * 5, { ink: true, grain: iron }); for (const y of [7, 23]) p.box(x - 1, y, w + 2, 3, IRON, (_, __, u) => 6.4 - Math.abs(u - 0.28) * 4.6, { ink: true }); }
  p.box(112, 7, 124, 9, IRON, (_, __, ___, v) => 5.8 - Math.abs(v - 0.25) * 5, { ink: true, grain: iron }); for (const x of [140, 176, 212]) p.box(x, 6, 4, 11, IRON, (_, __, ___, v) => 6.4 - Math.abs(v - 0.25) * 5, { ink: true }).line([x + 2, 0, x + 2, 6], IRON, 5, 2);
  p.fill([74, 104, 74, 46, 80, 36, 90, 31, 118, 31, 128, 36, 134, 46, 134, 104], IRON, (_, __, u, v) => 5.4 - Math.abs(u - 0.3) * 4.4 - v * 0.7, { soft: false, ink: true, edge: 1.4, grain: iron });
  p.tone([78, 60, 90, 56, 90, 100, 78, 100], (x, y) => (cloud(x / 6, y / 16, 14) > 0.62 ? 0.8 : 0)).box(75, 100, 58, 4, RUST, (_, __, u) => 3.6 - u * 1.6, { ink: true, edge: 1, grain: iron });
  for (const y of [44, 100]) for (let x = 78; x < 132; x += 6) p.ball(x, y - 1, 1, 1, IRON, {}, 5);
  // Two small round windows over the door. They're only windows.
  for (const x of [112, 123]) p.oval(x, 51, 4.2, 4.2, BRASS, (_, __, u, v) => 5.6 - (u + v) * 1.6, { ink: true, edge: 1 }).oval(x, 51, 2.7, 2.7, ['#180810', '#341018', '#58181c', '#842a20'], 1.6);
  // The knob.
  p.ball(114, 60, 2.6, 2.6, STUFF.red, { ink: true }, 4.4).box(113.6, 57.4, 0.8, 2.6, BONE, 6);
  // The grate, like teeth.
  p.fill([82, 92, 82, 70, 86, 65, 120, 65, 124, 70, 124, 92], IRON, 4.6, { ink: true, edge: 1.4 }).fill([85, 90, 85, 71, 88, 67.5, 118, 67.5, 121, 71, 121, 90], STUFF.night, (_, __, ___, v) => 0.4 + v * 0.8);
  p.box(94, 94, 18, 8, BONE, (_, __, u) => 5.2 - u * 1.2, { ink: true, edge: 1 }).text('NO', 103.25, 98.25, STUFF.red, 3);
}
/** Cold iron bars, in front of whatever there is. */
const bars = (p: Paint) => { for (let x = 88; x < 121; x += 5) p.fill([x, 68, x + 2, 68, x + 2, 89, x + 1, 91, x, 89], IRON, (_, __, u) => 5 - u * 3, { ink: true }); };

/** The needle goes from COLD all the way round. */
function gauge(p: Paint, level: number): void {
  p.oval(90, 51, 8.6, 8.6, BRASS, (_, __, u, v) => 6 - (u + v) * 1.8, { ink: true, edge: 1.4 }).oval(90, 51, 6.8, 6.8, BONE, (_, __, u, v) => 6.2 - (u + v) * 1.1 - (level > 2 ? 0.4 : 0), { edge: -1.2, glows: level > 1 });
  const at = (a: number, r: number) => [90 + Math.sin(a) * r, 51 - Math.cos(a) * r] as const;
  for (let k = 0; k <= 10; k++) { const a = -2.2 + k * 0.44; const [x, y] = at(a, 5.6); p.box(x - 0.5, y - 0.5, 1, 1, k > 7 ? STUFF.red : STUFF.night, k > 7 ? 4 : 1, { glows: level > 1 }); }
  const a = [-2.2, -1.1, 0, 1.1, 2.2][level - 1];
  p.line([90, 51, ...at(a, 5)], STUFF.red, 2.4, 2).line([90, 51, ...at(a, 4.6)], STUFF.night, 0).oval(90, 51, 1.1, 1.1, BRASS, 5, { ink: true });
  p.line([86, 46.4, 88, 45.4], BONE, 7, 1);
}

function guestRoom(p: Paint): void {
  // A frame in the rock, and a room in it with the lamp on.
  p.box(234, 27, 80, 77, MAHOGANY, (_, __, u) => 4.6 - u * 0.8, { ink: true, edge: 1.4 }).box(239, 32, 70, 72, ROSY, (x, _, u, v) => 5 - v * 1 - Math.abs(u - 0.7) * 1.2 + (Math.floor(x / 9) & 1 ? 0.5 : -0.3), { edge: -1.4 });
  // Roses. Very many roses.
  for (let r = 0; r < 5; r++) for (let k = 0; k < 8; k++) { const [x, y] = [243 + k * 9 + (r & 1) * 4.5, 38 + r * 9]; if (x < 306) p.oval(x, y, 1.3, 1.3, ROSY, 2.2).dot(x - 0.25, y - 0.5, ROSY, 6).dot(x + 1, y + 1.4, GREENWARE, 4).dot(x - 1.5, y + 1, GREENWARE, 4); }
  p.box(239, 76, 70, 3, MAHOGANY, 5, { ink: true, edge: 1 }).box(239, 79, 70, 25, MAHOGANY, 2.6);
  // A picture of the house. It has one window with a face in it.
  p.box(246, 41, 16, 14, BRASS, 4.4, { ink: true, edge: 1.2 }).box(248, 43, 12, 10, STUFF.night, 2).fill([250, 52, 250, 47.6, 253.6, 44.6, 257.6, 47.6, 257.6, 52], STUFF.night, 5).box(253, 48, 2, 2, STUFF.lamp, 6, { glows: true });
  // A nice lamp, on a small table.
  p.box(287, 72, 18, 2, MAHOGANY, 5.4, { ink: true, edge: 1 }).box(289, 74, 2, 30, MAHOGANY, 4).box(301, 74, 2, 30, MAHOGANY, 3.4).fill([292.6, 72, 294.4, 66, 292.8, 62, 299.2, 62, 297.6, 66, 299.4, 72], STUFF.teal, (_, __, u) => 5.4 - u * 2.4, { ink: true, soft: true }).fill([288, 61, 291.4, 50, 300.6, 50, 304, 61], STUFF.lamp, (x, _, u, v) => 6.2 - Math.abs(u - 0.5) * 3 - v * 0.4 + (x % 6 === 0 ? -0.8 : 0), { glows: true }).box(288, 60.5, 16, 1, STUFF.lamp, 3.4, { glows: true });
  plaque(p, 274, 21, 'GUESTS');
}
const lower = (p: Paint) => {
  const grain = (x: number, y: number) => (cloud(x / 2.4, y / 30, 81) > 0.64 ? -0.8 : 0);
  p.box(238, 74, 72, 30, GREENWARE, (_, __, u, v) => 4.4 - u * 1 - v * 0.6, { ink: true, edge: 1.4, grain }).box(236.5, 72.5, 75, 3, GREENWARE, 5.6, { ink: true, edge: 1 });
  for (const x of [245, 277]) p.box(x, 80, 26, 20, GREENWARE, 2.2, { edge: -1.4 }).box(x + 2, 82, 22, 16, GREENWARE, (_, __, u, v) => 4.6 - u - v * 0.6, { edge: 1.3, grain });
  // All rust.
  for (const y of [78, 95]) p.box(235, y, 12, 4, RUST, (a, b) => 4.4 + (chance(a, b, 82) - 0.5) * 2, { ink: true }).tone([236, y + 4, 246, y + 4, 244, y + 10, 238, y + 9], (x, y2) => (cloud(x / 2, y2 / 6, 83) > 0.5 ? -1.2 : 0));
  p.ball(305.5, 87, 1.8, 1.8, BRASS, { ink: true }, 4.6);
};

export const cellar: Art = {
  air: 'cellar',
  light: { tint: '#d8d2e2', shade: '#7c7ab4', rim: '#ffb868', from: 1, ground: 0.55 },
  lamps: [{ x: 153, y: 30, r: 120, color: '#ffc880', power: 0.35 }, { x: 290, y: 56, r: 80, color: '#ffb868', power: 0.45 }],
  layers: [{
    depth: 1,
    paint: (p) => {
      p.air('#b4b0cc', '#6864ac');
      p.box(0, 0, 320, 100, STONE, (_, __, ___, v) => 3 + v * 0.6, { grain: stones }).wear(0, 0, 320, 100, -0.9, 40, 9, 0.45);
      // Damp, and where the damp has been.
      for (let i = 0; i < 12; i++) { const x = chance(i, 1, 96) * 320; p.fall(x, 6, 2 + chance(i, 2, 96) * 5, 30 + chance(i, 3, 96) * 50, -1.1, 0); }
      p.box(0, 98, 320, 38, STONE, (_, __, ___, v) => 3.2 - v * 0.4, { grain: (x, y) => (cloud(x / 26, y / 6, 97) - 0.5) * 2.6 + (chance(x, y, 98) > 0.94 ? -1 : chance(x, y, 98) < 0.03 ? 1 : 0) }).fall(0, 98, 320, 8, -2.4, 0);
      for (const pts of [[20, 124, 60, 120, 78, 126], [150, 130, 178, 126, 214, 131, 240, 128], [262, 118, 290, 114, 318, 117]]) p.line(pts, STONE, 1, 1, { soft: true });
      // Puddles, with the lamp in them.
      for (const [x, y, r] of [[120, 120, 20], [250, 127, 24], [58, 129, 15]]) p.oval(x, y, r, r * 0.2, STUFF.glass, (a, _, _u, v) => 1.8 + (1 - v) * 1.4 + (cloud(a / 9, 1, x) > 0.6 ? 1 : 0), { edge: -1 });
      // Beams.
      p.box(0, 0, 320, 4, WALNUT, 2, { ink: true }); for (let x = 12; x < 320; x += 44) p.box(x, 0, 10, 10, WALNUT, (_, __, u, v) => 4.4 - u * 1.4 - v, { ink: true, edge: 1.2 });
      // Stairs back up. There are eight of them from here.
      p.fill([0, 104, 0, 2, 18, 2, 54, 104], STUFF.night, 0.8);
      for (let k = 7; k >= 0; k--) { const y = 96 - k * 11; const w = 48 - k * 4; p.box(4, y + 2, w, 9, STUFF.night, 1).box(4, y, w, 3, WALNUT, (x, _, u, v) => 5.6 - v * 2.4 - Math.abs(u - 0.5) + (cloud(x / 8, k, 4) > 0.62 ? -0.9 : 0), { ink: true, edge: 1 }); }
      for (const [dx, t] of [[0, 1], [0.8, 4.6], [1.6, 5.4]]) p.line([55 - dx, 104, 26 - dx, 8], WALNUT, t, dx ? 2 : 5); p.box(50, 82, 5, 22, WALNUT, (_, __, u) => 5.4 - u * 2.6, { ink: true, edge: 1 });
      furnace(p); bars(p);
      // A hook, waiting for something.
      p.line([149, 0, 149, 16], IRON, 5, 2).line([149, 16, 149, 20, 151, 22.5, 154, 21.5, 154.6, 18], BRASS, 5, 2, { soft: true });
      // Where one stands to be told things.
      p.oval(188, 114, 36, 7, MAHOGANY, 2, { ink: true }).oval(188, 114, 35, 6.6, STUFF.red, (x, y) => 2.8 + (cloud(x / 9, y / 3, 4) - 0.5) * 1.8, { edge: 0.8 }).oval(188, 114, 28, 5, BRASS, 3).oval(188, 114, 26.5, 4.6, STUFF.red, (x, y, _, v) => 3.4 - v + (cloud(x / 9, y / 3, 4) - 0.5) * 1.8);
      // And worn through, in the middle, by knees.
      for (const d of [-5, 5]) p.oval(188 + d, 114.6, 3.4, 1.5, BONE, 2.6);
      guestRoom(p);
      p.lamp(296, 56, 62, '#ffb050', 0.85, 1, 1.5).lamp(280, 112, 62, '#ffa448', 0.5, 0.3, 1.5).lamp(153, 32, 120, '#ffc070', 0.34, 1, 1.5).lamp(30, 30, 60, '#8090d8', 0.24);
      corners(p, 320, 0.66, '#05040f');
    },
  }],
  objects: {
    gauge,
    furnaceFire: (p) => {
      p.fill([85, 90, 85, 71, 88, 67.5, 118, 67.5, 121, 71, 121, 90], STUFF.lamp, (x, y, u, v) => 1 + v * 4.4 - Math.abs(u - 0.5) * 2.4 + (cloud(x / 5, y / 9, 6) - 0.5) * 2, { glows: true });
      bars(p); p.lamp(103, 82, 40, '#ff6a24', 0.9, 1, 1.4);
    },
    lightHook: (p) => {
      // Whatever it was that you brought, it does.
      p.fill([150, 26, 158, 26, 160, 29, 160, 37, 157, 40, 151, 40, 148, 37, 148, 29], BRASS, 3.4, { ink: true, edge: 1 }).fill([150, 29, 158, 29, 158.4, 37, 149.6, 37], STUFF.lamp, (_, __, u, v) => 6.8 - Math.hypot(u - 0.5, v - 0.6) * 2.4, { glows: true }).line([151, 26, 152.4, 22, 155.6, 22, 157, 26], BRASS, 5, 2, { soft: true });
      for (const x of [151.5, 156.5]) p.box(x, 29, 0.5, 8, BRASS, 2); p.lamp(154, 33, 24, '#ffe0a0', 0.4);
    },
    guestDoor: (p, state) => {
      if (state === 1) return lower(p);
      // Open at last: it's against the wall, and the whole room's there.
      p.box(239, 79, 70, 25, MAHOGANY, 2.6).box(287, 72, 18, 2, MAHOGANY, 5.4, { ink: true, edge: 1 }).box(289, 74, 2, 30, MAHOGANY, 4).box(301, 74, 2, 30, MAHOGANY, 3.4).fill([239, 98, 309, 98, 311, 104, 237, 104], ROSY, (_, __, ___, v) => 2.6 + v, { ink: true });
      p.fill([239, 74, 232, 70, 232, 108, 239, 104], GREENWARE, (_, __, u) => 3.4 + u * 1.6, { ink: true, edge: 1.3 });
    },
    // In the dark it's `live` that does it. With a light, there's nothing to do.
    gloom: () => undefined,
  },
  live: (l, t, on) => {
    if (on.gloom === 1) return gloom(l, t);
    l.glow(296, 56, 30, '#ffb860', 0.16 + 0.05 * drift(t * 3, 4));
    if (on.lightHook) l.glow(154, 33, 60, '#ffd890', 0.3 + 0.06 * drift(t * 4, 2));
    if (on.furnaceFire) {
      for (let i = 0; i < 7; i++) { const h = 6 + drift(t * 6 + i, i + 3) * 13; l.box(90.5 + i * 5, 90 - h, 2.5, h, '#ff8a30', 0.85).box(91 + i * 5, 90 - h * 0.66, 1.5, h * 0.66, '#ffd070').box(91.5 + i * 5, 90 - h * 0.3, 0.5, h * 0.3, '#fffbe0'); }
      const hot = Math.max(1, on.gauge ?? 1);
      l.glow(103, 80, 30 + hot * 9, '#ff6a24', 0.24 + hot * 0.05 + 0.1 * drift(t * 5, 1)).glow(103, 106, 40 + hot * 6, '#ff6a24', 0.2 + hot * 0.04, 0.26);
      for (const x of [112, 123]) l.box(x - 1.5, 49.5, 3, 3, hot > 3 ? '#ffd070' : '#ff7a30', 0.9);
      for (let i = 0; i < hot * 3; i++) { const u = (t * (0.3 + (i % 3) * 0.1) + i * 0.37) % 1; l.dot(98 + Math.sin(i * 7 + t) * 14, 66 - u * 50, '#ffb050', 1 - u, 1 + (i & 1)); }
    }
    // A drop, somewhere.
    const u = (t * 0.6) % 1;
    if (u < 0.5) l.box(222, 17 + u * u * 400, 0.5, 2, '#a8c0e8', 0.8);
    else l.box(222 - (u - 0.5) * 8, 117, (u - 0.5) * 16, 0.5, '#a8c0e8', 1 - u);
  },
};

/** Before there's a light: the stairs, and shapes. */
function gloom(l: Live, t: number): void {
  l.put('cellar gloom', 0, 0, 320, 136, (p) => p.box(0, 0, 320, 136, ['#020108', '#04030c', '#070512', '#0a0818', '#0e0c20', '#141028', '#1a1632', '#221e40'], (x, y) => weave(2.4 - Math.hypot((x / S - 24) / 110, (y / S - 76) / 130) * 1.6, x, y), { glows: true, holes: (x, y) => weave(Math.min(1.45, Math.hypot((x / S - 18) / 74, (y / S - 82) / 92) * 1.5 - 0.62), x, y) < 1 }), { a: 0.93 });
  // It can see you perfectly well.
  if (Math.sin(t * 0.7) > -0.8) for (const d of [0, 6.5]) l.box(185 + d, 64, 2, 1, '#8a3420', 0.5 + 0.3 * drift(t, 3));
}
