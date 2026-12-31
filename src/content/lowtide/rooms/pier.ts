/** The pier: 480 by 136. The planks are for standing on, and there is nothing under them any more. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, INK, LIGHT, MAROON, MID, NAVY, PALE, PINE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW, shadow, signpost,
} from '../../palette.ts';
import { board, flats, haze, moon, planks, siding, stranded } from './town.ts';

/** Where the mud, or the sea, is seen from the pier. */
const [HORIZON, DECK] = [62, 100];

const far = haze(new Canvas(240, 136, BLACK), HORIZON);
moon(far, 160, 28);
// The point, with the lighthouse on it.
for (let x = 186; x < 240; x += 0.5) far.rect(x, HORIZON + 2 - Math.round(12 * Math.sin(Math.min(1, (x - 186) / 40) * 1.5) + Math.sin(x)), 0.5, 26, BLACK);
for (let k = 0; k < 40; k++) far.rect(214 - k * 0.06, 14 + k, 6 + k * 0.12, 1, BLACK).rect(214.5 - k * 0.06, 14 + k, 5 + k * 0.12, 1, (k >> 3) % 2 ? RED : SILVER).shade(218, 14 + k, 1.5, 1, -1);
far.rect(212.5, 12, 9, 2, BLACK).rect(214, 4, 6, 8, BLACK).rect(214.5, 5, 5, 6, INK).rect(213.5, 2, 7, 2, MAROON).rect(216.5, 0, 1, 2, BLACK);
const bare = far.cut(0, 0, 240, 136);
flats(bare, HORIZON, DECK - HORIZON);
stranded(bare, 12, 74, 0.9, MAROON);
stranded(bare, 146, 80, 1.2, BLUE);
stranded(bare, 100, 68, 0.5, BRICK);
stranded(bare, 190, 70, 0.5, TEAL);
for (const [x, y] of [[64, 78], [128, 90], [180, 86]]) bare.rect(x, y, 1, 7, BLACK).rect(x - 1.5, y + 5, 4, 2, BLACK).rect(x - 1, y + 1, 3, 1, BLACK);

/** The ferry, seen past the end of the pier once there is something for it to float on. */
const ferry = (c: Canvas, x: number, y: number): Canvas => {
  for (let j = 0; j < 16; j++) c.rect(x + j * 0.5, y + j, 62 - j, 1, j < 1 ? BLACK : j < 6 ? WHITE : j < 8 ? RED : NAVY);
  c.rect(x + 12, y - 14, 36, 14, BLACK).rect(x + 12.5, y - 13, 35, 13, CREAM).rect(x + 28, y - 26, 6, 12, BLACK).rect(x + 28.5, y - 25, 5, 11, RED).rect(x + 28.5, y - 23, 5, 3, WHITE);
  for (let i = 0; i < 6; i++) c.rect(x + 15 + i * 5.4, y - 10, 3, 5, BLACK).rect(x + 15.5 + i * 5.4, y - 9, 2, 3, YELLOW);
  return c;
};
/** Everything standing on the pier. The view behind it is only drawn once per tide. */
const furnish = (c: Canvas): Canvas => {
  planks(c, DECK);
  c.rect(0, DECK - 1, 240, 1, BLACK);
  for (let x = 4; x < 240; x += 26) if (x < 140 || x > 170) c.rect(x, 82, 2.5, 20, BLACK).rect(x + 0.5, 83, 1.5, 18, WOOD).speck(x + 0.5, 83, TAN);
  for (const [a, b] of [[0, 143], [168, 240]]) c.rect(a, 86, b - a, 3, BLACK).rect(a, 87, b - a, 1, WOOD);
  // The town sign.
  for (const x of [19, 48]) c.rect(x, 80, 2, 28, BLACK).rect(x + 0.5, 80, 0.5, 27, WOOD);
  board(c, 15, 42, 38, 42, PALE).rect(17, 45, 34, 36, CREAM).text(25, 47, 'SLACK', NAVY).text(23, 55, 'HARBOR', NAVY).rect(19, 64, 30, 1, TEAL).text(21, 68, 'POP 212', MAROON);
  // The harbor bell, on a post, with a plaque.
  c.rect(63, 22, 2, 82, BLACK).rect(63.5, 22, 1, 81, WOOD).rect(63, 22, 14, 3, BLACK).rect(64, 23, 12, 1, WOOD).line(65, 34, 72, 25, BLACK);
  c.rect(70.5, 25, 2, 4, BLACK).oval(71, 32, 3, 5, BLACK).rect(66.5, 33, 10, 8, BLACK).oval(71, 32, 2.5, 4, AMBER).rect(67, 33, 9, 6, AMBER).rect(67, 33, 1.5, 5, CREAM).rect(65.5, 39, 12, 3, BLACK).rect(66, 40, 11, 1, YELLOW).oval(71, 43, 1, 2, INK).rect(71, 45, 0.5, 34, CREAM).rect(70.5, 78, 1.5, 4, RED);
  board(c, 58, 58, 12, 18, AMBER);
  for (let y = 61; y < 73; y += 3) c.rect(60, y, 8, 1, WOOD);
  // Complaints go in here. They have not come out.
  c.rect(80, 74, 4, 32, BLACK).rect(80.5, 74, 2, 31, WOOD);
  board(c, 76, 56, 12, 24, RED).rect(78, 62, 8, 2, BLACK).text(78, 68, 'OH', CREAM).shade(76.5, 76, 11, 3, -1);
  // The ticket booth.
  siding(c, 92, 26, 36, 80, [TEAL, PALE, TEAL]);
  for (let k = 0; k < 10; k++) c.rect(90 - k * 0.2, 16 + k, 40 + k * 0.4, 1, k === 9 ? BLACK : k % 4 === 3 ? MAROON : RED);
  c.rect(98, 36, 24, 34, BLACK).ramp(99, 37, 22, 33, [AMBER, CREAM, AMBER]).rect(96, 70, 28, 4, BLACK).rect(96, 71, 28, 2, WOOD).rect(96, 71, 28, 1, TAN).text(98, 28, 'FERRY', CREAM);
  board(c, 99, 79, 22, 19).text(101, 82, 'NEXT', BLACK).text(101, 89, 'SOON', RED);
  // A spare hat, on its own hook.
  c.rect(124, 44, 1, 2, SILVER);
  // The flagpole.
  c.rect(135, 0, 1.5, 106, BLACK).rect(135.5, 0, 0.5, 106, SILVER).rect(133, 104, 6, 4, BLACK);
  // Down the ladder, once somebody unlocks it.
  c.rect(144, 66, 25, 38, BLACK).rect(145, 67, 23, 2, SILVER).rect(145, 101, 23, 2, MID);
  for (let x = 145; x < 168; x += 3) c.rect(x, 68, 1, 34, LIGHT).rect(x + 0.5, 68, 0.5, 34, MID);
  board(c, 148, 74, 17, 16).text(149, 76, 'WET', RED).text(149, 83, 'MUD', RED);
  c.rect(165, 80, 4, 8, BLACK).rect(165.5, 82, 3, 5, AMBER);
  // A piling, with a nest on it.
  c.rect(174, 66, 9, 42, BLACK).ramp(174.5, 66, 8, 41, [WOOD, UMBER, BLACK]).rect(174.5, 74, 8, 1, BLACK).rect(174.5, 90, 8, 1, BLACK);
  c.rect(171, 62, 15, 5, BLACK).rect(171.5, 63, 14, 3, WOOD).grain(171, 62, 15, 5, 2, 1).rect(169.5, 63, 3, 1, TAN).rect(184, 64, 3, 1, TAN);
  // A lobster pot.
  c.rect(189, 84, 20, 22, BLACK).rect(190, 85, 18, 20, INK);
  for (let x = 190; x < 208; x += 3) c.rect(x, 85, 0.5, 20, AMBER);
  for (let y = 88; y < 104; y += 4) c.rect(190, y, 18, 1, WOOD);
  c.rect(189, 84, 20, 2, WOOD).rect(189, 103, 20, 2, WOOD).line(199, 84, 206, 74, TAN).line(206, 74, 214, 100, TAN);
  signpost(c, 215, 74, 'LIGHT', 106);
  signpost(c, 1, 84, 'TOWN', 110);
  shadow(c, 34, 107, 22).shade(92, 105, 36, 4, -1);
  return c;
};
export const canvas = furnish(bare.cut(0, 0, 240, 136));
export const image = canvas.toImage();

/** The sea, coming back a little at a time. The last one has a ferry in it. */
const water = (level: number): Canvas => {
  const c = level < DECK - HORIZON ? bare.cut(0, 0, 240, 136) : far.cut(0, 0, 240, 136);
  c.ramp(0, HORIZON, 240, level, [PALE, TEAL, BLUE, NAVY]);
  for (let y = HORIZON + 1; y < HORIZON + level; y += 2) for (let x = (y * 31) % 13; x < 240; x += 9 + (y % 5) * 3) c.rect(x, y, 1 + (y - HORIZON) / 8, 1, y % 3 ? CYAN : PALE);
  for (let y = HORIZON; y < HORIZON + level; y += 2) c.rect(157 + ((y * 5) % 4), y, 5 + (y % 3), 1, CREAM);
  return level < DECK - HORIZON ? c.rect(0, HORIZON + level, 240, 1, WHITE) : ferry(c, 176, 84);
};
export const tides = [8, 20, DECK - HORIZON].map((l) => furnish(water(l)).cut(0, 32, 240, 72));

const flying = canvas.cut(132, 0, 20, 40);
flying.rect(4.5, 4, 14, 17, BLACK).rect(5, 5, 13, 15, YELLOW).rect(5, 12, 13, 8, NAVY).rect(9, 8, 5, 7, BLACK).rect(10, 9, 3, 5, WHITE);
const hat = canvas.cut(120, 40, 12, 16);
hat.rect(2, 7, 9, 3, BLACK).rect(3, 1, 7, 6, BLACK).rect(3.5, 2, 6, 5, WHITE).rect(3, 7, 7, 1, NAVY).rect(6, 5, 1, 2, AMBER);
const open = canvas.cut(144, 64, 28, 40);
open.rect(1, 3, 23, 35, BLACK).ramp(1.5, 4, 22, 33, [PINE, INK, BLACK]).rect(6, 0, 1.5, 38, SILVER).rect(17, 0, 1.5, 38, SILVER);
for (let y = 4; y < 38; y += 6) open.rect(6, y, 12, 2, BLACK).rect(6.5, y, 11, 1, LIGHT);
export const parts = { flag: flying.toImage(), hat: hat.toImage(), gateOpen: open.toImage(), tides: tides.map((t) => t.toImage()) };
