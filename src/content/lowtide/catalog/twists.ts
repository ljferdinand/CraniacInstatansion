/** Who took the sea, what was under it, and what sort of weekend it is. A run has one of each. */
import type { Twist } from '../../../generator/catalog.ts';
import type { Actor, Rule } from '../../../format/types.ts';
import { saying } from '../rules.ts';
import { THIEF, UNDER, flag, on, open, pair, talk, when } from '../script.ts';
import { clerk, crab, egg, mayor, octopus, ship } from '../sprites.ts';
import { voices } from '../voices.ts';

const { cue, words, word } = open('people');
const extra = open('extras');
const says = saying(cue);
/** The lists in the script begin with a capital, as titles do. */
const titled = (name: string) => `${name[0].toUpperCase()}${name.slice(1)}`;

const THIEF_WORDS = ['name', 'order', 'hush', 'hello', 'excuse', 'seenDoubt', 'seenShell', 'seenDeal', 'trace', 'gossip', 'wants', 'done', 'tale', 'end'] as const;
const UNDER_WORDS = ['name', 'hello', 'seenDoubt', 'seenShell', 'seenDeal', 'trace', 'gossip', 'wants', 'secret', 'done', 'end'] as const;

const thief = (id: string, name: string, goal: string, color: number, costume: Actor['costume'], voice: Actor['voice'], ...groups: string[]): Twist => ({
  id, kind: 'thief', goals: [goal], words: words(titled(name), THIEF_WORDS),
  actor: { id, name: word('Names of whoever took the sea', id), color, voice, traits: ['person'], at: { room: 'deep', ...THIEF }, stand: { x: 236, y: 118, face: 'E' }, costume },
  rules: [
    when([flag('seaFree')], on('whatis', id, ...cue('What is: whoever took the sea, once it is given back'), talk('small', id))),
    when([flag('metThief', false)], on('whatis', id, { set: 'metThief', to: true }, ...cue('What is: whoever took the sea, the first time'), ...cue(`What is: ${name}`))),
    on('whatis', id, ...cue(`What is: ${name}`), talk('small', id)),
    ...says(id, name, ...groups),
    ...['give', 'use'].map((verb) => when([flag('seaFree')], pair(verb, '*', id, ...cue('Give / Use: anything to whoever took the sea, once it is given back')))),
    ...['give', 'use'].map((verb) => pair(verb, '*', id, ...cue(`Give / Use: anything to ${name}`), ...cue('Give / Use: anything to whoever took the sea'))),
  ],
});
const below = (id: string, name: string, goal: string, color: number, costume: Actor['costume'], voice: Actor['voice'], ...groups: string[]): Twist => ({
  id, kind: 'under', goals: [goal], words: words(titled(name), UNDER_WORDS),
  actor: { id, name: word('Names of whoever was under it', id), color, voice, traits: ['person'], at: { room: 'harborFloor', ...UNDER }, stand: { x: 376, y: 116, face: 'E' }, costume },
  rules: [
    when([flag('belowCalm')], on('whatis', id, ...cue('What is: what was under it, once that is settled'), talk('small', id))),
    when([flag('metUnder', false)], on('whatis', id, { set: 'metUnder', to: true }, ...cue('What is: what was under it, the first time'), ...cue(`What is: ${name}`))),
    on('whatis', id, ...cue(`What is: ${name}`), talk('small', id)),
    ...says(id, name, ...groups),
    ...['give', 'use'].map((verb) => when([flag('belowCalm')], pair(verb, '*', id, ...cue('Give / Use: anything to what was under it, once that is settled')))),
    ...['give', 'use'].map((verb) => pair(verb, '*', id, ...cue(`Give / Use: anything to ${name}`), ...cue('Give / Use: anything to what was under it'))),
  ],
});

/** Something that is on this weekend. It changes what people talk about, and nothing that anybody needs. */
const occasion = (id: string, title: string, ...rules: Rule[]): Twist => ({
  id, kind: 'occasion', goals: [], rules, words: extra.words(title, ['a', 'end']), opening: extra.cue(`The opening, ${title}`), pieces: extra.reactions(title),
});

export const twists: Twist[] = [
  thief('clerk', 'the clerk', 'payUp', 15, clerk, voices.clerk, 'read', 'push pull', 'open', 'use pickup'),
  thief('octopus', 'Miss Inkwell', 'keepBusy', 14, octopus, voices.octopus, 'read', 'push pull', 'open', 'use pickup'),
  thief('crab', 'Mr. Pinch', 'newHome', 34, crab, voices.crab, 'read', 'push pull', 'open', 'use pickup'),
  below('mayor', 'the Mayor Below', 'answer', 26, mayor, voices.mayor, 'read', 'push pull', 'open', 'use pickup'),
  below('ship', 'the Purser', 'letAshore', 28, ship, voices.ship, 'read', 'push pull', 'open', 'use pickup'),
  below('egg', 'the egg', 'keepWarm', 22, egg, voices.egg, 'read', 'push pull', 'open', 'use pickup'),
  occasion('regatta', 'The regatta', on('whatis', 'flats', ...extra.cue('What is: where the sea was, on the day of the regatta'))),
  occasion('fogBank', 'The fog bank', on('whatis', 'lighthouse', ...extra.cue('What is: lighthouse, in the fog'))),
  occasion('reporter', 'The reporter', on('whatis', 'cardRack', ...extra.cue('What is: rack of cards, with a reporter in town'))),
];
