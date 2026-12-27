import type { Move } from '../../core/solver.ts';

/** A full game with some wrong turns: both kids, both rooms, every verb. */
export const playthrough: Move[] = [
  { verb: 'turnon', a: 'speaker' },
  { verb: 'turnoff', a: 'speaker' },
  { verb: 'open', a: 'trunk' },
  { verb: 'pickup', a: 'pickles' },
  { verb: 'close', a: 'trunk' },
  { verb: 'whatis', a: 'mummy' },
  { verb: 'heckle', a: 'mummy' },
  { verb: 'rewind', a: 'mummy', b: 'pickles' },
  null,
  { verb: 'walk', a: 'snackDoor' },
  { verb: 'read', a: 'poster' },
  { verb: 'open', a: 'cabinet' },
  null,
  { verb: 'walk', a: 'snackDoor' },
  { verb: 'give', a: 'pickles', b: 'gus' },
  null,
  { verb: 'bribe', a: 'clerk', b: 'pickles' },
  { verb: 'unlock', a: 'cabinet', b: 'key' },
  { verb: 'open', a: 'cabinet' },
  { verb: 'pickup', a: 'napkins' },
  { verb: 'use', a: 'popcorn' },
  { verb: 'walk', a: 'lotDoor' },
  { verb: 'rewind', a: 'mummy', b: 'napkins' },
];
