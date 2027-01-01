/** Shorthand for writing the rules of Station Zero. */
import type { Cond, Rule, Spot, Step } from '../../format/types.ts';
import { on, pair } from '../script.ts';
import { library } from '../scripts.ts';

export { at, flag, has, lost, on, pair, state, talk, when } from '../script.ts';

/** One suspects everybody, one has a record for everything, and one has a grandmother for everything else. */
export const KIDS = ['clue', 'record', 'nana'] as const;
export type Kid = (typeof KIDS)[number];

/** The six who are awake. One of them is one too many. */
export const CREW = ['auger', 'cookie', 'bly', 'vesper', 'sparks', 'gasket'] as const;
export type Crew = (typeof CREW)[number];

/** The scripts, which hold every word that is said or read. */
export const open = library('station', { kids: KIDS, others: [...CREW, 'admiral', '$extra'] });

export const kid = (id: Kid, is = true): Cond => ({ kid: id, is });

/** Using an item on something or giving it: two ways to say one thing. */
export const offer = (item: string, to: string, ...steps: Step[]): Rule[] => [pair('use', item, to, ...steps), pair('give', item, to, ...steps)];
/** The same steps for several verbs, listed with spaces between them. */
export const any = (verbs: string, thing: string, ...steps: Step[]): Rule[] => verbs.split(' ').map((verb) => on(verb, thing, ...steps));

/** Everybody's own spot, and the gaps between those are where a kid stands. They fit both the rooms where people work and the line in the mess hall. */
export const SPOTS: Record<Crew, Spot> = {
  auger: { x: 104, y: 112, face: 'S' }, cookie: { x: 152, y: 112, face: 'S' }, bly: { x: 200, y: 112, face: 'S' },
  vesper: { x: 248, y: 112, face: 'S' }, sparks: { x: 296, y: 112, face: 'S' }, gasket: { x: 344, y: 112, face: 'S' },
};
