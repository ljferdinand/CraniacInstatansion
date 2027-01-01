/**
 * The Snacks That Never Left: three characters from an intermission reel nobody has asked for since. They stand about, a little closer
 * each time nobody is looking. The rules of the game have never heard of them, and nothing they do changes anything.
 */
import * as THREE from 'three';
import { Kit, eye, glow, lettering, paint, poster } from './kit.ts';

export interface Snack { id: string; name: string; group: THREE.Group; jaw: THREE.Object3D; lines: string[] }

const teeth = (k: Kit, wide: number, r: number, y: number, z: number, up: boolean, count = 9) => {
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count - 0.5) * wide;
    const t = k.solid(new THREE.ConeGeometry(0.024, 0.075, 7), paint(0xf4ead0, { rough: 0.25 }), Math.sin(a) * r, y, Math.cos(a) * r + z);
    if (up) t.rotation.x = Math.PI;
  }
};
const gloves = (k: Kit, sleeve: number, y: number, reach: number) => {
  const arms: Kit[] = [];
  for (const side of [-1, 1]) {
    const arm = k.kit(side * reach, y, 0.05);
    arm.bar(0.035, paint(sleeve, { pattern: 'cloth' }), [0, 0, 0], [side * 0.2, -0.24, 0.1]);
    arm.bar(0.035, paint(sleeve, { pattern: 'cloth' }), [side * 0.2, -0.24, 0.1], [side * 0.14, -0.38, 0.32]);
    arm.ball(0.085, paint(0xf1efe8, { rough: 1 }), side * 0.13, -0.4, 0.36);
    for (let i = 0; i < 3; i++) arm.ball(0.036, paint(0xf1efe8, { rough: 1 }), side * 0.13 + (i - 1) * 0.055, -0.38, 0.44, 1.7);
    arms.push(arm);
  }
  return arms;
};
const legs = (k: Kit, color: number, top: number) => {
  for (const x of [-0.13, 0.13]) {
    k.tube(0.04, top, paint(color, { pattern: 'cloth' }), x, top / 2, 0);
    k.ball(0.12, paint(0x2a1712, { rough: 0.3 }), x, 0.06, 0.06, 0.6).scale.z = 1.5;
  }
};

/** Popcorn, with rank. */
function kernel(): Snack {
  const k = new Kit();
  legs(k, 0xe8d9b0, 0.45);
  k.solid(new THREE.CylinderGeometry(0.42, 0.31, 0.95, 4, 1), stripes(), 0, 0.92, 0).rotation.y = Math.PI / 4;
  k.box(0.5, 0.17, 0.05, paint(0x120406, { pattern: 'plain' }), 0, 0.87, 0.245);
  teeth(k, 1.4, 0.3, 0.93, -0.0, true);
  const jaw = k.kit(0, 0.79, 0.02);
  jaw.box(0.52, 0.2, 0.09, paint(0xb3221c), 0, -0.09, 0.24);
  teeth(jaw, 1.4, 0.3, 0.03, 0.01, false);
  for (let i = 0; i < 70; i++) {
    const a = i * 2.4;
    const r = 0.36 * Math.sqrt(i / 70);
    k.ball(0.075, paint(i % 4 ? 0xfff0c2 : 0xecc04e, { rough: 1 }), Math.sin(a) * r, 1.42 + (0.36 - r) * 0.5, Math.cos(a) * r, 0.85);
  }
  for (const x of [-0.15, 0.15]) k.put(eye(0.105, 0xe0a020, 0.35), x, 1.2, 0.27);
  k.tube(0.3, 0.05, paint(0x1f3b6b), 0, 1.68, 0);
  k.tube(0.2, 0.15, paint(0x1f3b6b), 0, 1.77, 0, '', 0.25);
  k.sheet(0.12, 0.12, poster(64, 64, lettering([['K', 60, '#ffd23a']], '#1f3b6b')), 0, 1.78, 0.235);
  gloves(k, 0xc02a22, 1.2, 0.36);
  return { id: 'kernel', name: 'CAPTAIN KERNEL', group: k.group, jaw: jaw.group, lines: ['You dropped a piece. We counted.', 'Refills are free. Leaving is extra.', 'Did you know? I am mostly air.'] };
}
const stripes = () => {
  const m = poster(256, 256, (c, w, h) => {
    for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#efe4cc' : '#b3221c'; c.fillRect((i * w) / 16, 0, w / 16 + 1, h); }
    c.fillStyle = 'rgba(70,40,0,.25)';
    for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 97) % w, (i * 53) % h, 3 + (i % 7) * 2, 0, 7); c.fill(); }
  });
  m.roughness = 0.95;
  return m;
};

/** A hot dog in a bun, or the other way round. */
function frank(): Snack {
  const k = new Kit();
  legs(k, 0x8a2f22, 0.4);
  const bun = paint(0xc98a48, { rough: 0.75 });
  for (const x of [-0.24, 0.24]) k.solid(new THREE.CapsuleGeometry(0.2, 0.95, 6, 16), bun, x, 1.02, -0.05);
  k.solid(new THREE.CapsuleGeometry(0.2, 1.15, 8, 20), paint(0x9c3524, { rough: 0.28 }), 0, 1.12, 0.1);
  for (let i = 0; i < 9; i++) k.ball(0.032, paint(0xe8b820, { rough: 0.25 }), Math.sin(i * 1.7) * 0.07, 0.55 + i * 0.045, 0.3);
  k.ball(0.15, paint(0x140406, { pattern: 'plain' }), 0, 1.2, 0.2, 0.55);
  teeth(k, 1.9, 0.15, 1.27, 0.13, true, 7);
  const jaw = k.kit(0, 1.13, 0.12);
  jaw.ball(0.155, paint(0x9c3524, { rough: 0.28 }), 0, -0.05, 0.07, 0.5);
  teeth(jaw, 1.9, 0.15, 0.05, 0.02, false, 7);
  for (const x of [-0.09, 0.09]) k.put(eye(0.078, 0x6fae3a, 0.35), x, 1.44, 0.265);
  k.tube(0.15, 0.03, paint(0x15110f), 0.03, 1.88, 0.08).rotation.z = -0.15;
  k.tube(0.1, 0.17, paint(0x15110f), 0.045, 1.97, 0.08).rotation.z = -0.15;
  gloves(k, 0x9c3524, 1.15, 0.4);
  return { id: 'frank', name: 'FRANK', group: k.group, jaw: jaw.group, lines: ['Have you eaten? You look like you have not been eaten.', 'I am in the bun. The bun is not in on it.', 'Mustard?'] };
}

/** A cup of something blue. */
function slush(): Snack {
  const k = new Kit();
  legs(k, 0x2f6fae, 0.4);
  k.tube(0.26, 0.85, paint(0xdfe9f2, { rough: 0.4 }), 0, 0.85, 0, '', 0.36, 28);
  k.tube(0.3, 0.2, paint(0x2f78c4), 0, 0.62, 0, '', 0.315, 28);
  k.ball(0.36, paint(0x58b8f0, { rough: 0.15, opacity: 0.9 }), 0, 1.28, 0, 0.8);
  k.bar(0.03, paint(0xd8322a, { rough: 0.3 }), [0.1, 1.3, 0], [0.22, 1.95, 0.05]);
  k.bar(0.03, paint(0xd8322a, { rough: 0.3 }), [0.22, 1.95, 0.05], [0.42, 2.0, 0.1]);
  k.box(0.3, 0.13, 0.1, paint(0x04101c, { pattern: 'plain' }), 0, 0.93, 0.27);
  teeth(k, 1.1, 0.33, 0.98, 0.0, true, 7);
  const jaw = k.kit(0, 0.87, 0.02);
  jaw.box(0.33, 0.1, 0.1, paint(0xdfe9f2, { rough: 0.4 }), 0, -0.05, 0.27);
  teeth(jaw, 1.1, 0.33, 0.02, 0.01, false, 7);
  for (const x of [-0.13, 0.13]) k.put(eye(0.095, 0x3a9ae0, 0.35), x, 1.3, 0.3);
  for (let i = 0; i < 6; i++) k.ball(0.04, glow(0x3a9ae0, 0.25), Math.sin(i) * 0.34, 0.95 - i * 0.03, Math.cos(i) * 0.34, 1.8);
  gloves(k, 0x2f78c4, 1.05, 0.36);
  return { id: 'slush', name: 'SLUSHY PETE', group: k.group, jaw: jaw.group, lines: ['Brain freeze. That was me. I did that.', 'I have been melting since 1961.', 'What flavor am I? Nobody has ever said.'] };
}

export const snacks = (): Snack[] => [kernel(), frank(), slush()];
