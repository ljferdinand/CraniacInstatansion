/** The title card: one light on, a very long way from the next one. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, NAVY, ORANGE, PALE, RED, TEAL, WHITE } from '../../palette.ts';
import { base, night, snow, thePole } from './base.ts';

const c = night(new Canvas(160, 136, BLACK), 92);
snow(c, 92);
base(c, 112, 104, 0.9);
c.pool(116, 96, 40, 18, 1);
thePole(c, 32, 88, 124, 3);
// Eleven people went in. That's twelve sets of footprints.
for (let i = 0; i < 14; i++) c.oval(150 - i * 3.2 - (i * i) * 0.09, 134 - i * 2, 1.5 - i * 0.07, 1, BLUE);
const shine = (y: number, h: number, from: number, colors: number[]) => c.recolor(from, new Canvas(160, h).ramp(0, 0, 160, h, colors), y);
c.text(12, 13, 'STATION', BLACK, 5, 5).text(11, 10, 'STATION', CYAN, 5, 5);
shine(9, 32, CYAN, [WHITE, CYAN, PALE, TEAL]);
c.text(44, 48, 'ZERO', BLACK, 5, 6).text(43, 45, 'ZERO', ORANGE, 5, 6);
shine(44, 38, ORANGE, [CREAM, AMBER, ORANGE, RED, NAVY]);
export const image = c.toImage();
