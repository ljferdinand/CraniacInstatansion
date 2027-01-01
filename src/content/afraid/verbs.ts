import type { Verb } from '../../format/types.ts';
import { VERB_NAME_MAX } from '../../format/screen.ts';
import { open } from './script.ts';

const { word } = open('things');

/** Drawn in reading order, five to a row. The last one never opens anything. */
const all: Omit<Verb, 'name'>[] = [
  { id: 'push', key: 'q' },
  { id: 'open', key: 'w' },
  { id: 'walk', key: 'e' },
  { id: 'unlock', key: 'r', prep: 'with', promptOn: ['lockable'] },
  { id: 'turnon', key: 't' },
  { id: 'pull', key: 'a' },
  { id: 'close', key: 's' },
  { id: 'whatis', key: 'd', far: true },
  { id: 'use', key: 'f', prep: 'with', promptOn: ['item'] },
  { id: 'turnoff', key: 'g' },
  { id: 'give', key: 'z', prep: 'to', promptOn: ['item'] },
  { id: 'read', key: 'x' },
  { id: 'newkid', key: 'c' },
  { id: 'pickup', key: 'v' },
  { id: 'thank', key: 'b' },
];
export const verbs: Verb[] = all.map((v) => ({ ...v, name: word('Names of the verbs', v.id, VERB_NAME_MAX) }));
