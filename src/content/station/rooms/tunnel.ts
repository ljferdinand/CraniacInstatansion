/** The old tunnel: 320 by 136. It's warmer than it ought to be, and somebody has just left. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, DARK, INK, LIGHT, MID, MIDNIGHT, NAVY, ORANGE, PALE, RED, SILVER, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { bulb, hatchway, ice } from './base.ts';

const c = new Canvas(160, 136, BLACK);
ice(c, 0, 0, 160, 104);
c.shade(0, 0, 160, 14, -1).ramp(0, 104, 160, 32, [TEAL, PALE, SILVER]).grain(0, 104, 160, 32, 7).rect(0, 103, 160, 2, BLACK);
for (const x of [26, 60, 104, 154]) c.rect(x, 0, 4, 104, BLACK).rect(x + 0.5, 0, 3, 104, WOOD).shade(x + 0.5, 0, 1, 104, 1);
c.rect(0, 6, 160, 7, BLACK).rect(0, 7, 160, 5, UMBER).rect(0, 7, 160, 1, WOOD);
for (let i = 0; i < 20; i++) c.rect(5 + i * 8, 13, 1.5, 3 + ((i * 7) % 9), WHITE).rect(5.5 + i * 8, 16 + ((i * 7) % 9), 0.5, 3, PALE);
hatchway(c, 4, [WOOD, MID], 'OUT');
// The hole, and what's in it.
c.oval(83.5, 106, 17, 9, BLACK).oval(83.5, 106, 16, 8, NAVY).oval(83.5, 107, 14, 6, BLACK);
/** The drill: `turn` moves the thread, and `glow` is what's coming up around it. */
const drill = (d: Canvas, turn: number, glow: number, handle: boolean) => {
  if (glow) d.pool(16, 100, 16, 30 * glow, 1).pool(16, 100, 12, 20 * glow, 1).oval(15.5, 102, 13, 4, glow > 1 ? YELLOW : AMBER).oval(15.5, 103, 11, 3, ORANGE);
  for (let y = 40; y < 104; y++) {
    const [w, at] = [y < 90 ? 8 : 8 - (y - 90) * 0.5, (y + turn) % 14];
    d.rect(15.5 - w / 2 - 0.5, y, w + 1, 1, BLACK).rect(15.5 - w / 2, y, w, 1, at < 5 ? SILVER : at < 7 ? WHITE : MID).speck(15.5 + w / 2 - 0.5, y, DARK);
  }
  d.rect(3, 14, 26, 28, BLACK).ramp(3.5, 15, 25, 26, [YELLOW, AMBER, UMBER]).bevel(3.5, 15, 25, 26).rect(5, 20, 11, 10, BLACK).rect(5.5, 21, 10, 8, turn ? RED : DARK).rect(9, 0, 3, 14, BLACK).rect(10, 0, 1, 14, LIGHT).rect(20, 0, 3, 14, BLACK).rect(21, 0, 1, 14, LIGHT);
  d.text(6, 32, 'BIG', BLACK);
  if (handle) d.rect(24, 22, 2, 2, BLACK).line(25, 23, turn ? 30 : 25, turn ? 28 : 34, BLACK, 1.5).oval(turn ? 30 : 25, turn ? 28 : 34, 1, 2, RED);
  else d.oval(24.5, 23, 1, 2, BLACK);
  return d;
};
const gauge = (d: Canvas, at: number) => {
  d.oval(7.5, 18, 7, 14, BLACK).oval(7.5, 18, 6.5, 13, SILVER).oval(7.5, 18, 5.5, 11, CREAM).line(10, 10, 12.5, 14, RED, 1.5).line(9, 12, 11.5, 16, RED);
  for (let k = 0; k < 7; k++) d.speck(7.5 - 4.5 * Math.cos(k * 0.5), 18 - Math.round(9 * Math.sin(k * 0.5)), BLACK);
  return d.line(7.5, 18, 7.5 + 4 * Math.cos(at), 18 - Math.round(8 * Math.sin(at)), BLACK).oval(7.5, 18, 0.5, 1, BLACK).rect(5, 33, 6, 4, BLACK).rect(5.5, 34, 5, 2, RED);
};
const [drillAt, gaugeAt] = [c.cut(68, 0, 32, 104), c.cut(104, 24, 16, 40)];
const fresh = (d: Canvas) => d.cut(0, 0, d.w, d.h);
const put = (d: Canvas, x: number, y: number) => c.stamp(d.toImage(), x, y);
put(drill(fresh(drillAt), 0, 0, true), 68, 0);
put(gauge(fresh(gaugeAt), 1.25), 104, 24);
// Somebody stood here, for longer than there have been people.
c.oval(139.5, 60, 12, 42, BLUE).pool(140, 60, 13, 46, -1);
c.oval(139.5, 32, 4, 9, BLACK).oval(139.5, 62, 6.5, 24, BLACK).rect(133, 60, 4, 42, BLACK).rect(143, 60, 4, 42, BLACK).rect(135, 76, 10, 26, BLACK).rect(139, 84, 1.5, 18, MIDNIGHT).line(132, 50, 129.5, 78, BLACK, 2.5).line(146, 50, 148, 78, BLACK, 2.5).oval(139, 31, 2.5, 6, INK).speck(137.5, 26, CYAN);
for (let r = 0; r < 2; r++) for (let i = 0; i < (r ? 5 : 6); i++) c.rect(148.5 + i * 0.8, 34 + r * 6, 0.5, 4, WHITE);
// Bare, for the first ten steps.
for (let i = 0; i < 9; i++) c.oval(134 - i * 11, 111 + (i % 2) * 5, 1.5, 1, i < 5 ? BLUE : INK);
bulb(c, 48, 13, 22); bulb(c, 118, 13, 14);
export const image = c.toImage();
export const parts = {
  drill: [drill(fresh(drillAt), 5, 0, true), drill(fresh(drillAt), 9, 0.7, false), drill(fresh(drillAt), 3, 1.4, false)].map((d) => d.toImage()),
  gauge: [gauge(fresh(gaugeAt), 0.95), gauge(fresh(gaugeAt), 0.55), gauge(fresh(gaugeAt), 0)].map((d) => d.toImage()),
};
