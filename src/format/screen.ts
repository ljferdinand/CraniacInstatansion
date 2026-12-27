/** Screen layout, colors and timing. Both players use these numbers so they stay in step. */

export const SCREEN_W = 320;
export const SCREEN_H = 200;
/** Two lines of speech above the room. */
export const ROOM_TOP = 16;
export const ROOM_H = 136;
export const TEXT_COLS = 40;
export const TEXT_LINES = 2;

export const SENTENCE_Y = 152;
export const VERB_Y = 160;
export const VERB_COLS = 5;
export const VERB_COL_W = 64;
export const VERB_ROWS = 3;
export const INV_Y = 184;
export const INV_COLS = 2;
export const INV_SLOTS = 4;
export const INV_COL_W = 168;
export const INV_NAME_MAX = 18;
/** Scroll arrows sit between the columns, one per row, when a kid carries more than fits. */
export const INV_ARROW_X = 152;

/** VICE's "Pepto" measurements of the C64 palette. */
export const PALETTE: [number, number, number][] = [
  [0x00, 0x00, 0x00], [0xff, 0xff, 0xff], [0x68, 0x37, 0x2b], [0x70, 0xa4, 0xb2],
  [0x6f, 0x3d, 0x86], [0x58, 0x8d, 0x43], [0x35, 0x28, 0x79], [0xb8, 0xc7, 0x6f],
  [0x6f, 0x4f, 0x25], [0x43, 0x39, 0x00], [0x9a, 0x67, 0x59], [0x44, 0x44, 0x44],
  [0x6c, 0x6c, 0x6c], [0x9a, 0xd2, 0x84], [0x6c, 0x5e, 0xb5], [0x95, 0x95, 0x95],
];

export const COLOR = { sentence: 10, verb: 5, hot: 7, inventory: 3, narrator: 1 };

/** Sixtieths of a second per game frame. */
export const TICKS_PER_FRAME = 4;
export const WALK_SPEED = { x: 6, y: 3 };
/** How long speech stays up: a fixed time plus this much per character, in sixtieths. */
export const TALK_BASE = 60;
export const TALK_PER_CHAR = 3;

/** Actor pictures are this many double-wide pixels across, centered on the actor's position. */
export const ACTOR_COLS = 12;
/** How far apart two kids stand when one hands something over. */
export const KID_GAP = 28;
/** Kids coming through the same door stop this far apart, so nobody ends up hidden behind a friend. */
export const KID_SPREAD = 14;
