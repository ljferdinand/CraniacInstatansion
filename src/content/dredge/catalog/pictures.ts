/** Small things, drawn onto the places they turn up in. */
import type { Image } from '../../../format/types.ts';
import type { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, BROWN, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MAROON, MID, ORANGE, PALE, PINK, RED, SILVER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';
import { canvases as attic } from '../rooms/attic.ts';
import { canvases as kitchen } from '../rooms/kitchen.ts';

type Draw = (c: Canvas) => Canvas;
const each = (place: () => Canvas, draws: Record<string, Draw>): Record<string, Image> =>
  Object.fromEntries(Object.entries(draws).map(([id, draw]) => [id, draw(place()).toImage()]));

/** Hanging from Aunt Verity's hook: 12 wide, 24 high, with the hook at the top. */
export const onHook = each(() => kitchen.hooks.cut(4, 8, 12, 24), {
  cellarKey: (c) => c.oval(5.5, 12, 2, 4, BLACK).oval(5.5, 12, 1, 2, MID).rect(5, 15, 2, 8, BLACK).rect(5.5, 15, 1, 7, LIGHT).rect(7, 18, 2, 1, BLACK).rect(7, 21, 2, 1, BLACK),
  skeletonKey: (c) => c.oval(5.5, 12, 2, 4, BLACK).oval(5.5, 12, 1.5, 3, WHITE).speck(5, 12, BLACK).speck(6.5, 12, BLACK).rect(5.5, 15, 1, 8, WHITE).rect(4, 17, 4, 1, WHITE).rect(4.5, 19, 3, 1, WHITE).rect(6, 22, 2, 1, WHITE),
  hatpin: (c) => c.rect(5.5, 9, 0.5, 14, SILVER).rect(6, 9, 0.5, 14, BLACK).oval(5.5, 10, 1, 2, RED).speck(5, 9, WHITE),
  lantern: (c) => c.rect(3, 8, 6, 1, BLACK).rect(3, 8, 0.5, 5, BLACK).rect(8.5, 8, 0.5, 5, BLACK).rect(2, 11, 8, 12, BLACK).rect(3, 11, 6, 2, RED).rect(3, 13, 6, 7, PALE).rect(5, 15, 2, 4, AMBER).rect(3, 20, 6, 2, RED),
  flashlight: (c) => c.rect(5.5, 8, 0.5, 3, BLACK).rect(3, 10, 6, 5, BLACK).rect(3.5, 11, 5, 3, SILVER).rect(4, 15, 4, 8, BLACK).rect(4.5, 15, 3, 7, BLUE).rect(5.5, 17, 1, 2, RED),
});

/** In the fridge, on the middle shelf: 8 wide, 16 high. */
export const inFridge = each(() => kitchen.fridgeOpen.cut(4, 32, 8, 16), {
  mustard: (c) => c.rect(2, 3, 4, 11, BLACK).rect(2.5, 5, 3, 8, YELLOW).rect(3.5, 1, 1, 3, RED).rect(2.5, 8, 3, 2, RED),
  apple: (c) => c.oval(3.5, 9, 2, 4, BLACK).oval(3.5, 9, 1.5, 3, RED).speck(3, 8, PINK).rect(3.5, 3, 0.5, 3, BROWN).rect(4, 4, 1, 1, GREEN),
  butter: (c) => c.rect(1, 8, 6, 6, BLACK).rect(1.5, 9, 5, 4, YELLOW).rect(1.5, 9, 5, 1, CREAM).rect(1, 13, 6, 1, SILVER),
  warmMilk: (c) => c.rect(2, 4, 4, 10, BLACK).rect(2.5, 5, 3, 8, WHITE).rect(3, 2, 2, 3, BLACK).rect(3, 3, 2, 1, SILVER).rect(2.5, 8, 3, 2, BLUE),
});

/** In the attic trunk: 12 wide, 16 high. */
export const inTrunk = each(() => attic.trunkOpen.cut(8, 16, 12, 16), {
  jokeGlasses: (c) => c.rect(1, 5, 4, 5, BLACK).rect(7, 5, 4, 5, BLACK).rect(2, 6, 2, 3, PALE).rect(8, 6, 2, 3, PALE).rect(5, 6, 2, 1, BLACK).oval(5.5, 10, 1.5, 2, BLACK).oval(5.5, 10, 1, 1, PINK).rect(3, 12, 6, 2, BLACK),
  flowerpot: (c) => c.rect(3, 9, 6, 6, BLACK).rect(3.5, 10, 5, 4, BRICK).rect(3, 9, 6, 1, ORANGE).rect(5.5, 5, 0.5, 4, GREEN).oval(5.5, 4, 1.5, 2, WHITE).rect(5.5, 4, 0.5, 1, YELLOW),
  earmuffs: (c) => c.oval(5.5, 5, 3, 4, BLACK).oval(5.5, 6, 2, 4, INK).oval(2, 9, 1, 3, PINK).oval(9, 9, 1, 3, PINK),
  stringLights: (c) => { for (let i = 0; i < 10; i++) c.rect(1 + i, 7 + Math.round(2 * Math.sin(i * 1.7)), 1, 1, GREEN).rect(1 + i, 9 + Math.round(2 * Math.sin(i * 1.7)), 1, 2, [RED, YELLOW, CYAN, ORANGE][i % 4]); return c; },
  checker: (c) => c.oval(5.5, 9, 3, 3, BLACK).oval(5.5, 8, 3, 2, RED).oval(5.5, 8, 2, 1, MAROON),
  domino: (c) => c.rect(2, 6, 8, 7, BLACK).rect(2.5, 7, 7, 5, CREAM).rect(6, 7, 0.5, 5, BLACK).speck(3.5, 8, BLACK).speck(4.5, 10, BLACK).speck(7, 8, BLACK).speck(8.5, 8, BLACK).speck(7, 10, BLACK).speck(8.5, 10, BLACK),
  cowbell: (c) => c.rect(3, 5, 6, 9, BLACK).rect(3.5, 6, 5, 6, AMBER).rect(5, 3, 2, 2, BLACK).rect(5.5, 12, 1, 2, LIGHT),
  bikeBell: (c) => c.oval(5.5, 9, 3, 4, BLACK).oval(5.5, 8, 2.5, 3, SILVER).speck(4.5, 7, WHITE).rect(8, 10, 2, 1, DARK),
  tinsel: (c) => { for (let i = 0; i < 18; i++) c.speck(1.5 + (i * 7 % 18) / 2, 5 + (i * 5 % 8), i % 3 ? SILVER : WHITE).speck(2 + (i * 5 % 17) / 2, 6 + (i * 3 % 8), i % 2 ? LIGHT : WOOD); return c; },
  houseRules: (c) => c.rect(2, 5, 8, 9, BLACK).rect(2.5, 6, 7, 6, BRICK).rect(2.5, 12, 7, 1, CREAM).rect(4, 8, 4, 1, AMBER),
});
