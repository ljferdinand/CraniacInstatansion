/** Shorthand for what any scenario's dialog is about. The lines themselves are in its script/talk.txt. */
import type { Talk } from '../format/types.ts';

/** The fact that a kid is gone. */
export { missed } from '../script/use.ts';

export const once = (id: string, ...parts: string[]): Talk => ({ id, parts: parts.map((p) => ({ id: p })) });
export const always = (id: string, ...openers: string[]): Talk => ({ id, parts: [...openers.map((p) => ({ id: p })), { id: 'point', again: true }] });
