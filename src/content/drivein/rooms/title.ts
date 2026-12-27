/** The title card. */
import { Canvas } from '../../canvas.ts';
import { BLACK, BLUE, CYAN, DARK, NIGHT, RED, WHITE, YELLOW, sky } from './palette.ts';

const title = sky(new Canvas(160, 136, BLACK), 116);
title.rect(0, 112, 160, 24, BLACK);
for (let x = 0; x < 160; x++) title.rect(x, 104 + Math.round(4 * Math.sin(x / 5) + 3 * Math.sin(x / 2.3)), 1, 10, BLACK);
title.text(13, 9, 'DRIVE-IN', DARK, 4, 5).text(12, 6, 'DRIVE-IN', YELLOW, 4, 5);
title.text(57, 42, 'OF THE', WHITE, 2, 2);
title.text(18, 61, 'DAMNED', BLACK, 5, 6).text(17, 58, 'DAMNED', RED, 5, 6);
// Two rows of cars, waiting.
for (const x of [10, 44, 78, 112]) title.rect(x, 116, 26, 9, DARK).rect(x + 5, 109, 15, 8, DARK).rect(x + 7, 111, 5, 5, CYAN).rect(x + 13, 111, 5, 5, CYAN).rect(x + 24, 118, 2, 2, RED).oval(x + 6, 125, 2, 4, BLUE).oval(x + 20, 125, 2, 4, BLUE);

export const image = title.toImage(NIGHT);
