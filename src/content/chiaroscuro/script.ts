/** Shorthand for writing the rules of Chiaroscuro: The Living Light. */
import type { Cond, Rule, Spot, Step } from '../../format/types.ts';
import { pair } from '../script.ts';
import { library } from '../scripts.ts';

export { at, flag, has, lost, on, pair, state, talk, when } from '../script.ts';

/**
 * Three apprentices of the Abbey of Seven Panes:
 *   prism  reads what hides inside white light
 *   chord  hears the hum inside stone, glass, and water
 *   veil   reaches calmly into shadows and mends stray threads
 */
export const KIDS = ['prism', 'chord', 'veil'] as const;
export type Kid = (typeof KIDS)[number];

/** The scripts, which hold every word that is said or read. */
export const open = library('chiaroscuro', {
  kids: KIDS,
  others: ['keeper', 'gardener', 'weaver', 'archivist', 'ringer', '$aspect', 'moth', 'choir', 'eclipse'],
});

export const kid = (id: Kid, is = true): Cond => ({ kid: id, is });

/** Using an item on something or offering it: two ways to say one thing. */
export const offer = (item: string, to: string, ...steps: Step[]): Rule[] => [pair('use', item, to, ...steps), pair('give', item, to, ...steps)];

/** Where the Keeper stands depending on the room. */
export const KEEPER_NAVE: Spot = { x: 192, y: 108, face: 'S' };
export const KEEPER_CLOISTER: Spot = { x: 164, y: 112, face: 'S' };
export const KEEPER_GARDEN: Spot = { x: 120, y: 112, face: 'E' };
/** Where the Shadow Aspect floats in the Sanctum. */
export const ASPECT: Spot = { x: 236, y: 98, face: 'W' };
