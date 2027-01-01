/** Small things, drawn onto the place they turn up in. */
import type { Image } from '../../../format/types.ts';
import type { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, BROWN, CREAM, CYAN, DARK, GREEN, MID, ORANGE, PINK, RED, SILVER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { canvases } from '../rooms/floor.ts';

type Draw = (c: Canvas) => Canvas;
const each = (place: () => Canvas, draws: Record<string, Draw>): Record<string, Image> =>
  Object.fromEntries(Object.entries(draws).map(([id, draw]) => [id, draw(place()).toImage()]));

/** In the desk drawer: 12 wide, 16 high, with the front of the drawer over the last four rows. */
export const inDrawer = each(() => canvases.drawerOpen.cut(0, 0, 12, 16), {
  eggTimer: (c) => c.oval(5.5, 7, 3, 5, BLACK).oval(5.5, 7, 2.5, 4, WHITE).rect(2.5, 7, 6.5, 1, BLACK).rect(5.5, 5, 0.5, 2, RED).speck(4.5, 4, SILVER),
  nightLight: (c) => c.rect(3, 2, 6, 7, BLACK).ramp(3.5, 3, 5, 5, [CREAM, YELLOW]).rect(4, 9, 4, 3, BLACK).rect(4.5, 9, 3, 2, WHITE).speck(5, 5, AMBER).speck(6.5, 5, AMBER),
  sprayPaint: (c) => c.rect(1, 4, 10, 6, BLACK).rect(1.5, 5, 7, 4, ORANGE).rect(8.5, 5, 2, 4, SILVER).rect(3, 5, 2, 4, WHITE).rect(1.5, 5, 7, 1, YELLOW),
  lipstick: (c) => c.rect(2, 5, 8, 5, BLACK).rect(2.5, 6, 3, 3, RED).rect(5.5, 6, 1, 3, AMBER).rect(6.5, 6, 3, 3, DARK).rect(2.5, 6, 3, 1, PINK),
  redPen: (c) => c.line(1, 10, 10, 4, BLACK, 1.5).line(1.5, 9, 9.5, 4, RED, 1).rect(1, 10, 1, 1, SILVER).speck(8, 5, WHITE),
  storybook: (c) => c.rect(1, 2, 10, 10, BLACK).rect(1.5, 3, 9, 8, BLUE).bevel(1.5, 3, 9, 8).oval(6, 6, 1.5, 2, YELLOW).oval(6.5, 5, 1, 2, BLUE).rect(3, 9, 6, 1, WHITE),
  mixtape: (c) => c.rect(1, 3, 10, 8, BLACK).rect(1.5, 4, 9, 6, CREAM).rect(2.5, 5, 7, 1, PINK).rect(3, 7, 6, 2, BLACK).oval(4, 7, 0.5, 1, WHITE).oval(7.5, 7, 0.5, 1, WHITE),
  adapter: (c) => c.rect(2, 3, 7, 8, BLACK).rect(2.5, 4, 6, 6, WHITE).bevel(2.5, 4, 6, 6).rect(4, 6, 0.5, 2, BLACK).rect(6, 6, 0.5, 2, BLACK).rect(9, 5, 2, 1, AMBER).rect(9, 8, 2, 1, AMBER),
  squeakyBone: (c) => c.rect(2, 6, 8, 3, BLACK).oval(2, 5, 1, 2, BLACK).oval(2, 9, 1, 2, BLACK).oval(9, 5, 1, 2, BLACK).oval(9, 9, 1, 2, BLACK).rect(2, 7, 8, 1, CYAN).rect(1.5, 5, 1, 1, CYAN).rect(1.5, 9, 1, 1, CYAN).rect(9, 5, 1, 1, CYAN).rect(9, 9, 1, 1, CYAN),
  oldCandy: (c) => c.rect(3, 4, 6, 6, BLACK).rect(3.5, 5, 5, 4, GREEN).rect(1, 5, 2, 4, BLACK).rect(1.5, 6, 1, 2, WOOD).rect(9, 5, 2, 4, BLACK).rect(9.5, 6, 1, 2, WOOD).rect(4.5, 5, 1, 4, WHITE).rect(6.5, 5, 1, 4, WHITE).speck(8, 10, BROWN).speck(3, 11, MID),
});
