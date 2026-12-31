/** What the apprentices notice and whisper to one another as the night deepens. */
import type { Dialog } from '../../../generator/catalog.ts';
import type { Fact, Talk } from '../../../format/types.ts';
import { always, missed, once } from '../../dialog.ts';
import { KIDS, at, flag, lost, open, state } from '../script.ts';

const { reactions } = open('talk');

const talks: Talk[] = [
  always('firstLook'), always('whereFrom'), always('thePlan'),
  always('sizeUp'), always('chat', 'opener'), always('jab'), always('comeback'),
  once('arrive', 'point'), once('greet', 'point'),
  once('aside', 'point'),
  once('notice', 'point'), always('small'),
  always('noPickup'), always('noUse'), always('noOpen'), always('noGive'), always('noPush'), always('noFix'),
  always('lookBack'),
  // Whoever mended it, and then a friend: how they get along by now, and how close it came.
  always('lastWord'), once('partWays', 'bond', 'scare'),
];

const facts: Fact[] = [
  ...KIDS.map((k): Fact => ({ id: missed(k), when: [flag(lost(k))] })),
  { id: 'sawCinder', when: [flag('cinderLit')], in: 'here' },
  { id: 'sawRuin', when: [flag('ruined')], in: 'here' },
  { id: 'sanctumLit', when: [state('gloom', 2)], in: 'sanctum' },
  { id: 'aspectCalm', when: [flag('aspectQuiet')], in: 'sanctum' },
  { id: 'beamTuned', when: [flag('lightTuned')], in: 'sanctum' },
  { id: 'beamBound', when: [flag('lightBound')], in: 'sanctum' },
  { id: 'lecternEmpty', when: [flag('gotLectern')], in: 'here' },
  { id: 'gateOpen', when: [flag('sanctumOpen')], in: 'nave' },
  { id: 'gardenerHappy', when: [flag('gardenerPaid')], in: 'garden' },
  { id: 'weaverHappy', when: [flag('weaverPaid')], in: 'scriptorium' },
  { id: 'archivistHappy', when: [flag('archivistPaid')], in: 'nave' },
  { id: 'ringerHappy', when: [flag('ringerPaid')], in: 'belfry' },
  { id: 'keeperInCloister', when: [at('keeper', 'cloister')], in: 'cloister' },
  { id: 'keeperInGarden', when: [at('keeper', 'garden')], in: 'garden' },
];

export const dialog: Dialog = {
  talks, facts, aside: 'aside',
  pieces: [...open('extras').reactions('The last word'), ...reactions()],
};
