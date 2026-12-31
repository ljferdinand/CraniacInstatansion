/** Small mystical artifacts rendered inside the lectern, chest, and prism cabinet. */
import type { Image } from '../../../format/types.ts';
import type { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, MAROON, PALE, PINK, PURPLE, SILVER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { canvases as belfry } from '../rooms/belfry.ts';
import { canvases as nave } from '../rooms/nave.ts';
import { canvases as scriptorium } from '../rooms/scriptorium.ts';

type Draw = (c: Canvas) => Canvas;
/** Each thing on its place, which is a whole number of tiles: `at` is where in it the thing's own 12 units begin. */
const each = (place: () => Canvas, draws: Record<string, Draw>, at = 0): Record<string, Image> =>
  Object.fromEntries(Object.entries(draws).map(([id, draw]) => {
    const all = place();
    return [id, all.stamp(draw(all.cut(at, 0, 12, all.h)).toImage(), at, 0).toImage()];
  }));

/** On the Keeper's lectern. */
export const onLectern = each(() => nave.lecternClear.cut(0, 0, 16, 24), {
  starKey: (c) => c.oval(6, 7, 3, 4, BLACK).oval(6, 7, 2, 3, AMBER).rect(5.5, 10, 1, 8, YELLOW).rect(7, 14, 2, 1, AMBER),
  waxSignet: (c) => c.oval(6, 12, 3.5, 4, BLACK).oval(6, 12, 2.5, 3, MAROON).speck(5.5, 11, PINK).oval(6, 7, 2, 3, WOOD),
  sunCandle: (c) => c.rect(4.5, 7, 3, 11, CREAM).rect(5.5, 3, 1, 4, AMBER).speck(6, 2, WHITE),
  emberLamp: (c) => c.rect(3, 6, 6, 11, BLACK).rect(4, 8, 4, 7, AMBER).oval(6, 11, 1.5, 2, WHITE),
}, 2);

const itemDraw: Record<string, Draw> = {
  amberDrop: (c) => c.oval(6, 9, 3, 5, BLACK).oval(6, 9, 2, 4, AMBER).speck(5.5, 8, CREAM),
  incense: (c) => c.rect(3, 8, 6, 5, BLACK).rect(4, 9, 4, 3, WOOD).line(6, 8, 8, 3, PALE),
  petal: (c) => c.oval(6, 9, 3, 4, BLACK).oval(6, 9, 2, 3, WHITE).oval(6, 9, 1, 1, CYAN),
  songLeaf: (c) => c.rect(3, 4, 6, 10, BLACK).rect(3.5, 5, 5, 8, CREAM).rect(4.5, 7, 3, 1, BLUE).rect(4.5, 10, 3, 1, PURPLE),
  dewJar: (c) => c.oval(6, 9, 3, 5, BLACK).oval(6, 9, 2, 4, PALE).rect(4.5, 11, 3, 2, CYAN).rect(4.5, 3, 3, 2, WOOD),
  foldLantern: (c) => c.rect(3, 5, 6, 8, BLACK).rect(3.5, 6, 5, 6, CREAM).rect(3.5, 8, 5, 1, AMBER).rect(3.5, 10, 5, 1, AMBER).rect(5.5, 3, 1, 2, WOOD),
  whorlShell: (c) => c.oval(6, 9, 3.5, 4, BLACK).oval(6, 9, 2.5, 3, PINK).oval(6, 9, 1, 1, WHITE).rect(8, 6, 1, 2, CREAM),
  musicBox: (c) => c.rect(3, 7, 6, 7, BLACK).rect(3.5, 8, 5, 5, WOOD).rect(3.5, 9, 5, 1, SILVER).rect(9, 9, 1, 2, YELLOW),
  glassDrop: (c) => c.oval(6, 9, 2.5, 5, BLACK).oval(6, 9, 1.5, 4, CYAN).speck(5.5, 7, WHITE),
};

/** Inside the belfry chest: 12x16 canvas -> 24x16 pixels. */
export const inChest = each(() => belfry.chestOpen.cut(4, 16, 12, 16), itemDraw);
/** Inside the scriptorium cabinet: 12x16 canvas -> 24x16 pixels. */
export const inCabinet = each(() => scriptorium.cabinetOpen.cut(4, 8, 12, 16), itemDraw);
