/** Other ways to bring back the morning, and odd things that can happen. No night needs them, and every one is mentioned somewhere, named in its `sign`. */
import type { Extra } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { put } from '../../trouble.ts';
import { winning } from '../../wins.ts';
import { KIDS, flag, offer, on, open, when } from '../script.ts';

const { cue, word } = open('extras');
const win = winning(KIDS, cue);
const nameOf = (id: string) => word('Names of the other good endings', id);

/** Whatever settled in the mirror has to be at rest first, however the morning comes. */
const quiet = flag('aspectQuiet');
const tuned = (is = true) => flag('lightTuned', is);
const bound = (is = true) => flag('lightBound', is);

/** Everybody in the courtyard, and the sky doing what it had forgotten. */
const gather: Step[] = [{ cut: 'cloister', x: 160 }, ...KIDS.map((k, i) => put(k, 'cloister', 112 + 44 * i, 122 - 4 * (i % 2), 'N'))];
const morning: Step[] = [{ hush: true }, { wait: 60 }, { state: 'daybreak', to: 1 }, { wait: 90 }, { state: 'daybreak', to: 2 }, { tune: 'dawn' }, { wait: 60 }];

export const extras: Extra[] = [
  {
    // What can't be mended can still be carried.
    id: 'carriedUp', kind: 'alternate', name: nameOf('carriedUp'), sign: { verb: 'read', a: 'pedestal' }, bonus: 'vessel', instead: 'thread',
    rules: [
      on('read', 'pedestal', ...cue('Read: pedestal')),
      ...offer('$bonus', 'livingLight', { lose: '$bonus' }, ...cue('Gathering up the light'), ...gather, ...win('Carried Up the Stair', 'carriedUp', morning)).map((r) => when([quiet, tuned(), bound(false)], r)),
      ...offer('$bonus', 'livingLight', ...cue('Use / Offer: a vessel with Living Light, too early')).map((r) => when([bound(false)], r)),
    ],
  },
  {
    // The well has kept every sound that was ever made here, and that one too.
    id: 'returningNote', kind: 'alternate', name: nameOf('returningNote'), sign: { verb: 'read', a: 'echoWell' }, bonus: 'echo', instead: 'note',
    rules: [
      on('read', 'echoWell', ...cue('Read: well of echoes')),
      ...offer('$bonus', 'echoWell', { lose: '$bonus' }, ...cue('Waking the well'), ...gather, ...win('The Returning Note', 'returningNote', morning)).map((r) => when([quiet, bound(), tuned(false)], r)),
      ...offer('$bonus', 'echoWell', ...cue('Use / Offer: an echo with well of echoes, too early')).map((r) => when([tuned(false)], r)),
    ],
  },
  {
    // A master at the loom, and somebody who knows how the morning goes.
    id: 'dawnByHand', kind: 'lucky', name: nameOf('dawnByHand'), sign: { verb: 'read', a: 'loom' }, withGivers: ['weaver', 'archivist'],
    rules: [
      on('read', 'loom', ...cue('Read: standing loom')),
      ...['push', 'pull'].flatMap((verb) => [
        when([quiet, flag('weaverPaid'), flag('archivistPaid')], on(verb, 'loom',
          put('archivist', 'scriptorium', 252, 104, 'W'), ...KIDS.map((k, i) => put(k, 'scriptorium', 120 + 32 * i, 122 - 4 * (i % 2), 'N')), { cut: 'scriptorium', x: 160 },
          ...win('Dawn by Hand', 'dawnByHand', [...gather, ...morning]))),
        on(verb, 'loom', ...cue('Touch / Pull: standing loom, too early')),
      ]),
    ],
  },
  {
    // The evening can't end while somebody has the light on.
    id: 'lastOneAwake', kind: 'wild', name: nameOf('lastOneAwake'), sign: { verb: 'read', a: 'gardenLantern' },
    rules: [
      on('read', 'gardenLantern', ...cue('Read: stone lantern')),
      when([quiet], on('turnoff', 'moon', ...gather, ...win('Last One Awake', 'lastOneAwake', morning))),
      on('turnoff', 'moon', ...cue('Quench: moon, too early')),
    ],
  },
  {
    // They've been waiting for a third part.
    id: 'reedChoir', kind: 'wild', sign: { verb: 'read', a: 'reeds' },
    rules: [
      on('read', 'reeds', ...cue('Read: pale reeds')),
      ...['use', 'push'].map((verb) => on(verb, 'reeds', ...KIDS.map((k): Step => ({ bond: 2, to: k })), ...cue('Use / Touch: pale reeds, when they are listening'))),
    ],
  },
];
