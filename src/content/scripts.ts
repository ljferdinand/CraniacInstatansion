/** Every scenario keeps its words in the same six files, in the folder `script`. docs/scripts.md explains them to whoever writes one. */
import { type Cast, type Reader, read } from '../script/use.ts';
import { text } from './texts.ts';

export const FILES = {
  story: 'The opening, the ending, and everything there is to look at',
  people: 'Whoever has something the kids need',
  things: 'What can be carried, and the verbs',
  trouble: 'What can go wrong, and the bad endings',
  extras: 'Other ways to win, and what sort of night it is',
  talk: 'Small talk, gossip, and what everybody notices',
};
export type File = keyof typeof FILES;

/** Opens a scenario's scripts, each of them once. */
export function library(show: string, cast: Cast): (file: File) => Reader {
  const readers = new Map<File, Reader>();
  return (file) => {
    const known = readers.get(file) ?? read(`src/content/${show}/script/${file}.txt`, text(`${show}/${file}`), cast);
    readers.set(file, known);
    return known;
  };
}
