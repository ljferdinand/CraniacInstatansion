/** Faces, dot by dot. Every feature knows where it is on the head, so it can be looked at from anywhere, and then gets whole pixels of its own. */
import type { Figure } from './figure.ts';
import type { Mood, Skull } from './head.ts';
import type { V3 } from './raster.ts';
import { DYE } from './kit.ts';

const EYE = 11.7;
const MOUTH = 4.5;
const IRIS = ['#6a4630', '#3f6a52', '#57402c', '#456090'];
const BROW = '#2a1b28';

interface Spot { x: number; y: number; z: number }

/** Puts dots on a face, unless something is in front of it. */
class Hand {
  readonly fig: Figure;
  readonly s: Skull;
  constructor(fig: Figure, s: Skull) { [this.fig, this.s] = [fig, s]; }
  see(p: V3): Spot {
    const [x, y, z] = this.fig.r.see(p);
    return { x, y, z };
  }
  dot(x: number, y: number, z: number, hex: string | 1, level = 4, slack = 2.6): void {
    this.fig.stamp(x, y, z, hex, level, slack);
  }
  /** From one end of a feature to the other, a pixel at a time. `n` is which pixel, `u` is from 0 to 1, always left to right in the picture. */
  across(a: V3, b: V3, each: (x: number, y: number, z: number, n: number, count: number, u: number) => void, least = 1): void {
    let [p, q] = [this.see(a), this.see(b)];
    const turned = p.x > q.x;
    if (turned) [p, q] = [q, p];
    const count = Math.max(least, Math.round(q.x - p.x));
    const x0 = Math.round((p.x + q.x) / 2 - count / 2);
    for (let n = 0; n < count; n++) {
      const u = count === 1 ? 0.5 : n / (count - 1);
      each(x0 + n, Math.round(p.y + (q.y - p.y) * u - 0.5), p.z + (q.z - p.z) * u, n, count, turned ? 1 - u : u);
    }
  }
}

export function face(fig: Figure, s: Skull, m: Mood, extra?: 'whiskers' | 'spectacles' | 'both'): void {
  const h = new Hand(fig, s);
  const { head } = s;
  // Turned away.
  if (h.see(s.at(0, 10, 8)).z < h.see(s.at(0, 10, 0)).z - 1.5) return;
  const front = h.see(s.at(0, 10, 9));
  const middle = h.see(s.at(0, 10, 0));
  /** Which way the face points, from -1 to 1. */
  const way = (front.x - middle.x) / 9;
  const wears = head.eyes.endsWith('glasses') || (extra === 'spectacles' || extra === 'both');

  if (head.extra === 'blush') for (const d of [-1, 1]) h.across(s.skin(d * 4, 8.2), s.skin(d * 7.2, 8.4), (x, y, z, n, c) => { h.dot(x, y, z, 'blush', 4); if (n && n < c - 1) h.dot(x, y - 1, z, 'blush', 4); });
  if (head.extra === 'freckles') for (const d of [-1, 1]) for (const [x, y] of [[3, 8.9], [4.9, 9], [4, 7.7], [6, 7.9]]) { const p = h.see(s.skin(d * x, y)); h.dot(Math.round(p.x - 0.5), Math.round(p.y - 0.5), p.z, 1, 2.6); }

  for (const d of [-1, 1]) {
    const patch = head.eyes === 'patch' && d > 0;
    const tired = head.eyes === 'sleepy';
    const shut = m.blink > 0.5;
    if (head.eyes !== 'shades' && !patch) {
      const wide = head.eyes === 'lashes' ? 2.8 : 2.6;
      h.across(s.skin(d * (4.2 - wide), EYE), s.skin(d * (4.2 + wide), EYE), (x, y, z, n, count) => {
        const outer = (d * (way > 0.98 ? 1 : 1) > 0) === (n === count - 1) && (n === 0 || n === count - 1);
        const edge = n === 0 || n === count - 1;
        const look = Math.max(-1, Math.min(1, m.lookX));
        const from = Math.round(((count - 2) / 2) * (1 + look * 0.95));
        const on = count < 3 ? n - Math.max(0, count - 2 + Math.sign(way)) : n - Math.max(0, Math.min(count - 2, from));
        if (shut) {
          h.dot(x, y + (edge ? 0 : 1), z, 'ink', 4);
          if (head.eyes === 'lashes' && outer) h.dot(x + d, y + 1, z, 'ink', 4);
          return;
        }
        const top = tired ? 0 : edge ? -1 : -2;
        for (let j = top + 1; j <= 1; j++) {
          if (edge && j === 1) continue;
          const iris = on === 0 || on === 1;
          const up = m.lookY < -0.45 ? -1 : m.lookY > 0.5 ? 1 : 0;
          const row = j - up;
          if (iris && count > 1) {
            const glint = on === 0 && row === (tired ? 1 : -1);
            h.dot(x, y + j, z, glint ? 'white' : row <= 0 ? 'ink' : 'iris', glint ? 6 : 4);
          } else h.dot(x, y + j, z, 'white', edge ? 3 : 4);
        }
        h.dot(x, y + top, z, 'ink', 4);
        if (tired) { h.dot(x, y + top - 1, z, 1, 3); h.dot(x, y + top - 2, z, 1, 2); }
        if (!edge) h.dot(x, y + 2, z, 1, 3);
      });
      if (head.eyes === 'lashes' && !shut) { const p = h.see(s.skin(d * (4.2 + wide + 0.9), EYE + 2)); const q = h.see(s.skin(d * (4.2 + wide + 0.2), EYE + 3)); h.dot(Math.round(p.x - 0.5), Math.round(p.y - 0.5), p.z, 'ink'); h.dot(Math.round(q.x - 0.5), Math.round(q.y - 0.5), q.z, 'ink'); }
    }
    // Brows do half of the acting.
    const lift = 16.2 + m.brow * 0.9 + (head.eyes === 'round glasses' ? 0.8 : 0);
    const [inner, outer, thick] = head.brows === 'one' ? [0, 7, 2] : head.brows === 'thick' ? [1.6, 7.2, 2] : head.brows === 'thin' ? [2, 6.6, 1] : [1.8, 6.8, 1];
    const tilt = head.brows === 'worried' ? -2.2 : m.brow < -0.4 ? 1 : 0;
    h.across(s.skin(d * inner, lift - tilt * 0.5), s.skin(d * outer, lift + tilt * 0.35), (x, y, z, n, count, u) => {
      const arch = head.brows === 'worried' ? 0 : u > 0.35 && u < 0.85 && head.brows !== 'one' ? -1 : 0;
      h.dot(x, y + arch, z, 'brow');
      if (thick > 1 && n > 0 && n < count - 1 || (thick > 1 && head.brows === 'one')) h.dot(x, y + arch + 1, z, 'brow');
    });
    if (patch) {
      h.across(s.skin(d * 1.2, EYE), s.skin(d * 7.2, EYE), (x, y, z, n, count) => { const e = n === 0 || n === count - 1; for (let j = e ? -2 : -3; j <= (e ? 0 : 2); j++) h.dot(x, y + j, z, 'ink', j === -3 || n === 1 ? 5 : 4); });
      line(h, s, [[-8.4, 20.4], [-3, 18.2], [1.6, 14.4]], 'ink');
      line(h, s, [[6.8, 13.6], [9, 15.4]], 'ink');
    }
  }
  if (head.extra === 'bandage') {
    const d = 1;
    h.across(s.skin(d * 3.6, 7), s.skin(d * 8, 7.8), (x, y, z, n, count) => { for (let j = -1; j <= 1; j++) if (!((n === 0 || n === count - 1) && j)) h.dot(x, y + j, z, 'plaster', j === 1 ? 3 : n === count >> 1 && !j ? 2 : 5); });
  }
  if (head.extra === 'mole') { const p = h.see(s.skin(-4.6, 5.8)); h.dot(Math.round(p.x - 0.5), Math.round(p.y - 0.5), p.z, 'ink'); }

  mouth(h, s, m);
  if (head.extra === 'mustache' || (extra === 'whiskers' || extra === 'both')) {
    const big = (extra === 'whiskers' || extra === 'both');
    for (const d of [-1, 1]) h.across(s.skin(d * 0.3, 6.5, 0.6), s.skin(d * (big ? 5.6 : 4), big ? 5 : 5.7, 0.4), (x, y, z, _n, _count, u) => { h.dot(x, y, z, big ? 'gray' : 'brow', big ? 5 : 4, 3.4); if (big || u < 0.6) h.dot(x, y + 1, z, big ? 'gray' : 'brow', big ? 3 : 4, 3.4); });
  }

  if (wears || head.eyes === 'shades') {
    const kind = (extra === 'spectacles' || extra === 'both') ? 'gold' : head.eyes === 'round glasses' ? 'tortoise' : head.eyes === 'shades' ? 'ink' : 'frame';
    for (const d of [-1, 1]) {
      const wide = kind === 'frame' ? 3.9 : 3.5;
      h.across(s.skin(d * (4.2 - wide), EYE, 0.8), s.skin(d * (4.2 + wide), EYE, 0.8), (x, y, z, n, count, u) => {
        const edge = n === 0 || n === count - 1;
        const [top, low] = kind === 'frame' ? [-3, 3] : kind === 'ink' ? [-2, 2] : [-3, 3];
        if (kind === 'ink') {
          for (let j = edge ? top : top - 1; j <= (edge ? low - 1 : low); j++) h.dot(x, y + j, z, 'ink', j + n === 1 || j + n === 2 ? 7 : j > 0 ? 5 : 4, 4);
          return;
        }
        if (edge) for (let j = top + 1; j < low; j++) h.dot(x, y + j, z, kind, 4, 4);
        else {
          h.dot(x, y + top, z, kind, 5, 4);
          h.dot(x, y + low, z, kind, 3, 4);
          // A little of the room, in the glass.
          if (count > 4 && (n === 1 || n === 2) && !(kind === 'gold')) h.dot(x, y + (n === 1 ? 0 : -1), z, 'glass', 5, 4);
        }
        if (kind === 'frame' && u > 0.85) { h.dot(x, y + top, z, kind, 5, 4); h.dot(x + (edge ? Math.sign(h.see(s.skin(d * 8, EYE)).x - h.see(s.skin(d * 4, EYE)).x) : 0), y + top - 1, z, kind, 6, 4); }
      }, 2);
      // The arms go back to the ears.
      const w = 9.3;
      h.across(s.at(d * (w - 0.6), EYE + 1.6, 4), s.at(d * w, EYE + 1.4, -1), (x, y, z) => h.dot(x, y, z, kind, 4, 3.4), 0);
    }
    h.across(s.skin(-0.8, EYE + 1, 1.2), s.skin(0.8, EYE + 1, 1.2), (x, y, z) => h.dot(x, y, z, kind, 4, 4));
  }
}

function line(h: Hand, s: Skull, pts: number[][], hex: string): void {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    for (let t = 0; t <= 1; t += 0.06) { const p = h.see(s.skin(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.3)); h.dot(Math.round(p.x - 0.5), Math.round(p.y - 0.5), p.z, hex); }
  }
}

function mouth(h: Hand, s: Skull, m: Mood): void {
  const kind = s.head.mouth;
  const talk = m.open > 0.08;
  const half = (kind === 'grin' ? 4.6 : kind === 'lips' ? 3.1 : 3.7) * (talk ? 1 + m.wide * 0.28 : 1);
  const at = MOUTH;
  h.across(s.skin(-half, at, 0.3), s.skin(half, at, 0.3), (x, y, z, n, count, u) => {
    const edge = n === 0 || n === count - 1;
    const near = Math.abs(u - 0.5) * 2;
    if (talk) {
      const tall = Math.max(1, Math.round((1 + m.open * 4.4) * Math.sqrt(Math.max(0, 1 - near ** 2.4))));
      if (edge) { h.dot(x, y, z, kind === 'lips' ? 'lip' : 'ink', 3, 3.4); return; }
      h.dot(x, y - 1, z, kind === 'lips' ? 'lip' : 1, kind === 'lips' ? 4 : 2, 3.4);
      for (let j = 0; j < tall; j++) {
        const teeth = j === 0 && tall > 1;
        const tongue = j >= 2 && j === tall - 1;
        const metal = teeth && kind === 'braces' && n % 2 === 0;
        h.dot(x, y + j, z, teeth ? (metal ? 'metal' : kind === 'gap' && Math.abs(u - 0.5) < 0.09 ? 'maw' : 'white') : tongue ? 'tongue' : 'maw', 4, 3.4);
      }
      h.dot(x, y + tall, z, kind === 'lips' ? 'lip' : 1, kind === 'lips' ? 4 : 2, 3.4);
      return;
    }
    if (kind === 'lips') {
      h.dot(x, y, z, 'maw', 4, 3.4);
      if (!edge) { if (Math.abs(near - 0.35) < 0.3 || count < 4) h.dot(x, y - 1, z, 'lip', 4, 3.4); if (near < 0.72) h.dot(x, y + 1, z, 'lip', near < 0.35 ? 5 : 4, 3.4); }
      return;
    }
    if (kind === 'grin' || kind === 'braces') {
      const up = near > 0.72 ? -1 : 0;
      if (edge) { h.dot(x, y + up, z, 'ink', 4, 3.4); return; }
      h.dot(x, y - 1 + (near > 0.72 ? -0 : 0), z, near > 0.72 ? 'white' : 'ink', 4, 3.4);
      if (near > 0.72) h.dot(x, y - 2, z, 'ink', 4, 3.4);
      h.dot(x, y, z, near > 0.72 ? 'ink' : kind === 'braces' && n % 2 ? 'metal' : 'white', 4, 3.4);
      if (near <= 0.72) { if (kind === 'grin') { h.dot(x, y + 1, z, 'white', 3, 3.4); h.dot(x, y + 2, z, 'ink', 3, 3.4); } else h.dot(x, y + 1, z, 'ink', 3, 3.4); }
      return;
    }
    let bend = 0;
    if (kind === 'smile' || kind === 'gap') bend = near > 0.72 ? -1 : 0;
    if (kind === 'frown') bend = near > 0.6 ? 1 : 0;
    if (kind === 'smirk') bend = u > 0.7 ? -1 : 0;
    if (kind === 'wobble') bend = n % 4 < 2 ? 0 : -1;
    h.dot(x, y + bend, z, 'maw', 4, 3.4);
    if (kind === 'gap' && near < 0.4) { h.dot(x, y + 1, z, Math.abs(u - 0.5) < 0.08 && count % 2 ? 'maw' : 'white', 5, 3.4); if (near < 0.3) h.dot(x, y + 2, z, 1, 3, 3.4); }
    else if (near < 0.45) h.dot(x, y + 2, z, 1, 3, 3.4);
  }, 2);
}

/** What the names of colors above stand for. */
export const faceColors = (skin: { lip: string; ramp: string[] }, id: string): Record<string, string[]> => ({
  ink: ['#1d1326'], white: ['#f2eade'], iris: [IRIS[id.length % 4]], brow: [BROW], lip: [skin.lip], maw: ['#5a1c30'], tongue: ['#c4535c'], metal: ['#9aa6c0'], plaster: ['#e8c69c'],
  gray: ['#aaa3b6'], gold: [DYE.gold], tortoise: ['#6e3f28'], frame: ['#b8304f'], glass: ['#cfe3f2'], blush: [skin.ramp[2], skin.ramp[3], '#e8766a'],
});
