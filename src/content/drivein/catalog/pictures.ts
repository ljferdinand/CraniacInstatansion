/** Small things, drawn onto the places they turn up in. */
import type { Image } from '../../../format/types.ts';
import type { Canvas } from '../../canvas.ts';
import { canvases as gate, parts as gateParts } from '../rooms/gate.ts';
import { canvases as lot, parts as lotParts } from '../rooms/lot.ts';
import { canvases as snack } from '../rooms/snackbar.ts';
import {
  AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, GREEN, INK, LIGHT, MAROON, MID, MOSS, PALE, PINK, RED, SILVER, TAN, WHITE, YELLOW,
} from '../rooms/palette.ts';

/** Food, eight wide, standing on the given row. */
const foods: Record<string, (c: Canvas, floor: number) => Canvas> = {
  pickles: (c, y) => c.rect(2, y - 13, 4, 2, SILVER).rect(2, y - 12, 4, 1, MID).rect(1, y - 11, 6, 11, GREEN).rect(2.5, y - 9, 1, 8, MOSS).rect(4.5, y - 8, 1, 7, MOSS).rect(1, y - 11, 6, 1, PALE).rect(1.5, y - 10, 0.5, 9, PALE),
  sardines: (c, y) => c.rect(0.5, y - 7, 7, 7, BLACK).rect(1, y - 6, 6, 5, CYAN).rect(1, y - 6, 6, 1, WHITE).rect(1, y - 3, 6, 1, BLUE).rect(2, y - 5, 3, 1, SILVER).rect(5, y - 5, 1, 1, SILVER).rect(5.5, y - 9, 1, 3, LIGHT),
  marshmallows: (c, y) => c.rect(1, y - 12, 6, 12, BLACK).rect(1.5, y - 11, 5, 11, PALE).rect(2, y - 9, 2, 3, WHITE).rect(4.5, y - 8, 1.5, 3, WHITE).rect(2, y - 5, 1.5, 3, WHITE).rect(4, y - 4, 2, 3, CREAM).rect(1.5, y - 12, 5, 2, PINK).rect(3, y - 13, 2, 1, RED),
  licorice: (c, y) => c.oval(3.5, y - 6, 3, 5, MID).oval(3.5, y - 6, 2.5, 4, BLACK).oval(3.5, y - 6, 1.5, 3, LIGHT).oval(3.5, y - 6, 1, 2, INK).rect(2, y - 3, 3, 1, RED),
};
const each = (draw: (id: string) => Canvas): Record<string, Image> => Object.fromEntries(Object.keys(foods).map((id) => [id, draw(id).toImage()]));

export const inTrunk = { ...each((id) => foods[id](lot.trunkOpen.cut(8, 8, 8, 24), 20)), pickles: lotParts.pickles };
export const inCabinet = each((id) => foods[id](snack.cabinetOpen.cut(12, 8, 8, 16), 14));

export const fuse = lotParts.fuse;
const lamp = lot.hoodOpen.cut(8, 16, 8, 16);
lamp.oval(3.5, 9, 3, 6, BLACK).oval(3.5, 9, 2.5, 5, SILVER).oval(3.5, 9, 2, 4, CREAM).oval(3, 8, 0.5, 2, WHITE).rect(3, 4, 0.5, 10, LIGHT).rect(5, 5, 0.5, 8, LIGHT);
export const headlight = lamp.toImage();

export const reel = gateParts.reel;
const roll = gate.empty.cut(20, 0, 12, 24);
roll.oval(5, 13, 5, 10, BLACK).oval(5, 13, 4, 9, TAN).oval(5, 13, 3, 7, AMBER).oval(5, 13, 2, 5, TAN).oval(5, 13, 1, 2, BLACK).rect(9, 13, 2, 10, BLACK).rect(9, 14, 1.5, 9, YELLOW).rect(9, 16, 1.5, 1, BRICK).rect(9, 19, 1.5, 1, MAROON);
export const tickets = roll.toImage();
