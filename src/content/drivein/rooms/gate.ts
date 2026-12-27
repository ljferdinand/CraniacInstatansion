/** The front gate: 480 by 136, outdoors. */
import { Canvas } from '../../canvas.ts';
import { BLACK, BLUE, CYAN, DARK, NIGHT, RED, WHITE, YELLOW, fence, gravel, signpost, sky } from './palette.ts';

const gate = sky(new Canvas(240, 136, BLACK), 92);
fence(gate, 0, 240, 92);
gravel(gate, 92);
// The road out.
gate.rect(0, 92, 30, 44, BLACK);
for (let y = 94; y < 136; y += 12) gate.rect(12, y, 3, 7, YELLOW);
for (let k = 0; k < 44; k++) gate.rect(30, 92 + k, k >> 2, 1, BLACK);

// Pay phone.
gate.rect(43, 40, 18, 66, BLACK).rect(44, 41, 16, 8, BLUE).text(45, 42, 'CALL', WHITE).rect(45, 51, 14, 52, DARK);
gate.rect(48, 54, 9, 26, BLACK).rect(49, 55, 7, 24, CYAN).rect(50, 57, 2, 12, BLACK).rect(53, 57, 2, 2, BLACK);
for (let y = 61; y < 70; y += 3) gate.rect(53, y, 1, 1, BLACK).rect(55, y, 1, 1, BLACK);
gate.rect(50, 73, 5, 4, BLACK).line(50, 80, 47, 88, BLACK);

// Marquee.
gate.rect(78, 60, 3, 40, BLACK).rect(130, 60, 3, 40, BLACK);
gate.rect(70, 6, 72, 56, BLACK).frame(71, 7, 70, 54, YELLOW).rect(73, 10, 66, 48, WHITE);
for (let x = 71; x < 141; x += 4) gate.dot(x, 7, RED).dot(x, 60, RED);
gate.text(82, 13, 'NOW SHOWING', RED).rect(74, 21, 64, 1, BLACK).text(84, 25, 'CURSE OF', BLACK).text(76, 34, 'THE LOOSE', BLACK, 1, 1).text(114, 34, 'THREAD', BLACK);
gate.text(90, 43, 'REEL 3', RED).text(76, 51, 'KIDS 1 QUARTER', BLACK);

// Ticket booth.
gate.rect(156, 24, 52, 76, BLACK).rect(158, 34, 48, 64, RED).rect(152, 22, 60, 12, BLACK).rect(153, 24, 58, 7, YELLOW).text(168, 25, 'TICKETS', BLACK);
gate.rect(162, 40, 40, 34, BLACK).rect(164, 42, 36, 32, YELLOW).rect(158, 74, 48, 4, WHITE).rect(158, 78, 48, 1, BLACK);
for (let x = 162; x < 206; x += 6) gate.rect(x, 82, 1, 14, BLACK);
// The rules, posted.
gate.rect(212, 58, 24, 22, BLACK).rect(213, 59, 22, 20, WHITE).text(220, 61, 'NO', RED).text(214, 70, 'HONK', BLACK).rect(223, 80, 2, 20, BLACK);
gate.text(230, 70, '!', BLACK);

/** With Mr. Crumb out, the reel shows on the shelf behind him. */
const empty = gate.cut(160, 40, 44, 32);
empty.rect(4, 2, 36, 30, YELLOW).rect(4, 24, 36, 2, BLACK).rect(8, 6, 10, 8, WHITE).frame(8, 6, 10, 8, BLACK).rect(10, 9, 6, 1, RED).rect(10, 11, 4, 1, RED);
const reel = empty.cut(20, 0, 12, 24);
reel.oval(6, 13, 5, 10, BLACK).oval(6, 13, 4, 8, CYAN).oval(6, 13, 1, 2, BLACK).rect(5, 7, 2, 3, BLACK).rect(5, 17, 2, 3, BLACK).rect(2, 12, 2, 3, BLACK).rect(9, 12, 2, 3, BLACK);

signpost(gate, 217, 34, '>LOT', 40);

export const image = gate.toImage(NIGHT);
export const parts = { empty: empty.toImage(NIGHT), reel: reel.toImage(NIGHT) };
