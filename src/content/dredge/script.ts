/** Shorthand for writing the rules of the house on Dredge Hill. */
import type { Cond, Rule, Spot, Step } from '../../format/types.ts';
import { pair } from '../script.ts';

export { at, flag, has, lost, narrator, on, pair, says, state, talk, voiceOver, when } from '../script.ts';

/**
 * One has a merit badge for everything, one tapes everything, and one has never turned down a dare. The friend they came for is `pal`,
 * and `palIn` is the same friend, seen over half a door.
 */
export const KIDS = ['badge', 'tape', 'dare'] as const;
export type Kid = (typeof KIDS)[number];

/** What the kid being played says: one line for everybody, or one each. */
export function ego(all: string): Step;
export function ego(badge: string, tape: string, dare: string): Step;
export function ego(badge: string, tape?: string, dare?: string): Step {
  return { say: 'ego', line: tape === undefined ? badge : { badge, tape, dare: dare! } };
}
export const kid = (id: Kid, is = true): Cond => ({ kid: id, is });

/** Using an item on something or giving it: two ways to say one thing. */
export const offer = (item: string, to: string, ...steps: Step[]): Rule[] => [pair('use', item, to, ...steps), pair('give', item, to, ...steps)];

/** Where she stands, whatever room she's in. */
export const AUNT: Spot = { x: 212, y: 112, face: 'S' };
/** Behind the bottom half of the guest room door. */
export const PAL_IN: Spot = { x: 272, y: 75, face: 'S' };
export const BOSS: Spot = { x: 190, y: 106, face: 'S' };
