/** The front gate: 480 by 136, outdoors. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, INK, LIGHT, MAROON, MID, PALE, PINK, RED, SILVER, WHITE, YELLOW, fence, gravel, shadow,
  signpost, sky,
} from './palette.ts';

const gate = sky(new Canvas(240, 136, BLACK), 92);
fence(gate, 0, 240, 92);
gravel(gate, 92);
// The road out.
gate.ramp(0, 92, 30, 44, [BLACK, INK]);
for (let y = 94; y < 136; y += 12) gate.rect(12, y, 3, 7, AMBER).rect(12, y, 3, 1, YELLOW);
for (let k = 0; k < 44; k++) gate.rect(30, 92 + k, k / 4, 1, INK);
shadow(gate, 53, 106, 14);

// Pay phone.
gate.rect(43, 40, 18, 66, BLACK).rect(44, 41, 16, 8, BLUE).text(45, 42, 'CALL', WHITE).rect(45, 51, 14, 52, DARK).rect(45, 51, 1, 52, MID).rect(58, 51, 1, 52, INK).ramp(46, 51, 12, 10, [PALE, DARK]);
gate.rect(48, 54, 9, 26, BLACK).rect(49, 55, 7, 24, CYAN).bevel(49, 55, 7, 24).rect(50, 57, 2, 12, BLACK).rect(53, 57, 2, 2, BLACK);
for (let y = 61; y < 70; y += 3) gate.rect(53, y, 1, 1, BLACK).rect(55, y, 1, 1, BLACK);
gate.rect(50, 73, 5, 4, BLACK).line(50, 80, 47, 88, BLACK);

// Marquee.
gate.rect(78, 60, 3, 40, BLACK).rect(130, 60, 3, 40, BLACK);
gate.rect(70, 6, 72, 56, BLACK).frame(71, 7, 70, 54, YELLOW).ramp(73, 10, 66, 48, [WHITE, CREAM, CREAM, YELLOW]);
for (let y = 22; y < 58; y += 9) gate.shade(73, y, 66, 1, -1);
for (let x = 71; x < 141; x += 4) gate.dot(x, 7, x % 8 === 3 ? WHITE : PINK).dot(x, 60, x % 8 === 3 ? PINK : WHITE);
gate.text(82, 13, 'NOW SHOWING', RED).rect(74, 21, 64, 1, BLACK).text(84, 25, 'CURSE OF', BLACK).text(76, 34, 'THE LOOSE', BLACK, 1, 1).text(114, 34, 'THREAD', BLACK);
gate.text(90, 43, 'REEL 3', RED).text(76, 51, 'KIDS 1 QUARTER', BLACK);

// Ticket booth.
gate.rect(156, 24, 52, 76, BLACK).ramp(158, 34, 48, 64, [MAROON, RED, RED, RED]).rect(152, 22, 60, 12, BLACK).ramp(153, 24, 58, 8, [CREAM, YELLOW, AMBER]).text(168, 25, 'TICKETS', BLACK);
gate.rect(162, 40, 40, 34, BLACK).ramp(164, 42, 36, 32, [CREAM, YELLOW, YELLOW, AMBER]).rect(158, 74, 48, 4, SILVER).rect(158, 76, 48, 2, LIGHT).rect(158, 78, 48, 1, BLACK);
for (let x = 162; x < 206; x += 6) gate.rect(x, 82, 1, 14, MAROON).rect(x + 1, 82, 0.5, 14, BRICK);
gate.pool(182, 100, 34, 10, 1);
// The rules, posted.
gate.rect(212, 58, 24, 22, BLACK).rect(213, 59, 22, 20, WHITE).rect(213, 78, 22, 1, LIGHT).rect(234.5, 59, 0.5, 20, LIGHT).text(220, 61, 'NO', RED).text(214, 70, 'HONK', BLACK).rect(223, 80, 2, 20, BLACK);
gate.text(230, 70, '!', BLACK);

/** With Mr. Crumb out, the reel shows on the shelf behind him. */
const empty = gate.cut(160, 40, 44, 32);
empty.ramp(4, 2, 36, 30, [CREAM, YELLOW, YELLOW, AMBER]).rect(4, 24, 36, 2, BLACK).rect(8, 6, 10, 8, WHITE).frame(8, 6, 10, 8, BLACK).rect(10, 9, 6, 1, RED).rect(10, 11, 4, 1, RED);
const reel = empty.cut(20, 0, 12, 24);
reel.oval(6, 13, 5, 10, BLACK).oval(6, 13, 4, 8, CYAN).oval(5.5, 12, 3, 6, PALE).oval(6, 13, 2, 5, CYAN).oval(6, 13, 1, 2, BLACK).rect(5, 7, 2, 3, BLACK).rect(5, 17, 2, 3, BLACK).rect(2, 12, 2, 3, BLACK).rect(9, 12, 2, 3, BLACK);

signpost(gate, 217, 34, '>LOT', 40);

export const image = gate.toImage();
/** For drawing something else on them. */
export const canvases = { empty };
export const parts = { empty: empty.toImage(), reel: reel.toImage() };
