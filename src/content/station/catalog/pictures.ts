/** Small things, drawn onto the places they turn up in. */
import type { Image } from '../../../format/types.ts';
import type { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, GREEN, LIGHT, MID, MOSS, NAVY, ORANGE, PALE, PINK, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { canvases as boots } from '../rooms/boots.ts';
import { canvases as mess } from '../rooms/mess.ts';
import { canvases as outside } from '../rooms/outside.ts';

type Draw = (c: Canvas) => Canvas;
const each = (place: () => Canvas, draws: Record<string, Draw>): Record<string, Image> =>
  Object.fromEntries(Object.entries(draws).map(([id, draw]) => [id, draw(place()).toImage()]));

/** On the middle shelf of the supply cage, seen through the open side of it: 12 wide, 24 high. */
export const inCage = each(() => boots.cage.cut(8, 32, 12, 24), {
  lockerKey: (c) => c.oval(3.5, 13, 3, 5, BLACK).oval(3.5, 13, 2.5, 4, AMBER).oval(3.5, 13, 1, 2, BLACK).rect(6, 12, 6, 3, BLACK).rect(6, 13, 5.5, 1, YELLOW).rect(9, 14, 1, 3, BLACK).rect(11, 14, 1, 3, BLACK),
  fanBelt: (c) => c.oval(5.5, 12, 5.5, 7, BLACK).oval(5.5, 12, 5, 6, MID).oval(5.5, 12, 4, 4, BLACK).oval(5.5, 12, 3.5, 3, UMBER).rect(2, 7, 4, 1, LIGHT),
  icePick: (c) => c.line(2, 20, 7, 9, BLACK, 1.5).line(2.5, 19, 7, 10, SILVER, 0.5).rect(6, 3, 4, 8, BLACK).rect(6.5, 4, 3, 6, RED).rect(6.5, 4, 1, 6, ORANGE),
  saltBag: (c) => c.rect(1, 6, 10, 14, BLACK).ramp(1.5, 7, 9, 12, [WHITE, PALE]).rect(3, 3, 6, 4, BLACK).rect(3.5, 4, 5, 2, CREAM).rect(2, 11, 8, 6, BLUE).text(2.5, 11, 'NA', WHITE),
  canOpener: (c) => c.line(2, 20, 6, 9, BLACK, 2).line(9, 20, 6, 9, BLACK, 2).line(2.5, 19, 6, 9, RED).line(9, 19, 6.5, 9, RED).oval(6, 6, 2.5, 4, BLACK).oval(6, 6, 2, 3, SILVER).speck(6, 6, BLACK).rect(8, 4, 4, 2, BLACK).rect(8, 4, 3.5, 1, SILVER),
  candyBar: (c) => c.rect(0, 9, 12, 9, BLACK).rect(0.5, 10, 11, 7, RED).rect(0.5, 10, 11, 1, ORANGE).rect(2.5, 12, 7, 3, YELLOW).rect(0, 9, 1, 9, SILVER).rect(11, 9, 1, 9, SILVER),
});

/** In front of the beans: 12 wide, 16 high. */
export const inCupboard = each(() => mess.cupboardOpen.cut(12, 8, 12, 16), {
  pickles: (c) => c.rect(2.5, 1, 6, 3, BLACK).rect(3, 2, 5, 1, AMBER).rect(2, 3, 7, 13, BLACK).rect(2.5, 4, 6, 11, PALE).oval(4, 10, 1, 4, MOSS).oval(7, 9, 1, 4, GREEN).rect(2.5, 4, 0.5, 11, WHITE),
  ovenMitt: (c) => c.oval(6, 6, 3.5, 6, BLACK).oval(6, 6, 3, 5, RED).oval(2, 8, 1.5, 3, BLACK).oval(2, 8, 1, 2, RED).rect(2.5, 10, 7, 6, BLACK).rect(3, 11, 6, 1, RED).rect(3, 12, 6, 3, CREAM).speck(5, 4, WHITE).speck(7, 6, WHITE),
  teaCozy: (c) => c.oval(5.5, 9, 5, 6, BLACK).oval(5.5, 9, 4.5, 5, PURPLE).rect(1, 9, 9.5, 2, YELLOW).rect(1, 12, 9, 1, PINK).oval(5.5, 3, 1.5, 2, BLACK).oval(5.5, 3, 1, 1, YELLOW).rect(0.5, 14, 10.5, 2, BLACK),
  toothpaste: (c) => c.rect(1, 6, 9, 7, BLACK).rect(1.5, 7, 8, 5, WHITE).rect(1.5, 9, 8, 1, RED).rect(1.5, 11, 8, 1, CYAN).rect(10, 8, 2, 3, BLACK).rect(10, 9, 1.5, 1, BLUE).rect(0, 5, 1.5, 9, SILVER),
  eggWhisk: (c) => c.oval(6, 5, 3, 5, BLACK).oval(6, 5, 2.5, 4, SILVER).oval(6, 5, 1.5, 4, BLACK).oval(6, 5, 0.5, 4, WHITE).rect(5, 9, 2.5, 7, BLACK).rect(5.5, 10, 1.5, 5, WOOD),
  flamingo: (c) => c.oval(6.5, 8, 3.5, 4, BLACK).oval(6.5, 8, 3, 3, PINK).rect(2, 2, 2, 7, BLACK).rect(2.5, 2, 1, 7, PINK).rect(1, 1, 4, 3, BLACK).rect(1.5, 2, 3, 1, PINK).rect(0.5, 3, 1, 2, BLACK).rect(6, 12, 0.5, 4, SILVER).rect(8, 12, 0.5, 4, SILVER),
});

/** On the straw: 12 wide, 16 high. */
export const inCrate = each(() => outside.crateOpen.cut(12, 16, 12, 16), {
  flamingo: (c) => c.oval(6.5, 9, 4, 4, BLACK).oval(6.5, 9, 3.5, 3, PINK).rect(2, 2, 2, 8, BLACK).rect(2.5, 2, 1, 8, PINK).rect(1, 1, 4, 3, BLACK).rect(1.5, 2, 3, 1, PINK).rect(0.5, 3, 1, 2, SILVER).rect(6, 13, 0.5, 3, SILVER).rect(8, 13, 0.5, 3, SILVER),
  beachBall: (c) => c.oval(5.5, 8, 4.5, 8, BLACK).oval(5.5, 8, 4, 7, WHITE).oval(3.5, 8, 1.5, 6, RED).oval(8, 8, 1, 5, BLUE).oval(5.5, 8, 0.5, 7, YELLOW),
  paperPalm: (c) => c.rect(5.5, 5, 1, 11, BLACK).rect(5.5, 6, 0.5, 9, WOOD).oval(3, 4, 3, 2, MOSS).oval(9, 4, 3, 2, MOSS).oval(5.5, 2, 2.5, 2, GREEN).line(1, 7, 4, 4, GREEN).line(10, 7, 7, 4, GREEN),
  pickles: (c) => c.rect(2.5, 1, 6, 3, BLACK).rect(3, 2, 5, 1, AMBER).rect(2, 3, 7, 12, BLACK).rect(2.5, 4, 6, 10, PALE).oval(4, 9, 1, 4, MOSS).oval(7, 9, 1, 4, GREEN).rect(2.5, 4, 0.5, 10, WHITE),
  ovenMitt: (c) => c.oval(6, 6, 3.5, 6, BLACK).oval(6, 6, 3, 5, RED).oval(2, 8, 1.5, 3, BLACK).oval(2, 8, 1, 2, RED).rect(2.5, 10, 7, 5, BLACK).rect(3, 11, 6, 3, CREAM),
  jumpRope: (c) => c.oval(5.5, 9, 4, 5, SILVER).oval(5.5, 9, 3.5, 4, BLACK).oval(5.5, 8, 2.5, 3, SILVER).oval(5.5, 8, 2, 2, BLACK).line(0, 14, 3, 11, RED, 1.5).line(11, 14, 8, 11, RED, 1.5),
  pillow: (c) => c.rect(0, 4, 12, 10, BLACK).ramp(0.5, 5, 11, 8, [WHITE, PALE]).rect(2, 6, 0.5, 6, CYAN).rect(5, 6, 0.5, 6, CYAN).rect(8, 6, 0.5, 6, CYAN).speck(0, 4, BLACK),
  musicBox: (c) => c.rect(1, 6, 9, 9, BLACK).rect(1.5, 7, 8, 7, BRICK).bevel(1.5, 7, 8, 7).rect(1, 1, 9, 5, BLACK).rect(1.5, 2, 8, 3, TEAL).rect(5, 3, 1, 4, WHITE).rect(4.5, 5, 2, 2, PINK).rect(10, 10, 2, 1, SILVER).speck(11, 9, TAN).rect(3, 10, 4, 1, AMBER).rect(3, 12, 4, 1, NAVY),
});
