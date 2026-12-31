/** Other ways to win, and odd things that can happen. No night needs them, and every one is mentioned somewhere, named in its `sign`. */
import type { Extra } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { put } from '../../trouble.ts';
import { winning } from '../../wins.ts';
import { KIDS, any, flag, offer, on, open, when } from '../script.ts';

const { cue, word } = open('extras');
const win = winning(KIDS, cue);
const nameOf = (id: string) => word('Names of the other good endings', id);

/** Whoever has the sea has let go of it, and whatever was under it won't mind it coming back. It only has to be told the way. */
const free = [flag('seaFree'), flag('belowCalm')];
const lit = (is = true) => flag('lampLit', is);
const afloat = (is = true) => flag('ferryFixed', is);

const gather: Step[] = [{ cut: 'pier', x: 160 }, ...KIDS.map((k, i) => put(k, 'pier', 100 + 48 * i, 122 - 4 * (i % 2), 'N'))];
const seaComesBack: Step[] = [
  { hush: true }, { wait: 60 }, { state: 'tide', to: 1 }, { wait: 60 }, { state: 'tide', to: 2 }, { wait: 60 }, { state: 'tide', to: 3 }, { tune: 'homeward' }, { wait: 60 },
];

export const extras: Extra[] = [
  {
    // It can't see its way home, but it knows its own voice.
    id: 'knewTheTune', kind: 'alternate', name: nameOf('knewTheTune'), sign: { verb: 'read', a: 'shopWindow' }, bonus: 'waves', instead: 'beacon',
    rules: [
      on('read', 'shopWindow', ...cue('Read: gift shop window')),
      ...offer('$bonus', 'bell', { lose: '$bonus' }, ...gather, ...win('It Knew the Tune', 'knewTheTune', seaComesBack)).map((r) => when([...free, afloat(), lit(false)], r)),
      ...offer('$bonus', 'bell', ...cue('Use / Give: the sound of waves with harbor bell, too early')).map((r) => when([lit(false)], r)),
    ],
  },
  {
    // She doesn't have to be mended to float. She only has to be lighter than what she's in.
    id: 'lighterThanWater', kind: 'alternate', name: nameOf('lighterThanWater'), sign: { verb: 'read', a: 'lobsterPot' }, bonus: 'air', instead: 'patch',
    rules: [
      on('read', 'lobsterPot', ...cue('Read: lobster pot')),
      ...['ferryHull', 'hole'].flatMap((id) => [
        ...offer('$bonus', id, { lose: '$bonus' }, ...cue('Blowing up the ferry'), ...gather, ...win('Lighter Than Water', 'lighterThanWater', seaComesBack)).map((r) => when([...free, lit(), afloat(false)], r)),
        ...offer('$bonus', id, ...cue('Use / Give: the air with ferry, too early')).map((r) => when([afloat(false)], r)),
      ]),
    ],
  },
  {
    // It always did turn up for supper.
    id: 'potluck', kind: 'lucky', name: nameOf('potluck'), sign: { verb: 'read', a: 'chowderWindow' }, withGivers: ['dot', 'captain'],
    rules: [
      on('read', 'chowderWindow', ...cue('Read: Chowder House window')),
      ...any('push pull', 'pot', ...gather, put('dot', 'pier', 236, 116, 'W'), ...win('Potluck', 'potluck', seaComesBack)).map((r) => when([...free, flag('potDone'), flag('captainSways')], r)),
      ...any('push pull', 'pot', ...cue('Push / Pull: chowder pot, too early')).map((r) => when([flag('potDone')], r)),
    ],
  },
  {
    // It's what pulls the tide. So somebody has to pull it.
    id: 'moonOnAString', kind: 'wild', name: nameOf('moonOnAString'), sign: { verb: 'read', a: 'moon' },
    rules: [
      on('read', 'moon', ...cue('Read: moon')),
      when(free, on('pull', 'moon', ...gather, ...win('Moon on a String', 'moonOnAString', seaComesBack))),
      on('pull', 'moon', ...cue('Pull: moon, too early')),
    ],
  },
  {
    // It sees a long way off, and not only in one direction.
    id: 'farSight', kind: 'wild', sign: { verb: 'read', a: 'telescope' },
    rules: [
      on('read', 'telescope', ...cue('Read: telescope')),
      on('use', 'telescope', ...KIDS.map((k): Step => ({ bond: 2, to: k })), ...cue('Use: telescope, on a clear night')),
    ],
  },
];
