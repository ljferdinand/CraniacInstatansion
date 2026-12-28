/** Shorthand for writing the Drive-In's rules. */
import type { Cond, Rule, Step } from '../../format/types.ts';
import { pair } from '../script.ts';
import { library } from '../scripts.ts';

export { at, flag, has, lost, on, pair, state, talk, when } from '../script.ts';

export const KIDS = ['roxy', 'gus', 'dee'] as const;
export type Kid = (typeof KIDS)[number];

/** The scripts, which hold every word that is said or read. */
export const open = library('drivein', { kids: KIDS, others: ['mummy', 'pell', 'crumbOut', 'crumb', 'clerk', 'stallMan', 'filmMummy'] });

export const kid = (id: Kid, is = true): Cond => ({ kid: id, is });

/** Using an item on something, giving it, or bribing somebody with it: three ways to say one thing. */
export const offer = (item: string, to: string, ...steps: Step[]): Rule[] =>
  [pair('use', item, to, ...steps), pair('give', item, to, ...steps), pair('bribe', to, item, ...steps)];
