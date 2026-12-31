/** Who is behind it all, and what sort of night it is. A run has one of these in the cellar, giving orders, and one thing on the calendar. */
import type { Twist } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { ham, machine, chess } from '../sprites.ts';
import { voices } from '../voices.ts';
import { BOSS, flag, on, pair, open, when } from '../script.ts';

const { cue, words, word } = open('people');
const extra = open('extras');

const muted = flag('bossMuted');
const at = { room: 'cellar', ...BOSS };
const stand = { x: 152, y: 114, face: 'E' } as const;

/** What all of them do. `after` is what's left once it's quiet. */
const common = (after: Step[], wrong: Step[]): Rule[] => [
  when([muted], on('whatis', '$boss', ...after)),
  ...['push', 'pull', 'pickup', 'open', 'use', 'turnoff', 'turnon'].map((verb) => when([muted], on(verb, '$boss', ...cue('Anything else with the boss, once quiet')))),
  ...['give', 'use'].map((verb) => when([muted], pair(verb, '*', '$boss', ...cue('Give / Use: anything to the boss, once quiet')))),
  ...['give', 'use'].map((verb) => pair(verb, '*', '$boss', ...wrong, ...cue('Give / Use: anything to the boss'))),
];

/** Something on the calendar. It changes what people talk about, and nothing that anybody needs. */
const occasion = (id: string, title: string, ...rules: Rule[]): Twist => ({
  id, kind: 'occasion', goals: [], rules, words: extra.words(title, ['a', 'end']), opening: extra.cue(`The opening, ${title}`), pieces: extra.reactions(title),
});

export const twists: Twist[] = [
  {
    id: 'ham', kind: 'boss', goals: ['muteHam'],
    actor: { id: 'ham', name: word('Names of whoever gives the orders', 'ham'), color: 9, voice: voices.ham, traits: ['person'], at, stand, costume: ham },
    words: words('The Ham', ['name', 'order', 'always', 'hello', 'sit', 'seenBadge', 'seenTape', 'seenDare', 'tube', 'adjourned', 'board', 'fears', 'quiet', 'gripe', 'end']),
    rules: [
      ...common(cue('The ham, once quiet, and handed the wrong thing'), cue('The ham, once quiet, and handed the wrong thing', 2)),
      on('whatis', 'ham', ...cue('What is: ham')),
      on('read', 'ham', ...cue('Read: ham')),
      on('open', 'ham', ...cue('Open: ham')),
      ...['push', 'pull', 'pickup', 'use'].map((verb) => on(verb, 'ham', ...cue('Push / Pull / Pick up / Use: ham'))),
      ...['turnon', 'turnoff'].map((verb) => on(verb, 'ham', ...cue('Turn on / Turn off: ham'))),
    ],
  },
  {
    id: 'machine', kind: 'boss', goals: ['muteMachine'],
    actor: { id: 'machine', name: word('Names of whoever gives the orders', 'machine'), color: 11, voice: voices.machine, traits: ['person'], at, stand, costume: machine },
    words: words('The Machine', ['name', 'order', 'always', 'hello', 'sit', 'seenBadge', 'seenTape', 'seenDare', 'tube', 'adjourned', 'board', 'fears', 'quiet', 'gripe', 'end']),
    rules: [
      ...common(cue('The machine, once quiet, and handed the wrong thing'), cue('The machine, once quiet, and handed the wrong thing', 2)),
      on('whatis', 'machine', ...cue('What is: machine')),
      on('read', 'machine', ...cue('Read: machine')),
      on('open', 'machine', ...cue('Open: machine')),
      on('turnoff', 'machine', ...cue('Turn off: machine')),
      ...['push', 'pull', 'pickup', 'use', 'turnon'].map((verb) => on(verb, 'machine', ...cue('Push / Pull / Pick up / Use / Turn on: machine'))),
    ],
  },
  {
    id: 'chess', kind: 'boss', goals: ['muteChess'],
    actor: { id: 'chess', name: word('Names of whoever gives the orders', 'chess'), color: 15, voice: voices.chess, traits: ['person'], at, stand, costume: chess },
    words: words('The Chess Set', ['name', 'order', 'always', 'hello', 'sit', 'seenBadge', 'seenTape', 'seenDare', 'tube', 'adjourned', 'board', 'fears', 'quiet', 'gripe', 'end']),
    rules: [
      ...common(cue('The chess set, once quiet, and handed the wrong thing'), cue('The chess set, once quiet, and handed the wrong thing', 2)),
      on('whatis', 'chess', ...cue('What is: chess')),
      on('read', 'chess', ...cue('Read: chess')),
      on('open', 'chess', ...cue('Open: chess')),
      on('pull', 'chess', ...cue('Pull: chess')),
      ...['push', 'pickup', 'use'].map((verb) => on(verb, 'chess', ...cue('Push / Pick up / Use: chess'))),
      ...['turnon', 'turnoff'].map((verb) => on(verb, 'chess', ...cue('Turn on / Turn off: chess'))),
    ],
  },
  occasion('birthday', "Harold's birthday", on('whatis', 'dinnerTable', ...extra.cue('What is: table, on a birthday'))),
  occasion('inspection', 'The inspection', on('whatis', 'rulesPoster', ...extra.cue('What is: house rules, before an inspection'))),
  occasion('storm', 'The storm', on('whatis', 'moon', ...extra.cue('What is: moon, before a storm'))),
];
