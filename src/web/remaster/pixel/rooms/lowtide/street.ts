/** Main Street, which is all of them: 480 by 136. */
import { type Paint, S, STUFF, type Stuff, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { BARN, BRASS, DRIFT, DUSK, ICE, IRON, MUD, NAVY, OUT, PAPER, PITCH, POOL, SEAGREEN, SHELL, WHITEWASH, clapboard, cobbles, door, fog, harborSky, mudflats, notice, post, wayTo, weed } from './town.ts';

const GROUND = 104;
const SLATE = ['#0a0f20', '#131b30', '#1f2a42', '#2e3c54', '#425266', '#5c6c7a', '#84929a', '#bcc6c2'];
const AWN = { red: BARN, white: SHELL, green: SEAGREEN };

/** Scalloped, striped, and up in all weathers. */
function awning(p: Paint, x: number, y: number, w: number, a: Stuff, b: Stuff): void {
  const n = Math.round(w / 7);
  const q = w / n;
  p.fall(x + 1, y + 13, w - 2, 7, -1.8, 0);
  for (let i = 0; i < n; i++) { const c = i % 2 ? b : a; p.fill([x + 1.5 + i * q * ((w - 3) / w), y, x + 1.5 + (i + 1) * q * ((w - 3) / w), y, x + (i + 1) * q, y + 10, x + i * q, y + 10], c, (_, __, u, v) => 5.8 - v * 1.6 - u * 0.6).fill([x + i * q, y + 10, x + (i + 1) * q, y + 10, x + (i + 1) * q, y + 12, x + (i + 0.5) * q, y + 14, x + i * q, y + 12], c, (_, __, u) => 4.2 - u, { ink: true }); }
  p.box(x + 1, y - 1, w - 2, 1.5, IRON, 5, { ink: true }).box(x, y + 9.5, w, 0.5, STUFF.night, 2);
}
/** A lit window with a sill, and the glazing in front of whatever is inside. */
function pane(p: Paint, x: number, y: number, w: number, h: number, frame: Stuff, inside: () => void): void {
  p.box(x - 2.5, y - 2.5, w + 5, h + 5, frame, (_, __, u, v) => 5.2 - u - v * 0.7, { ink: true, edge: 1.3 }).box(x, y, w, h, STUFF.lamp, (_, __, u, v) => 5.4 - Math.hypot((u - 0.5) * 1.1, v - 0.15) * 3, { glows: true, ink: true });
  inside();
  p.line([x + 2, y + h * 0.5, x + w * 0.4, y + 2], ICE, 7, 1, { glows: true }).line([x + 4, y + h * 0.6, x + w * 0.52, y + 2], ICE, 6, 1, { glows: true });
  p.box(x - 4, y + h + 2, w + 8, 3, frame, (_, __, ___, v) => 6 - v * 3, { ink: true }).fall(x - 3, y + h + 5.5, w + 6, 3, -1.5);
}
/** A false front: taller than what's behind it, and it isn't fooling anyone. */
function front(p: Paint, x: number, w: number, top: number, wall: Stuff, trim: Stuff, seed: number, peel = 0.5): void {
  clapboard(p, x, top, w, GROUND - top, wall, { seed, peel, mid: 4, row: 9 });
  for (const a of [x - 1, x + w - 3]) p.box(a, top, 4, GROUND - top, trim, (_, __, u) => 5.2 - u * 1.9, { ink: true });
  p.fall(x, top + 1, w, 6, -2, 0);
  p.box(x - 4, top - 6, w + 8, 3, trim, (_, __, ___, v) => 6.2 - v * 2.4, { ink: true }).box(x - 2.5, top - 3, w + 5, 4, trim, (_, __, u, v) => 4.4 - v * 1.6 - u * 0.5, { ink: true });
  for (let a = x + 2; a < x + w - 2; a += 7) p.box(a, top - 2.5, 3, 4.5, trim, (_, __, u) => 5.4 - u * 1.6, { ink: true });
  p.fall(x + w, top + 2, 5, GROUND - top - 2, -1.6, -1.2, true);
}
/** Roofs behind, all leaning a little toward where the water was. */
function roofs(p: Paint): void {
  for (const [x, w, h, lean] of [[38, 50, 70, -3], [140, 62, 80, -2], [226, 60, 74, 3], [356, 54, 84, -4], [436, 60, 76, 3]]) {
    const y = GROUND - h;
    p.fill([x + lean, y, x + w + lean, y, x + w, GROUND, x, GROUND], NAVY, (_, __, u) => 3 - u, { ink: true, grain: (_, b) => (b % 7 === 0 ? -1 : 0) }).fill([x + lean - 4, y + 1, x + w / 2 + lean, y - 20, x + w + lean + 4, y + 1], SLATE, (_, __, u) => 3.6 - u * 2, { ink: true, edge: 1.2, grain: (a, b) => (b % 5 === 0 ? -1 : 0) + ((a + (Math.floor(b / 5) & 1) * 4) % 9 === 0 ? -0.8 : 0) });
    p.box(x + w * 0.68 + lean, y - 20, 7, 16, BARN, (_, b, u) => 3.6 - u * 1.8 - (b % 5 === 0 ? 1 : 0), { ink: true });
    p.box(x + w / 2 - 3 + lean, y - 8, 6, 6, chance(x, 1) > 0.4 ? STUFF.lamp : STUFF.glass, 5, { glows: true, ink: true });
  }
}

export const street: Art = {
  air: 'street', light: OUT,
  lamps: [{ x: 132, y: 66, r: 50, color: '#ffc060', power: 0.45 }, { x: 366, y: 66, r: 50, color: '#ffc060', power: 0.45 }, { x: 472, y: 40, r: 66, color: '#d8f0d0', power: 0.5 }, { x: 448, y: 80, r: 44, color: '#ff7ac0', power: 0.35 }],
  layers: [
    { depth: 0.5, paint: (p, w) => harborSky(p, w, 100, { stars: 1.1, glow: 0.7, seed: 23 }) },
    { depth: 1, paint: (p) => {
      // Down the gap at the end of the street, where the harbor isn't.
      mudflats(p, 62, 76, 104, { seed: 9, far: 0.1 });
      roofs(p);
      p.air('#d2dee2', '#7080b8');
      cobbles(p, 480, GROUND, SLATE, 5, 3.9);
      // Puddles with the lights of four shops in them. It hasn't rained.
      for (const [x, y, rx, ry] of [[210, 118, 26, 3.4], [66, 127, 22, 3.6], [400, 126, 34, 4], [318, 113, 14, 1.8]]) p.oval(x, y, rx, ry, POOL, (a, b, _, v) => 3.6 - v * 1.4 + (cloud(a / 20, b / 1.5, 4) > 0.62 ? 1.6 : 0), { glows: true, ink: true });

      front(p, 62, 94, 24, BARN, SHELL, 3, 0.4);
      front(p, 164, 116, 23, WHITEWASH, NAVY, 5, 0.9);
      front(p, 290, 106, 17, SEAGREEN, SHELL, 7, 0.6);
      front(p, 401, 66, 27, DUSK, BRASS, 9, 0.5);

      // The Chowder House.
      p.box(70, 18.5, 78, 11.5, PITCH, (_, __, ___, v) => 3.4 - v, { ink: true, edge: 1.3 }).sign('chowder', 109.5, 24.5, PAPER, (v) => 6.8 - v * 2);
      door(p, 72, BARN, { frame: SHELL });
      pane(p, 117, 47, 31, 30, SHELL, () => {
        // A pot, and a good deal of steam, and a card that says WAIT.
        p.fill([122, 62, 143, 62, 141, 75, 138, 77, 127, 77, 124, 75], IRON, (_, __, u) => 5 - Math.abs(u - 0.3) * 4, { ink: true }).box(120, 60, 25, 2.5, IRON, 5.6, { ink: true }).line([120, 65, 117.6, 65, 117.6, 68, 121, 68], IRON, 4, 2).line([138, 60, 141, 52], STUFF.chrome, 5, 2);
      });
      awning(p, 113, 38, 39, AWN.red, AWN.white);
      // The harbor office. Everything on the board has been answered by the thing next to it.
      p.box(172, 18.5, 98, 11.5, NAVY, (_, __, ___, v) => 3 - v, { ink: true, edge: 1.3 }).sign('office', 221, 24.5, BRASS, (v) => 6.8 - v * 2);
      door(p, 184, NAVY, { frame: WHITEWASH });
      p.box(231, 39, 46, 41, DRIFT, (_, __, u, v) => 5 - u - v * 0.5, { ink: true, edge: 1.4 }).box(234, 42, 40, 35, STUFF.wood, (x, y) => 3.4 + (chance(x, y, 3) - 0.5) * 1.6, { edge: -1 });
      for (const [x, y, w, h, c, tilt] of [[236, 44, 17, 13, PAPER, 0.6], [256, 43, 15, 11, BRASS, -0.6], [237, 60, 14, 15, ICE, -0.8], [254, 57, 18, 18, SHELL, 0.5]] as const) {
        p.tone([x + 1, y + h, x + w + 1, y + h, x + w + 1, y + h + 1, x + 1, y + h + 1], -1.2).fill([x, y + tilt, x + w, y, x + w + tilt * 0.4, y + h, x + tilt * 0.4, y + h + tilt], c, (_, __, u, v) => 6 - u * 0.7 - v * 0.7, { ink: true });
        for (let k = 3; k < h - 2; k += 2.5) p.box(x + 2, y + k, w - 4 - ((k * 7) % 5), 0.5, NAVY, 2.4); p.oval(x + w / 2, y + 1, 1, 1, STUFF.red, 5, { ink: true });
      }
      // Gifts.
      p.fill([300, 6, 386, 6, 389, 30, 297, 30], PITCH, (_, __, ___, v) => 3.4 - v, { ink: true, edge: 1.3 }).sign('gifts', 322, 15.5, PAPER, (v) => 6.8 - v * 2).sign('theSea', 364, 20, ICE, (v) => 6.8 - v * 2);
      door(p, 296, SEAGREEN, { frame: SHELL });
      pane(p, 348, 49, 38, 28, SHELL, () => {
        p.oval(356, 66, 5.4, 5.4, ICE, (_, __, u, v) => 6 - (u + v) * 1.6, { ink: true }).fill([353, 70, 353, 66, 356, 63.4, 359, 66, 359, 70], BARN, 4).box(352, 71, 8.4, 3.5, STUFF.wood, 4, { ink: true, edge: 1 });
        p.fill([364, 74, 365, 68, 369, 63, 374, 66, 376, 71, 374, 74.6], STUFF.cream, (x, y, u) => 6 - u * 2.4 + Math.sin(Math.atan2(y / S - 70, x / S - 366) * 9) * 0.9, { ink: true }).oval(367, 72, 2.2, 1.6, STUFF.red, 4);
        p.box(379, 58, 5.5, 16, SEAGREEN, (_, __, u) => 5 - u * 2.4, { ink: true }).box(380.5, 54, 2.5, 4, SEAGREEN, 4, { ink: true }).box(379, 64, 5.5, 5, PAPER, 5.6);
      });
      awning(p, 343, 40, 48, AWN.green, AWN.white);
      // The arcade, which believes in itself.
      p.box(405, 31, 58, 0.5, STUFF.night, 2);
      p.box(405, 18, 58, 13, STUFF.night, 1.6, { ink: true, edge: 1.4 }).sign('arcade', 434, 24.5, ['#7c2468', '#e85aa8', '#ffc0e0'], 6, { glows: true }).lamp(434, 24, 40, '#ff6ab4', 0.5, 0.8, 1.2);
      for (let x = 406.5; x < 463; x += 4) for (const y of [19.4, 29]) p.dot(x, y, STUFF.lamp, 6, true);
      door(p, 408, DUSK, { frame: BRASS });
      // OPEN, in the window next to the door, when it is.
      p.box(452, 50, 13, 7.5, STUFF.night, 1.4, { ink: true, edge: 1 }).text('OPEN', 458.75, 53.5, ['#1c6c68', '#5cdcc0', '#d8fff0'], 6, { font: 'tiny', glows: true });
      post(p, 454, 66, 9, 36, DUSK, 3);

      // A mailbox, with a slot, and something breathing through it.
      p.shadow(49, 105, 13, 3, 2.4);
      for (const x of [41, 54]) p.box(x, 98, 3.5, 7, IRON, 4, { ink: true });
      p.fill([40, 100, 40, 76, 42, 70.5, 46, 68, 52, 68, 56, 70.5, 58, 76, 58, 100], NAVY, (_, __, u, v) => 6 - Math.abs(u - 0.25) * 3 - v * 0.7, { ink: true, edge: 1.2 }).box(40, 77, 18, 1, NAVY, 2).box(43, 72.4, 12, 3, STUFF.night, 0, { edge: -1 }).box(43, 71, 12, 1.5, NAVY, 7, { ink: true });
      p.text('MAIL', 49.25, 83, PAPER, 6).box(43, 88, 12, 9, PAPER, 5.4, { ink: true }); for (let k = 0; k < 3; k++) p.box(44.5, 90 + k * 2.2, 9 - k * 2, 0.5, NAVY, 2);
      // A newspaper box.
      p.shadow(166, 105, 14, 3, 2.4);
      for (const x of [157, 173]) p.box(x, 98, 3, 7, IRON, 4, { ink: true });
      p.box(155, 73, 22, 27, STUFF.red, (_, __, u, v) => 5.2 - u * 1.8 - v * 0.8, { ink: true, edge: 1.5 }).fill([154, 74, 157, 69, 175, 69, 178, 74], STUFF.red, (_, __, u) => 6 - u * 1.8, { ink: true }).box(158, 77, 16, 13, STUFF.night, 1, { ink: true }).box(159, 78, 14, 11.5, PAPER, 5.6).text('FINE', 166.25, 81, NAVY, 1).box(160.5, 84.5, 5, 4, IRON, 4).box(167, 84.5, 5, 0.5, NAVY, 2).box(167, 86, 5, 0.5, NAVY, 2).box(167, 87.5, 3, 0.5, NAVY, 2);
      p.box(160, 93, 9, 2, IRON, 5, { ink: true }).box(171, 92, 2, 4, STUFF.chrome, 6, { ink: true }).box(171.5, 93, 0.5, 2, STUFF.night, 0);
      // A street lamp.
      p.shadow(473, 107, 8, 2, 2).box(469, 102, 8, 5, IRON, (_, __, u) => 5 - u * 2.4, { ink: true, edge: 1 }).box(471.5, 38, 3, 66, IRON, (_, __, u) => 6 - u * 3.4, { ink: true }); for (const y of [44, 72]) p.box(470, y, 6, 2, IRON, 5, { ink: true });
      p.fill([466, 27, 480, 27, 477, 37, 469, 37], STUFF.lamp, (_, __, u, v) => 7 - Math.hypot(u - 0.5, v - 0.6) * 2, { glows: true, ink: true }).fill([465, 27, 473, 21, 481, 27], IRON, (_, __, u) => 5 - u * 2, { ink: true }).box(472.75, 27, 0.5, 10, IRON, 3);
      wayTo(p, 8, 74, 'PIER', 108, -1);

      // Wet footprints. They come from the pier, and they go up the street, and one of them is a different shape.
      for (let i = 0; i < 8; i++) {
        const [x, y] = [242 + i * 10, 108.5 + (i % 2) * 5.4];
        p.oval(x + 2.6, y + 0.8, 2.9, 1.3, POOL, (_, __, ___, v) => 5 - v * 2.6, { glows: true, ink: true }).oval(x - 1.2, y + 0.8, 1.3, 1, POOL, 4, { glows: true, ink: true });
        for (let k = 0; k < 4; k++) p.dot(x + 5.6 + (k === 1 || k === 2 ? 0.5 : 0), y - 0.5 + k * 0.7, POOL, 5, true);
      }
      for (const [x, y] of [[60, 105], [160, 105], [288, 105], [398, 105]]) weed(p, x, y, 6, 5, x, -1);
      p.lamp(473, 32, 70, '#d8f0d0', 0.6, 1, 1.3).lamp(470, 112, 56, '#d8f0d0', 0.6, 0.35, 1.6).lamp(132, 62, 46, '#ffc060', 0.5, 1, 1).lamp(132, 111, 46, '#ffb850', 0.7, 0.3, 1.7).lamp(366, 62, 50, '#ffc060', 0.5, 1, 1).lamp(366, 111, 50, '#ffb850', 0.7, 0.3, 1.7).lamp(434, 112, 44, '#ff6ab4', 0.5, 0.3, 1.2);
      void MUD;
    } },
  ],
  live: (l, t) => {
    // The sign has lost a letter now and then since 1981.
    const out = drift(t * 9, 3) > 0.9;
    if (out) l.box(444, 20, 9, 9, '#100818', 0.75);
    for (let i = 0; i < 15; i++) if ((i + Math.floor(t * 4)) % 3 === 0) for (const y of [19, 28.5]) { l.box(406 + i * 4, y, 1, 1, '#fffbe0'); l.glow(406.5 + i * 4, y + 0.5, 3, '#ffd070', 0.5); }
    l.glow(434, 24, 36, '#ff5cac', out ? 0.05 : 0.18, 0.6);
    for (let i = 0; i < 7; i++) { const u = (t * 0.24 + i / 7) % 1; l.box(131 + Math.sin(t * 0.9 + i * 2 + u * 4) * (1 + u * 4), 60 - u * 12, 1 + u * 3, 1 + u * 1.5, '#fffae8', 0.5 * Math.sin(u * Math.PI)); }
    l.glow(473, 32, 30, '#e0ffd8', 0.2 + (drift(t * 12, 8) > 0.88 ? 0.1 : 0));
    // Moths, who came for the lamp and stayed for the company.
    for (let i = 0; i < 3; i++) { const a = t * (2.2 + i * 0.7) + i * 2; l.dot(473 + Math.cos(a) * (9 + i * 2), 32 + Math.sin(a * 1.4) * 7, '#fff8d8', 1, 2); }
    // Something in the mailbox blinks.
    if (t % 11 < 0.5) { l.box(46, 73.4, 1, 1, '#d8ff90').box(51, 73.4, 1, 1, '#d8ff90'); }
    fog(l, t, 480, 88, 18, 0.16, 'street');
  },
  over: (l, t) => fog(l, t + 70, 480, 110, 28, 0.13, 'road'),
};
