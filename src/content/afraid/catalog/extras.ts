/** Other ways to win, and odd things that can happen. No night needs them, and every one is mentioned somewhere, named in its `sign`. */
import type { Extra } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { put } from '../../trouble.ts';
import { winning } from '../../wins.ts';
import { KIDS, any, flag, offer, on, open, when } from '../script.ts';

const { cue, word } = open('extras');
const win = winning(KIDS, cue);
const nameOf = (id: string) => word('Names of the other good endings', id);

const free = flag('cradleCalm');
const powered = (is = true) => flag('relicOn', is);
const unlocked = (is = true) => flag('founderListens', is);

const gather: Step[] = [{ cut: 'lobby', x: 220 }, ...KIDS.map((k, i) => put(k, 'lobby', 172 + 32 * i, 122 - 4 * (i % 2), 'S'))];
const quiet: Step[] = [{ hush: true }, { wait: 60 }, { tune: 'homeward' }, { wait: 60 }];

export const extras: Extra[] = [
  {
    // Nobody ever put it to them as a question.
    id: 'wentHome', kind: 'alternate', name: nameOf('wentHome'), sign: { verb: 'read', a: 'whiteboard' }, bonus: 'marker', instead: 'reason',
    rules: [
      on('read', 'whiteboard', ...cue('Read: whiteboard')),
      ...offer('$bonus', 'whiteboard', { lose: '$bonus' }, ...win('Everybody Went Home', 'wentHome',
        [{ wait: 60 }, { hide: 'ansel' }, ...gather, put('vesper', 'lobby', 268, 114, 'S'), ...quiet, { state: 'relic', to: 2 }])).map((r) => when([free, powered(), unlocked(false)], r)),
      ...offer('$bonus', 'whiteboard', ...cue('Use / Give: the marker with whiteboard, too early')).map((r) => when([unlocked(false)], r)),
    ],
  },
  {
    // The wall in the lobby is no use to anything from 1987. A happy dog is.
    id: 'goodDog', kind: 'alternate', name: nameOf('goodDog'), sign: { verb: 'read', a: 'biscuit' }, bonus: 'fetch', instead: 'plug',
    rules: [
      on('read', 'biscuit', ...cue('Read: Biscuit')),
      ...offer('$bonus', 'relic', { lose: '$bonus' }, ...gather, put('biscuit', 'lobby', 268, 126, 'S'), ...win('Good Dog', 'goodDog', [...quiet, { state: 'relic', to: 2 }])).map((r) => when([free, unlocked(), powered(false)], r)),
      ...offer('$bonus', 'relic', ...cue('Use / Give: something to fetch with old computer, too early')).map((r) => when([powered(false)], r)),
    ],
  },
  {
    // It says so on the sign.
    id: 'heldTheDoor', kind: 'lucky', name: nameOf('heldTheDoor'), sign: { verb: 'read', a: 'toStreet' }, withGivers: ['guard', 'juniper'],
    rules: [
      on('read', 'toStreet', ...cue('Read: front door, on a night with friends')),
      ...any('push pull', 'toStreet', ...gather, put('guard', 'lobby', 60, 114, 'E'), put('juniper', 'lobby', 268, 116, 'S'), put('vesper', 'lobby', 300, 114, 'S'), { cut: 'lobby', x: 180 },
        ...win('Held the Door', 'heldTheDoor', [...quiet, { state: 'relic', to: 2 }])).map((r) => when([free, flag('guardFed'), flag('signFixed')], r)),
      ...any('push pull', 'toStreet', ...cue('Push / Pull: front door, too early')),
    ],
  },
  {
    // There have always been three chairs.
    id: 'longWay', kind: 'wild', name: nameOf('longWay'), sign: { verb: 'read', a: 'guardChair' },
    rules: [
      on('read', 'guardChair', ...cue('Read: folding chair, on an odd night')),
      ...any('use open', 'guardChair', ...KIDS.map((k, i) => put(k, 'roof', 280 + 32 * i, 120 - 4 * (i % 2), 'S')), put('guard', 'roof', 376, 116, 'S'), { cut: 'roof', x: 320 },
        ...win('The Long Way', 'longWay', [...quiet, { state: 'fireworks', to: 1 }])).map((r) => when([free], r)),
      ...any('use open', 'guardChair', ...cue('Use: folding chair, too early')),
    ],
  },
  {
    // It has been on its way for a while.
    id: 'firstLight', kind: 'wild', sign: { verb: 'read', a: 'telescope' },
    rules: [
      on('read', 'telescope', ...cue('Read: telescope, on a clear night')),
      on('use', 'telescope', ...KIDS.map((k): Step => ({ bond: 2, to: k })), ...cue('Use: telescope, on a clear night')),
    ],
  },
];
