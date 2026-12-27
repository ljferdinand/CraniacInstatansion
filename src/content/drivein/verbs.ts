import type { Verb } from '../../format/types.ts';

/** Drawn in reading order, five to a row. */
export const verbs: Verb[] = [
  { id: 'open', name: 'Open', key: 'q' },
  { id: 'walk', name: 'Walk to', key: 'w' },
  { id: 'pickup', name: 'Pick up', key: 'e' },
  { id: 'use', name: 'Use', key: 'r', prep: 'with', promptOn: ['item'] },
  { id: 'turnon', name: 'Turn on', key: 't' },
  { id: 'close', name: 'Close', key: 'a' },
  { id: 'whatis', name: 'What is', key: 's', far: true },
  { id: 'unlock', name: 'Unlock', key: 'd', prep: 'with', promptOn: ['lockable'] },
  { id: 'give', name: 'Give', key: 'f', prep: 'to', promptOn: ['item'] },
  { id: 'turnoff', name: 'Turn off', key: 'g' },
  { id: 'read', name: 'Read', key: 'z' },
  { id: 'newkid', name: 'New kid', key: 'x' },
  { id: 'heckle', name: 'Heckle', key: 'c', far: true },
  { id: 'rewind', name: 'Rewind', key: 'v', prep: 'with', promptOn: ['unwound'] },
  { id: 'bribe', name: 'Bribe', key: 'b', prep: 'with', promptOn: ['person'] },
];
