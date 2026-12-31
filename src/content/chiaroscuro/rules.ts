/** Default rules for Chiaroscuro: The Living Light. First matching rule wins. */
import type { Rule, Step } from '../../format/types.ts';
import { partingWords } from '../wins.ts';
import { KIDS, at, flag, has, lost, on, open, pair, state, talk, when } from './script.ts';

const { cue } = open('story');

/** Return to the room's theme, or the cinder bowl warning if it is roaring. */
export const resume: Step[] = [{ if: [flag('cinderRoar')], then: [{ tune: 'chimeWarn' }], else: [{ tune: null }] }];

/** The dawn ending, once the Aspect is quiet, the Living Light is tuned, and the thread binds it. */
export const restoreDawn: Step[] = [
  { state: 'livingMended', to: 1 },
  { place: 'prism', room: 'sanctum', at: { x: 132, y: 118, face: 'E' } },
  { place: 'chord', room: 'sanctum', at: { x: 176, y: 122, face: 'N' } },
  { place: 'veil', room: 'sanctum', at: { x: 220, y: 118, face: 'W' } },
  ...cue('The good ending'),
  { wait: 60 },
  talk('lookBack', 'prism'),
  talk('lookBack', 'chord'),
  ...partingWords,
  ...KIDS.map((gone): Step => ({
    if: [flag(lost(gone))],
    then: [
      { wait: 60 },
      ...cue('The good ending', 2, { as: 'theEnd', blanks: { them: gone } }),
    ],
  })),
  ...cue('The good ending', 3, { as: 'theEnd' }),
];

/** Check whether all three sanctum deeds are complete and play the finale. */
export const checkDawn: Step[] = [
  {
    if: [flag('aspectQuiet'), flag('lightTuned'), flag('lightBound')],
    then: restoreDawn,
    else: cue('One part of the mending waits'),
  },
];

export const comeIn: Step[] = [talk('arrive'), talk('greet', 'friend')];
const dark = state('gloom', 1);

const doors: Rule[] = [
  on('walk', 'naveDoor', { goto: 'nave', at: { x: 56, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'cloisterOut', { goto: 'cloister', at: { x: 332, y: 114, face: 'S' } }, ...comeIn),
  on('walk', 'gardenGate', { goto: 'garden', at: { x: 48, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'gardenOut', { goto: 'cloister', at: { x: 404, y: 114, face: 'S' } }, ...comeIn),
  on('walk', 'belfryStair', { goto: 'belfry', at: { x: 48, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'belfryOut', { goto: 'cloister', at: { x: 448, y: 114, face: 'W' } }, ...comeIn),
  on('walk', 'scriptoriumDoor', { goto: 'scriptorium', at: { x: 48, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'scriptoriumOut', { goto: 'nave', at: { x: 346, y: 114, face: 'S' } }, ...comeIn),
  when([flag('sanctumOpen')], on('walk', 'sanctumGate', { goto: 'sanctum', at: { x: 48, y: 114, face: 'E' } },
    { if: [dark], then: cue('Walk to: sanctum gate, once open, in the dark'), else: comeIn })),
  on('walk', 'sanctumGate', ...cue('Walk to: sanctum gate')),
  on('walk', 'sanctumOut', { goto: 'nave', at: { x: 420, y: 114, face: 'S' } }, ...comeIn),
  on('walk', 'wayHome', ...cue('Walk to: way home')),

  on('whatis', 'wayHome', ...cue('What is: way home')),
  on('read', 'wayHome', ...cue('Read: way home')),
  when([flag('sanctumOpen')], on('whatis', 'sanctumGate', ...cue('What is: sanctum gate, open'))),
  on('whatis', 'sanctumGate', ...cue('What is: sanctum gate')),
  when([flag('sanctumOpen')], on('open', 'sanctumGate', ...cue('Open: sanctum gate, open'))),
  on('open', 'sanctumGate', ...cue('Open: sanctum gate')),
  on('read', 'sanctumGate', ...cue('Read: sanctum gate')),
  when([flag('sanctumOpen')], pair('unlock', 'sanctumGate', '*', ...cue('Unlock: sanctum gate, open'))),
  pair('unlock', 'sanctumGate', '*', ...cue('Unlock: sanctum gate with anything')),
  pair('use', '*', 'sanctumGate', ...cue('Use: anything with sanctum gate')),
  on('whatis', '#way', ...cue('What is: any way out')),
  on('read', '#way', ...cue('Read: any way out')),
  on('open', '#way', ...cue('Open: any way out')),
];

const cloister: Rule[] = [
  on('whatis', 'moon', ...cue('What is: moon')),
  on('whatis', 'sundial', ...cue('What is: sundial')),
  on('read', 'sundial', ...cue('Read: sundial')),
  on('push', 'sundial', ...cue('Push: sundial')),
  on('use', 'sundial', ...cue('Use: sundial')),
  on('whatis', 'bellPost', ...cue('What is: bell post')),
  on('read', 'bellPost', ...cue('Read: bell post')),
  ...['push', 'pull', 'use'].map((verb) => on(verb, 'bellPost', ...cue('Ring: bell post'))),
  on('whatis', 'fountain', ...cue('What is: dry fountain')),
  on('read', 'fountain', ...cue('Read: dry fountain')),
  on('open', 'fountain', ...cue('Open: dry fountain')),
  on('use', 'fountain', ...cue('Use: dry fountain')),
];

const nave: Rule[] = [
  on('whatis', 'brazier', ...cue('What is: nave brazier')),
  on('read', 'brazier', ...cue('Read: nave brazier')),
  on('turnoff', 'brazier', ...cue('Quench: nave brazier')),
  when([at('keeper', 'nave')], on('whatis', 'lectern', ...cue('What is: lectern, Keeper present'))),
  on('whatis', 'lectern', ...cue('What is: lectern')),
  on('read', 'lectern', ...cue('Read: lectern')),
  on('whatis', 'roseWindow', ...cue('What is: rose window')),
  on('read', 'roseWindow', ...cue('Read: rose window')),
  on('use', 'roseWindow', ...cue('Use: rose window')),
  on('whatis', 'glassDoor', ...cue('What is: glass door')),
  on('read', 'glassDoor', ...cue('Read: glass door')),
  on('open', 'glassDoor', ...cue('Open: glass door')),
  on('whatis', 'alcove', ...cue('What is: alcove')),
  on('read', 'alcove', ...cue('Read: alcove')),
  on('whatis', 'keeper', ...cue('What is: Keeper'), talk('notice', 'keeper'), talk('small', 'keeper')),
  pair('give', '*', 'keeper', ...cue('Offer: anything to Keeper')),
  pair('use', '*', 'keeper', ...cue('Offer: anything to Keeper')),
  on('whatis', 'archivist', ...cue('What is: Archivist'), talk('notice', 'archivist'), talk('small', 'archivist')),
  pair('give', '*', 'archivist', ...cue('Offer: anything to Archivist')),
  pair('use', '*', 'archivist', ...cue('Offer: anything to Archivist')),
];

const garden: Rule[] = [
  on('whatis', 'gardenLantern', ...cue('What is: stone lantern')),
  on('turnoff', 'gardenLantern', ...cue('Quench: stone lantern')),
  on('whatis', 'pool', ...cue('What is: reflective pool')),
  on('read', 'pool', ...cue('Read: reflective pool')),
  ...['use', 'push', 'pull'].map((verb) => on(verb, 'pool', ...cue('Stir: reflective pool'))),
  on('whatis', 'reeds', ...cue('What is: glowing reeds')),
  on('pickup', 'reeds', ...cue('Take: glowing reeds')),
  on('whatis', 'willow', ...cue('What is: weeping willow')),
  on('read', 'willow', ...cue('Read: weeping willow')),
  on('open', 'willow', ...cue('Open: weeping willow')),
  on('pull', 'willow', ...cue('Pull: weeping willow')),
  on('use', 'willow', ...cue('Use: weeping willow')),
  on('whatis', 'gardener', ...cue('What is: Gardener'), talk('notice', 'gardener'), talk('small', 'gardener')),
  pair('give', '*', 'gardener', ...cue('Offer: anything to Gardener')),
  pair('use', '*', 'gardener', ...cue('Offer: anything to Gardener')),
];

const belfry: Rule[] = [
  on('whatis', 'slateBench', ...cue('What is: slate bench')),
  on('read', 'slateBench', ...cue('Read: slate bench')),
  when([state('chest', 0)], on('open', 'chest', { state: 'chest', to: 1 }, ...cue('Open: chest, shut'))),
  when([state('chest', 1)], on('close', 'chest', { state: 'chest', to: 0 })),
  on('whatis', 'chest', ...cue('What is: chest')),
  on('read', 'chest', ...cue('Read: chest')),
  on('whatis', 'greatBell', ...cue('What is: great bell')),
  on('read', 'greatBell', ...cue('Read: great bell')),
  ...['use', 'pull', 'push'].map((verb) => on(verb, 'greatBell', ...cue('Ring: great bell'))),
  on('whatis', 'balustrade', ...cue('What is: balustrade')),
  on('read', 'balustrade', ...cue('Read: balustrade')),
  on('use', 'balustrade', ...cue('Use: balustrade')),
  on('whatis', 'windHarp', ...cue('What is: wind-harp')),
  on('read', 'windHarp', ...cue('Read: wind-harp')),
  ...['use', 'push', 'pull'].map((verb) => on(verb, 'windHarp', ...cue('Play: wind-harp'))),
  on('whatis', 'ringer', ...cue('What is: Bell-Ringer'), talk('notice', 'ringer'), talk('small', 'ringer')),
  pair('give', '*', 'ringer', ...cue('Offer: anything to Bell-Ringer')),
  pair('use', '*', 'ringer', ...cue('Offer: anything to Bell-Ringer')),
];

const scriptorium: Rule[] = [
  on('whatis', 'cinderBowl', ...cue('What is: cinder bowl')),
  on('read', 'cinderBowl', ...cue('Read: cinder bowl')),
  on('whatis', 'cinderGauge', ...cue('What is: cinder gauge')),
  on('read', 'cinderGauge', ...cue('Read: cinder gauge')),
  on('whatis', 'draftWindow', ...cue('What is: drafty window')),
  on('read', 'draftWindow', ...cue('Read: drafty window')),
  on('open', 'draftWindow', ...cue('Open: drafty window')),
  on('whatis', 'starBooks', ...cue('What is: star charts')),
  on('read', 'starBooks', ...cue('Read: star charts')),
  on('whatis', 'loom', ...cue('What is: standing loom')),
  on('read', 'loom', ...cue('Read: standing loom')),
  on('use', 'loom', ...cue('Use: standing loom')),
  when([state('cabinet', 0)], on('open', 'cabinet', { state: 'cabinet', to: 1 }, ...cue('Open: prism cabinet, shut'))),
  when([state('cabinet', 1)], on('close', 'cabinet', { state: 'cabinet', to: 0 })),
  on('whatis', 'cabinet', ...cue('What is: prism cabinet')),
  on('read', 'cabinet', ...cue('Read: prism cabinet')),
  on('whatis', 'weaver', ...cue('What is: Weaver'), talk('notice', 'weaver'), talk('small', 'weaver')),
  pair('give', '*', 'weaver', ...cue('Offer: anything to Weaver')),
  pair('use', '*', 'weaver', ...cue('Offer: anything to Weaver')),
];

const sanctum: Rule[] = [
  when([dark], on('whatis', 'gloom', ...cue('What is: sanctum gloom, dark'))),
  on('whatis', 'gloom', ...cue('What is: sanctum gloom')),
  when([dark], on('walk', 'gloom', ...cue('Walk to: sanctum gloom, dark'))),
  when([dark], on('turnon', 'gloom', ...cue('Kindle: sanctum gloom, dark'))),
  when([dark], pair('use', '*', 'gloom', ...cue('Use: anything with sanctum gloom, dark'))),
  when([state('pedestalFire', 1)], on('whatis', 'pedestal', ...cue('What is: pedestal, lit'))),
  on('whatis', 'pedestal', ...cue('What is: pedestal')),
  pair('use', '*', 'pedestal', ...cue('Use: anything with pedestal')),
  when([flag('lightBound')], on('whatis', 'livingLight', ...cue('What is: Living Light, bound'))),
  when([flag('lightTuned')], on('whatis', 'livingLight', ...cue('What is: Living Light, tuned'))),
  on('whatis', 'livingLight', ...cue('What is: Living Light')),
  pair('use', '*', 'livingLight', ...cue('Use: anything with Living Light')),
  pair('give', '*', 'livingLight', ...cue('Offer: anything to Living Light')),
  pair('fix', 'livingLight', '*', ...cue('Attune: Living Light with anything')),
  on('whatis', 'echoWell', ...cue('What is: well of echoes')),
  on('read', 'echoWell', ...cue('Read: well of echoes')),
];

const kids: Rule[] = [
  pair('give', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ...cue('Offer: something carried to a friend')),
  pair('use', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ...cue('Offer: something carried to a friend')),
  on('whatis', '#kid', talk('sizeUp'), talk('chat', 'it')),
  on('push', '#kid', talk('jab'), { bond: -1, to: 'it' }, talk('comeback', 'it')),
  on('pull', '#kid', ...cue('Pull: a friend')),
];

const otherwise: Rule[] = [
  on('whatis', '*', ...cue('What is: anything')),
  ...['push', 'pull'].map((verb) => on(verb, '#item', ...cue('Push / Pull: something carried'))),
  ...['push', 'pull'].map((verb) => on(verb, '#person', ...cue('Push / Pull: a person'))),
  on('push', '*', talk('noPush')),
  on('pull', '*', talk('noPush')),
  on('pickup', '#person', ...cue('Take: a person')),
  on('pickup', '#item', ...cue('Take: something carried')),
  on('pickup', '*', talk('noPickup')),
  on('open', '#person', ...cue('Open: a person')),
  on('open', '*', talk('noOpen')),
  on('close', '*', ...cue('Close: anything')),
  on('read', '*', ...cue('Read: anything')),
  on('unlock', '*', ...cue('Unseal: anything')),
  pair('unlock', '*', '*', ...cue('Unseal: anything with anything')),
  on('fix', '#person', ...cue('Attune: a person')),
  on('fix', '*', talk('noFix')),
  pair('fix', '*', '*', ...cue('Attune: anything with anything')),
  on('turnon', '#person', ...cue('Kindle: a person')),
  on('turnon', '*', ...cue('Kindle: anything')),
  on('turnoff', '*', ...cue('Quench: anything')),
  on('give', '*', ...cue('Offer: anything')),
  pair('give', '*', '*', talk('noGive')),
  on('use', '*', ...cue('Use: anything')),
  pair('use', '*', '*', talk('noUse')),
];

export const rules: Rule[] = [...doors, ...cloister, ...nave, ...garden, ...belfry, ...scriptorium, ...sanctum, ...kids, ...otherwise];

export const gotIt = (id: string): Rule => when([has(id)], on('pickup', id, ...cue('Take: something already carried')));
