/** Small things, drawn onto the places they turn up in. */
import type { Image } from '../../../format/types.ts';
import type { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, MID, PALE, PINK, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { canvases as chowder } from '../rooms/chowder.ts';
import { canvases as floor } from '../rooms/floor.ts';
import { canvases as office } from '../rooms/office.ts';

type Draw = (c: Canvas) => Canvas;
const each = (place: () => Canvas, draws: Record<string, Draw>): Record<string, Image> =>
  Object.fromEntries(Object.entries(draws).map(([id, draw]) => [id, draw(place()).toImage()]));

/** Hanging on Mr. Pym's rack: 12 wide, 24 high, with the hook at the top. */
export const onRack = each(() => office.rack.cut(8, 24, 12, 24), {
  gateKey: (c) => c.oval(5.5, 6, 2, 4, BLACK).oval(5.5, 6, 1, 2, AMBER).rect(5, 9, 2, 12, BLACK).rect(5.5, 9, 1, 11, AMBER).rect(7, 14, 2, 1, BLACK).rect(7, 18, 2, 1, BLACK),
  boltCutters: (c) => c.line(3, 21, 6, 9, BLACK, 2).line(8, 21, 5, 9, BLACK, 2).line(3.5, 20, 6, 10, RED).line(8.5, 20, 5.5, 10, RED).rect(4, 3, 4, 6, BLACK).rect(4.5, 4, 1, 4, SILVER).rect(6.5, 4, 1, 4, SILVER),
  bigBulb: (c) => c.oval(5.5, 14, 4, 8, BLACK).oval(5.5, 14, 3.5, 7, PALE).oval(4, 11, 1, 2, WHITE).rect(5, 11, 2, 6, AMBER).rect(4, 2, 4, 6, BLACK).rect(4.5, 3, 3, 1, SILVER).rect(4.5, 5, 3, 1, SILVER),
  snowshoes: (c) => { for (const x of [3, 8]) { c.oval(x, 11, 2, 9, BLACK).oval(x, 11, 1.5, 8, WOOD).oval(x, 11, 1, 6, CREAM); for (let y = 7; y < 16; y += 2) c.rect(x - 0.5, y, 2, 1, UMBER); } return c; },
  hallPass: (c) => c.rect(5.5, 2, 0.5, 5, BLACK).rect(2, 7, 8, 13, BLACK).rect(2.5, 8, 7, 11, YELLOW).bevel(2.5, 8, 7, 11).rect(3.5, 10, 5, 2, BLUE).rect(3.5, 14, 4, 1, MID).rect(3.5, 16, 5, 1, MID),
  paidStamp: (c) => c.oval(5.5, 6, 2, 4, BLACK).oval(5.5, 6, 1.5, 3, WOOD).rect(4.5, 9, 3, 6, BLACK).rect(5, 9, 2, 6, UMBER).rect(2, 15, 8, 5, BLACK).rect(2.5, 16, 7, 2, WOOD).rect(2.5, 18, 7, 1, RED),
});

/** On the ice: 12 wide, 16 high. */
export const onIce = each(() => chowder.iceOpen.cut(8, 32, 12, 16), {
  bakingTrays: (c) => c.rect(0, 3, 12, 3, BLACK).rect(0.5, 4, 11, 1, SILVER).rect(1, 6, 10, 3, BLACK).rect(1.5, 7, 9, 1, WHITE).rect(1, 9, 10, 1, BLACK),
  waterBottle: (c) => c.rect(5, 0, 3, 3, BLACK).rect(5.5, 1, 2, 2, SILVER).rect(2, 3, 9, 11, BLACK).rect(2.5, 4, 8, 9, RED).bevel(2.5, 4, 8, 9).rect(4, 7, 5, 1, PINK).rect(4, 9, 5, 1, PINK),
  oldBoot: (c) => c.rect(2, 0, 5, 13, BLACK).rect(2.5, 1, 4, 11, WOOD).rect(6, 8, 5, 5, BLACK).rect(6, 9, 4.5, 3, WOOD).rect(2, 12, 9, 2, BLACK).rect(2.5, 1, 4, 2, UMBER).speck(6, 5, CREAM).speck(6, 7, CREAM),
  conch: (c) => c.oval(5.5, 7, 5, 6, BLACK).oval(5.5, 7, 4.5, 5, PINK).oval(4, 5, 2, 3, CREAM).oval(7, 9, 2, 3, BRICK).rect(9.5, 3, 2, 2, BLACK).rect(9, 4, 1.5, 2, TAN),
  bigCork: (c) => c.rect(2, 2, 8, 12, BLACK).ramp(2.5, 3, 7, 10, [TAN, WOOD]).rect(2.5, 3, 7, 1, CREAM).speck(4, 7, UMBER).speck(7, 9, UMBER).speck(5, 11, UMBER),
});

/** In the sea chest: 12 wide, 16 high. */
export const inChest = each(() => floor.chestOpen.cut(8, 16, 12, 16), {
  bikePump: (c) => c.rect(2, 1, 7, 2, BLACK).rect(5, 2, 1, 5, SILVER).rect(4, 5, 3, 9, BLACK).rect(4.5, 6, 2, 7, BLUE).rect(2, 13, 7, 2, BLACK).line(7, 12, 11, 6, BLACK),
  bellows: (c) => c.oval(5, 6, 4, 5, BLACK).oval(5, 6, 3.5, 4, BRICK).rect(4, 11, 3, 4, BLACK).rect(4.5, 11, 2, 3, AMBER).rect(1.5, 5, 7, 1, BLACK).rect(1.5, 7, 7, 1, BLACK),
  wobblyStool: (c) => c.rect(1, 2, 10, 3, BLACK).rect(1.5, 3, 9, 1, TAN).rect(2, 5, 1, 9, BLACK).rect(6, 5, 1, 7, BLACK).line(9, 5, 11, 13, BLACK).rect(2, 8, 8, 1, WOOD),
  pogoStick: (c) => c.rect(2, 1, 8, 2, BLACK).rect(2.5, 1, 7, 1, RED).rect(5, 2, 2, 13, BLACK).rect(5.5, 3, 1, 6, SILVER).rect(3, 9, 6, 1, BLACK).rect(5.5, 10, 1, 1, YELLOW).rect(5.5, 12, 1, 1, YELLOW),
  teapot: (c) => c.oval(5.5, 8, 3.5, 5, BLACK).oval(5.5, 8, 3, 4, WHITE).rect(4, 7, 4, 2, BLUE).rect(5, 1, 2, 3, BLACK).rect(5.5, 2, 1, 1, BLUE).rect(9, 5, 2, 2, BLACK).rect(0, 6, 2, 4, BLACK).rect(1, 7, 1, 2, WHITE),
  postcard: (c) => c.rect(0, 4, 12, 10, BLACK).ramp(0.5, 5, 11, 8, [CYAN, BLUE]).rect(1.5, 6, 2, 2, YELLOW).rect(5, 9, 5, 1, WHITE).rect(0.5, 12, 11, 1, CREAM),
  bathMat: (c) => c.rect(0, 5, 12, 9, BLACK).rect(0.5, 6, 11, 7, TEAL).rect(1.5, 8, 9, 1, PALE).rect(1.5, 10, 9, 1, PALE).rect(0.5, 6, 11, 1, CYAN),
  conch: (c) => c.oval(5.5, 8, 5, 6, BLACK).oval(5.5, 8, 4.5, 5, PINK).oval(4, 6, 2, 3, CREAM).oval(7, 10, 2, 3, BRICK).rect(9.5, 4, 2, 2, BLACK).rect(9, 5, 1.5, 2, TAN),
});
