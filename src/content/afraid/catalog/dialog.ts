/**
 * What people say that depends on the night: who is there, what they've seen, what they're wearing and how they're getting along.
 *
 * The lines are in script/talk.txt. Every one is a piece on its own, and any opener has to make sense before any point. Clues that a night can't be won without don't belong
 * here: those are in the rules, where they're said every time.
 */
import type { Dialog } from '../../../generator/catalog.ts';
import type { Fact, Talk } from '../../../format/types.ts';
import { always, missed, once } from '../../dialog.ts';
import { KIDS, flag, lost, open } from '../script.ts';

const { reactions } = open('talk');

const talks: Talk[] = [
  // The first minute of the night.
  always('firstLook'), always('whereFrom'), always('thePlan'),
  // Kids and each other. `chat` is what they say when looked at, `comeback` when shoved, and `welcome` when thanked.
  always('sizeUp'), always('chat', 'opener'), always('jab'), always('comeback'), always('welcome'),
  // Walking in somewhere, and whoever was there already.
  once('arrive', 'point'), once('greet', 'point'),
  // A friend who saw that.
  once('aside', 'point'),
  // Nobody is playing just now, or somebody is again.
  always('lull'), always('cameBack'), always('tookBack'),
  // Everybody else: something they noticed, what they say when nobody needs anything from them, and what they say to a thank-you.
  once('notice', 'point'), always('small'), always('thanked'), once('atPeace', 'point'),
  // Things that don't work. The first of them isn't supposed to.
  always('noThank'), always('noPickup'), always('noUse'), always('noOpen'), always('noGive'), always('noPush'),
  // The last word.
  always('lookBack'),
  // Whoever won it, and then a friend: how they get along by now, and how close it came.
  always('lastWord'), once('partWays', 'bond', 'scare'),
];

/** The first one on this list that somebody has only just found out is the one they talk about. */
const facts: Fact[] = [
  ...KIDS.map((k): Fact => ({ id: missed(k), when: [flag(lost(k))] })),
  { id: 'sawSwitch', when: [flag('switchOn')], in: 'here' },
  { id: 'sawRuin', when: [flag('ruined')], in: 'here' },
  { id: 'lineFree', when: [flag('cradleCalm')], in: 'nursery' },
  { id: 'gotReason', when: [flag('founderListens')], in: 'chapel' },
  { id: 'relicAwake', when: [flag('relicOn')], in: 'lobby' },
  { id: 'anselFull', when: [flag('anselFed')], in: 'floor' },
  { id: 'worrallSmiling', when: [flag('worrallSmiled')], in: 'worry' },
  { id: 'signGood', when: [flag('signFixed')], in: 'street' },
  { id: 'guardFull', when: [flag('guardFed')], in: 'roof' },
  { id: 'dogRan', when: [flag('biscuitHappy')], in: 'floor' },
  { id: 'printedIt', when: [flag('printed')], in: 'floor' },
  { id: 'cabinetOpen', when: [flag('cabinetDone')], in: 'worry' },
  { id: 'fridgeNice', when: [flag('fridgeShared')], in: 'floor' },
  { id: 'gotParcel', when: [flag('parcelTaken')], in: 'street' },
  { id: 'sawCradle', when: [flag('cradleCalm', false)], in: 'nursery' },
  { id: 'sawVesper', when: [flag('founderListens', false)], in: 'chapel' },
  { id: 'gateWide', when: [flag('gateOpen')], in: 'lobby' },
  { id: 'gateShut', when: [flag('gateOpen', false)], in: 'lobby' },
  { id: 'caseDark', when: [flag('relicOn', false)], in: 'lobby' },
];

export const dialog: Dialog = {
  talks, facts, aside: 'aside',
  pieces: [...open('extras').reactions('The last word'), ...reactions()],
};
