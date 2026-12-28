/** Shorthand for writing any scenario's rules. */
import type { Cond, Rule, Step } from '../format/types.ts';

/** Something put together from the scenario's pieces of dialog. */
export const talk = (id: string, who = 'ego'): Step => ({ talk: id, who });

export const flag = (id: string, is = true): Cond => ({ flag: id, is });
export const state = (id: string, is: number): Cond => ({ state: id, is });
export const at = (actor: string, room: string, is = true): Cond => ({ actor, in: room, is });
export const has = (id: string, is = true): Cond => ({ has: id, is });

export { lost } from '../script/use.ts';

/** A rule for a verb and one thing. */
export const on = (verb: string, a: string, ...steps: Step[]): Rule => ({ verb, a, do: steps });
/** The same, but only sometimes. */
export const when = (conds: Cond[], rule: Rule): Rule => ({ ...rule, when: conds });
/** A rule for a verb and two things. */
export const pair = (verb: string, a: string, b: string, ...steps: Step[]): Rule => ({ verb, a, b, do: steps });
