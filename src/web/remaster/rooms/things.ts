/** Everything a kid can carry. The same drawing serves in the room and, larger, among their things. */
import { INK, type Pen, darker, fade } from '../brush.ts';

export type Food = 'pickles' | 'sardines' | 'marshmallows' | 'licorice';

/** Food standing at a point, about thirteen tall. */
export function food(p: Pen, id: Food, x: number, y: number): void {
  if (id === 'pickles') {
    p.blob([x - 5, y - 10, x - 4, y - 12, x + 4, y - 12, x + 5, y - 10, x + 5, y - 1, x + 4, y, x - 4, y, x - 5, y - 1], { fill: 'rgba(170,215,150,0.75)', w: 0.8 });
    for (const [dx, dy, a] of [[-2.6, -5, 0.15], [0.4, -4.5, -0.1], [3, -5.4, 0.12]]) p.oval(x + dx, y + dy, 1.5, 4, { fill: '#5d8f3c', shade: '#3a6333', w: 0.4 }, a);
    p.box(x - 4.6, y - 14.6, 9.2, 3, { fill: '#dfe3ec', shade: '#8a8fa9', w: 0.7 }).line([x - 3.8, y - 9.5, x - 3.8, y - 2], 'rgba(255,255,255,0.8)', 0.6);
  } else if (id === 'sardines') {
    p.shape([x - 7, y - 7, x + 6, y - 8, x + 7, y - 1, x - 6, y], { fill: '#5b9cc0', shade: '#34638f', lit: '#b9e3ec', w: 0.8 }).oval(x, y - 4.2, 4, 1.7, { fill: '#f4e2a8', w: 0.4 }).shape([x - 2.6, y - 4.2, x + 1.4, y - 5.2, x + 2.8, y - 3.4, x + 1, y - 3.2], { fill: '#cfd9e6', w: 0.4 });
    p.oval(x + 4.6, y - 9.6, 1.5, 1.8, { fill: null, ink: '#cfd3e0', w: 0.7 });
  } else if (id === 'marshmallows') {
    p.blob([x - 5, y - 10, x + 4.6, y - 10.4, x + 6, y - 5, x + 5, y, x - 5, y, x - 6, y - 5], { fill: 'rgba(235,240,250,0.85)', w: 0.7 });
    for (const [dx, dy] of [[-3, -2.5], [1, -2.2], [3.6, -4.6], [-1, -5.6], [-3.6, -6.6], [2, -7.6]]) p.oval(x + dx, y + dy, 1.9, 1.7, { fill: '#fffaf0', shade: '#e5cfd0', w: 0.4 });
    p.shape([x - 3, y - 10, x - 5, y - 13.4, x + 4.4, y - 13.6, x + 2.6, y - 10.2], { fill: '#f08aa4', shade: '#b85680', w: 0.6 }).box(x - 4, y - 5, 8, 2.6, fade('#e0567a', 0.85));
  } else {
    for (let k = 0; k < 4; k++) p.oval(x, y - 5.6, 5.8 - k * 1.4, 5.6 - k * 1.3, { fill: null, ink: INK, w: 1.5 }).oval(x - 0.3, y - 5.9, 5.8 - k * 1.4, 5.6 - k * 1.3, { fill: null, ink: k % 2 ? '#7c2b3e' : '#96384a', w: 0.75 });
    p.line([x + 4.6, y - 2, x + 8, y - 0.4], INK, 1.5).box(x - 1.4, y - 2, 3, 2.4, { fill: '#e8c98c', w: 0.4 });
  }
}

/** A film reel seen flat on. */
export function reel(p: Pen, x: number, y: number, r: number, color: string, label?: string): void {
  p.oval(x, y, r, r, { fill: color, shade: darker(color), lit: '#ffffff', w: 0.9, by: [r * 0.12, r * 0.12] });
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - 1.2;
    p.oval(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.24, r * 0.24, { fill: '#1d1430', w: 0.5 });
  }
  p.oval(x, y, r * 0.17, r * 0.17, { fill: '#1d1430', w: 0.5 });
  if (label) p.box(x - r * 0.28, y - r * 1.02, r * 0.56, r * 0.42, { fill: '#f8edd2', w: 0.4 }).text(label, x, y - r * 0.79, r * 0.42, '#b8303a');
}

const coin = (p: Pen, x: number, y: number, r: number, color: string, mark: string) =>
  p.oval(x, y, r, r, { fill: color, shade: darker(color, 0.4), lit: '#fffbe8', w: 0.9 }).oval(x, y, r * 0.76, r * 0.76, { fill: null, ink: darker(color, 0.4), w: 0.5 }).text(mark, x, y + 0.3, r * 1.05, darker(color, 0.6));

/** Drawn to fill a square about sixteen across, by its middle. */
export const things: Record<string, (p: Pen, x: number, y: number) => void> = {
  pickles: (p, x, y) => food(p, 'pickles', x, y + 7.3),
  sardines: (p, x, y) => food(p, 'sardines', x, y + 5),
  marshmallows: (p, x, y) => food(p, 'marshmallows', x, y + 6.8),
  licorice: (p, x, y) => food(p, 'licorice', x, y + 5.8),
  glowJar: (p, x, y) => {
    jar(p, x, y, 'rgba(120,170,120,0.5)');
    for (const [dx, dy] of [[-2.4, 2], [1.6, 4], [2.6, -0.6], [-1, -1.4], [0.4, 1.4]]) p.glow(x + dx, y + dy, 5, '#e8ff7a', 0.7).oval(x + dx, y + dy, 0.6, 0.6, '#fffcd0');
  },
  jar: (p, x, y) => jar(p, x, y, 'rgba(190,220,225,0.35)'),
  flashlight: (p, x, y) => void p.glow(x + 7, y - 5, 8, '#fff0b0', 0.4).shape([x - 7.6, y + 4, x - 5.6, y + 7, x + 2.4, y + 0.6, x + 0.2, y - 2.4], { fill: '#d5474b', shade: '#8c2746', lit: '#ff9a85', w: 0.8 })
    .shape([x + 0.2, y - 2.8, x + 2.8, y + 0.9, x + 7.4, y - 1.6, x + 3, y - 7.6], { fill: '#cfd3e0', shade: '#7f849f', w: 0.8 }).oval(x + 5.4, y - 4.7, 1.6, 3.8, { fill: '#fff6cf', w: 0.6 }, 0.64 * -1).oval(x - 2.4, y + 1, 0.9, 0.7, { fill: '#2a1c2b', w: 0.3 }),
  headlight: (p, x, y) => void p.oval(x, y, 7, 7, { fill: '#cfd3e0', shade: '#7f849f', w: 0.9 }).oval(x, y, 5.6, 5.6, { fill: '#fff3c4', shade: '#d9b56a', w: 0.6 }).line([x - 3, y - 4, x - 3.4, y + 4], '#d9b56a', 0.4).line([x, y - 5, x, y + 5], '#d9b56a', 0.4).line([x + 3, y - 4, x + 3.4, y + 4], '#d9b56a', 0.4).oval(x - 2, y - 2.4, 1.6, 1, '#ffffff'),
  paper: (p, x, y) => roll(p, x, y, '#f7f1e6', '#c3b6bd', '#a98a6a'),
  tickets: (p, x, y) => {
    roll(p, x, y, '#f0a23c', '#b8603a', '#6d3a2c');
    for (const dy of [-0.5, 2.4, 5.2]) p.line([x + 3, y + dy, x + 7, y + dy], '#8c3a30', 0.45).text('ADMIT', x + 5, y + dy + 1.4, 1.5, '#8c3a30');
  },
  scarf: (p, x, y) => {
    for (const [k, c] of [[0, '#c8453d'], [1, '#e8b85a'], [2, '#4f9aa6'], [3, '#7d4a8c']] as const) p.shape([x - 6 + k * 0.6, y - 6 + k * 3, x + 6 - k * 0.4, y - 6.6 + k * 3, x + 6.4 - k * 0.5, y - 3.4 + k * 3, x - 6.4 + k * 0.5, y - 2.9 + k * 3], { fill: c, shade: darker(c), w: 0.7, soft: true });
    p.shape([x + 1, y + 3, x + 5.6, y + 3, x + 6.6, y + 7.4, x + 2, y + 7.6], { fill: '#c8453d', shade: '#8a2844', w: 0.7 });
    for (const k of [2.6, 4, 5.6]) p.line([x + k, y + 7.4, x + k + 0.4, y + 8.6], '#e8b85a', 0.6);
  },
  quarter: (p, x, y) => void coin(p, x, y, 6.6, '#c6cbd9', '25'),
  token: (p, x, y) => void coin(p, x, y, 6.6, '#d99a4e', 'WC'),
  popcornBox: (p, x, y) => {
    p.shape([x - 5.4, y - 2.4, x + 5.4, y - 2.4, x + 4, y + 7.4, x - 4, y + 7.4], { fill: '#f8edd8', shade: '#cdb3ae', w: 0.8 });
    for (const k of [-3.6, 0, 3.6]) p.shape([x + k - 0.9, y - 2.2, x + k + 0.9, y - 2.2, x + k * 0.75 + 0.7, y + 7.2, x + k * 0.75 - 0.7, y + 7.2], { fill: '#d9483f', ink: null });
    for (const [dx, dy] of [[-4.4, -3.6], [-2, -5.4], [0.6, -4], [2.8, -5.8], [4.6, -3.4], [-0.6, -7.2], [-3.2, -6.6], [1.8, -7.6]]) p.oval(x + dx, y + dy, 1.7, 1.5, { fill: dx % 1 ? '#fff6da' : '#f9df92', shade: '#e2b765', w: 0.45 });
  },
  pillow: (p, x, y) => void p.blob([x - 8, y - 5, x - 3, y - 4.6, x + 3, y - 4.8, x + 8, y - 5.4, x + 6.8, y, x + 8, y + 5, x + 2, y + 4.6, x - 3, y + 4.8, x - 8, y + 5.2, x - 6.8, y], { fill: '#f4ead8', shade: '#c7afb4', lit: '#ffffff', w: 0.9 }).text('Z', x - 1.8, y + 0.4, 5, '#8ba7c8', { font: 'Oleo Script' }).text('z', x + 1.8, y + 1, 4, '#8ba7c8', { font: 'Oleo Script' }),
  reel: (p, x, y) => reel(p, x, y, 7.4, '#6fb7bb', '3'),
  sevenCan: (p, x, y) => { reel(p, x, y, 7.4, '#f1eef2'); p.glow(x, y, 9, '#dfe6ff', 0.35); },
  fuse: (p, x, y) => void p.shape([x - 6, y - 2.6, x + 6, y - 2.6, x + 6, y + 2.6, x - 6, y + 2.6], { fill: 'rgba(255,235,170,0.8)', w: 0.7 }).line([x - 5, y, x - 2, y - 1, x + 1.6, y + 1, x + 5, y], '#c8453d', 0.8)
    .box(x - 8, y - 3.4, 4, 6.8, { fill: '#cfd3e0', shade: '#7f849f', lit: '#ffffff', w: 0.8 }).box(x + 4, y - 3.4, 4, 6.8, { fill: '#cfd3e0', shade: '#7f849f', lit: '#ffffff', w: 0.8 }).line([x - 3, y - 1.8, x + 3, y - 1.8], '#ffffff', 0.5),
  cup: (p, x, y) => cone(p, x, y, '#f7f0e2', '#c9b7bb', '#d9483f', false),
  hat: (p, x, y) => cone(p, x, y, '#7a62c4', '#4a3a86', '#f3d27a', true),
};

function jar(p: Pen, x: number, y: number, glass: string): void {
  p.blob([x - 5, y - 4, x - 3.6, y - 5.8, x + 3.6, y - 5.8, x + 5, y - 4, x + 5, y + 6, x + 4, y + 7, x - 4, y + 7, x - 5, y + 6], { fill: glass, w: 0.8 });
  p.box(x - 4.2, y - 8, 8.4, 2.6, { fill: '#dfe3ec', shade: '#8a8fa9', w: 0.7 }).line([x - 3.7, y - 3, x - 3.7, y + 5], 'rgba(255,255,255,0.85)', 0.6);
}
function roll(p: Pen, x: number, y: number, color: string, shade: string, core: string): void {
  p.shape([x + 1.4, y - 6, x + 7, y - 6, x + 7, y + 7.6, x + 5.6, y + 7, x + 4.2, y + 7.8, x + 3, y + 7.2, x + 3, y], { fill: color, shade, w: 0.8 });
  p.oval(x - 0.8, y - 0.8, 6.2, 6.2, { fill: color, shade, w: 0.9 }).oval(x - 0.8, y - 0.8, 4.2, 4.2, { fill: null, ink: shade, w: 0.4 }).oval(x - 0.8, y - 0.8, 2, 2, { fill: core, w: 0.6 }).oval(x - 0.8, y - 0.8, 1.1, 1.1, '#1d1430');
}
function cone(p: Pen, x: number, y: number, color: string, shade: string, mark: string, party: boolean): void {
  const up = party ? -1 : 1;
  p.shape([x - 5.6, y - 5.6 * up, x + 5.6, y - 5.6 * up, x + 0.4, y + 8 * up, x - 0.4, y + 8 * up], { fill: color, shade, w: 0.9 });
  p.within([x - 5.6, y - 5.6 * up, x + 5.6, y - 5.6 * up, x, y + 8 * up], () => {
    for (const k of [-3, 0.4, 3.8]) p.line([x - 7, y + k * up, x + 7, y + (k + 1.4) * up], mark, 1.1);
  });
  p.oval(x, y - 5.6 * up, 5.6, 1.3, { fill: party ? color : '#fffaf0', w: 0.7 });
  if (party) p.dabs(x - 2, y - 10, 4, 4, 14, [mark, '#d5474b', '#ffffff'], [3, 0.7], 1).oval(x, y - 8, 1.5, 1.5, { fill: mark, w: 0.4 });
}
