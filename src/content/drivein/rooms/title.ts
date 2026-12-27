/** The title card. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BRICK, CREAM, CYAN, DARK, INK, MAROON, MID, PALE, PINK, RED, WHITE, YELLOW, sky } from '../../palette.ts';

const title = sky(new Canvas(160, 136, BLACK), 116);
title.ramp(0, 112, 160, 24, [BLACK, INK, DARK]);
for (let x = 0; x < 160; x++) title.rect(x, 104 + Math.round(4 * Math.sin(x / 5) + 3 * Math.sin(x / 2.3)), 1, 10, BLACK);
/** Run a gradient through lettering of one color. */
const shine = (y: number, h: number, from: number, colors: number[]) => {
  const bands = new Canvas(160, h).ramp(0, 0, 160, h, colors);
  title.recolor(from, bands, y);
};
title.text(13, 9, 'DRIVE-IN', DARK, 4, 5).text(12, 6, 'DRIVE-IN', YELLOW, 4, 5);
shine(5, 32, YELLOW, [CREAM, YELLOW, YELLOW, AMBER]);
title.text(57, 42, 'OF THE', WHITE, 2, 2);
title.text(18, 61, 'DAMNED', BLACK, 5, 6).text(17, 58, 'DAMNED', RED, 5, 6);
shine(57, 38, RED, [PINK, BRICK, RED, RED, MAROON]);
// Two rows of cars, waiting.
for (const x of [10, 44, 78, 112]) title.ramp(x, 116, 26, 9, [MID, DARK, INK]).rect(x + 5, 109, 15, 8, DARK).rect(x + 5, 109, 15, 1, MID).ramp(x + 7, 111, 5, 5, [PALE, CYAN]).ramp(x + 13, 111, 5, 5, [PALE, CYAN]).rect(x + 24, 118, 2, 2, PINK).pool(x + 26, 119, 5, 8, 1).oval(x + 6, 125, 2, 4, BLACK).oval(x + 6, 125, 1, 2, MID).oval(x + 20, 125, 2, 4, BLACK).oval(x + 20, 125, 1, 2, MID);

export const image = title.toImage();
