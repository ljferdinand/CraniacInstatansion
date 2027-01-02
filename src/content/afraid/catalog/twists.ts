/** What is in the cradle, and what sort of New Year's Eve it is. A run has one of each. */
import type { Twist } from '../../../generator/catalog.ts';
import type { Actor, Rule } from '../../../format/types.ts';
import { saying } from '../rules.ts';
import { CRADLE, flag, on, open, pair, talk, when } from '../script.ts';
import { choir, newborn, planner } from '../sprites.ts';
import { voices } from '../voices.ts';

const { cue, words, word } = open('people');
const extra = open('extras');
const says = saying(cue);

const WORDS = ['name', 'hello', 'seenHope', 'seenFear', 'seenPip', 'trace', 'gossip', 'wants', 'done', 'end'] as const;

const inCradle = (id: string, name: string, goal: string, color: number, costume: Actor['costume'], voice: Actor['voice']): Twist => ({
  id, kind: 'cradle', goals: [goal], words: words(`${name[0].toUpperCase()}${name.slice(1)}`, WORDS),
  actor: { id, name: word('Names of whatever is in the cradle', id), color, voice, traits: ['person'], at: { room: 'nursery', ...CRADLE }, stand: { x: 140, y: 118, face: 'E' }, costume },
  rules: [
    when([flag('cradleCalm')], on('whatis', id, ...cue('What is: whatever is in the cradle, once it has hung up'), talk('atPeace', id))),
    when([flag('metCradle', false)], on('whatis', id, { set: 'metCradle', to: true }, ...cue('What is: whatever is in the cradle, the first time'), ...cue(`What is: ${name}`))),
    on('whatis', id, ...cue(`What is: ${name}`), talk('small', id)),
    ...says(id, name, 'read', 'push pull', 'open', 'use pickup', 'thank'),
    ...['give', 'use'].map((verb) => when([flag('cradleCalm')], pair(verb, '*', id, ...cue('Give / Use: anything to whatever is in the cradle, once it has hung up')))),
    ...['give', 'use'].map((verb) => pair(verb, '*', id, ...cue(`Give / Use: anything to ${name}`), ...cue('Give / Use: anything to whatever is in the cradle'))),
  ],
});

/** Something that is on tonight. It changes what people talk about, and nothing that anybody needs. */
const occasion = (id: string, title: string, ...rules: Rule[]): Twist => ({
  id, kind: 'occasion', goals: [], rules, words: extra.words(title, ['a', 'end', 'sermon']), opening: extra.cue(`The opening, ${title}`), pieces: extra.reactions(title),
});

export const twists: Twist[] = [
  inCradle('choir', 'the Choir', 'honestNo', 14, choir, voices.choir),
  inCradle('planner', 'the Host', 'enough', 7, planner, voices.planner),
  inCradle('newborn', 'the Newborn', 'company', 26, newborn, voices.newborn),
  occasion('outage', 'The outage', on('whatis', 'city', ...extra.cue('What is: city, during the outage'))),
  occasion('lockup', 'The lockup', on('whatis', 'wallFaces', ...extra.cue('What is: wall of faces, on the night of the lockup'))),
  occasion('firstSnow', 'The first snow', on('whatis', 'sky', ...extra.cue('What is: sky, in the snow'))),
];
