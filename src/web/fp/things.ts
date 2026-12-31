/** Everything a kid can carry, small enough to hold. Each stands on its middle, about twenty centimeters high. */
import * as THREE from 'three';
import { Kit, eye, glow, lettering, paint, poster, steel } from './kit.ts';

const glass = () => paint(0xbfd8d2, { pattern: 'plain', opacity: 0.28, rough: 0.08 });
const reelOf = (color: number, label: string): (k: Kit) => void => (k) => {
  k.tube(0.13, 0.05, steel(color), 0, 0.13, 0, 'z');
  for (let i = 0; i < 5; i++) k.tube(0.027, 0.056, paint(0x080808), Math.sin(i * 1.257) * 0.075, 0.13 + Math.cos(i * 1.257) * 0.075, 0, 'z');
  k.tube(0.02, 0.06, paint(0x111111), 0, 0.13, 0, 'z');
  k.sheet(0.07, 0.035, poster(64, 32, lettering([[label, 28, '#a01818']], '#efe6c8', 'Special Elite')), 0, 0.055, 0.03);
};
const jar = (k: Kit) => {
  k.tube(0.065, 0.17, glass(), 0, 0.085);
  k.tube(0.06, 0.025, steel(), 0, 0.18);
};

const things: Record<string, (k: Kit) => void> = {
  pickles: (k) => {
    jar(k);
    k.tube(0.058, 0.13, paint(0x4c6b1f, { pattern: 'plain', opacity: 0.55, rough: 0.2 }), 0, 0.07);
    for (let i = 0; i < 5; i++) k.ball(0.02, paint(0x5d8a2a, { rough: 0.3 }), Math.sin(i * 1.3) * 0.033, 0.07, Math.cos(i * 1.3) * 0.033, 2.6).rotation.z = i * 0.2 - 0.4;
    k.sheet(0.09, 0.05, poster(96, 54, lettering([['PICKLES', 24, '#1c4a1c'], ['probably', 16, '#444']], '#f1e9cc')), 0, 0.09, 0.067);
  },
  sardines: (k) => {
    k.box(0.2, 0.05, 0.13, steel(0x3f8aa0), 0, 0.09, 0).rotation.x = 1.1;
    k.sheet(0.17, 0.1, poster(170, 100, lettering([['SARDINES', 40, '#fff'], ['packed like us', 20, '#ffe08a']], '#1d6e88')), 0, 0.1, 0.032).rotation.x = -0.47;
  },
  marshmallows: (k) => {
    k.box(0.15, 0.2, 0.08, paint(0xf2c6d4, { pattern: 'cloth', opacity: 0.85, rough: 0.3 }), 0, 0.1, 0);
    k.sheet(0.13, 0.11, poster(130, 110, lettering([['MARSH', 40, '#d02a55'], ['MALLOWS', 34, '#d02a55']], '#fff4f6')), 0, 0.1, 0.045);
    for (let i = 0; i < 4; i++) k.tube(0.022, 0.04, paint(0xffffff, { rough: 1 }), -0.06 + i * 0.04, 0.215 + (i % 2) * 0.01, 0);
  },
  licorice: (k) => {
    for (let i = 0; i < 4; i++) k.ring(0.09 - i * 0.02, 0.012, paint(0x120c10, { rough: 0.25 }), 0, 0.11, i * 0.008);
    k.bar(0.012, paint(0x120c10, { rough: 0.25 }), [0.09, 0.11, 0], [0.12, 0.0, 0.03]);
  },
  glowJar: (k) => {
    jar(k);
    for (let i = 0; i < 12; i++) k.ball(0.007, glow(0xe8ff60, 5), Math.sin(i * 2.4) * 0.04, 0.03 + ((i * 37) % 12) / 100, Math.cos(i * 2.4) * 0.04);
    k.lamp(0xe0ff70, 0.12, 1.5, 0, 0.1, 0.1);
  },
  flashlight: (k) => {
    k.tube(0.026, 0.17, paint(0xa8231c, { rough: 0.3 }), -0.02, 0.09, 0, 'x');
    k.tube(0.05, 0.05, steel(), 0.09, 0.09, 0, 'x', 0.03);
    k.tube(0.043, 0.006, paint(0xfff3c4, { pattern: 'plain', rough: 0.1 }), 0.117, 0.09, 0, 'x');
  },
  headlight: (k) => {
    k.ball(0.1, steel(), 0, 0.11, -0.03);
    k.tube(0.095, 0.03, paint(0xfff6d8, { rough: 0.08, glow: 0.12 }), 0, 0.11, 0.045, 'z');
    k.bar(0.006, paint(0xb02020), [0, 0.05, -0.08], [0.07, 0, -0.06]);
  },
  paper: (k) => {
    k.tube(0.075, 0.13, paint(0xf6f3ea, { rough: 1 }), 0, 0.09, 0);
    k.tube(0.024, 0.132, paint(0x7a5c3c), 0, 0.09, 0);
    k.box(0.004, 0.11, 0.1, paint(0xf6f3ea, { rough: 1 }), 0.075, 0.075, 0.05);
  },
  tickets: (k) => {
    k.tube(0.09, 0.045, paint(0xd98a3a, { rough: 0.9 }), 0, 0.12, 0, 'z');
    k.tube(0.025, 0.047, paint(0x1a1208), 0, 0.12, 0, 'z');
    k.sheet(0.05, 0.16, poster(50, 160, lettering([['ADMIT', 17, '#7a1810'], ['ONE', 22, '#7a1810'], ['', 30, '#000'], ['ADMIT', 17, '#7a1810'], ['ONE', 22, '#7a1810']], '#eda65a')), 0.092, 0.06, 0.02);
  },
  scarf: (k) => {
    for (let i = 0; i < 7; i++) {
      const loop = k.ring(0.075 + (i % 3) * 0.01, 0.018, paint([0xb03a2e, 0xd9a53a, 0x3f7d6b][i % 3], { pattern: 'cloth', rough: 1 }), (i % 2) * 0.02, 0.03 + i * 0.022, 0);
      loop.rotation.x = Math.PI / 2 + (i % 3) * 0.12;
    }
  },
  quarter: (k) => {
    k.tube(0.08, 0.012, steel(0xc9ccd0), 0, 0.09, 0, 'z', 0.08, 32);
    k.sheet(0.09, 0.09, poster(90, 90, lettering([['25', 46, '#2c2f33'], ['cents', 20, '#2c2f33']], '#b9bdc2', 'Special Elite')), 0, 0.09, 0.0075);
  },
  popcornBox: (k) => {
    k.solid(new THREE.CylinderGeometry(0.09, 0.065, 0.17, 4), paint(0xc02a22, { rough: 0.8 }), 0, 0.085, 0).rotation.y = Math.PI / 4;
    for (let i = 0; i < 16; i++) k.ball(0.022, paint(i % 3 ? 0xfff3cf : 0xf2cf6a, { rough: 0.9 }), ((i * 7) % 5) * 0.024 - 0.048, 0.18 + (i % 3) * 0.008, ((i * 3) % 4) * 0.026 - 0.04);
    for (const x of [-0.02, 0.022]) k.put(eye(0.014), x, 0.2, 0.05);
  },
  pillow: (k) => {
    k.ball(0.13, paint(0xdfe6ee, { pattern: 'cloth', rough: 1 }), 0, 0.1, 0, 0.75).scale.z = 0.5;
    k.box(0.27, 0.004, 0.004, paint(0x8fa6c4), 0, 0.1, 0.066);
  },
  reel: reelOf(0x5fa9b8, 'REEL 3'),
  sevenCan: (k) => {
    reelOf(0xf4f2ec, '...')(k);
    k.lamp(0xffffff, 0.05, 0.8, 0, 0.12, 0.12);
  },
  fuse: (k) => {
    k.tube(0.026, 0.12, glass(), 0, 0.1);
    for (const y of [0.035, 0.165]) k.tube(0.029, 0.032, steel(0xd9b35a), 0, y);
    k.bar(0.003, glow(0xd05030, 1), [0, 0.05, 0], [0.004, 0.15, 0]);
  },
  token: (k) => {
    k.tube(0.08, 0.014, paint(0xc7963b, { rough: 0.35, metal: 0.4 }), 0, 0.09, 0, 'z', 0.08, 8);
    k.sheet(0.09, 0.06, poster(90, 60, lettering([['WC', 48, '#3f2a08']], '#c99a45')), 0, 0.09, 0.0085);
  },
  jar,
  cup: (k) => { k.tube(0.004, 0.19, paint(0xf2f0ea, { rough: 1, double: true }), 0, 0.1, 0, '', 0.075); },
  hat: (k) => {
    k.tube(0.08, 0.2, paint(0x3a78c2, { pattern: 'cloth' }), 0, 0.1, 0, '', 0.004);
    k.ball(0.022, paint(0xf2d04a, { rough: 1 }), 0, 0.205, 0);
    for (let i = 0; i < 6; i++) k.ball(0.01, paint(0xe2483a), Math.sin(i) * 0.05, 0.04 + i * 0.018, Math.cos(i) * (0.065 - i * 0.008));
  },
};

/** Anything a mod or a later catalog brings along. */
const parcel = (k: Kit) => {
  k.box(0.16, 0.16, 0.16, paint(0x9a7448, { pattern: 'plain', rough: 1 }), 0, 0.08, 0);
  k.sheet(0.1, 0.1, poster(100, 100, lettering([['?', 90, '#2a1a0a']], '#c39a66')), 0, 0.08, 0.081);
};
export function thing(id: string): THREE.Group {
  const k = new Kit();
  (things[id] ?? parcel)(k);
  return k.group;
}
export const known = (id: string): boolean => id in things;
