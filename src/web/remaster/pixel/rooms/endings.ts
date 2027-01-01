/** Places that only exist once a night has gone wrong. */
import { Paint, S, STUFF, boards, chance, cloud, planks, rough } from '../paint.ts';
import { type Live, drift } from '../live.ts';
import { type Light } from '../../roto/figure.ts';
import { type Art, grass, hills, sky } from './art.ts';
import { lot } from './lot.ts';

const plain = (color: string, light: Light): Art => ({ light, layers: [{ depth: 1, paint: (p) => void p.box(0, 0, 320, 136, [color, color], 4, { glows: true }) }] });
const DIM: Light = { tint: '#8d8ab8', shade: '#5c58a0', rim: '#6a78c8', from: -1, ground: 0.3 };
const DARK = ['#020106', '#06040e', '#0c0818', '#140e24', '#1e1634', '#2c2148', '#40325f', '#5c4a80'];

export const dark = plain('#050309', { ...DIM, tint: '#5a5878', shade: '#3c3a60' });
export const white: Art = { ...plain('#fffdf6', { tint: '#ffffff', rim: '#ffffff', from: 1 }), noShadows: true };

// ---- Eyes ----

const eye = (l: Live, x: number, y: number, s: number, t: number, id: number) => {
  if (Math.sin(t * (0.8 + (id % 5) * 0.2) + id * 3) > 0.96) return;
  const look = Math.round(Math.sin(t * 0.5 + id) * 0.9 * s) / 2;
  const r = Math.max(1, Math.round(s * 1.6 * 2) / 2);
  for (const d of [-1, 1]) {
    const cx = Math.round((x + d * 2.8 * s) * 2) / 2;
    l.put(`eye ${r}`, -10, -10, 20, 20, (p) => p.oval(0, 0, r, r * 1.25, ['#5a3a10', '#a87a20', '#e8b838', '#fbe06a', '#fff8b8'], (_, __, u, v) => 6.4 - (u + v) * 2.2, { glows: true }), { dx: cx, dy: y });
    l.box(cx + look - 0.25 * s, y - s * 1.4, Math.max(0.5, 0.6 * s), s * 2.8, '#120d1d');
  }
  l.glow(x, y, 9 * s, '#ffc83a', 0.22);
};
export const eyes: Art = {
  light: DIM,
  layers: [{ depth: 1, paint: (p) => {
    // Something with slats, from inside.
    p.box(0, 0, 320, 136, DARK, 1.6, { grain: boards(38, 5, 300) }).wear(0, 0, 320, 136, -0.8, 40, 3, 0.5);
    for (let y = 18; y < 136; y += 19) p.box(0, y - 0.5, 320, 1, DARK, 4, { holes: (x) => cloud(x / 30, y, 4) > 0.55 });
  } }],
  objects: { moreEyes: () => undefined },
  live: (l, t, on) => {
    eye(l, 158, 66, 2.6, t, 0);
    const count = [0, 7, 22, 64][on.moreEyes ?? 0];
    for (let i = 0; i < count; i++) eye(l, 12 + ((i * 134) % 296), 10 + ((i * 41) % 118), 0.8 + (i % 4) * 0.35 + (count > 60 ? 0.3 : 0), t, i + 1);
  },
};

// ---- The ride home, seen in the mirror ----

const DASH = ['#12081a', '#200e24', '#34152e', '#4e2038', '#6c2e42', '#8e444c', '#b4625a', '#e09478'];
const SEAT = ['#0c0818', '#160e26', '#221636', '#302046', '#443058', '#5e4670', '#80648c', '#a88cac'];
const MIRROR = [66, 17.5, 254, 17.5, 257, 21, 254, 50, 66, 50, 63, 21];
const KID = ['#1a1238', '#241a48', '#33265c', '#463674', '#5e4a8e', '#7c66aa', '#a48cc6', '#d4bce4'];
/** Only shapes against the back window: any three kids could be sitting there. */
const rider = (p: Paint, x: number, tilt: number, hair: number, tall = 0) => {
  const [a, y] = [x + tilt * 2, 29 - tall];
  p.fill([x - 18, 50, x - 16, 42, x - 6, 38.5, x + 6, 38.5, x + 16, 42, x + 18, 50], KID, (_, __, u, v) => 2.8 - u - v * 0.6, { ink: true, edge: 1.8 }).box(a - 3, 35, 6, 5, KID, 1.4);
  if (hair === 0) for (const d of [-1, 1]) p.ball(a + d * 9, y - 4, 4, 4, KID, { ink: true }, 2.4);
  if (hair === 1) p.fill([a - 10.5, y + 11, a - 10.5, y - 4, a - 6, y - 10.5, a + 6, y - 10.5, a + 10.5, y - 4, a + 10.5, y + 11], KID, (q) => 1.8 + (q % 7 === 0 ? 1.4 : 0), { soft: true, ink: true, edge: 1.4 });
  p.oval(a, y, 7.8, 9.6, KID, (_, __, u, v) => 3.8 - u * 1.4 - v * 0.8, { ink: true, edge: 1.4 });
  p.fill([a - 8.5, y - 1, a - 8, y - 7, a - 3, y - 11, a + 4, y - 11, a + 8, y - 7, a + 8.5, y - 1, a + 5, y - 5, a - 4, y - 5], KID, (q) => 1.6 + (q % 5 === 0 ? 1.2 : 0), { ink: true, edge: 1.4 });
  if (hair === 2) p.fill([a - 9, y - 4.5, a - 8, y - 10, a, y - 12.5, a + 8, y - 10, a + 9, y - 4.5], KID, 3.4, { ink: true, edge: 1.4 }).box(a - 13, y - 5.5, 12, 2, KID, 4, { ink: true });
  for (const d of [-1, 1]) p.box(a + d * 3.2 - 1, y, 2, 1, KID, 7).box(a + d * 3.2 - 0.5, y, 1, 1, KID, 0);
  p.box(a - 1.5, y + 5, 3, 0.5, KID, 1);
};
export const ride: Art = {
  air: 'car',
  light: DIM,
  layers: [{ depth: 1, paint: (p) => {
    sky(p, 320, 72, { clouds: 1 });
    hills(p, 320, 70, ['#07061a', '#0b0a22', '#100f2c', '#161538', '#1e1d46', '#2a2a58', '#3c3c70', '#56588c'], 11, 14, 9);
    // The road, and what the headlights make of it.
    p.fill([150, 66, 170, 66, 250, 97, 70, 97], STUFF.steel, (_x, _y, u, v) => 1.2 + (1 - Math.abs(u - 0.5) * 2) * 2.2 - v * 0.6, { grain: (x, y) => (chance(x, y, 3) > 0.88 ? 0.9 : 0) }).line([150, 66, 70, 97], STUFF.cream, 2.4).line([170, 66, 250, 97], STUFF.cream, 2.4);
    for (const s of [-1, 1]) grass(p, s < 0 ? 0 : 236, s < 0 ? 84 : 320, 92, 11, 8 + s, ['#05060f', '#0a0e1c', '#10182a', '#182436', '#223444', '#304a50', '#486660', '#6c8c70'], 2.6);
    // Posts, a dashboard and somebody else's steering wheel.
    p.fill([0, 0, 20, 0, 9, 97, 0, 97], DARK, (_, __, u) => 1.6 + u * 1.8, { ink: true }).fill([320, 0, 300, 0, 311, 97, 320, 97], DARK, 2, { ink: true, edge: 1.4 }).box(0, 0, 320, 11, DARK, (x, y) => 2.4 + (chance(x, y, 5) > 0.8 ? 0.8 : 0), { ink: true });
    p.fill([0, 92, 80, 86, 240, 86, 320, 92, 320, 136, 0, 136], DASH, (_, __, ___, v) => (v < 0.1 ? 5.4 : v < 0.2 ? 4 : 3.2 - v * 1.8), { ink: true, edge: 1.3, grain: rough(0.4, 5, 3) }).line([0, 101, 80, 95, 240, 95, 320, 101], DASH, 1).line([0, 101.5, 80, 95.5, 240, 95.5, 320, 101.5], DASH, 5);
    for (const x of [168, 200]) {
      p.oval(x, 108, 11.5, 11.5, STUFF.chrome, (_, __, u, v) => 5.6 - (u + v) * 2, { ink: true }).oval(x, 108, 10, 10, STUFF.night, 2, { edge: -1 });
      for (let k = 0; k <= 8; k++) { const a = Math.PI * (0.8 + (k / 8) * 1.4); p.line([x + Math.cos(a) * 8.6, 108 + Math.sin(a) * 8.6, x + Math.cos(a) * 6.8, 108 + Math.sin(a) * 6.8], ['#3aa88a', '#8affd0'], 5, 1, { glows: true }); }
      p.line([x, 108, x + 5, 102], ['#ff5a3a', '#ffa070'], 4, 1, { glows: true }).lamp(x, 108, 16, '#5affc0', 0.35);
    }
    p.box(222, 98, 52, 18, SEAT, 2.4, { ink: true, edge: 1.3 }).box(227, 101, 30, 7, STUFF.lamp, (_, __, ___, v) => 5 - v * 2, { ink: true, glows: true }).box(240, 101, 1, 7, STUFF.red, 4, { glows: true });
    for (const x of [228, 234, 240, 246, 252]) p.box(x, 110.5, 4, 3, STUFF.cream, 4, { edge: 1, ink: true });
    for (const x of [264, 269]) p.ball(x, 107, 2, 2, STUFF.chrome, { ink: true });
    const ring: number[] = [];
    for (let k = 0; k <= 60; k++) ring.push(88 + Math.cos((k / 60) * 6.2832) * 46, 130 + Math.sin((k / 60) * 6.2832) * 36);
    p.line(ring, SEAT, 0, 13).line(ring, SEAT, (_x, y, _, v) => 3.6 - v * 1.4 - (y / S - 94) * 0.02, 10).line(ring.map((v, i) => v - (i % 2 ? 1.2 : 0)), SEAT, 6, 1);
    p.fill([48, 122, 128, 122, 121, 133, 55, 133], SEAT, (_, __, ___, v) => 4.6 - v * 2, { ink: true, edge: 1.2 }).oval(88, 127, 10, 8, SEAT, (_, __, u, v) => 5 - (u + v), { ink: true, edge: 1.3 });
    p.box(158, 9, 4, 8, DARK, 3, { ink: true }).fill([62, 14, 258, 14, 262, 20, 258, 53.5, 62, 53.5, 58, 20], STUFF.chrome, (_, __, u, v) => 5 - v * 3 - u * 0.8, { ink: true, edge: 1.3 });
    p.fill(MIRROR, ['#101440', '#1e1c50', '#3a2860', '#5c3468', '#843f66'], (_, __, ___, v) => v * 7.4, { edge: -1 });
  } }],
  objects: { mirrorGlass: (p, state) => {
    p.fill([66, 42, 254, 42, 254, 50, 66, 50], DASH, (x, _, __, v) => 4.6 - v * 2 + (x % 23 === 0 ? -1.4 : 0), { edge: 1 });
    rider(p, 98, 0.6, 2);
    rider(p, 141, -0.3, 1, 1);
    rider(p, 180, 0.2, 0);
    if (state < 2) return;
    // And then again.
    const LINEN = ['#1c1830', '#3a3450', '#5e5672', '#867e94', '#aca4b2', '#cec8cc', '#e8e4dc', '#fffef0'];
    const wound = (x: number, y: number) => { const k = (y * 2 + Math.round(Math.sin(x / 8) * 3) + 600) % 13; return k < 2 ? -2 : k < 4 ? 0.8 : 0; };
    p.fill([206, 50, 208, 41, 217, 37.4, 231, 37.4, 240, 41, 242, 50], LINEN, (_, __, u) => 5 - u * 2.4, { ink: true, grain: wound }).oval(224, 28, 9, 11, LINEN, (_, __, u) => 5.4 - u * 2.6, { ink: true, grain: wound }).box(216, 25, 16, 4, LINEN, 0);
    for (const d of [-1, 1]) p.oval(224 + d * 3.6, 27, 1.8, 1.5, ['#e8b838', '#fff4a8'], 5, { glows: true }).box(223.5 + d * 3.6, 26.5, 1, 1.5, LINEN, 0);
    p.line([238, 42, 245, 46, 243, 50], LINEN, 5, 3, { soft: true });
  } },
  live: (l, t) => {
    for (let k = 0; k < 6; k++) { const u = ((k / 6 + t * 0.32) % 1) ** 2.4; l.box(160 - 0.5 - u * 3, 67 + u * 26, 1 + u * 6, 0.5 + u * 4, '#f0b04c', 0.35 + 0.6 * u); }
    // A lamp goes by.
    const u = (t * 0.22) % 1;
    const a = Math.max(0, Math.sin(u * Math.PI * 2)) ** 4;
    if (a > 0.05) l.glow(330 - u * 640, 30, 150, '#ffbe6e', 0.5 * a);
  },
};

// ---- A bedroom shelf, weeks later ----

const PAPER = ['#0a0c28', '#0f1234', '#151942', '#1d2150', '#272b60', '#363a74', '#4c508e', '#6c70aa'];
const QUILT = ['#141a42', '#1e285a', '#2c3a76', '#3e5092', '#566cac', '#788ec4', '#a4b6dc', '#dce4f4'];
const HAIR = ['#140c1e', '#24142a', '#382034', '#50303e', '#6c4648', '#8c6054', '#b08468', '#dcb890'];
export const bedroom: Art = {
  air: 'house',
  light: DIM,
  layers: [{ depth: 1, paint: (p) => {
    p.box(0, 0, 320, 98, PAPER, (x, y, _, v) => 2.6 + Math.sin(v * 3) * 0.7 + (x % 36 < 16 ? 0.7 : 0) + (x % 36 === 0 || x % 36 === 16 ? -0.8 : 0) + (Math.hypot((x % 36) - 26, ((y + (Math.floor(x / 36) % 2) * 22) % 44) - 20) < 3 ? 1.6 : 0));
    p.box(0, 96, 320, 40, STUFF.oldWood, (_, __, ___, v) => 2.8 - v, { grain: (x, y) => { const v = (y / S - 96) / 40; const at = 160 + (x / S - 160) / (0.7 + v * 0.55); const n = Math.floor(at / 15); return (at / 15 - n < 0.05 ? -2 : 0) + (chance(n, 0, 8) - 0.5); } }).box(0, 91, 320, 6, PAPER, 4, { ink: true, edge: 1.2 }).fall(0, 97, 320, 7, -1.6);
    // The window, curtains, and the moon on the floor.
    p.box(23, 12, 70, 55, SEAT, 4.4, { ink: true, edge: 1.4 });
    const out = new Paint(60, 46);
    sky(out, 60, 48, { moon: [46, 11, 6.5], stars: 1.2 });
    for (let a = 0; a < 60; a += 0.5) { const h = 42 - 9 * cloud(a / 9, 2, 5) - 2 * cloud(a / 1.6, 3, 5); out.box(a, h, 0.5, 40, ['#05060f', '#0a0e1c', '#10182a', '#182436'], 3); }
    const d = out.finish();
    p.paste(new Uint32Array(d.buffer), out.w, 28, 16).box(57, 16, 2, 46, SEAT, 4, { edge: 1.2 }).box(28, 38, 60, 2, SEAT, 4, { edge: 1.2 }).box(20, 66, 76, 3, SEAT, 5, { ink: true, edge: 1.3 });
    const fold = (x: number, _y: number, u: number, v: number) => 3.6 + Math.sin(x / 2.6 + v * 2) * 1.5 - u;
    p.fill([16, 10, 36, 10, 31, 34, 27, 42, 28, 74, 12, 74], STUFF.purple, fold, { ink: true }).fill([100, 10, 80, 10, 85, 34, 89, 42, 88, 74, 104, 74], STUFF.purple, fold, { ink: true }).box(12, 8, 92, 2, STUFF.gold, 3.6, { ink: true, edge: 1 });
    p.tone([40, 98, 92, 98, 146, 136, 74, 136], 1.8);
    // A shelf with a life on it.
    p.fall(130, 63, 168, 6, -1.6).box(129, 57, 170, 5, STUFF.wood, (_, __, ___, v) => 4.4 - v * 2, { ink: true, edge: 1.3, grain: rough(0.6, 9, 2) });
    for (const x of [142, 280]) p.fill([x, 62.5, x + 6, 62.5, x + 6, 66, x, 74], STUFF.wood, 2.4, { ink: true, edge: 1 });
    for (const [x, h, c, w] of [[139, 24, STUFF.red, 8], [148, 20, STUFF.teal, 7], [156, 27, STUFF.leaf, 9], [166, 22, STUFF.gold, 7], [267, 25, STUFF.purple, 8], [276, 20, STUFF.brick, 9], [286, 23, STUFF.glass, 7]] as const) p.box(x, 57 - h, w, h, c, (_, __, u) => 4.6 - Math.abs(u - 0.35) * 3, { ink: true }).box(x + 1, 61 - h, w - 2, 1, STUFF.cream, 3.6).box(x + 1, 52, w - 2, 1, STUFF.cream, 3.6);
    p.box(178, 49, 13, 8, STUFF.gold, 3.8, { ink: true, edge: 1 }).ball(184.5, 44.5, 4.5, 4.5, STUFF.wood, { ink: true }).ball(181, 41, 1.8, 1.8, STUFF.wood, { ink: true }).ball(188, 41, 1.8, 1.8, STUFF.wood, { ink: true }).dot(183, 44, STUFF.night, 0).dot(186, 44, STUFF.night, 0);
    // It isn't plugged in. Look: there's the plug.
    const cord = [219, 62, 214, 72, 220, 88, 208, 98, 205, 110];
    p.line(cord, STUFF.rubber, 0, 4, { soft: true }).line(cord, STUFF.rubber, 4.6, 2, { soft: true }).box(201.5, 110, 7, 6, STUFF.rubber, 4, { ink: true, edge: 1.3 }).box(203, 116.5, 1, 3, STUFF.gold, 5).box(206, 116.5, 1, 3, STUFF.gold, 5);
    p.fill([202, 34, 205, 30.5, 233, 30.5, 236, 34, 236, 57, 202, 57], STUFF.tile, (_, __, u, v) => 5 - u * 1.8 - v, { ink: true, edge: 1.5, grain: rough(0.5, 6, 4) }).oval(219, 42.6, 10, 9.6, STUFF.tile, 2, { edge: -1.4 }).oval(219, 42.6, 9, 8.6, STUFF.tile, (_, y) => (y % 5 < 2 ? 5 : 0.6)).oval(228.5, 54, 1.7, 1.7, STUFF.red, 1.4, { ink: true });
    // Bed, with somebody not asleep in it.
    p.box(0, 84, 5, 52, STUFF.wood, 3, { ink: true, edge: 1.3 });
    p.fill([0, 106, 14, 99, 40, 99, 52, 106, 122, 109, 131, 136, 0, 136], QUILT, (x, y, u, v) => { const [a, b] = [Math.floor((x + y * 0.5) / 26), Math.floor(y / 20)]; return 4.2 - v * 1.4 + ((a + b) % 2 ? 0.9 : -0.4) + Math.sin(x / 17 + v * 3) * 0.7 - u * 0.5; }, { ink: true, edge: 1.3 });
    p.fill([2, 101, 8, 94, 34, 93.5, 41, 100, 35, 107, 6, 108], STUFF.paper, (_, __, u, v) => 5 - v * 2 - u * 0.6, { soft: true, ink: true, edge: 1 });
    p.fill([13, 99, 18, 92, 28, 92, 33, 98, 28, 104, 17, 104], HAIR, (x, y, u, v) => 4 - v * 2.2 + (cloud((x - y * 0.6) / 2.2, (y + x * 0.5) / 15, 6) - 0.5) * 4 - u, { soft: true, ink: true, edge: 1.4 }).line([29, 94, 32.5, 92.5, 34, 94], HAIR, 3).line([15, 95, 12.5, 94, 12, 96], HAIR, 3);
    p.air('#aab0e4', '#7a7cc4');
    p.lamp(92, 116, 60, '#a8b4ff', 0.5, 0.5, 1).lamp(74, 30, 50, '#a8b4ff', 0.3);
  } }],
  objects: { speakerGlow: () => undefined },
  live: (l, t, on) => {
    if (!on.speakerGlow) return;
    const f = 0.7 + 0.3 * drift(t * 9, 2);
    l.box(227.5, 53, 2, 2, '#ff6a4a').dot(228, 53, '#ffe0c0').glow(228.5, 54, 13, '#ff4a2a', 0.9 * f).glow(219, 43, 46, '#ffa060', 0.45 * f);
    for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k / 3) % 1; const r = 10 + u * 20; for (let a = 0; a < 60; a++) l.dot(219 + Math.cos((a / 60) * 6.2832) * r, 42.6 + Math.sin((a / 60) * 6.2832) * r * 0.94, '#ffcf9a', 0.5 * (1 - u)); }
  },
};

// ---- The highway ----

const FIELD = ['#05060f', '#090d1c', '#0e1528', '#152034', '#1e2f40', '#2c444e', '#42605c', '#668268'];
const hulk = (p: Paint, s: number, y: number, near: boolean) => {
  const at = (pts: number[]) => pts.map((v, i) => (i % 2 ? y + v * s : 160 + v * s));
  p.fill(at([-48, 15, -48, -12, -36, -21, -27, -48, 27, -48, 36, -21, 48, -12, 48, 15]), DARK, (_, __, ___, v) => 3.4 - v * 2, { ink: true, edge: 1.8 }).fill(at([-31, -22, -24, -44, 24, -44, 31, -22]), DARK, (x, yy) => 1.4 + ((x + yy) % 50 < 7 ? 1.4 : 0), { edge: -1.4 });
  if (!near) return;
  // Room for three in the back.
  p.line([146, y - 27, 154, y - 31, 162, y - 27], DARK, 5, 3, { soft: true }).oval(143.5, y - 34, 6, 7, DARK, 2.6, { edge: 1.4 }).box(140.5, y - 36, 1.5, 1.5, ['#e8b838', '#fff4a8'], 5, { glows: true }).box(145.5, y - 36, 1.5, 1.5, ['#e8b838', '#fff4a8'], 5, { glows: true });
  p.box(130, y - 7, 60, 9, STUFF.steel, 1.4, { ink: true, edge: 1.2 });
  for (let k = 132; k < 189; k += 3) p.box(k, y - 6, 1, 7, STUFF.steel, (_, __, u) => 4 - u);
  p.box(108, y + 7, 104, 5, STUFF.steel, (_, __, ___, v) => 5 - v * 3.4, { ink: true });
};
export const highway: Art = {
  air: 'outdoors',
  light: DIM,
  layers: [{ depth: 1, paint: (p) => {
    sky(p, 320, 84, { stars: 1.7, clouds: 0.4 });
    hills(p, 320, 72, ['#07061a', '#0b0a22', '#100f2c', '#161538', '#1e1d46', '#2a2a58', '#3c3c70', '#56588c'], 14, 31, 5);
    p.box(0, 70, 320, 66, FIELD, (x, y, _, v) => 3.4 - v * 0.6 + (cloud(x / (12 + v * 60), y / (2 + v * 8), 7) - 0.5) * 3.2);
    grass(p, 0, 320, 75, 3, 4, FIELD, 3);
    p.fill([157, 70, 163, 70, 296, 136, 24, 136], STUFF.steel, (_x, _y, _u, v) => 1.6 + v * 0.8, { grain: (x, y) => (chance(x, y, 3) > 0.9 ? 1 : 0) + (cloud(x / 30, y / 6, 6) - 0.5) * 1.3 }).line([157, 70, 24, 136], STUFF.cream, 3.4, 2).line([163, 70, 296, 136], STUFF.cream, 3.4, 2);
    for (const [y, h, w] of [[73, 2, 0.8], [79, 4, 1.5], [88, 7, 2.6], [102, 11, 4], [121, 15, 6]]) p.fill([160 - w / 2, y, 160 + w / 2, y, 160 + w * 0.75, y + h, 160 - w * 0.75, y + h], STUFF.gold, 4);
    for (const [x, y, s] of [[118, 84, 0.6], [86, 100, 0.9], [34, 124, 1.5], [200, 84, 0.6], [232, 100, 0.9], [284, 124, 1.5]]) p.shadow(x + 1.5 * s, y + 2 * s, 5 * s, 1.2 * s, 1.6).box(x, y - 14 * s, 3 * s, 16 * s, STUFF.cream, (_, __, u) => 4.6 - u * 2.4, { ink: true }).box(x, y - 11.5 * s, 3 * s, 3 * s, STUFF.red, 5, { glows: true });
    grass(p, 0, 54, 136, 15, 9, FIELD, 3.6);
    grass(p, 270, 320, 136, 15, 12, FIELD, 3.6);
    p.air('#b0b4e4', '#7c7cc8');
  } }],
  objects: { headlights: (p, state) => { if (state > 1) hulk(p, state === 2 ? 1 / 3 : 1, state === 2 ? 84 : 102, state > 2); } },
  live: (l, t, on) => {
    const state = on.headlights;
    if (!state) return;
    const [r, gap, y] = [[1, 2.4, 73], [4, 9, 84], [11, 30, 102]][state - 1];
    const f = 1 + 0.06 * drift(t * 12, 4);
    l.glow(160, y + r * 2.4, gap * 4 + r * 5, '#ffe2a0', 0.4 * f, 0.3);
    for (const x of [160 - gap, 160 + gap]) {
      if (r > 2) l.put(`lamp ${r}`, -20, -20, 40, 40, (p) => p.oval(0, 0, r, r, STUFF.chrome, 4, { ink: true }).oval(0, 0, r * 0.84, r * 0.84, ['#ffe490', '#fff8d8', '#ffffff'], (a, _, u, v) => 7 - Math.hypot(u - 0.5, v - 0.5) * 6 + (a % 6 === 0 ? -1 : 0), { glows: true }), { dx: x, dy: y });
      else l.box(x - 0.5, y - 0.5, 1.5, 1.5, '#fff6d4');
      l.glow(x, y, Math.round(r * 6), '#fff0c0', 0.75 * f).glow(x, y, r * 2.4, '#ffffff', 0.8);
    }
  },
};

// ---- Reel seven: the lot, coming apart in the light ----

export const glare = (amount: number): Art => ({
  light: { tint: '#ffffff', shade: '#e8dcf0', rim: '#ffffff', from: 1, ground: 1 - amount },
  noShadows: true,
  layers: [{ depth: 1, paint: (p) => {
    // The screen, straight ahead.
    const q = new Paint(320, 136, 592, 0);
    for (const l of lot.layers) l.paint(q, 960);
    q.wash('#fffdf0', (x, y) => amount * 0.8 + Math.max(0, 1 - Math.hypot(x - 752, y - 44) / (80 + amount * 250)) ** 1.3 * (0.6 + amount));
    const d = q.finish();
    p.paste(new Uint32Array(d.buffer), q.w, 0, 0);
  } }],
  live: (l, t) => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + t * 0.05;
      const wide = 0.05 + 0.03 * Math.sin(t * 2 + i * 2);
      l.beam(160, 44, 160 + Math.cos(a - wide) * 340, 44 + Math.sin(a - wide) * 340, 160 + Math.cos(a + wide) * 340, 44 + Math.sin(a + wide) * 340, 160, 44, '#fffae6', 0.12 + amount * 0.2);
    }
    // Bits of everything, leaving.
    for (let i = 0; i < 90 * amount; i++) {
      const u = (t * (0.18 + (i % 5) * 0.05) + i * 0.137) % 1;
      const a = i * 2.4;
      l.box(160 + Math.cos(a) * (40 + u * 180), 60 + Math.sin(a) * (30 + u * 110), 1 + (i % 3), 1 + (i % 2), i % 3 ? '#3a2a4c' : '#8a4a5c', (1 - u) * 0.8);
    }
  },
});

// ---- A stranger's kitchen, two towns over ----

const WALLS = ['#2a1828', '#432634', '#62383e', '#84503f', '#a86c4a', '#c88c5e', '#e4b07c', '#f8d8a8'];
const CABINET = ['#341c28', '#562e34', '#7e4a3c', '#a86a46', '#cc8e56', '#e6b06e', '#f6d094', '#fff0c8'];
const WOOL = ['#1e1030', '#341a44', '#522758', '#743a68', '#965074', '#b86c82', '#d89494', '#f4c8ac'];
const CURLS = ['#3a2c46', '#564660', '#766478', '#98868e', '#b8a8a6', '#d4c8bc', '#ece4d2', '#fffbea'];
const AGAINST = ['#0c0616', '#140a20', '#1c102c', '#281838', '#3c2448', '#6e4a64', '#c8a890', '#fff0cc'];
/** Somebody washing up, from behind. `light` is how much of it is coming in, from 0 to 1. */
const kitchenPaint = (p: Paint, light: number): void => {
  p.box(0, 0, 320, 128, WALLS, (x, y, _, v) => 3.3 - Math.abs(v - 0.4) * 1.4 + (() => { const [a, b] = [(x + (Math.floor(y / 26) % 2) * 20) % 40, y % 26]; const r = Math.hypot(a - 20, b - 10); return r < 2.5 ? 2.4 : r < 4.5 ? 1.2 : Math.abs(a - 20) < 1 && b > 13 && b < 21 ? -1 : Math.abs(a - 20 - (b - 17)) < 1.2 && b > 13 && b < 19 ? -0.8 : 0; })());
  p.box(95, 29, 130, 56, STUFF.cream, 4.6, { ink: true, edge: 1.5 });
  const out = new Paint(118, 45);
  if (light) out.box(0, 0, 118, 45, ['#fff2c8', '#ffffff'], 4 + light * 3, { glows: true });
  else {
    sky(out, 118, 40, { stars: 1.2 });
    for (let a = 0; a < 118; a += 0.5) { const h = 38 - 3 * cloud(a / 16, 2, 5) - cloud(a / 2, 3, 5); out.box(a, h, 0.5, 30, ['#07061a', '#100f2c', '#1e1d46'], 3); }
    for (const [x, y] of [[27, 40], [31, 41], [84, 40], [88, 42], [60, 41.5]]) out.box(x, y, 1.5, 1, '#ffcf7a', 6, { glows: true });
  }
  const d = out.finish();
  p.paste(new Uint32Array(d.buffer), out.w, 101, 35);
  p.box(159, 35, 3, 45, STUFF.cream, 5, { edge: 1.2 }).box(101, 56, 118, 2.5, STUFF.cream, 5, { edge: 1.2 }).box(92, 84, 136, 3.5, STUFF.cream, 5.4, { ink: true, edge: 1.3 });
  // A plant that's doing its best.
  p.fill([204, 76, 213, 76, 211.5, 84, 205.5, 84], STUFF.brick, (_, __, u) => 5 - u * 2, { ink: true, edge: 1 });
  for (const [a, b] of [[202, 68], [207, 64], [212, 67], [216, 71], [200, 73]]) p.line([208.5, 76, (208.5 + a) / 2, b + 2, a, b], STUFF.leaf, 5, 2, { soft: true }).ball(a, b, 1.9, 1.3, STUFF.leaf, {}, 5);
  for (const x of [8, 236]) {
    p.box(x, 4, 76, 49, CABINET, 4, { ink: true, edge: 1.4 });
    for (const k of [3, 39.5]) p.box(x + k, 7, 33, 43, CABINET, (_, __, u) => 4.4 - u * 0.8, { edge: 1.3, ink: true, grain: planks(66, 4) }).box(x + k + 4, 11, 25, 35, CABINET, 3.8, { edge: -1.3 }).ball(x + (k < 10 ? 32 : 43.5), 30, 1.6, 1.6, STUFF.cream, { ink: true }, 5);
  }
  for (let k = 0; k < 14; k++) p.fill([90 + k * 10, 24, 100 + k * 10, 24, 100 + k * 10, 37, 95 + k * 10, 40.5, 90 + k * 10, 37], k % 2 ? STUFF.red : STUFF.cream, (_x, _, u, v) => 5 - v * 2 - Math.abs(u - 0.4) * 2, {});
  p.box(88, 22.5, 144, 2, STUFF.gold, 4.4, { ink: true, edge: 1 });
  p.box(0, 101, 320, 6, STUFF.cream, (x, y, _, v) => (v < 0.3 ? 6 : v < 0.6 ? 5 : 2.6) + (chance(x >> 1, y, 4) > 0.95 ? -1 : 0), { ink: true }).box(0, 107, 320, 20, CABINET, 3, { edge: -1.2 }).box(0, 126, 320, 10, STUFF.night, 2);
  for (let x = 10; x < 320; x += 62) p.box(x, 109, 56, 15.5, CABINET, (_, __, ___, v) => 4.6 - v * 1.4, { edge: 1.3, ink: true }).ball(x + 48, 114, 1.5, 1.5, STUFF.cream, { ink: true }, 5);
  p.oval(160, 102.3, 32, 2.2, STUFF.chrome, 2, { ink: true, edge: -1 }).line([186, 101, 186, 90, 177, 88.5, 175.5, 93], STUFF.chrome, 0, 6, { soft: true }).line([186, 101, 186, 90, 177, 88.5, 175.5, 93], STUFF.chrome, 4.6, 4, { soft: true }).line([185.4, 101, 185.4, 90, 177, 88], STUFF.chrome, 7, 1, { soft: true });
  for (const x of [232, 241, 250, 259]) p.oval(x, 93.5, 3.4, 8.4, STUFF.paper, (_, __, u) => 5.8 - u * 2.6, { ink: true, edge: 1 });
  p.box(227, 99, 38, 2, STUFF.chrome, 4, { ink: true });
  // The radio the last tune comes out of.
  p.line([58, 86, 68, 72], STUFF.chrome, 6).box(28, 85, 37, 16.5, STUFF.teal, (_, __, u, v) => 5 - u * 1.2 - v, { ink: true, edge: 1.5 }).oval(39, 93.5, 6, 6, STUFF.teal, (_, y) => (y % 3 === 0 ? 5 : 1.4), { edge: -1 }).box(48, 88, 14, 5.5, STUFF.lamp, (_, __, ___, v) => 6 - v * 2, { ink: true, glows: true }).box(54, 88, 0.5, 5.5, STUFF.red, 4, { glows: true }).ball(51, 97.5, 1.6, 1.6, STUFF.cream, { ink: true }).ball(59, 97.5, 1.6, 1.6, STUFF.cream, { ink: true });
  p.lamp(160, 6, 170, '#ffcf8a', light ? 0.1 : 0.55, 0.9, 1.3).lamp(54, 91, 22, '#ffcf80', 0.4);
  // From the waist up, sleeves rolled, an apron tied behind.
  const [SHIRT, HAIR, SKIN] = light ? [AGAINST, AGAINST, AGAINST] : [WOOL, CURLS, ['#2a1426', '#45202c', '#643230', '#86493a', '#a86648', '#c68660', '#e2ac84', '#f8d8b4']];
  const edge = light ? 3.6 : 1.5;
  for (const d of [-1, 1]) {
    p.pipe([158 + d * 15, 86, 158 + d * 25, 101, 158 + d * 17, 106], SHIRT, 9, { ink: true }).line([158 + d * 21, 103.5, 158 + d * 13, 101.5], SKIN, 4.4, 9, {});
  }
  p.fill([135, 140, 138, 112, 139, 92, 145, 83, 153, 79.5, 163, 79.5, 171, 83, 177, 92, 178, 112, 181, 140], SHIRT, (x, y, u, v) => 4.6 - Math.abs(u - 0.38) * 2.6 - v * 1.2 + (Math.sin(x / 5 + cloud(x / 20, y / 30, 3) * 5) > 0.8 ? -0.7 : 0), { soft: true, ink: true, edge });
  if (!light) {
    p.line([147, 82, 158, 104, 170, 82], STUFF.cream, 4.6, 4).box(139.5, 103.5, 37.5, 4, STUFF.cream, (_, __, u) => 5.4 - u * 2, { ink: true });
    p.fill([158, 105.5, 149, 100.5, 146, 107, 149, 111], STUFF.cream, (_, __, u) => 3.4 + u * 2, { ink: true, edge: 1 }).fill([158, 105.5, 167, 100.5, 170, 107, 167, 111], STUFF.cream, (_, __, u) => 5.6 - u * 2, { ink: true, edge: 1 });
    p.fill([157, 107, 152, 124, 156.5, 126, 159, 108], STUFF.cream, 4.4, { ink: true, edge: 1 }).fill([158.5, 107, 161, 122, 165.5, 120, 160.5, 107], STUFF.cream, 3.6, { ink: true, edge: 1 }).ball(158.2, 105.6, 2, 2, STUFF.cream, { ink: true }, 5);
  }
  p.box(154, 72, 9, 9, SKIN, (_, __, u) => 3.6 - u * 1.4).oval(146.2, 65, 1.8, 3.4, SKIN, 4, { ink: true, edge: 1 }).oval(170.4, 65, 1.8, 3.4, SKIN, 3, { ink: true, edge: 1 });
  p.oval(158.3, 62, 12, 13, HAIR, 2.4, { ink: true });
  // Curls in rows, each one lit on its own.
  for (let k = 0; k < 64; k++) {
    const [turn, out] = [k * 2.4, Math.sqrt((64 - k) / 64)];
    const [u, v] = [Math.cos(turn) * out, Math.sin(turn) * out];
    p.ball(158.3 + u * 11.5, 61.5 + v * 12.5, 2.2 + chance(k, 1, 5), 2 + chance(k, 2, 5) * 0.8, HAIR, { grain: () => (light ? -2.6 : 0) }, (light ? 2.4 : 4.1) - v * 1.1 - u * 0.5);
  }
  // It gets here a moment before the sound does.
  if (light) p.wash('#fffaf0', (x, y) => {
    // Whoever stands in the way of it stays dark.
    const shade = Math.hypot((x - 158.3) / 13.5, (y - 62) / 14.5) < 1 || Math.abs(x - 158) < (y < 72 ? 0 : y < 79.5 ? 5 : y < 86 ? 6 + (y - 79.5) * 2.2 : y < 106 ? 20 + (y - 86) * 0.42 : 22 + (y - 106) * 0.06) ? 0.22 : 1;
    return (light * 0.5 + Math.max(0, 1 - Math.hypot(x - 160, y - 57) / 190) * light * 0.75) * shade;
  });
};
export const kitchen: Art = {
  air: 'house',
  light: DIM,
  layers: [{ depth: 1, paint: (p) => kitchenPaint(p, 0) }],
  objects: { kitchenLight: (p, state) => kitchenPaint(p, [0, 0.35, 0.72, 0.95][state]) },
  live: (l, t, on) => { if (!on.kitchenLight) l.glow(54, 91, 14, '#ffcf80', 0.25 + 0.1 * drift(t * 4, 3)); },
};
