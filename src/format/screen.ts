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
export const VERB_NAME_MAX = 8;
/** Scroll arrows sit between the columns, one per row, when a kid carries more than fits. */
export const INV_ARROW_X = 152;

/**
 * The C64 as people remember it. The first 16 are the real thing, by VICE's "Pepto" measurements.
 * The next 16 sit between them: night blues, warm skin, deep wood. No C64 ever had those.
 * The last four are for the cast: a true red and its shadow, hair-dye pink, and tan.
 */
export const PALETTE: [number, number, number][] = [
  [0x00, 0x00, 0x00], [0xff, 0xff, 0xff], [0x68, 0x37, 0x2b], [0x70, 0xa4, 0xb2],
  [0x6f, 0x3d, 0x86], [0x58, 0x8d, 0x43], [0x35, 0x28, 0x79], [0xb8, 0xc7, 0x6f],
  [0x6f, 0x4f, 0x25], [0x43, 0x39, 0x00], [0x9a, 0x67, 0x59], [0x44, 0x44, 0x44],
  [0x6c, 0x6c, 0x6c], [0x9a, 0xd2, 0x84], [0x6c, 0x5e, 0xb5], [0x95, 0x95, 0x95],
  [0x0c, 0x0a, 0x22], [0x20, 0x1a, 0x4e], [0x4a, 0x34, 0x72], [0x3c, 0x1a, 0x18],
  [0x8e, 0x52, 0x3e], [0xd6, 0xa4, 0x4c], [0xf0, 0xe2, 0xaa], [0x22, 0x3a, 0x1e],
  [0x3e, 0x64, 0x32], [0x34, 0x58, 0x68], [0xa4, 0xd0, 0xd8], [0x22, 0x22, 0x28],
  [0xc8, 0x90, 0x78], [0x2c, 0x22, 0x12], [0x68, 0x54, 0x28], [0xce, 0xce, 0xd2],
  [0xb0, 0x44, 0x3c], [0xc8, 0x70, 0x8c], [0xb2, 0x7c, 0x4c], [0x74, 0x2a, 0x2c],
];

/** Pictures spell colors as one character each: 0 to 9, then a to z. */
export const colorCode = (c: number): string => c.toString(PALETTE.length);
export const colorOf = (code: string): number => parseInt(code, PALETTE.length);

export const COLOR = { sentence: 10, verb: 5, hot: 7, inventory: 3, narrator: 1 };

/** Sixtieths of a second per game frame. */
export const TICKS_PER_FRAME = 4;
export const WALK_SPEED = { x: 6, y: 3 };
/** How long speech stays up: a fixed time plus this much per character, in sixtieths. */
export const TALK_BASE = 60;
export const TALK_PER_CHAR = 3;

/** Actor pictures are this wide, centered on the actor's position. A stride or a swinging arm may take a wider one. */
export const ACTOR_W = 24;
export const ACTOR_W_MAX = 40;
/** How far apart two kids stand when one hands something over. */
export const KID_GAP = 28;
/** Kids coming through the same door stop this far apart, so nobody ends up hidden behind a friend. */
export const KID_SPREAD = 14;
