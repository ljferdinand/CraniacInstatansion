/** Shorthand for writing any scenario's rules. */
import type { Cond, Rule, Step } from '../format/types.ts';

export const says = (who: string, line: string): Step => ({ say: who, line });
export const narrator = (line: string): Step => says('narrator', line);
/** The narrator repeats what something says that nobody can see, and it can be heard saying it. Its words go between double quotes. */
export const voiceOver = (line: string): Step => ({ say: 'narrator', line, aloud: true });
/** Something put together from the scenario's pieces of dialog. */
export const talk = (id: string, who = 'ego'): Step => ({ talk: id, who });

export const flag = (id: string, is = true): Cond => ({ flag: id, is });
export const state = (id: string, is: number): Cond => ({ state: id, is });
export const at = (actor: string, room: string, is = true): Cond => ({ actor, in: room, is });
export const has = (id: string, is = true): Cond => ({ has: id, is });

/** The flag for a kid who is gone for good, when the game has a way to take one. */
export const lost = (k: string): string => `lost${k[0].toUpperCase()}${k.slice(1)}`;

/** A rule for a verb and one thing. */
export const on = (verb: string, a: string, ...steps: Step[]): Rule => ({ verb, a, do: steps });
/** The same, but only sometimes. */
export const when = (conds: Cond[], rule: Rule): Rule => ({ ...rule, when: conds });
/** A rule for a verb and two things. */
export const pair = (verb: string, a: string, b: string, ...steps: Step[]): Rule => ({ verb, a, b, do: steps });
