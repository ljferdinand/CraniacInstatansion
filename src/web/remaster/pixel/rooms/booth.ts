/** The projection booth: 320 by 136, up on the roof, where the light comes from. */
import { type Paint, S, STUFF, type Stuff, boards, brushed, chance, cloud } from '../paint.ts';
import { drift } from '../live.ts';
import { reel } from '../things.ts';
import { type Art, sky } from './art.ts';
import { stud } from './indoors.ts';

const WALL = ['#160c1c', '#281524', '#3c202c', '#543034', '#6e423a', '#8a5842', '#a8744e', '#d09c68'];
const BODY = ['#161e34', '#222e4a', '#324264', '#48597c', '#647896', '#8a9cb0', '#b8c6cc', '#eef4ec'];
const BARE = ['#3c3a5c', '#605e86', '#8a8ab0', '#b2b4d0', '#d2d6e8', '#eaeef6', '#ffffff', '#ffffff'];

const spool = (p: Paint, x: number, y: number, r: number, stuff: Stuff, turn = 0, glows = false) => {
  const how = { glows };
  p.oval(x, y, r, r, stuff, (a, b) => 4 + Math.cos(2 * (Math.atan2(b / S - y, a / S - x) + 0.7)) * 1.2, { edge: 1.6, ink: true, ...how });
  p.oval(x, y, r * 0.9, r * 0.9, stuff, (a, b) => 3.4 + Math.cos(2 * (Math.atan2(b / S - y, a / S - x) + 0.7)) * 1.2, how);
  for (let k = 0; k < 3; k++) { const a = turn + (k / 3) * Math.PI * 2; p.oval(x + Math.cos(a) * r * 0.54, y + Math.sin(a) * r * 0.54, r * 0.31, r * 0.31, STUFF.night, 1.4, { edge: -1.6 }); }
  p.oval(x, y, r * 0.2, r * 0.2, stuff, 5.6, { edge: 1, ...how }).oval(x, y, r * 0.08, r * 0.08, STUFF.night, 0);
};
/** The dial, which has more to say than anybody would like. */
const gauge = (p: Paint, state: number) => {
  p.oval(215.5, 64, 7.6, 7.6, STUFF.chrome, (_, __, u, v) => 6.4 - (u + v) * 2, { ink: true }).oval(215.5, 64, 6.2, 6.2, STUFF.cream, state > 2 ? 4.6 : 6, { edge: -1, glows: state > 2 });
  for (let k = 0; k <= 8; k++) {
    const a = Math.PI * (0.85 + (k / 8) * 1.3);
    p.line([215.5 + Math.cos(a) * 5.4, 64 + Math.sin(a) * 5.4, 215.5 + Math.cos(a) * 4.2, 64 + Math.sin(a) * 4.2], k > 5 ? STUFF.red : STUFF.night, k > 5 ? 3.6 : 1);
  }
  const a = Math.PI * [0, 0.9, 1.35, 1.85, 2.2][state];
  p.line([215.5, 64, 215.5 + Math.cos(a) * 4.8, 64 + Math.sin(a) * 4.8], STUFF.red, 2.6, 2).oval(215.5, 64, 1, 1, STUFF.night, 0);
  // What it says, on a little plate.
  p.box(207, 70, 17.5, 5.5, state > 3 ? STUFF.red : STUFF.night, 1.4, { ink: true }).text(['', 'COLD', 'WARM', 'HOT', 'SEVEN'][state] ?? '', 216, 72.7, ['#8fe6d0', '#ffd070', '#ff9a50', '#ffffff'][state - 1] ?? '#ffffff', 4, { font: 'tiny', glows: true });
  if (state > 2) p.lamp(215.5, 64, 20, '#ff6a3a', 0.6);
};
const ladder = (p: Paint) => {
  p.fill([9, 92, 53, 92, 59, 106, 4, 106], STUFF.wood, 3, { edge: 1.4, ink: true }).fill([12, 93.5, 50, 93.5, 55, 104, 8, 104], STUFF.night, (_, __, ___, v) => 0.2 + v * 1.2);
  for (let y = 79; y < 103; y += 6) p.box(17, y, 26, 1.5, STUFF.steel, (_, b) => 5.4 - (b & 1) * 2.6);
  for (const x of [15.5, 41.5]) p.box(x, 72, 2.5, 31, STUFF.steel, (_, __, u) => 6 - u * 4, { ink: true });
};

const room = (p: Paint): void => {
  p.air('#f0d2c0', '#a890c0');
  p.box(0, 0, 320, 91, WALL, (_, __, ___, v) => 2.4 + v * 1.9, { grain: boards(24, 6, 176) }).wear(0, 0, 320, 91, -0.9, 34, 9, 0.5);
  p.box(0, 0, 320, 5, WALL, 1, { edge: 0.8 }).fall(0, 5, 320, 10, -1.6);
  for (const x of [40, 126, 252]) for (const y of [14, 38, 62, 86]) stud(p, x + (y % 24) * 2, y, STUFF.night);
  // Wires, and the bulb at the end of one.
  p.line([0, 7, 60, 9, 130, 6, 200, 10, 262, 7, 320, 9], STUFF.night, 0.4, 2, { soft: true });
  p.box(0, 90, 320, 46, STUFF.wood, (_, __, ___, v) => 2.5 + Math.sin(v * 2.6) * 1.2, { grain: (x, y) => {
    // Floorboards that come toward us.
    const v = (y / S - 90) / 46;
    const at = 160 + (x / S - 160) / (0.7 + v * 0.55);
    const n = Math.floor(at / 13);
    const f = at / 13 - n;
    return (f < 0.045 ? -2.2 : f < 0.1 ? 0.9 : 0) + (chance(n, 0, 8) - 0.5) * 0.9 + (cloud(at * 1.4, y / 16, 7) > 0.66 ? -0.9 : 0) + (Math.floor(y / 31 + chance(n, 1, 9) * 3) !== Math.floor((y - 1) / 31 + chance(n, 1, 9) * 3) ? -1.8 : 0);
  } });
  p.box(0, 88, 320, 3, WALL, 3, { edge: 1.3, ink: true }).fall(0, 91, 320, 10, -1.8);
  ladder(p);
  // The rest of the picture, with one missing.
  p.box(66, 18, 92, 38, STUFF.wood, 3.2, { edge: 1.4, ink: true }).box(69, 21, 86, 31, STUFF.night, 1.6).fall(69, 21, 86, 7, -1).box(66, 51, 92, 4, STUFF.wood, 4.4, { edge: 1.3, ink: true });
  for (const [x, c, n] of [[81, STUFF.red, '1'], [101, STUFF.teal, '2'], [141, STUFF.leaf, '4']] as const) { p.shadow(x, 51, 10, 2, 1); reel(p, x, 42, 8.8, c, n); }
  p.box(113, 32, 16, 8, STUFF.cream, 5.4, { ink: true, edge: 1 }).text('3?', 121, 36, STUFF.red, 3.4).oval(121, 50, 7, 1.2, STUFF.purple, 2.6);
  // A note, and a calendar that stopped caring.
  p.fill([72, 61, 101, 60.5, 101.5, 79.5, 72.5, 80], STUFF.cream, (_, __, u) => 5.6 - u, { ink: true, edge: 1 });
  for (let k = 0; k < 5; k++) p.box(75, 65 + k * 2.5, 8 + chance(k, 1, 2) * 5, 0.5, STUFF.night, 3).box(90, 65 + k * 2.5, 3 + chance(k, 2, 2) * 6, 0.5, STUFF.night, 3);
  stud(p, 86, 61, STUFF.red);
  p.box(237, 21, 20, 25, STUFF.cream, 5.4, { ink: true, edge: 1 }).box(237, 21, 20, 8, STUFF.red, 3.8, { edge: 1 }).text('JUNE', 247, 25, STUFF.cream, 6.4, { font: 'tiny' });
  for (let k = 0; k < 15; k++) { const [x, y] = [239 + (k % 5) * 3.5, 31.5 + Math.floor(k / 5) * 4.5]; p.box(x, y, 2, 2.5, k < 9 ? STUFF.red : STUFF.night, k < 9 ? 4 : 3.6, { holes: (a, b) => k < 9 && (a + b) % 2 === 0 }); }
  // The window onto the lot, and what everybody came for.
  p.box(262, 26, 52, 35, STUFF.wood, 3.6, { edge: 1.5, ink: true });
  const out = new (p.constructor as new (w: number, h: number) => Paint)(44, 27);
  sky(out, 44, 24, { stars: 1.2, clouds: 0 });
  out.box(0, 21, 44, 6, ['#090b22', '#121a3a', '#22344e'], (x) => 2 + cloud(x / 5, 1, 2) * 2).box(0, 23.5, 44, 4, STUFF.dirt, 3).box(10, 7, 26, 12, STUFF.night, 2, { ink: true }).box(11, 8, 24, 10, ['#465090', '#7484bc', '#b4c0e0'], (_, __, ___, v) => 5 - v * 3).box(13, 19, 1.5, 5, STUFF.night, 1).box(31, 19, 1.5, 5, STUFF.night, 1);
  for (const [x, c] of [[6, STUFF.red], [17, STUFF.teal], [29, STUFF.gold]] as const) out.box(x, 23, 7, 2, c, 3).box(x + 1.5, 22, 4, 1, c, 2);
  const d = out.finish();
  p.paste(new Uint32Array(d.buffer), out.w, 266, 30).box(287, 30, 2, 27, STUFF.wood, 2.4, { edge: 1 }).box(260, 60, 56, 2.5, STUFF.wood, 4.8, { edge: 1.3, ink: true });
  // A mug, on the sill, since March.
  p.box(301, 55, 5, 5, STUFF.cream, (_, __, u) => 5.4 - u * 2, { ink: true }).box(306, 56, 1.5, 3, STUFF.cream, 3);
  projector(p);
  // Film, all over the floor.
  for (let i = 0; i < 6; i++) { const [x, y] = [232 + chance(i, 1, 6) * 56, 108 + chance(i, 2, 6) * 16]; const pts = [x, y, x + 8, y - 4, x + 15, y + 2, x + 8, y + 6, x + 2, y + 2, x + 12, y - 2, x + 24, y + 4]; p.line(pts, STUFF.night, 0.4, 3, { soft: true }).line(pts, STUFF.wood, (a, b) => ((a + b) % 4 === 0 ? 6 : 2.6), 1, { soft: true }); }
  // A chair that knows one person.
  p.shadow(300, 117, 15, 3, 2).box(291, 103, 2, 14, STUFF.wood, 2, { ink: true }).box(307, 103, 2, 14, STUFF.wood, 2, { ink: true }).fill([288, 99, 311, 99, 312, 104, 287, 104], STUFF.red, (_, __, u, v) => 4.6 - v * 2 - u, { ink: true, edge: 1 }).fill([306, 99, 308, 80, 313, 80, 312, 99], STUFF.red, 3, { ink: true, edge: 1 });
  p.lamp(212, 16, 96, '#ffb060', 0.62, 0.95, 1.5).lamp(216, 110, 100, '#ffb060', 0.5, 0.26, 1.5);
};

function projector(p: Paint): void {
  p.shadow(212, 105, 52, 7, 3);
  // A bulb over it, in a tin shade.
  p.line([212, 0, 212, 7], STUFF.night, 0.4, 2).fill([203, 12, 207, 7, 217, 7, 221, 12], STUFF.teal, (_, __, u) => 4.6 - u * 2, { ink: true, edge: 1 }).box(208, 12.5, 8, 1.5, STUFF.lamp, 7, { glows: true });
  for (const [x1, x2] of [[210, 210], [192, 183], [228, 237]]) p.line([x1, 74, x2, 105], BODY, 0, 6).line([x1, 74, x2, 105], BODY, 3.4, 4).line([x1 - 0.8, 74, x2 - 0.8, 105], BODY, 5.4, 1);
  p.box(187, 32, 4, 14, BODY, (_, __, u) => 5 - u * 2.6, { ink: true }).box(224, 32, 4, 14, BODY, (_, __, u) => 5 - u * 2.6, { ink: true });
  spool(p, 226, 27, 14, BARE, 0.4);
  p.line([219, 39, 214, 44], STUFF.wood, 1, 2);
  p.fill([170, 47, 175, 43, 236, 43, 241, 47, 241, 71, 236, 75, 175, 75, 170, 71], BODY, (_, __, u, v) => (v < 0.1 ? 6 : v < 0.2 ? 5 : 4.4 - v * 1.6) - u * 0.5, { ink: true, edge: 1, grain: brushed(0.7, 3) });
  p.box(174.5, 46.5, 31, 18, BODY, 2.4, { edge: -1.3 }).box(176, 48, 28, 15, STUFF.night, 1.4, { ink: true }).box(178, 50, 24, 11, STUFF.wood, (_, __, ___, v) => 1.4 - v, { edge: -0.8 });
  for (const [x, y] of [[172, 48.5], [238, 48.5], [172, 70.5], [238, 70.5]]) stud(p, x, y);
  for (let k = 0; k < 5; k++) p.box(222 + k * 2.5, 53, 1, 7, BODY, 1, { edge: 0 });
  p.fill([241, 51, 249, 49, 249, 64, 241, 62], BODY, (_, __, ___, v) => 5.4 - v * 3.6, { ink: true, edge: 1 }).fill([249, 48, 256, 47, 258, 49, 258, 64, 256, 66, 249, 65], STUFF.chrome, (_, __, ___, v) => (v < 0.15 ? 5 : v < 0.35 ? 7 : 5 - v * 3.6), { ink: true }).oval(257, 56.5, 2.4, 7.4, STUFF.glass, (_, __, ___, v) => 6 - v * 3, { edge: -1 });
  p.box(175, 66, 25, 6, STUFF.cream, 5.6, { ink: true, edge: 1 }).text('DO NOT', 187.5, 69, STUFF.red, 3.4, { font: 'tiny' });
  for (const [x, c] of [[209, STUFF.red], [230, STUFF.leaf]] as const) p.ball(x, 48.6, 2, 2, c, { ink: true }, 5);
  p.line([233, 69, 238.5, 62, 243, 64], STUFF.chrome, 0.4, 4).line([233, 69, 238.5, 62, 243, 64], STUFF.chrome, 5, 2).ball(243, 64, 2.2, 2.2, STUFF.red, { ink: true });
  gauge(p, 1);
}

export const boothArt: Art = {
  air: 'booth',
  light: { tint: '#ecd0c0', shade: '#9a80b0', rim: '#ffca84', from: 1, ground: 0.55 },
  lamps: [{ x: 212, y: 60, r: 100, color: '#ffb060', power: 0.5 }],
  layers: [{ depth: 1, paint: room }],
  objects: {
    lamp: (p) => void p.box(178, 50, 24, 11, STUFF.lamp, (_, __, u, v) => 7 - Math.hypot(u - 0.5, v - 0.5) * 4, { glows: true }).oval(190, 55.5, 4.6, 5, ['#ffe490', '#ffffff'], 6, { glows: true, ink: true }).lamp(190, 55, 46, '#ffd070', 0.9),
    reelOn: (p) => { p.line([196, 39, 200, 46], STUFF.wood, 1, 2); spool(p, 187, 27, 14, STUFF.teal, 0.2); },
    sevenOn: (p) => { p.line([196, 39, 200, 46], STUFF.wood, 1, 2); spool(p, 187, 27, 14, BARE, 0.9); p.lamp(187, 27, 34, '#dfe6ff', 0.6); },
    gauge,
    beam: () => undefined,
  },
  live: (l, t, on) => {
    for (const id of ['reelOn', 'sevenOn'] as const) {
      // Turning, as long as there's something to turn it.
      if (!on[id] || !(on.beam || id === 'sevenOn')) continue;
      const n = Math.floor(t * 12) % 8;
      for (const [x, stuff] of [[187, id === 'reelOn' ? STUFF.teal : BARE], [226, BARE]] as const) l.put(`spool ${x} ${id} ${n}`, x - 15, 12, 30, 30, (p) => { p.air('#f0d2c0', '#a890c0'); spool(p, x, 27, 14, stuff, (n / 8) * ((Math.PI * 2) / 3)); });
    }
    if (on.beam || on.sevenOn) {
      const c = on.sevenOn ? '#ffffff' : '#ffeeb8';
      const flicker = 0.8 + 0.2 * drift(t * 16, 5);
      for (let k = 0; k < 4; k++) l.beam(258, 50.5 + k * 3, 290, 31 + k * 6.4, 290, 37.5 + k * 6.4, 258, 53.5 + k * 3, c, (0.3 + 0.25 * drift(t * 4 + k * 3, k)) * flicker);
      l.glow(258, 56, 34, c, 0.8 * flicker).glow(190, 55, 30, c, 0.2 * flicker);
      for (let i = 0; i < 12; i++) l.dot(260 + ((i * 7 + t * 3) % 28), 42 + ((i * 11) % 14) + Math.sin(t + i) * 2, '#ffffff', 0.8);
    }
    for (let i = 0; i < 10; i++) l.dot((i * 41 + t * 1.6) % 320, 20 + ((i * 23) % 60) + Math.sin(t * 0.6 + i) * 3, '#ffdcaa', 0.4);
  },
};
