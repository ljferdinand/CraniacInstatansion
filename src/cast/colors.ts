/** What the cast's color names mean: [color, shadow], as numbers in the game's palette. */
export type Pair = readonly [number, number];

export const COLORS = {
  // Black can't get darker, so its "shadow" is a shine instead.
  black: [27, 11],
  ink: [27, 0],
  white: [1, 31],
  chalk: [31, 15],
  gray: [15, 12],
  slate: [12, 11],
  bone: [22, 21],
  red: [32, 35],
  pink: [33, 32],
  orange: [34, 20],
  bun: [34, 20],
  chestnut: [20, 2],
  brown: [8, 29],
  gold: [21, 8],
  blond: [21, 8],
  yellow: [7, 21],
  khaki: [30, 9],
  green: [5, 24],
  cyan: [3, 25],
  blue: [6, 17],
  lilac: [14, 6],
  purple: [4, 18],
} as const satisfies Record<string, Pair>;
export type ColorName = keyof typeof COLORS;

export const SKIN = {
  pale: [28, 10],
  peach: [10, 20],
  tan: [34, 20],
  brown: [20, 2],
  deep: [2, 19],
} as const satisfies Record<string, Pair>;
export type SkinTone = keyof typeof SKIN;
export const skins = Object.keys(SKIN) as SkinTone[];
/** Lips, a little rosier than the skin around them. */
export const LIPS: Record<SkinTone, number> = { pale: 33, peach: 2, tan: 2, brown: 35, deep: 35 };

/** Inks that mean the same thing in every part. */
export const SHARED: Record<string, Pair> = { k: [0, 0], w: COLORS.white, r: COLORS.red, g: COLORS.gray, y: COLORS.gold };
