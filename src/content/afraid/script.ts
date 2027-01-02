/** Shorthand for writing the rules of Tender Machines. */
import type { Cond, Rule, Spot, Step } from '../../format/types.ts';
import { on, pair } from '../script.ts';
import { library } from '../scripts.ts';

export { at, flag, has, lost, on, pair, state, talk, when } from '../script.ts';

/** One loves robots, one has seen the movie, and one is a robot. */
export const KIDS = ['hope', 'fear', 'pip'] as const;
export type Kid = (typeof KIDS)[number];

/** The scripts, which hold every word that is said or read. */
export const open = library('afraid', {
  kids: KIDS, others: ['pal', 'guard', 'vesper', 'worrall', 'ansel', 'juniper', 'biscuit', '$cradle', 'choir', 'planner', 'newborn'],
});

export const kid = (id: Kid, is = true): Cond => ({ kid: id, is });

/** Using an item on something or giving it: two ways to say one thing. */
export const offer = (item: string, to: string, ...steps: Step[]): Rule[] => [pair('use', item, to, ...steps), pair('give', item, to, ...steps)];
/** The same steps for several verbs, listed with spaces between them. */
export const any = (verbs: string, thing: string, ...steps: Step[]): Rule[] => verbs.split(' ').map((verb) => on(verb, thing, ...steps));

/** What a night can start with, because of how the last one ended: the verb that was left in the guest book. The page that plays the game hands it on. */
export const NOTES = ['push', 'open', 'unlock', 'turnon', 'pull', 'close', 'use', 'turnoff', 'give', 'pickup', 'thank'] as const;
export const noteLeft = (verb: string) => `left${verb[0].toUpperCase()}${verb.slice(1)}`;
export const noteFound = (verb: string) => `found${verb[0].toUpperCase()}${verb.slice(1)}`;

/** Set from the start for somebody who has seen a night through before. */
export const AGAIN = 'again';

export const CRADLE: Spot = { x: 176, y: 114, face: 'S' };
export const GUARD: Spot = { x: 344, y: 112, face: 'S' };
export const VESPER: Spot = { x: 176, y: 112, face: 'S' };
export const ANSEL: Spot = { x: 272, y: 112, face: 'S' };
export const WORRALL: Spot = { x: 236, y: 112, face: 'S' };
