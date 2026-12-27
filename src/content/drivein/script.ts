/** Shorthand for writing rules. */
import type { Cond, Rule, Step } from '../../format/types.ts';

export const KIDS = ['roxy', 'gus', 'dee'] as const;
export type Kid = (typeof KIDS)[number];

/** What the kid being played says: one line for everybody, or one each. */
export function ego(all: string): Step;
export function ego(roxy: string, gus: string, dee: string): Step;
export function ego(roxy: string, gus?: string, dee?: string): Step {
  return { say: 'ego', line: gus === undefined ? roxy : { roxy, gus, dee: dee! } };
}
export const says = (who: string, line: string): Step => ({ say: who, line });
export const narrator = (line: string): Step => says('narrator', line);
/** Something put together from the pieces in catalog/dialog.ts. */
export const talk = (id: string, who = 'ego'): Step => ({ talk: id, who });

export const flag = (id: string, is = true): Cond => ({ flag: id, is });
export const state = (id: string, is: number): Cond => ({ state: id, is });
export const kid = (id: Kid, is = true): Cond => ({ kid: id, is });
export const at = (actor: string, room: string, is = true): Cond => ({ actor, in: room, is });
export const has = (id: string, is = true): Cond => ({ has: id, is });

/** The flag for a kid who is gone for good, when the night has a way to take one. */
export const lost = (k: Kid): string => `lost${k[0].toUpperCase()}${k.slice(1)}`;

/** A rule for a verb and one thing. */
export const on = (verb: string, a: string, ...steps: Step[]): Rule => ({ verb, a, do: steps });
/** The same, but only sometimes. */
export const when = (conds: Cond[], rule: Rule): Rule => ({ ...rule, when: conds });
/** A rule for a verb and two things. */
export const pair = (verb: string, a: string, b: string, ...steps: Step[]): Rule => ({ verb, a, b, do: steps });
/** Using an item on something, giving it, or bribing somebody with it: three ways to say one thing. */
export const offer = (item: string, to: string, ...steps: Step[]): Rule[] =>
  [pair('use', item, to, ...steps), pair('give', item, to, ...steps), pair('bribe', to, item, ...steps)];
