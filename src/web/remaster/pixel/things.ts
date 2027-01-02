/** Everything a kid can carry. The same painting serves in the room and among their things. */
import { belongings } from './rooms/dredge/things.ts';
import { belongings as washedUp } from './rooms/lowtide/things.ts';
import { belongings as sacred } from './rooms/chiaroscuro/things.ts';
import { type Paint, S, STUFF, type Stuff, chance, cloud } from './paint.ts';

export type Food = 'pickles' | 'sardines' | 'marshmallows' | 'licorice';
const GLASS = ['#1a3040', '#2c5058', '#4a7c74', '#74a88c', '#a4cca0', '#cce6ba', '#ecfad8', '#ffffff'];
const PICKLE = ['#14241c', '#1e3a20', '#2e5626', '#45762e', '#62963a', '#86b44c', '#b0d06a', '#e0f0a0'];
const CANDY = ['#200a18', '#38101e', '#561826', '#7a2430', '#a0343a', '#c64e48', '#e87a66', '#ffc0a0'];
const PINK = ['#4a1a3c', '#74284e', '#a03a60', '#cc5478', '#ec7c94', '#f8a4ac', '#ffcac8', '#fff0ea'];
const TIN = ['#14283c', '#1e4258', '#2c6078', '#428098', '#64a2b4', '#90c4ca', '#c4e4e0', '#ffffff'];

/** Food standing at a point, about thirteen tall. */
export function food(p: Paint, id: Food, x: number, y: number): void {
  if (id === 'pickles') {
    p.fill([x - 5, y - 10, x - 4, y - 12, x + 4, y - 12, x + 5, y - 10, x + 5, y - 1, x + 4, y, x - 4, y, x - 5, y - 1], GLASS, (_, __, u, v) => 2.2 + (v < 0.14 ? 2 : 0) - u * 0.8, { ink: true });
    for (const [dx, dy, r] of [[-2.7, -4.6, 4.6], [0.2, -4.2, 4.1], [2.9, -4.8, 4.4]]) p.ball(x + dx, y + dy, 1.5, r, PICKLE, { grain: (a, b) => (chance(a, b, 3) > 0.84 ? 1.4 : chance(a, b, 4) > 0.88 ? -1.3 : 0) });
    p.box(x - 4, y - 10.5, 1, 9, GLASS, 7).box(x + 3.5, y - 9, 0.5, 7, GLASS, 5.4).box(x - 5, y - 15, 10, 3, STUFF.chrome, (a, _, u) => 6 - u * 3.5 - (a & 1), { ink: true, edge: 0.8 });
    p.box(x - 3, y - 7, 6, 3.5, STUFF.cream, 5.4).box(x - 2, y - 6, 4, 0.5, PICKLE, 3).box(x - 2, y - 5, 3, 0.5, PICKLE, 3);
  } else if (id === 'sardines') {
    p.fill([x - 7, y - 7, x + 6, y - 7.5, x + 7, y - 1.5, x + 6, y, x - 6, y, x - 7, y - 1.5], TIN, (_, __, ___, v) => 5 - v * 3, { edge: 1.5, ink: true });
    p.fill([x - 6.5, y - 7.5, x - 4, y - 9, x + 4.5, y - 9.5, x + 6, y - 7.5, x + 3, y - 6, x - 4, y - 6], STUFF.chrome, 4.6, { ink: true, edge: 1 });
    p.oval(x, y - 3, 4.4, 2, STUFF.gold, 5.2, { edge: 1 }).fill([x - 3, y - 3, x, y - 4.2, x + 2, y - 3.4, x + 3.4, y - 4.4, x + 3.4, y - 1.8, x + 2, y - 2.8, x, y - 1.9], STUFF.steel, 5.4).dot(x - 1.6, y - 3.2, STUFF.night, 0);
    p.line([x + 2, y - 9.5, x + 2, y - 11.5, x + 5, y - 11.5, x + 5, y - 9.5], STUFF.chrome, 6, 1);
  } else if (id === 'marshmallows') {
    p.fill([x - 5, y - 10, x + 4.6, y - 10.4, x + 6, y - 5, x + 5, y, x - 5, y, x - 6, y - 5], ['#584a70', '#7e7092', '#a498b2', '#c6bccc', '#e0d8de', '#f2ecea', '#fffaf4', '#ffffff'], 3.4, { soft: true, ink: true });
    for (const [dx, dy] of [[-3.2, -7.4], [0.6, -8.2], [3.2, -6.6], [-4, -2], [-0.8, -1.8], [3, -1.8]]) p.ball(x + dx, y + dy, 1.9, 1.6, ['#8a6c8c', '#b898a8', '#d8bcc0', '#eed8d4', '#faece2', '#fff8ee', '#ffffff', '#ffffff'], {}, 4);
    p.box(x - 5.5, y - 6, 11, 3.5, PINK, (_, __, u) => 4.6 - u * 1.6, { edge: 0.8 }).box(x - 3.5, y - 5, 2, 1.5, PINK, 7).box(x - 1, y - 5, 2, 1.5, PINK, 7).box(x + 1.5, y - 5, 2, 1.5, PINK, 7);
    p.fill([x - 2, y - 10, x - 4.5, y - 13.5, x - 1, y - 12.4, x + 1.5, y - 14, x + 4.5, y - 13, x + 2.5, y - 10], PINK, (_, __, u) => 5.6 - u * 2.6, { ink: true });
  } else {
    for (let k = 0; k < 4; k++) {
      const [rx, ry] = [6.3 - k * 1.65, 6 - k * 1.5];
      const ring: number[] = [];
      for (let a = 0; a <= 28; a++) ring.push(x + Math.cos((a / 28) * 6.2832) * rx, y - 6 + Math.sin((a / 28) * 6.2832) * ry);
      p.line(ring, CANDY, 0, 4).line(ring, CANDY, (a, b) => 3.2 - ((a / S - x) / rx) * 1 - ((b / S - y + 6) / ry) * 1.9 + ((a + b) % 4 === 0 ? 1.6 : 0), 2);
    }
    p.line([x + 4.6, y - 2, x + 8, y - 0.4], CANDY, 0, 4).line([x + 4.6, y - 2, x + 8, y - 0.4], CANDY, 4, 2).box(x - 1.5, y - 2, 3, 3, STUFF.cream, 5, { ink: true });
  }
}

/** A film reel seen flat on. */
export function reel(p: Paint, x: number, y: number, r: number, stuff: Stuff, label?: string): void {
  const spin = (a: number, b: number) => Math.cos(2 * (Math.atan2(b / S - y, a / S - x) + 0.7)) * 1.1;
  p.oval(x, y, r, r, stuff, (a, b) => 4 + spin(a, b), { edge: 1.6, ink: true });
  if (r > 5) p.oval(x, y, r * 0.88, r * 0.88, stuff, (a, b) => 3.4 + spin(a, b));
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 - 1.2; p.oval(x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, r * 0.25, r * 0.25, STUFF.night, 1.4, { edge: -1.6 }); }
  p.oval(x, y, r * 0.2, r * 0.2, stuff, 5.4, { edge: 1 }).oval(x, y, r * 0.09, r * 0.09, STUFF.night, 0);
  if (label) p.box(x - 3, y - r - 0.5, 6, 6, STUFF.cream, 5.6, { ink: true }).text(label, x + 0.25, y - r + 2.75, STUFF.red, 3.4, { font: 'tiny' });
}

function coin(p: Paint, x: number, y: number, r: number, stuff: Stuff, mark: string): void {
  p.oval(x, y, r, r, stuff, (_, __, u, v) => 5.2 - (u + v) * 1.4, { edge: 1.8, ink: true }).oval(x, y, r * 0.8, r * 0.8, stuff, (_, __, u, v) => 2.8 + (u + v) * 0.9).oval(x, y, r * 0.72, r * 0.72, stuff, (_, __, u, v) => 4.6 - (u + v) * 0.5);
  p.text(mark, x + 0.5, y, stuff, 1.2).dot(x - r * 0.5, y - r * 0.55, stuff, 7).dot(x - r * 0.4, y - r * 0.62, stuff, 7);
}
function jar(p: Paint, x: number, y: number, mid: number): void {
  p.fill([x - 5, y - 4, x - 3.5, y - 6, x + 3.5, y - 6, x + 5, y - 4, x + 5, y + 6, x + 4, y + 7, x - 4, y + 7, x - 5, y + 6], GLASS, (_, __, u, v) => mid + Math.abs(u - 0.5) * 2.4 + (v > 0.9 ? 1.4 : 0), { ink: true });
  p.box(x - 4, y - 3, 1, 8.5, GLASS, 7).box(x + 3, y - 2, 0.5, 6, GLASS, 5.6).box(x - 4.5, y - 8.5, 9, 3, STUFF.chrome, (a, _, u) => 6 - u * 3.5 - (a & 1), { ink: true, edge: 0.8 });
}
function roll(p: Paint, x: number, y: number, stuff: Stuff, core: Stuff): void {
  p.fill([x, y - 6.5, x + 7, y - 6.5, x + 7, y + 7.5, x + 6, y + 6.5, x + 5, y + 7.5, x + 4, y + 6.5, x + 3, y + 7.5, x, y + 2], stuff, (_, b, u, v) => 5 - u * 1.3 - v * 0.9 + (b % 9 === 0 ? -1.3 : 0), { edge: 0.8, ink: true });
  p.oval(x - 1, y - 0.5, 6.3, 6.3, stuff, (a, b) => 5.4 - (Math.round(Math.hypot(a / S - x + 1, b / S - y + 0.5) * 2) % 3 === 0 ? 1.3 : 0) - (b / S - y) * 0.16, { edge: 1, ink: true }).oval(x - 1, y - 0.5, 2.2, 2.2, core, 3.4, { ink: true }).oval(x - 1, y - 0.5, 1.2, 1.2, STUFF.night, 0);
}
function cone(p: Paint, x: number, y: number, stuff: Stuff, mark: Stuff, party: boolean): void {
  const up = party ? -1 : 1;
  const inside = (t: Stuff, holes?: (a: number, b: number) => boolean) => p.fill([x - 5.6, y - 5.6 * up, x + 5.6, y - 5.6 * up, x + 0.5, y + 8 * up, x - 0.5, y + 8 * up], t, (_, __, u) => 5.4 - u * 3.2, { ink: !holes, holes });
  inside(stuff);
  inside(mark, (a, b) => ((b - Math.round(y * S)) * up - (a >> 1) + 800) % 11 > 2);
  p.oval(x, y - 5.6 * up, 5.8, 1.6, stuff, party ? 3.4 : 1.8, { ink: true, edge: party ? 1 : -2 });
  if (party) p.ball(x, y - 8, 2.2, 2, mark, { ink: true, grain: (a, b) => (chance(a, b, 8) - 0.5) * 2.4 });
}

/** Painted to fill a square about sixteen across, by its middle. */
export const things: Record<string, (p: Paint, x: number, y: number) => void> = {
  pickles: (p, x, y) => food(p, 'pickles', x, y + 7.5),
  sardines: (p, x, y) => food(p, 'sardines', x, y + 5.5),
  marshmallows: (p, x, y) => food(p, 'marshmallows', x, y + 7),
  licorice: (p, x, y) => food(p, 'licorice', x, y + 6),
  jar: (p, x, y) => jar(p, x, y, 1.8),
  glowJar: (p, x, y) => {
    jar(p, x, y, 2.2);
    for (const [dx, dy] of [[-2, 2], [1.5, 4], [2, -0.5], [-1, -1.5], [0, 1.5]]) p.lamp(x + dx, y + dy, 5, '#dcff60', 0.55).dot(x + dx, y + dy, '#fbffb0', 7, true).dot(x + dx + 0.5, y + dy, '#e6ff70', 5, true).dot(x + dx, y + dy + 0.5, '#5a5030', 2, true);
  },
  flashlight: (p, x, y) => {
    p.fill([x - 7.6, y + 4, x - 5.6, y + 7, x + 2.4, y + 0.8, x + 0.2, y - 2.4], STUFF.red, (a, b) => 4.4 + ((a / S - x) * 0.6 - (b / S - y)) * 0.35 + ((a - b) % 4 === 0 ? -1 : 0), { ink: true, edge: 1 });
    p.fill([x + 0.2, y - 2.8, x + 2.8, y + 0.9, x + 7.6, y - 1.6, x + 3, y - 7.8], STUFF.chrome, (_, __, u, v) => 6 - u * 1.4 - v * 3.2, { ink: true, edge: 1 });
    p.fill([x + 3, y - 7.6, x + 4.6, y - 7.4, x + 8, y - 2.6, x + 7.4, y - 1.6], STUFF.lamp, 6.4, { glows: true }).dot(x - 2.4, y + 1, STUFF.chrome, 6).dot(x - 1.9, y + 1, STUFF.night, 0);
  },
  headlight: (p, x, y) => {
    p.oval(x, y, 7.2, 7.2, STUFF.chrome, (_, __, u, v) => 6.6 - (u + v) * 2.2, { ink: true }).oval(x, y, 5.6, 5.6, STUFF.cream, (a, _b, u, v) => 5.2 - v * 1.8 + (a % 4 === 0 ? -1 : 0) + (Math.hypot(u - 0.5, v - 0.5) < 0.16 ? 1.4 : 0), { edge: -1 });
    p.fill([x - 3.5, y - 3, x - 2, y - 4.2, x - 1, y - 4, x - 3, y - 1.4], STUFF.chrome, 7);
  },
  paper: (p, x, y) => roll(p, x, y, STUFF.paper, STUFF.wood),
  tickets: (p, x, y) => { roll(p, x, y, STUFF.gold, STUFF.brick); for (const dy of [-4, 0.5, 5]) p.box(x + 4.5, y + dy, 2, 0.5, STUFF.brick, 2).box(x + 4.5, y + dy + 1, 1.5, 0.5, STUFF.brick, 3); },
  scarf: (p, x, y) => {
    const knit = (a: number, b: number) => ((a + (b % 4 < 2 ? 0 : 1)) % 3 === 0 ? -0.9 : b % 4 === 0 ? 0.6 : 0);
    for (const [k, c] of [[0, STUFF.red], [1, STUFF.gold], [2, STUFF.teal], [3, STUFF.purple]] as const) p.fill([x - 6.2 + k * 0.5, y - 6 + k * 3, x, y - 7 + k * 3, x + 6.2 - k * 0.4, y - 6 + k * 3, x + 6.4 - k * 0.5, y - 3 + k * 3, x, y - 3.6 + k * 3, x - 6.4 + k * 0.5, y - 2.6 + k * 3], c, (_, __, u, v) => 5 - v * 2 - u * 0.8, { grain: knit, ink: true });
    p.fill([x + 1, y + 2, x + 5.6, y + 2, x + 6.4, y + 7, x + 2, y + 7], STUFF.red, (_, __, u) => 5 - u * 1.6, { grain: knit, ink: true });
    for (let k = 0; k < 5; k++) p.box(x + 2 + k, y + 7.5, 0.5, 1.5, STUFF.gold, 5 - (k & 1));
  },
  quarter: (p, x, y) => coin(p, x, y, 6.8, STUFF.chrome, '25'),
  token: (p, x, y) => coin(p, x, y, 6.8, STUFF.gold, 'WC'),
  popcornBox: (p, x, y) => {
    p.fill([x - 5.5, y - 2.5, x + 5.5, y - 2.5, x + 4, y + 7.5, x - 4, y + 7.5], STUFF.cream, (_, __, u, v) => 5.8 - u * 1.8 - v * 0.6, { ink: true });
    p.fill([x - 5.5, y - 2.5, x + 5.5, y - 2.5, x + 4, y + 7.5, x - 4, y + 7.5], STUFF.red, (_, __, u) => 4.8 - u * 1.6, { holes: (a, b) => { const u = (a / S - x) / (5.5 - ((b / S - y + 2.5) / 10) * 1.5); return Math.floor((u + 1) * 3.5) % 2 === 1; } });
    for (const [dx, dy] of [[-2, -7], [1.8, -7.2], [-0.2, -8], [-4, -5], [-1.4, -5.4], [1, -5.6], [3.6, -5.4], [-4.8, -3], [-2.4, -3.4], [0.2, -3.2], [2.6, -3.4], [4.8, -3]]) p.ball(x + dx, y + dy, 1.6, 1.5, ['#6a3a2c', '#a8683c', '#d89c50', '#f0c470', '#fae09a', '#fff2c8', '#fffce8', '#ffffff'], { ink: dy < -6, grain: (a, b) => (chance(a, b, 6) - 0.5) * 1.8 }, 4);
  },
  pillow: (p, x, y) => {
    p.fill([x - 8, y - 5, x - 3, y - 4.8, x + 3, y - 5, x + 8, y - 5.5, x + 7, y, x + 8, y + 5, x + 2, y + 4.8, x - 3, y + 5, x - 8, y + 5.3, x - 7, y], ['#5a5078', '#857a9c', '#aea4bc', '#cec6d2', '#e6e0e4', '#f6f2ee', '#fffef8', '#ffffff'], (_, __, u, v) => 5.6 - v * 2.6 - u * 0.8, { soft: true, ink: true, edge: 0.8, grain: (a, b) => (cloud(a / 5, b / 3, 2) - 0.5) * 1.4 });
    p.text('Z', x - 1.5, y, STUFF.glass, 4).text('z', x + 2, y + 1, STUFF.glass, 4.4, { font: 'tiny' });
  },
  reel: (p, x, y) => reel(p, x, y, 7.5, STUFF.teal, '3'),
  sevenCan: (p, x, y) => reel(p, x, y, 7.5, ['#3c3a5c', '#605e86', '#8a8ab0', '#b2b4d0', '#d2d6e8', '#eaeef6', '#ffffff', '#ffffff']),
  fuse: (p, x, y) => {
    p.box(x - 6, y - 2.5, 12, 5, STUFF.lamp, (_, __, ___, v) => 5.6 - Math.abs(v - 0.3) * 5, { ink: true }).line([x - 4, y, x - 2, y - 1, x + 1.6, y + 1, x + 4, y], STUFF.red, 2.6);
    for (const k of [-8, 4]) p.box(x + k, y - 3.5, 4, 7, STUFF.chrome, (_, __, ___, v) => 6.8 - Math.abs(v - 0.25) * 6.5, { ink: true });
  },
  cup: (p, x, y) => cone(p, x, y, STUFF.paper, STUFF.red, false),
  hat: (p, x, y) => cone(p, x, y, STUFF.purple, STUFF.gold, true),
  ...belongings,
  ...washedUp,
  ...sacred,
};
