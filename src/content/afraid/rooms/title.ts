/** The title card: a very small robot, in a very large room, with the light on. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, CREAM, CYAN, DUSK, NAVY, PALE, PINK, TEAL, WHITE, YELLOW } from '../../palette.ts';
import { pip } from '../sprites.ts';
import { city } from './place.ts';

const c = city(new Canvas(160, 136, BLACK), 112, 4);
c.shade(0, 0, 160, 112, -1).ramp(0, 112, 160, 24, [NAVY, BLACK]);
// Something enormous behind the buildings, and it's only the light from one small screen.
c.blend([null, DUSK, TEAL, CYAN], (x, y) => { const d = Math.hypot((x - 122) / 30, (y - 88) / 54); return d > 1 || y > 126 ? null : 0.75 * (1 - d) ** 0.8; });
c.stamp(pip.S.stand, 117, 80).pool(124, 128, 20, 6, 1);
const shine = (y: number, h: number, from: number, colors: number[]) => c.recolor(from, new Canvas(160, h).ramp(0, 0, 160, h, colors), y);
c.text(9, 9, 'BE NOT', BLACK, 3, 4).text(8, 7, 'BE NOT', PALE, 3, 4);
shine(6, 26, PALE, [WHITE, PALE, CYAN]);
c.text(9, 41, 'AFRAID', BLACK, 5, 7).text(8, 38, 'AFRAID', AMBER, 5, 7);
shine(37, 44, AMBER, [WHITE, YELLOW, AMBER, PINK]);
c.text(9, 98, '1987 - 2026', BLACK).text(8.5, 97, '1987 - 2026', CREAM);
export const image = c.toImage();
/** Nothing at all, for on the way there. */
export const nothing = new Canvas(160, 136, BLACK).toImage();
