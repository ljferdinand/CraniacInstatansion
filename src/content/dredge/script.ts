/** Shorthand for writing the rules of the house on Dredge Hill. */
import type { Cond, Rule, Spot, Step } from '../../format/types.ts';
import { pair } from '../script.ts';
import { library } from '../scripts.ts';

export { at, flag, has, lost, on, pair, state, talk, when } from '../script.ts';

/**
 * One has a merit badge for everything, one tapes everything, and one has never turned down a dare. The friend they came for is `pal`,
 * and `palIn` is the same friend, seen over half a door.
 */
export const KIDS = ['badge', 'tape', 'dare'] as const;
export type Kid = (typeof KIDS)[number];

/** The scripts, which hold every word that is said or read. */
export const open = library('dredge', { kids: KIDS, others: ['pal', 'palIn', 'aunt', 'uncle', 'wick', 'lodger', 'portrait', 'sly', '$boss', 'ham', 'machine', 'chess'] });

export const kid = (id: Kid, is = true): Cond => ({ kid: id, is });

/** Using an item on something or giving it: two ways to say one thing. */
export const offer = (item: string, to: string, ...steps: Step[]): Rule[] => [pair('use', item, to, ...steps), pair('give', item, to, ...steps)];

/** Where she stands, whatever room she's in. */
export const AUNT: Spot = { x: 212, y: 112, face: 'S' };
/** Behind the bottom half of the guest room door. */
export const PAL_IN: Spot = { x: 272, y: 75, face: 'S' };
export const BOSS: Spot = { x: 190, y: 106, face: 'S' };
