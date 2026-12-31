/** Ways the Abbey can keep an apprentice. The others play on, and the night stays winnable until only one remains. */
import type { KidLoss } from '../../../generator/catalog.ts';
import { taking } from '../../trouble.ts';
import { resume } from '../rules.ts';
import { KIDS, on, open } from '../script.ts';

const { cue, word } = open('trouble');
const loss = taking(KIDS, resume, { cue, word });

export const losses: KidLoss[] = [
  loss({ id: 'stillWater', name: word('Names of the ways to lose a kid', 'stillWater') }, ['use', 'pool'],
    on('read', 'pool', ...cue('Warning: reflective pool')),
    ['garden', 156],
    cue('Warning: reflective pool, think twice'),
    () => ({ before: cue('Lost in the pool'), after: [...cue('Lost in the pool', 2), { wait: 60 }, ...cue('Lost in the pool', 3)] })),
  loss({ id: 'highChord', name: word('Names of the ways to lose a kid', 'highChord') }, ['use', 'balustrade'],
    on('read', 'balustrade', ...cue('Warning: balustrade')),
    ['belfry', 212],
    cue('Warning: balustrade, think twice'),
    () => ({ before: cue('Lost over the parapet'), after: [...cue('Lost over the parapet', 2), { wait: 60 }, ...cue('Lost over the parapet', 3)] })),
  loss({ id: 'beyondGlass', name: word('Names of the ways to lose a kid', 'beyondGlass') }, ['open', 'glassDoor'],
    on('read', 'glassDoor', ...cue('Warning: glass door')),
    ['nave', 240],
    cue('Warning: glass door, think twice'),
    () => ({ before: cue('Lost through the glass'), after: [...cue('Lost through the glass', 2), { wait: 60 }, ...cue('Lost through the glass', 3)] })),
];
