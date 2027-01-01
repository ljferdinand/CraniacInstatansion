/** The nursery: a warm dark room full of machines, with a cradle in the middle of it. 320 by 136. */
import { AMBER, BLACK, BLUE, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MID, MIDNIGHT, NAVY, PALE, PINK, RED, SILVER, TEAL, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { inside, soft, wayOut } from './place.ts';

const c = inside(160, [NAVY, MIDNIGHT, BLUE], [NAVY, INK], [MIDNIGHT, NAVY, INK]);
// Stars on the wallpaper, and ducks.
for (let y = 10; y < 78; y += 11) for (let x = ((y / 11) % 2) * 6; x < 160; x += 12) if ((x + y) % 3) c.speck(x + 3, y, PALE).speck(x + 2.5, y + 1, MID).speck(x + 3.5, y + 1, MID); else c.rect(x + 2, y, 2, 2, AMBER).speck(x + 4, y - 1, AMBER).speck(x + 4.5, y - 1, YELLOW);
wayOut(c);
// Racks, breathing out.
for (const x of [28, 39, 50]) {
  c.rect(x, 16, 10.5, 88, BLACK).ramp(x + 0.5, 17, 9.5, 86, [INK, BLACK]).rect(x + 0.5, 17, 0.5, 86, MID);
  for (let y = 21; y < 100; y += 6) { c.rect(x + 1.5, y, 7.5, 4, DARK).rect(x + 1.5, y, 7.5, 1, MID); for (let k = 0; k < 4; k++) c.speck(x + 5 + k, y + 2, [GREEN, CYAN, GREEN, AMBER, BLACK][(x + y * 3 + k * 7) % 5]); }
}
for (let i = 0; i < 6; i++) c.line(30 + i * 4, 6, 60 + i * 3, 14 - i, BLACK, 0.5).line(30 + i * 4, 5, 30 + i * 4, 16, [TEAL, PINK, MID][i % 3], 0.5);
// Where the cradle stands, and what hangs over it.
c.pool(88, 84, 26, 44, 1).pool(88, 112, 26, 12, 1);
c.oval(88, 116, 17, 6, NAVY).oval(88, 116, 16, 5, PINK).oval(88, 116, 13, 3, CREAM);
c.rect(88, 4, 0.5, 8, BLACK).rect(77, 11, 23, 2, BLACK).rect(77.5, 11, 22, 1, WOOD);
for (const [x, y, kind] of [[78, 22, 0], [83, 17, 1], [88, 25, 2], [93, 18, 0], [98, 23, 1]]) {
  c.rect(x, 12, 0.5, y - 12, LIGHT);
  if (kind === 0) c.oval(x, y + 1, 1.5, 3, YELLOW).oval(x + 1, y, 1, 2, MIDNIGHT);
  else if (kind === 1) c.rect(x - 1.5, y + 1, 4, 1, WHITE).rect(x - 0.5, y - 1, 2, 5, WHITE);
  else c.rect(x - 1, y, 2.5, 6, SILVER).rect(x - 0.5, y + 1, 1.5, 4, MIDNIGHT).rect(x, y + 1, 0.5, 3, SILVER);
}
// A clock. It says what time it is.
c.oval(113.5, 27, 5.5, 11, BLACK).oval(113.5, 27, 5, 10, WHITE).rect(113.5, 20, 0.5, 8, BLACK).line(113.5, 27, 111, 22, BLACK, 0.5).speck(113.5, 18, RED).speck(113.5, 36, DARK).speck(109, 27, DARK).speck(118, 27, DARK);
// The switch.
const bigSwitch = (mode: 0 | 1 | 2) => {
  const s = c.cut(124, 32, 20, 72);
  if (mode === 2) return soft(s, 1, 2, 18, 66, [CREAM, YELLOW, CREAM]).pool(9.5, 34, 12, 40, 1);
  s.rect(1, 2, 18, 66, BLACK).ramp(1.5, 3, 17, 64, [SILVER, MID]).bevel(1.5, 3, 17, 64);
  s.rect(3, 5, 14, 9, BLACK).rect(3.5, 6, 13, 7, mode ? YELLOW : RED).text(mode ? 6.5 : 4.5, 7, mode ? 'ON' : 'OFF', mode ? BLACK : WHITE);
  for (const x of [5, 13]) s.rect(x, 18, 2, 10, BLACK).rect(x + 0.5, 19, 1, 8, AMBER).rect(x, 48, 2, 10, BLACK).rect(x + 0.5, 49, 1, 8, AMBER);
  const [from, to] = mode ? [38, 54] : [38, 20];
  s.rect(4, 36, 12, 5, BLACK).rect(4.5, 37, 11, 3, WOOD).line(5.5, from, 5.5, to, BLACK, 1.5).line(13, from, 13, to, BLACK, 1.5).line(6, from, 6, to, WHITE, 0.5).line(13.5, from, 13.5, to, WHITE, 0.5).rect(4, to - 2, 12, 5, BLACK).rect(4.5, to - 1, 11, 3, RED);
  return s.rect(4, 61, 12, 4, WHITE).rect(5, 62, 10, 1, DARK);
};
c.stamp(bigSwitch(0).toImage(), 124, 32);
c.rect(146, 60, 10, 44, BLACK).ramp(146.5, 61, 9, 43, [TEAL, NAVY]);
for (let y = 66; y < 100; y += 8) c.rect(148, y, 6, 5, BLACK).rect(148.5, y + 1, 5, 3, y % 16 === 2 ? CYAN : INK);
export const image = c.toImage();
export const parts = { on: bigSwitch(1).toImage(), smooth: bigSwitch(2).toImage() };
