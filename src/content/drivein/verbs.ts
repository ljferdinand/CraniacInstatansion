import type { Verb } from '../../format/types.ts';
import { VERB_NAME_MAX } from '../../format/screen.ts';
import { open } from './script.ts';

const { word } = open('things');

/** Drawn in reading order, five to a row. */
const all: Omit<Verb, 'name'>[] = [
  { id: 'open', key: 'q' },
  { id: 'walk', key: 'w' },
  { id: 'pickup', key: 'e' },
  { id: 'use', key: 'r', prep: 'with', promptOn: ['item'] },
  { id: 'turnon', key: 't' },
  { id: 'close', key: 'a' },
  { id: 'whatis', key: 's', far: true },
  { id: 'unlock', key: 'd', prep: 'with', promptOn: ['lockable'] },
  { id: 'give', key: 'f', prep: 'to', promptOn: ['item'] },
  { id: 'turnoff', key: 'g' },
  { id: 'read', key: 'z' },
  { id: 'newkid', key: 'x' },
  { id: 'heckle', key: 'c', far: true },
  { id: 'rewind', key: 'v', prep: 'with', promptOn: ['unwound'] },
  { id: 'bribe', key: 'b', prep: 'with', promptOn: ['person'] },
];
export const verbs: Verb[] = all.map((v) => ({ ...v, name: word('Names of the verbs', v.id, VERB_NAME_MAX) }));
