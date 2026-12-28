/** Shorthand for writing the Drive-In's rules. */
import type { Cond, Rule, Step } from '../../format/types.ts';
import { pair } from '../script.ts';

export { at, flag, has, lost, narrator, on, pair, says, state, talk, voiceOver, when } from '../script.ts';

export const KIDS = ['roxy', 'gus', 'dee'] as const;
export type Kid = (typeof KIDS)[number];

/** What the kid being played says: one line for everybody, or one each. */
export function ego(all: string): Step;
export function ego(roxy: string, gus: string, dee: string): Step;
export function ego(roxy: string, gus?: string, dee?: string): Step {
  return { say: 'ego', line: gus === undefined ? roxy : { roxy, gus, dee: dee! } };
}
export const kid = (id: Kid, is = true): Cond => ({ kid: id, is });

/** Using an item on something, giving it, or bribing somebody with it: three ways to say one thing. */
export const offer = (item: string, to: string, ...steps: Step[]): Rule[] =>
  [pair('use', item, to, ...steps), pair('give', item, to, ...steps), pair('bribe', to, item, ...steps)];
