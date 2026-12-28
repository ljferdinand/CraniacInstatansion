import type { Verb } from '../../format/types.ts';

/** Drawn in reading order, five to a row. */
export const verbs: Verb[] = [
  { id: 'push', name: 'Push', key: 'q' },
  { id: 'open', name: 'Open', key: 'w' },
  { id: 'walk', name: 'Walk to', key: 'e' },
  { id: 'unlock', name: 'Unlock', key: 'r', prep: 'with', promptOn: ['lockable'] },
  { id: 'turnon', name: 'Turn on', key: 't' },
  { id: 'pull', name: 'Pull', key: 'a' },
  { id: 'close', name: 'Close', key: 's' },
  { id: 'whatis', name: 'What is', key: 'd', far: true },
  { id: 'use', name: 'Use', key: 'f', prep: 'with', promptOn: ['item'] },
  { id: 'turnoff', name: 'Turn off', key: 'g' },
  { id: 'give', name: 'Give', key: 'z', prep: 'to', promptOn: ['item'] },
  { id: 'read', name: 'Read', key: 'x' },
  { id: 'newkid', name: 'New kid', key: 'c' },
  { id: 'pickup', name: 'Pick up', key: 'v' },
  { id: 'fix', name: 'Fix', key: 'b', prep: 'with', promptOn: ['broken'] },
];
