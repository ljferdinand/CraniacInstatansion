/** Shorthand for writing the rules of Slack Harbor. */
import type { Cond, Rule, Spot, Step } from '../../format/types.ts';
import { on, pair } from '../script.ts';
import { library } from '../scripts.ts';

export { at, flag, has, lost, on, pair, state, talk, when } from '../script.ts';

/** One is sure that there's a normal explanation, one is friends with everything in a shell, and one has never paid full price. */
export const KIDS = ['doubt', 'shell', 'deal'] as const;
export type Kid = (typeof KIDS)[number];

/** The scripts, which hold every word that is said or read. */
export const open = library('lowtide', {
  kids: KIDS, others: ['captain', 'pym', 'dot', 'tidewell', 'wren', 'gull', 'diver', '$thief', 'clerk', 'octopus', 'crab', '$under', 'mayor', 'ship', 'egg'],
});

export const kid = (id: Kid, is = true): Cond => ({ kid: id, is });

/** Using an item on something or giving it: two ways to say one thing. */
export const offer = (item: string, to: string, ...steps: Step[]): Rule[] => [pair('use', item, to, ...steps), pair('give', item, to, ...steps)];
/** The same steps for several verbs, listed with spaces between them. */
export const any = (verbs: string, thing: string, ...steps: Step[]): Rule[] => verbs.split(' ').map((verb) => on(verb, thing, ...steps));

/** Behind nothing in particular, and in front of whatever he'd rather nobody saw. */
export const PYM: Spot = { x: 236, y: 112, face: 'S' };
export const THIEF: Spot = { x: 272, y: 112, face: 'S' };
export const UNDER: Spot = { x: 412, y: 108, face: 'S' };
