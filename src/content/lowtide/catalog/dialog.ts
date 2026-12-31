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
import { keptFor } from './givers.ts';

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

/** The first one on this list that somebody has only just found out is the one they talk about. */
const facts: Fact[] = [
  ...KIDS.map((k): Fact => ({ id: missed(k), when: [flag(lost(k))] })),
  { id: 'sawPlug', when: [flag('plugPulled')], in: 'here' },
  { id: 'sawRuin', when: [flag('ruined')], in: 'here' },
  { id: 'gotSea', when: [flag('seaFree')], in: 'deep' },
  { id: 'askedBelow', when: [flag('belowCalm')], in: 'harborFloor' },
  { id: 'hullSound', when: [flag('ferryFixed')], in: 'harborFloor' },
  { id: 'lampBright', when: [flag('lampLit')], in: 'lightRoom' },
  { id: 'heCame', when: [at('pym', 'pier')], in: 'pier' },
  ...KIDS.map((k): Fact => ({ id: held(k), when: [flag(keptFor(k))], in: 'pier' })),
  { id: 'rackEmpty', when: [flag('gotRack')], in: 'here' },
  { id: 'dotHappy', when: [flag('potDone')], in: 'chowder' },
  { id: 'wrenDown', when: [flag('wrenSleeps')], in: 'lightRoom' },
  { id: 'captainHappy', when: [flag('captainSways')], in: 'pier' },
  { id: 'diverHappy', when: [flag('diverBreathes')], in: 'harborFloor' },
  { id: 'owlBeaten', when: [flag('owlDone')], in: 'arcade' },
  { id: 'nestEmpty', when: [flag('nestDone')], in: 'pier' },
  { id: 'gotDeal', when: [flag('haggled')], in: 'shop' },
  { id: 'sawThief', when: [flag('seaFree', false)], in: 'deep' },
  { id: 'sawUnder', when: [flag('belowCalm', false)], in: 'harborFloor' },
  { id: 'gateWide', when: [flag('gateOpen')], in: 'pier' },
  { id: 'gateShut', when: [flag('gateOpen', false)], in: 'pier' },
  { id: 'lampOut', when: [flag('lampLit', false)], in: 'lightRoom' },
  { id: 'ferryHoled', when: [flag('ferryFixed', false)], in: 'harborFloor' },
  { id: 'mudDeep', when: [flag('mudCrossed', false)], in: 'harborFloor' },
];

export const dialog: Dialog = {
  talks, facts, aside: 'aside',
  pieces: [...open('extras').reactions('The last word'), ...reactions()],
};
