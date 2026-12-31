/** The harbor office: 320 by 136. Very tidy, for an office with nothing left to run. */
import { AMBER, BLACK, BLUE, CREAM, DARK, INK, LIGHT, MAROON, MID, NAVY, PALE, PINE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD } from '../../palette.ts';
import { board, door, lampAt, porthole, room } from './town.ts';

const c = room(160, [BLUE, TEAL, BLUE], [NAVY, BLUE], [DARK, MID, DARK]);
door(c, 4, 104, [NAVY, BLUE], 'OUT');
// The harbor book, on its stand.
c.rect(38, 74, 3, 32, BLACK).rect(38.5, 74, 1.5, 31, WOOD).rect(33, 104, 13, 3, BLACK).rect(29, 62, 21, 13, BLACK).rect(30, 63, 9, 10, CREAM).rect(40, 63, 9, 10, CREAM).rect(39, 62, 1, 13, MAROON);
for (let y = 65; y < 72; y += 2) c.rect(31, y, 7, 1, MID).rect(41, y, 7 - (y % 4), 1, MID);
c.line(47, 62, 52, 52, WHITE);
// The tide table. Every number on it has been crossed out in red.
board(c, 52, 8, 32, 46).text(60, 11, 'TIDES', NAVY);
for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) c.rect(55 + i * 7, 20 + r * 6, 5, 3, r === 4 ? RED : MID);
c.line(54, 20, 82, 48, RED);
// The rack, behind the desk.
c.rect(118, 14, 24, 40, BLACK).rect(119, 15, 22, 38, WOOD).bevel(119, 15, 22, 38).text(120, 17, 'NOT 4', BLACK).text(122, 24, 'YOU', CREAM);
porthole(c, 102, 24, 13);
// The desk.
c.rect(88, 70, 40, 34, BLACK).ramp(89, 76, 38, 27, [WOOD, UMBER]).rect(87, 69, 42, 7, BLACK).rect(87.5, 70, 41, 5, TAN).rect(87.5, 70, 41, 1, CREAM);
for (const x of [91, 113]) for (const y of [80, 91]) c.rect(x, y, 12, 9, BLACK).rect(x + 0.5, y + 1, 11, 7, WOOD).bevel(x + 0.5, y + 1, 11, 7).rect(x + 5, y + 4, 2, 1, AMBER);
c.rect(90, 63, 9, 6, BLACK).rect(90.5, 64, 8, 4, RED).rect(92, 60, 5, 3, BLACK).rect(118, 62, 8, 7, BLACK).rect(118.5, 63, 7, 5, WHITE).rect(119, 60, 6, 3, PALE);
// A cabinet for lost things, which is most of them now.
c.rect(134, 56, 24, 48, BLACK).ramp(134.5, 57, 23, 46, [PINE, INK]).bevel(134.5, 57, 23, 46);
for (const y of [60, 75, 90]) c.rect(136, y, 20, 12, BLACK).rect(136.5, y + 1, 19, 10, LIGHT).bevel(136.5, y + 1, 19, 10).rect(143, y + 3, 6, 3, CREAM).rect(144, y + 8, 4, 1, BLACK);
c.text(138, 49, 'LOST', SILVER);
lampAt(c, 108, 4);
/** With nobody in front of it. */
const rack = c.cut(116, 8, 28, 48);
rack.rect(13, 24, 2, 1, BLACK).rect(14, 24, 0.5, 3, SILVER);
export const image = c.toImage();
export const canvases = { rack };
export const parts = { rack: rack.toImage() };
