/** Whoever isn't a person, or isn't all there: painted once, with faces that move on top. */
import { type Live, drift } from './live.ts';
import { type Paint, S, STUFF, chance, cloud } from './paint.ts';
import { BONE, GREENWARE, IRON, MAHOGANY, PLUM, WALNUT } from './rooms/dredge/house.ts';
import { neighbors } from './rooms/lowtide/neighbors.ts';
import { visitors } from './rooms/chiaroscuro/visitors.ts';

/** What one of them is doing right now. `open` is how far its mouth is, if it's talking, and `to` which way it looks, from -1 to 1. */
export interface Doing { t: number; open: number | null; to: number; dark: boolean }
/** Draws it standing at a point, in room units, and says where its words come from and how high it goes. */
export type Creature = (l: Live, x: number, y: number, d: Doing) => { mouth: readonly [number, number]; top: number };

const blinks = (t: number, seed: number): boolean => Math.sin(t * 0.9 + seed) > 0.985 || Math.sin(t * 0.37 + seed * 3) > 0.995;
/** The cellar before anybody has brought a light. */
const SHADE = '#0a0820';
const inDark = (p: Paint, much: number) => p.wash(SHADE, () => much);

// ---- Sly Hullabaloo ----

const SAND = ['#4a3038', '#74503e', '#a07848', '#c8a058', '#e4c070', '#f4d890', '#fceab8', '#fffae0'];
const WORM = ['#3c2030', '#6c4028', '#a87028', '#d8a02c', '#f4cc3c', '#fce868', '#fff8a8', '#ffffe0'];
const GUM = ['#2a0818', '#4c1024', '#7a1c30', '#a83040', '#d05058', '#ec8080', '#ffb8b0', '#ffe8e0'];
const LENS = ['#05071a', '#0a1030', '#121c4c', '#1e3070', '#345498', '#6494c4', '#a8dcec', '#ffffff'];
const sly: Creature = (l, x, y, { t, open, to }) => {
  // He sways. He's sure nobody can tell.
  const lean = Math.sin(t * 1.1) * 1.3 + to * 1.2;
  const bob = open === null ? Math.sin(t * 1.7) * 0.5 : -open * 1.6;
  const at = (v: number) => lean * (1 - v) ** 1.3 + Math.sin((v - 0.1) * 3.6) * 3.4 - 1;
  for (let k = 7; k >= 0; k--) {
    const v = k / 7;
    const r = [6.4, 7.6, 8.1, 8.2, 8.3, 8.5, 8.8, 9.2][k];
    l.put(`sly ring ${k}`, -11, -6, 22, 12, (p) => p.oval(0, 0, r, 5.2, WORM, (_, __, u, w) => 5.9 - Math.abs(u - 0.32) * 4.4 - w * 1.7, { ink: true, edge: 0.9, grain: (a, b) => (chance(a >> 1, b >> 1, k) > 0.9 ? -0.8 : 0) }).line([-r * 0.9, 2.4, 0, 4.4, r * 0.9, 2.4], WORM, 2.2, 1, { soft: true }).oval(-r * 0.42, -1.4, 1.6, 1, WORM, 7), { dx: x + at(v), dy: y - 5 - (7 - k) * 4.9 + bob * (1 - v) });
  }
  const hx = x + at(0.06);
  const hy = y - 36 + bob;
  l.put('sly face', -11, -12, 22, 24, (p) => {
    p.fill([-7.4, 9, -8.2, 1, -6.6, -5, -3, -8, 0, -8.8, 3, -8, 6.6, -5, 8.2, 1, 7.4, 9], WORM, (_, __, u, v) => 5.9 - Math.abs(u - 0.34) * 3.6 - v * 0.9, { ink: true, soft: true, edge: 1, grain: (a, b) => (chance(a >> 1, b >> 1, 9) > 0.92 ? -0.8 : 0) });
    p.line([-5.4, -5.4, 0, -4, 5.4, -5.4], WORM, 2.6, 1, { soft: true }).oval(-3, -6.4, 1.8, 0.9, WORM, 7);
    // Sunglasses, so that nobody knows who it is.
    p.box(-8.4, -2.8, 16.8, 1.4, STUFF.night, 1.4);
    for (const d of [-3.9, 3.9]) p.fill([d - 3.5, -2.8, d + 3.5, -2.8, d + 3.1, 1.4, d + 1, 2.4, d - 1.4, 2.4, d - 3.1, 1.2], LENS, (a, b, _u, v) => 1 + v * 1.6 + (Math.abs(a / S - d + b / S + 1) < 0.9 ? 4.4 : 0), { ink: true, glows: true });
  }, { dx: hx, dy: hy });
  const my = hy + 6.4;
  if (open !== null) {
    const n = Math.round(Math.min(1, open) * 4);
    // Teeth all the way around, pointing in.
    l.put(`sly mouth ${n}`, -7, -6, 14, 12, (p) => {
      const r = 1.2 + n * 0.85;
      p.oval(0, 0, 4.4, r + 0.9, GUM, 4.4, { ink: true, edge: 1 }).oval(0, 0, 3.6, r, GUM, (_, __, ___, v) => 0.4 + v * 1.6);
      for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.2832; const [c, s] = [Math.cos(a), Math.sin(a)]; p.fill([c * 3.8 - s * 0.7, s * (r + 0.3) + c * 0.7, c * 3.8 + s * 0.7, s * (r + 0.3) - c * 0.7, c * 2.2, s * r * 0.5], BONE, 6.6); }
    }, { dx: hx, dy: my });
  } else l.put('sly smile', -6, -3, 12, 6, (p) => p.line([-3.6, 0, 0, 1, 4, -0.8], GUM, 1, 2, { soft: true }).fill([-2, 0.8, -1, 1, -1.6, 2.2], BONE, 6.6).fill([1.4, 1, 2.4, 0.6, 2, 2], BONE, 6.6), { dx: hx, dy: my });
  l.put('sly sand', -18, -7, 36, 12, (p) => {
    p.fill([-16, 1, -12, -1.4, -8, -3, -5, -1.6, 0, -0.6, 5, -1.8, 9, -3.2, 13, -1, 16, 1, 11, 3, 0, 3.8, -11, 3], SAND, (a, _, u, v) => 5.6 - v * 2.6 - Math.abs(u - 0.4) * 1.4 + (chance(a, 1, 4) - 0.5) * 1.4, { soft: true });
    for (let k = 0; k < 24; k++) p.dot(-14 + chance(k, 1, 7) * 28, -1 + chance(k, 2, 7) * 3.6, SAND, k % 2 ? 7 : 1.6);
  }, { dx: x - 0.6, dy: y - 1 });
  if (open !== null) for (let k = 0; k < 6; k++) { const u = (t * 1.4 + k / 6) % 1; l.dot(x + (k - 2.5) * 4 + (k - 2.5) * u * 3, y - 2 - Math.sin(u * 3.14) * 6, k % 2 ? '#f4d890' : '#c8a058'); }
  return { mouth: [hx, my], top: hy - 9 };
};

// ---- Whoever gives the orders ----

const MEAT = ['#3a1020', '#641c2a', '#962e34', '#c04a40', '#e07058', '#f29a78', '#fec8a4', '#fff0dc'];
const GLAZE = ['#4a1620', '#7c2a28', '#b04836', '#d46a4a', '#ec8e60', '#f8b480', '#ffdcac', '#fff6e4'];
const PINE = ['#6a3c10', '#98601c', '#c88c24', '#ecb834', '#fcd850', '#ffee88', '#fffac4', '#ffffff'];
const CHERRY = ['#30040e', '#5c0c18', '#941824', '#c82c30', '#ec5048', '#ff8c78', '#ffccbc', '#ffffff'];
const ham: Creature = (l, x, y, { t, open, dark }) => {
  const up = open === null ? 0 : Math.round(open * 3);
  const shake = open && open > 0.6 ? Math.round(Math.sin(t * 40)) * 0.5 : 0;
  l.put(`ham barrel ${dark}`, -22, -34, 44, 36, (p) => {
    p.shadow(1, 0, 17, 3, 3).fill([-11, -25, 11, -25, 14, -18, 14.6, -12, 14, -6, 11, 0, -11, 0, -14, -6, -14.6, -12, -14, -18], WALNUT, (a, b, u) => 5.4 - Math.abs(u - 0.32) * 4.2 + (Math.abs(((a / S) * 1.02 + 30) % 4) < 0.6 ? -1.5 : 0) + (cloud(a / 3, b / 24, 6) - 0.5) * 1.8, { ink: true });
    for (const [b, w] of [[-21, 13], [-5.6, 14]]) p.box(-w, b, w * 2, 2.6, IRON, (_, __, u) => 6 - Math.abs(u - 0.3) * 5.4, { ink: true }); p.text('1957', 0, -12, WALNUT, 1);
    // The good platter.
    p.oval(0, -25, 18.5, 4, STUFF.chrome, (_, __, u, v) => 6.6 - Math.abs(u - 0.3) * 3.6 - v, { ink: true, edge: 1.4 }).oval(0, -25.6, 14.6, 2.6, STUFF.chrome, 3.4);
    for (const d of [-14, -10.6, 12, 15]) for (let k = 0; k < 3; k++) p.oval(d + (k - 1) * 1.5, -25.6 - (k & 1) * 1.3, 1.3, 1.1, GREENWARE, 4.4 + (k & 1), { ink: true });
    for (const d of [-16.4, 13.6]) p.oval(d, -26.4, 1.3, 1.3, CHERRY, (_, __, u, v) => 5.6 - Math.hypot(u - 0.3, v - 0.3) * 4, { ink: true });
    if (dark) inDark(p, 0.55);
  }, { dx: x, dy: y });
  // It's two slices of the same ham, really, and the top one talks.
  // Scored, with a clove wherever two lines cross.
  const score = (a: number, b: number) => { const [m, n] = [(a + b * 1.3) / 13, (a - b * 1.3) / 13]; const [c, d] = [Math.abs(m - Math.round(m)), Math.abs(n - Math.round(n))]; return c < 0.12 && d < 0.12 ? -4 : c < 0.06 || d < 0.06 ? -1.5 : 0; };
  const low = (p: Paint) => p.fill([-14.6, -4, -14.4, 2, -10.4, 6.4, 0, 7.6, 10, 6.4, 14, 2, 14.6, -4], GLAZE, (_, __, u, v) => 4.6 - Math.abs(u - 0.34) * 2.8 - v * 1.7, { ink: true, soft: true, edge: 1, grain: score }).fill([-11, -3.6, 11, -3.6, 9, 0.6, 0, 1.8, -9, 0.6], MEAT, (a, b) => 5 + (cloud(a / 5, b / 3, 3) - 0.5) * 2, { soft: true });
  // Two slices already carved, for whoever comes next.
  const slices = (p: Paint) => { for (const [a, b] of [[-7.4, 5.4], [-3.4, 6.2]]) p.oval(a, b, 4.2, 3.2, BONE, 5.6, { ink: true }).oval(a, b, 3.5, 2.5, MEAT, (_, __, u, v) => 5.8 - u - v * 0.8).oval(a + 1, b - 0.5, 0.9, 0.7, BONE, 5.8); };
  l.put(`ham low ${dark}`, -17, -7, 34, 18, (p) => { low(p); slices(p); p.oval(0, -3.8, 9, 1.8, CHERRY, 0.8).oval(0, -2.8, 6, 1.3, MEAT, 4.4); if (dark) inDark(p, 0.45); }, { dx: x + shake, dy: y - 32 });
  l.put(`ham top ${dark}`, -18, -24, 38, 28, (p) => {
    // The bone, like a small chef's hat.
    p.line([7, -15, 11.6, -20], BONE, 0, 9).line([7, -15, 11.6, -20], BONE, 5, 7).oval(10.6, -21.4, 2.4, 2.2, BONE, 5.8, { ink: true }).oval(13.4, -19, 2.2, 2.2, BONE, 4.8, { ink: true });
    p.fill([-14.6, 0, -15, -6, -12, -12.4, -6, -16, 1, -17, 8, -15.4, 13, -11, 15, -5, 14.6, 0, 8, 2, 0, 2.4, -8, 2], GLAZE, (_, __, u, v) => 6.4 - Math.hypot(u - 0.34, v - 0.2) * 3.8, { ink: true, soft: true, edge: 1.2, grain: score });
    for (const d of [-5.6, 5]) { p.oval(d, -7.4, 4.4, 4.1, PINE, (a, b) => 5 + Math.sin(Math.atan2(b / S + 7.4, a / S - d) * 9) * 0.8, { ink: true, edge: 1.2 }).oval(d, -7.4, 2.2, 2.1, CHERRY, (_, __, u, v) => 5.4 - Math.hypot(u - 0.3, v - 0.3) * 4, { ink: true }); }
    // Brows of parsley. It disapproves.
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.oval(-0.3 + s * (2.4 + k * 1.8), -11.6 - k * 0.7, 1.3, 1.1, GREENWARE, 5 - (k & 1), { ink: true });
    p.oval(-8, -13.4, 3, 1, GLAZE, 7);
    if (dark) inDark(p, 0.45);
  }, { dx: x + shake, dy: y - 34.6 - up * 1.1 });
  if (blinks(t, 2)) for (const d of [-5.6, 5]) l.put('ham lid', -3, -3, 6, 6, (p) => p.oval(0, 0, 2.5, 2.3, GLAZE, 4.4, { ink: true }), { dx: x + d + shake, dy: y - 42 - up * 1.1 });
  return { mouth: [x, y - 35], top: y - 56 };
};

const CASE = ['#2c0814', '#50101e', '#7c1a26', '#a82a2e', '#d04438', '#ec6c50', '#ffa480', '#ffe0c8'];
const machine: Creature = (l, x, y, { t, open, dark }) => {
  l.put(`machine ${dark}`, -23, -68, 46, 71, (p) => {
    p.shadow(3, 0, 21, 3, 3).fill([18, -62, 21, -60, 21, -1, 18, 0], CASE, 1.4, { ink: true }).box(-18, -63, 36, 62, CASE, (_, __, u, v) => 5 - u * 1.8 - v * 0.9, { ink: true, edge: 1.6 }).box(-16, -2, 6, 2.4, STUFF.night, 1.6).box(10, -2, 6, 2.4, STUFF.night, 1.6).wear(-18, -20, 36, 18, -1, 9, 3, 0.4);
    p.box(-15.6, -60.6, 31.2, 9.4, BONE, 6, { ink: true, glows: true, edge: 1 }).text('BUY', 0.25, -55.6, STUFF.red, 2.8, { font: 'big' });
    // Behind the glass: whatever was good in 1963.
    p.box(-15.4, -48.6, 21.6, 30, LENS, (_, b) => 2.4 + (b % 20) * 0.02, { ink: true, edge: -1.2 });
    for (let r = 0; r < 4; r++) { p.box(-15, -42.4 + r * 7.4, 20.8, 1, STUFF.chrome, 5); for (let c = 0; c < 4; c++) { const [a, b] = [-14 + c * 5, -42.4 + r * 7.4]; const s = [STUFF.red, STUFF.gold, GREENWARE, PLUM, STUFF.teal, STUFF.cream][(r * 4 + c * 3) % 6]; if (chance(r, c, 5) > 0.16) { if ((r + c) % 3) p.fill([a + 0.4, b - 5.2, a + 3.4, b - 5.2, a + 3.8, b, a, b], s, (_, __, u) => 5.4 - u * 2, { edge: 0.8 }).box(a + 0.6, b - 3.4, 2.6, 1.2, BONE, 6); else p.ball(a + 1.9, b - 2.2, 1.9, 2.2, s, {}, 4.4); } } }
    for (let a = -15; a < 6; a += 0.5) for (let b = -48; b < -19; b += 0.5) if (Math.abs(a + 15 + (b + 48) * 0.6 - 15) < 1.4) p.dot(a, b, LENS, 5.4);
    p.box(9, -48.6, 6.6, 9, STUFF.chrome, (_, __, u) => 6 - u * 2, { ink: true, edge: 1 }).box(11.8, -46.8, 1, 5, STUFF.night, 0);
    for (let k = 0; k < 4; k++) p.box(9.4, -36.6 + k * 4.4, 5.8, 3, STUFF.lamp, 5.4 - k * 0.4, { ink: true, glows: true, edge: 0.8 });
    p.text('40¢', 12.4, -15.8, BONE, 6, { font: 'tiny' });
    p.box(-12.6, -13, 21, 8.4, STUFF.night, 0.6, { ink: true, edge: -1 }).box(-12, -13, 19.8, 3, STUFF.chrome, (_, __, u, v) => 5.6 - v * 2 - u, { ink: true });
    if (dark) inDark(p, 0.35);
  }, { dx: x, dy: y });
  // Two lamps in the glass that look at you, and a light that says what it says.
  const shut = blinks(t, 5);
  for (const d of [-9.4, 0.2]) {
    l.glow(x + d, y - 36, 9, '#c8ff70', 0.4);
    if (shut) l.box(x + d - 2.6, y - 36, 5.2, 0.5, '#7ab840');
    else l.put('machine eye', -5, -5, 10, 10, (p) => p.oval(0, 0, 3.4, 3.4, ['#5a9c30', '#a8dc50', '#e4ff90', '#ffffff'], (_, __, u, v) => 6.4 - Math.hypot(u - 0.4, v - 0.4) * 3, { glows: true, ink: true }).oval(0, 0.2, 1.1, 1.5, STUFF.night, 0), { dx: x + d, dy: y - 36 });
  }
  const say = open ?? 0;
  for (let k = 0; k < 9; k++) { const h = open === null ? 0.5 : 0.5 + Math.round(say * (3.4 - Math.abs(k - 4) * 0.55) * (0.6 + 0.6 * chance(k, Math.floor(t * 14), 2)) * 2) / 2; l.box(x - 13 + k * 2, y - 27 - h / 2, 1.5, h, '#d8ff80', open === null ? 0.5 : 1); }
  if (open !== null) l.box(x + 9.4, y - 36.6 + Math.floor(t * 7 % 4) * 4.4, 5.8, 3, '#fffbe0', 0.8);
  l.glow(x, y - 56, 26, '#ffe8b0', 0.18 + 0.1 * (drift(t * 11, 3) > 0.86 ? 0 : 1), 0.5);
  return { mouth: [x - 5, y - 27], top: y - 64 };
};

const SCREEN = ['#03100a', '#08251a', '#0e3c26', '#185c34', '#2c8844', '#58c060', '#a8f48c', '#f0ffd8'];
const BEIGE = ['#3c3040', '#5e4c54', '#86706a', '#aa9480', '#c8b498', '#e0d0b0', '#f2e6cc', '#fffaec'];
const chess: Creature = (l, x, y, { t, open, dark }) => {
  l.put(`chess ${dark}`, -25, -62, 50, 65, (p) => {
    p.shadow(2, 0, 20, 3, 3);
    for (const d of [-14, 10]) p.box(d, -3, 4, 3, STUFF.night, 2, { ink: true });
    // Two reels and a bank of lights, which is a great deal of thinking for 1961.
    p.box(-16, -25, 32, 22, STUFF.steel, (_, __, u, v) => 5.2 - u * 1.8 - v, { ink: true, edge: 1.5 }).box(-14, -23, 28, 13, STUFF.night, 2, { edge: -1 });
    for (let k = 0; k < 5; k++) p.box(-13, -8.4 + k, 26, 0.5, STUFF.steel, 1.4);
    // The screen it looks out of.
    p.box(-15.4, -58, 30.8, 23, BEIGE, (_, __, u, v) => 5.8 - u * 1.8 - v * 1.2, { ink: true, edge: 1.8 }).fill([-12, -55, 12, -55, 12.6, -46, 12, -38, -12, -38, -12.6, -46], SCREEN, (_, __, u, v) => 2.6 - Math.hypot(u - 0.5, v - 0.5) * 2.2, { ink: true, glows: true, edge: -1 }).box(-4, -35, 8, 3, BEIGE, 3, { ink: true }).oval(11, -36.4, 0.7, 0.7, STUFF.red, 6, { glows: true });
    // The board, mid-game.
    p.fill([-19, -25, 19, -25, 16.5, -31.6, -16.5, -31.6], MAHOGANY, 3, { ink: true }).box(-19, -25, 38, 2.4, MAHOGANY, (_, __, u) => 5 - u * 2, { ink: true });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { const [a, b] = [-31.2 + r * 1.5, -29.7 + r * 1.5]; const [w, q] = [3.9 + r * 0.14, 3.9 + (r + 1) * 0.14]; p.fill([(c - 4) * w, a, (c - 3) * w, a, (c - 3) * q, b, (c - 4) * q, b], (r + c) & 1 ? BONE : MAHOGANY, (r + c) & 1 ? 5.6 : 2); }
    for (const [a, b, h, s] of [[-14, -30, 3.4, 0], [-9.6, -30, 5, 0], [-2, -29, 3, 0], [6, -30.2, 5.6, 0], [13.6, -30, 3.4, 0], [-15, -26.4, 4, 1], [-6, -27.4, 3, 1], [3, -26.2, 6, 1], [10, -26.4, 3.4, 1], [15.4, -26.4, 4.4, 1]]) { const m = s ? BONE : STUFF.night; p.oval(a, b, 1.5, 0.7, m, s ? 5 : 3, { ink: true }).fill([a - 0.9, b, a - 0.5, b - h, a + 0.5, b - h, a + 0.9, b], m, (_, __, u) => (s ? 6 : 4.6) - u * 2, { ink: true }).oval(a, b - h, 1.1, 1.1, m, s ? 6 : 4.4, { ink: true }); }
    if (dark) inDark(p, 0.45);
  }, { dx: x, dy: y });
  for (const [k, d] of [-7.2, 7.2].entries()) {
    const turn = t * (open === null ? 0.8 : 5) * (k ? 1 : 1.2);
    l.put('chess reel', -7, -7, 14, 14, (p) => p.oval(0, 0, 5.6, 5.6, STUFF.chrome, (a, b) => 4.8 + Math.cos(2 * Math.atan2(b, a) + 1.4), { ink: true, edge: 1 }).oval(0, 0, 1.4, 1.4, STUFF.night, 1), { dx: x + d, dy: y - 16.5 });
    for (let n = 0; n < 3; n++) { const a = turn + (n / 3) * 6.2832; l.put('chess hole', -3, -3, 6, 6, (p) => p.oval(0, 0, 1.3, 1.3, STUFF.night, 0.6, { edge: -1 }), { dx: x + d + Math.cos(a) * 3.3, dy: y - 16.5 + Math.sin(a) * 3.3 }); }
  }
  for (let k = 0; k < 7; k++) l.box(x - 3 + k, y - 11.4, 0.5, 1, chance(k, Math.floor(t * 6), 3) > 0.5 ? '#ffb050' : '#5c2c20');
  l.glow(x, y - 46.5, 24, '#58e070', 0.3 + 0.06 * drift(t * 6, 4));
  // It isn't a face. It's two bishops and a line.
  const shut = blinks(t, 8);
  for (const d of [-5.6, 5.6]) { const h = shut ? 0.5 : 4.5; l.box(x + d - 1.75, y - 48.5 - h / 2, 3.5, h, '#b8ff9c').box(x + d - 1.25, y - 48.5 - h / 2 - 0.5, 2.5, h + 1, '#b8ff9c'); if (!shut) l.box(x + d - 0.5, y - 48.5, 1, 1.5, '#0e3c26'); }
  for (let a = -6; a <= 6; a += 0.5) l.box(x + a, y - 41.5 + Math.round((open === null ? 0 : Math.sin(a * 1.9 + t * 22) * open * 2.4 * Math.cos(a / 4.6)) * 2) / 2, 0.5, 1, '#b8ff9c');
  for (let b = -55; b < -38; b += 1) l.box(x - 12, y + b, 24, 0.5, '#03100a', 0.22);
  l.box(x - 12, y - 55 + ((t * 7) % 17), 24, 1, '#b8ffb0', 0.1);
  return { mouth: [x, y - 41.5], top: y - 59 };
};

// ---- Whoever lives in the cupboard ----

const lodger: Creature = (l, x, y, { t, open, to }) => {
  const shut = blinks(t, 11);
  const hop = open === null ? 0 : -Math.round(open * 2) / 2;
  for (const d of [-3.4, 3.4]) {
    const [a, b] = [x + d, y - 3 + hop];
    if (shut) { l.box(a - 1.5, b + 0.5, 3, 0.5, '#8a7a5c'); continue; }
    l.box(a - 1.5, b - 1, 3, 2.5, '#f4ecc8').box(a - 1, b - 1.5, 2, 3.5, '#f4ecc8').box(a - 0.5 + Math.round(to * 2) / 2, b - 0.5, 1, 1.5, '#0a0618').dot(a - 1, b - 1, '#ffffff', 1, 2);
    if (open !== null) l.line(a - 2, b - 2.5 - open, a + 2, b - 2.5 - open, '#5a4a48');
  }
  // Breath, or dust. It's always one of those.
  const u = (t * 0.4) % 1;
  l.box(x - 1 + Math.sin(u * 6) * 2, y + 1 + u * 7, 1, 0.5, '#c8b8a0', 0.35 * (1 - u));
  return { mouth: [x, y - 1], top: y - 8 };
};

// ---- A portrait of somebody, who can hear you ----

const FACE = ['#3c2030', '#643844', '#94584e', '#bc7e62', '#d8a07c', '#ecc09a', '#f8dcba', '#fff2dc'];
const portrait: Creature = (l, x, y, { t, open, to }) => {
  // In the frame: 87 to 124 across and 20 to 57 down, where it hangs.
  const [cx, cy] = [x + 1.5, y - 16.5];
  l.put('portrait', -18.5, -18.5, 37, 37, (p) => {
    p.box(-18.5, -18.5, 37, 37, ['#120c18', '#1e1422', '#2c1e2a', '#3e2c30', '#543e38', '#705644', '#927454', '#b89a6c'], (a, b, u, v) => 1.4 + (1 - Math.hypot(u - 0.36, v - 0.34)) * 3 + (cloud((a + b) / 11, (a - b) / 5, 4) - 0.5) * 1.8);
    // Black silk, and more of it than anybody needed.
    p.fill([-17, 19, -15.6, 11, -9, 7.4, 0, 9, 9, 7.4, 15.6, 11, 17, 19], STUFF.night, (a, _, u, v) => 5 - Math.abs(u - 0.34) * 3.4 - v + Math.sin(a / 3.1) * 0.6, { ink: true, edge: 1.2 });
    // A lace collar, and a bonnet to go with it.
    p.fill([-11, 10.4, -7, 5.4, 0, 8, 7, 5.4, 11, 10.4, 6, 12.6, 0, 14.4, -6, 12.6], STUFF.cream, (a, b, u) => 6.4 - u * 2 + ((a + b) % 4 === 0 ? -1.4 : 0), { ink: true, soft: true }).oval(0, 11, 1.9, 1.5, STUFF.teal, 5, { ink: true }).box(-3.4, 2, 6.8, 7, FACE, (_, __, u) => 4 - u * 1.4);
    p.oval(0, -4.6, 11.6, 10.8, STUFF.cream, (a, b, u, v) => 6.2 - u * 1.8 - v * 1.6 + Math.sin(Math.atan2(b / S + 4.6, a / S) * 14) * 0.8, { ink: true, edge: 1 }).oval(0, -2.8, 9, 9, ['#3c2c38', '#5c4650', '#7e666c', '#a08a88', '#c0aca4', '#dccabc', '#f0e4d4', '#fffaf0'], (a, _, u) => 4.6 - Math.abs(u - 0.5) * 2 + (a % 4 < 2 ? 0.6 : -0.6), { ink: true });
    p.fill([-7, -5, -4, -8.4, 0, -6.6, 4, -8.4, 7, -5, 7, 0, 5, 4.6, 2, 7, -2, 7, -5, 4.6, -7, 0], FACE, (_, __, u, v) => 6 - Math.hypot(u - 0.36, v - 0.4) * 3.2, { soft: true, ink: true });
    p.line([0.6, -2.4, 1.4, 0.8, 0, 1.4], FACE, 2.8, 1).oval(-4, 1.6, 1.6, 1, ['#8a4448', '#b86a60', '#d88a78'], 4).oval(4, 1.6, 1.4, 1, ['#8a4448', '#b86a60', '#d88a78'], 3.4);
    for (const d of [-3.2, 3.2]) p.line([d - 1.8, -4.4 - Math.sign(d) * 0.4, d, -5.2, d + 1.8, -4.4 + Math.sign(d) * 0.4], MAHOGANY, 2, 1, { soft: true });
    // A craquelure, and a bit of varnish.
    for (let k = 0; k < 22; k++) { const [a, b] = [-18 + chance(k, 1, 6) * 35, -18 + chance(k, 2, 6) * 34]; p.line([a, b, a + (chance(k, 3, 6) - 0.5) * 6, b + 2 + chance(k, 4, 6) * 3], STUFF.night, 2.6); }
    p.lamp(-8, -14, 30, '#ffd890', 0.4);
  }, { dx: cx, dy: cy });
  const shut = blinks(t, 14);
  for (const d of [-3.2, 3.2]) {
    const [a, b] = [cx + d, cy - 2];
    if (shut) { l.box(a - 1.5, b, 3, 0.5, '#643844'); continue; }
    l.box(a - 1.5, b - 0.5, 3, 1.5, '#fff6e4').box(a - 1.5, b - 1, 3, 0.5, '#3c2030').box(a - 0.5 + Math.round(to * 2) / 2, b - 0.5, 1, 1.5, '#2a1c3c');
  }
  const n = open === null ? 0 : Math.round(Math.min(1, open) * 3);
  // Nobody has painted it moving. It's moving.
  l.box(cx - 2, cy + 3.5, 4, 0.5, '#a84850').box(cx - 1.5, cy + 4, 3, 0.5 + n * 0.5, n ? '#3c1020' : '#c86a68'); if (n) l.box(cx - 1.5, cy + 4.5 + n * 0.5, 3, 0.5, '#c86a68');
  return { mouth: [cx, cy + 4], top: cy - 16 };
};

const all: Record<string, Record<string, Creature>> = { dredge: { sly, ham, machine, chess, lodger, portrait }, lowtide: neighbors, chiaroscuro: visitors };
/** Null for anybody nobody has painted. */
export const creatureOf = (game: string, id: string): Creature | null => all[game]?.[id] ?? null;
