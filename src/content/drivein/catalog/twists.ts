/** What sort of night it is. It changes what people talk about, and nothing that anybody needs. */
import type { Twist } from '../../../generator/catalog.ts';
import type { Rule } from '../../../format/types.ts';
import { on, open } from '../script.ts';

const { cue, words, reactions } = open('extras');

const occasion = (id: string, title: string, ...rules: Rule[]): Twist => ({
  id, kind: 'occasion', goals: [], rules, words: words(title, ['a', 'end']), opening: cue(`The opening, ${title}`), pieces: reactions(title),
});

export const twists: Twist[] = [
  occasion('dollarNight', 'Dollar night', on('whatis', 'ticketWindow', ...cue('What is: ticket window, on dollar night'))),
  occasion('fog', 'The fog', on('whatis', 'boothWindow', ...cue('What is: window, in the fog'))),
  occasion('contest', 'The costume contest', on('whatis', 'menu', ...cue('What is: menu, on the night of the contest'))),
];
