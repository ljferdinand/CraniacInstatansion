/**
 * What people say that depends on the night: who is there, what they've seen, what they're wearing and how they're getting along.
 *
 * The lines are in script/talk.txt. Every one is a piece on its own, and any opener has to make sense before any point. Clues that a night can't be won without don't belong
 * here: those are in the rules, where they're said every time.
 */
import type { Dialog } from '../../../generator/catalog.ts';
import type { Fact, Talk } from '../../../format/types.ts';
import { always, missed, once } from '../../dialog.ts';
import { KIDS, at, flag, lost, open } from '../script.ts';
import { countedBy } from './givers.ts';

const { reactions } = open('talk');

const talks: Talk[] = [
  // The first minute of the night.
  always('firstLook'), always('whereFrom'), always('thePlan'),
  // Kids and each other. `chat` is what they say when looked at, and `comeback` when shoved.
  always('sizeUp'), always('chat', 'opener'), always('jab'), always('comeback'),
  // Walking in somewhere, and whoever was there already.
  once('arrive', 'point'), once('greet', 'point'),
  // A friend who saw that.
  once('aside', 'point'),
  // Neighbors: something they noticed, and what they say when nobody needs anything from them.
  once('notice', 'point'), always('small'),
  // Things that don't work.
  always('noPickup'), always('noUse'), always('noOpen'), always('noGive'), always('noPush'), always('noFix'),
  // The last word.
  always('lookBack'),
  // Whoever won it, and then a friend: how they get along by now, and how close it came.
  always('lastWord'), once('partWays', 'bond', 'scare'),
];

const held = (k: (typeof KIDS)[number]) => `held${k[0].toUpperCase()}${k.slice(1)}`;
const crewHappy = { cookie: 'mess', sparks: 'radio', gasket: 'outside', vesper: 'lab', auger: 'tunnel' };

/** The first one on this list that somebody has only just found out is the one they talk about. */
const facts: Fact[] = [
  ...KIDS.map((k): Fact => ({ id: missed(k), when: [flag(lost(k))] })),
  { id: 'sawDrill', when: [flag('drillOn')], in: 'here' },
  { id: 'sawRuin', when: [flag('ruined')], in: 'here' },
  { id: 'gotSort', when: [flag('hatchOpen')], in: 'corridor' },
  { id: 'gotOrigin', when: [flag('tunnelOpen')], in: 'outside' },
  { id: 'gotDrink', when: [flag('radioWorks')], in: 'radio' },
  { id: 'gotBed', when: [flag('powerOn')], in: 'outside' },
  { id: 'gotMittens', when: [flag('lockerOpen')], in: 'boots' },
  { id: 'blyCame', when: [at('bly', 'corridor')], in: 'corridor' },
  ...KIDS.map((k): Fact => ({ id: held(k), when: [flag(countedBy(k))], in: 'corridor' })),
  { id: 'cageEmpty', when: [flag('gotCage')], in: 'here' },
  ...Object.entries(crewHappy).map(([id, room]): Fact => ({ id: `${id}Happy`, when: [flag(`${id}Paid`)], in: room })),
  { id: 'cabinetCracked', when: [flag('cabinetDone')], in: 'lab' },
  { id: 'poleClimbed', when: [flag('poleDone')], in: 'outside' },
  { id: 'admiralMoved', when: [flag('admiralDone')], in: 'corridor' },
  { id: 'hatchShut', when: [flag('hatchOpen', false)], in: 'corridor' },
  { id: 'radioDead', when: [flag('radioWorks', false)], in: 'radio' },
  { id: 'lockerShut', when: [flag('lockerOpen', false)], in: 'boots' },
  { id: 'generatorOut', when: [flag('powerOn', false)], in: 'outside' },
  { id: 'tunnelShut', when: [flag('tunnelOpen', false)], in: 'outside' },
];

export const dialog: Dialog = {
  talks, facts, aside: 'aside',
  pieces: [...open('extras').reactions('The last word'), ...reactions()],
};
