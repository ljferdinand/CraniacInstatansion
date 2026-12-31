/**
 * What people say that depends on the night: who is there, what they've seen, what they're wearing and how they're getting along.
 *
 * The lines are in script/talk.txt. Every one is a piece on its own, and any opener has to make sense before any point. Clues that a night can't be won without don't belong
 * here: those are in the rules, where they're said every time.
 */
import type { Dialog } from '../../../generator/catalog.ts';
import type { Fact, Talk } from '../../../format/types.ts';
import { always, missed, once } from '../../dialog.ts';
import { KIDS, type Kid, at, flag, lost, state, open } from '../script.ts';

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
  // Grown-ups: something they noticed, and what they say when nobody needs anything from them.
  once('notice', 'point'), always('small'),
  // Things that don't work.
  always('noPickup'), always('noUse'), always('noOpen'), always('noGive'), always('noPush'), always('noFix'),
  // The last word.
  always('lookBack'),
  // Whoever won it, and then a friend: how they get along by now, and how close it came.
  always('lastWord'), once('partWays', 'bond', 'scare'),
];

const held = (k: Kid) => `held${k[0].toUpperCase()}${k.slice(1)}`;
const keptFor = (k: Kid) => `kept${k[0].toUpperCase()}${k.slice(1)}`;

/** The first one on this list that somebody has only just found out is the one they talk about. */
const facts: Fact[] = [
  ...KIDS.map((k): Fact => ({ id: missed(k), when: [flag(lost(k))] })),
  { id: 'sawFurnace', when: [flag('furnaceLit')], in: 'here' },
  { id: 'sawRuin', when: [flag('ruined')], in: 'here' },
  { id: 'gotOut', when: [flag('palFree')], in: 'cellar' },
  { id: 'shutItUp', when: [flag('bossMuted')], in: 'cellar' },
  { id: 'sheCame', when: [at('aunt', 'porch')], in: 'porch' },
  ...KIDS.map((k): Fact => ({ id: held(k), when: [flag(keptFor(k))], in: 'porch' })),
  { id: 'hookEmpty', when: [flag('gotHook')], in: 'here' },
  { id: 'lineUp', when: [state('phone', 1)], in: 'hall' },
  { id: 'lightUp', when: [state('gloom', 2)], in: 'cellar' },
  { id: 'wickHappy', when: [flag('wickPaid')], in: 'wickRoom' },
  { id: 'lodgerHappy', when: [flag('lodgerPaid')], in: 'hall' },
  { id: 'uncleDown', when: [flag('uncleAsleep')], in: 'study' },
  { id: 'slyHidden', when: [flag('slyPaid')], in: 'yard' },
  { id: 'frameLevel', when: [flag('frameDone')], in: 'landing' },
  { id: 'tankEmpty', when: [flag('tankDone')], in: 'dining' },
  { id: 'closetTalked', when: [flag('closetOpen')], in: 'landing' },
  { id: 'cellarWide', when: [flag('cellarOpen')], in: 'hall' },
  { id: 'phoneDead', when: [state('phone', 0)], in: 'hall' },
  { id: 'pitchDark', when: [state('gloom', 1)], in: 'cellar' },
  { id: 'doorStuck', when: [state('guestDoor', 1), state('gloom', 2)], in: 'cellar' },
];

export const dialog: Dialog = {
  talks, facts, aside: 'aside',
  pieces: [...open('extras').reactions('The last word'), ...reactions()],
};
