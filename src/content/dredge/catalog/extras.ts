/** Other ways to win, and odd things that can happen. No night needs them, and every one is mentioned somewhere, named in its `sign`. */
import type { Extra } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { put } from '../../trouble.ts';
import { winning } from '../../wins.ts';
import { AUNT, KIDS, flag, offer, on, open, state, when } from '../script.ts';

const { cue, word } = open('extras');
const win = winning(KIDS, cue);
const nameOf = (id: string) => word('Names of the other good endings', id);

const upstairs = flag('palUp');
/** The three of them, looking left, with room on that side for whatever happens. */
const gather = (room: string, x: number): Step[] => KIDS.map((k, i) => put(k, room, x + 36 * i, 122 - 6 * (i % 2), 'W'));

export const extras: Extra[] = [
  {
    // A guest can never leave. A stranger has to.
    id: 'nobodyYouKnow', kind: 'alternate', name: nameOf('nobodyYouKnow'), sign: { verb: 'read', a: 'doormat' }, bonus: 'disguise', instead: 'cord',
    rules: [
      on('read', 'doormat', ...cue('Read: doormat, when a stranger can leave')),
      ...offer('$bonus', 'pal', ...cue('Use / Give: the disguise with the friend, still in the cellar')).map((r) => when([flag('palUp', false)], r)),
      ...offer('$bonus', 'pal',
        { lose: '$bonus' }, { cut: 'hall', x: 160 }, ...gather('hall', 212), put('pal', 'hall', 164, 116, 'W'),
        ...win('Nobody You Know', 'nobodyYouKnow', [put('aunt', 'hall', 96, 114, 'E'), { wait: 60 }])).map((r) => when([upstairs], r)),
    ],
  },
  {
    // The boss never gets to find out that there wasn't a bell for this.
    id: 'meetingAdjourned', kind: 'alternate', name: nameOf('meetingAdjourned'), sign: { verb: 'read', a: 'minutes' }, bonus: 'chime',
    rules: [
      on('read', 'minutes', ...cue('Read: shelf of minutes, when a bell ends the meeting')),
      ...offer('$bonus', 'speakingTube',
        ...cue('Meeting Adjourned'), { cut: 'cellar', x: 160 }, { wait: 60 }, ...cue('Meeting Adjourned', 2), { hide: 'pal' }, { wait: 60 },
        { cut: 'hall', x: 160 }, ...gather('hall', 220), put('pal', 'hall', 148, 112, 'W'), put('aunt', 'hall', 184, 116, 'W'),
        ...win('Everybody goes home', 'meetingAdjourned')).map((r) => when([flag('palFree'), flag('bossMuted', false), state('phone', 1)], r)),
      ...offer('$bonus', 'speakingTube', ...cue('Use / Give: the bell with speaking tube, too early')),
    ],
  },
  {
    // Nobody can see Sly, so nobody can see who is riding on Sly.
    id: 'theLowRoad', kind: 'lucky', name: nameOf('theLowRoad'), sign: { verb: 'read', a: 'washing' }, withGivers: ['sly', 'wick'],
    rules: [
      on('read', 'washing', ...cue('Read: washing')),
      when([flag('slyPaid'), flag('wickPaid'), upstairs], on('pull', 'sly',
        { cut: 'yard', x: 160 }, ...gather('yard', 164), put('pal', 'yard', 136, 114, 'W'), put('wick', 'yard', 276, 118, 'W'),
        ...win('The Low Road', 'theLowRoad'))),
      when([flag('slyPaid'), flag('wickPaid')], on('pull', 'sly', ...cue('Pull: Sly Hullabaloo, before the friend is free'))),
    ],
  },
  {
    // It has always leaned back when pushed. It only needed somebody to mean it.
    id: 'mobileHome', kind: 'wild', name: nameOf('mobileHome'), sign: { verb: 'read', a: 'house' },
    rules: [
      on('read', 'house', ...cue('Read: house, on wheels')),
      when([upstairs], on('push', 'house',
        { cut: 'porch', x: 216 }, ...gather('porch', 236), put('pal', 'porch', 200, 116, 'W'),
        ...win('Mobile Home', 'mobileHome', [{ wait: 90 }, { place: 'aunt', room: 'porch', at: { ...AUNT, x: 164, face: 'E' } }, { wait: 60 }]))),
      on('push', 'house', ...cue('Push: house, before the friend is free')),
    ],
  },
  {
    // Somebody down there reads what they write.
    id: 'penPal', kind: 'wild', sign: { verb: 'read', a: 'blackboard' },
    rules: [
      on('read', 'blackboard', ...cue('Read: blackboard, with an answer on it')),
      ...['push', 'pull', 'use'].map((verb) => on(verb, 'blackboard', ...KIDS.map((k): Step => ({ bond: 2, to: k })), ...cue('Push / Pull / Use: blackboard'))),
    ],
  },
];
