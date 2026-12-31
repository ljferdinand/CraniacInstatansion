/** What can happen at the Drive-In on any night, when nothing in catalog/ has a better idea. The first rule that fits wins, so exceptions come first. */
import type { Rule, Step } from '../../format/types.ts';
import { partingWords } from '../wins.ts';
import { KIDS, type Kid, at, flag, lost, on, pair, state, talk, open, when } from './script.ts';

const { cue } = open('story');

/** In front of the screen, where everything comes to a head. */
export const SCREEN_X = 752;

/** Back to the music there was before a scene brought its own: the room's, or the hum of reel seven. */
export const resume: Step[] = [{ if: [flag('sevenHum')], then: [{ tune: 'hum' }], else: [{ tune: null }] }];

/** Mr. Crumb on his way to have a word with somebody. He's heard before he's seen, and doesn't slow down. Look at the place he's going first. */
export const storms = (room: string, from: number, to: number, shout: Step[], ...reaction: Step[]): Step[] => [
  { place: 'crumbOut', room, at: { x: from, y: 112, face: from < to ? 'E' : 'W' } },
  { tune: 'storming' },
  ...shout,
  ...reaction,
  { walk: 'crumbOut', to: { x: to, y: 112 } },
  { face: 'crumbOut', to: 'S' },
  ...resume,
];

// ---- Mr. Crumb and his booth ----

const crumb: Rule[] = [
  ...['use', 'turnon'].map((verb) => on(verb, 'horn', ...cue('Use / Turn on: horn'), { cut: 'gate', x: 360 }, ...cue('Use / Turn on: horn', 2), { back: true },
    ...cue('Use / Turn on: horn', 3))),
  on('whatis', 'horn', ...cue('What is: horn')),
  on('turnoff', 'horn', ...cue('Turn off: horn')),
  on('whatis', 'crumb', ...cue('What is: Mr. Crumb')),
  on('heckle', 'crumb', ...cue('Heckle: Mr. Crumb'), talk('notice', 'crumb'), talk('small', 'crumb')),
  pair('bribe', 'crumb', '*', ...cue('Bribe: Mr. Crumb with anything')),
  pair('give', '*', 'crumb', ...cue('Give: anything to Mr. Crumb')),
  on('whatis', 'crumbOut', ...cue('What is: Mr. Crumb, out of his booth')),
  on('heckle', 'crumbOut', ...cue('Heckle: Mr. Crumb, out of his booth')),
  on('whatis', 'ticketWindow', ...cue('What is: ticket window')),
  on('whatis', 'ticketBooth', ...cue('What is: ticket booth')),
  on('open', 'ticketBooth', ...cue('Open: ticket booth')),
  on('whatis', 'honkSign', ...cue('What is: sign at the gate')),
  on('read', 'honkSign', ...cue('Read: sign at the gate')),
  on('pickup', 'honkSign', ...cue('Pick up: sign at the gate')),
];

// ---- The car, every inch of it ----

const car: Rule[] = [
  when([state('trunk', 0)], on('open', 'trunk', { state: 'trunk', to: 1 }, ...cue('Open: trunk, trunk shut'))),
  when([state('trunk', 1)], on('close', 'trunk', { state: 'trunk', to: 0 })),
  on('whatis', 'trunk', ...cue('What is: trunk')),

  when([state('hood', 0)], on('open', 'hood', { state: 'hood', to: 1 }, ...cue('Open: hood, hood shut'))),
  when([state('hood', 1)], on('close', 'hood', { state: 'hood', to: 0 })),
  on('whatis', 'hood', ...cue('What is: hood')),

  when([state('frontDoor', 0)], on('open', 'frontDoor', { state: 'frontDoor', to: 1 }, ...cue('Open: car door, car door shut'))),
  when([state('frontDoor', 1)], on('close', 'frontDoor', { state: 'frontDoor', to: 0 })),
  when([state('frontDoor', 0)], on('whatis', 'frontDoor', ...cue('What is: car door, car door shut'))),
  on('whatis', 'frontDoor', ...cue('What is: car door')),
  on('open', 'backDoor', ...cue('Open: back door')),
  on('whatis', 'backDoor', ...cue('What is: back door')),
  on('whatis', 'windshield', ...cue('What is: windshield')),
  on('read', 'windshield', ...cue('Read: windshield')),
  on('whatis', 'roofRack', ...cue('What is: roof rack')),
  on('whatis', 'tire', ...cue('What is: front tire')),
  on('whatis', '#car', ...cue('What is: any other part of the car')),
  on('open', '#car', ...cue('Open: any other part of the car')),
  on('heckle', '#car', ...cue('Heckle: any other part of the car')),
  on('pickup', '#car', ...cue('Pick up: any other part of the car')),
  on('use', '#car', ...cue('Use: any other part of the car')),
  on('turnon', '#car', ...cue('Turn on: any other part of the car')),
  on('unlock', '#car', ...cue('Unlock: any other part of the car')),
];

// ---- Getting around ----

export const mummyGoesHome: Step[] = [
  ...cue('The mummy goes home'),
  { walk: 'mummy', to: { x: 712, y: 98 } },
  { hide: 'mummy' },
  { state: 'screen', to: 2 },
  { wait: 60 },
  ...cue('The mummy goes home', 2),
];

/** The kid takes a look around, and whoever is there says hello. */
export const comeIn: Step[] = [talk('arrive'), talk('greet', 'friend')];

const doors: Rule[] = [
  on('walk', 'gateRoad', { goto: 'gate', at: { x: 440, y: 114, face: 'W' } }, ...comeIn),
  on('walk', 'lotRoad', { goto: 'lot', at: { x: 48, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'snackDoor', { goto: 'snackBar', at: { x: 56, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'lotDoor', { goto: 'lot', at: { x: 120, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'swingsPath', { goto: 'playground', at: { x: 40, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'lotPath', { goto: 'lot', at: { x: 904, y: 114, face: 'W' } }, ...comeIn),
  on('walk', 'backPath', { goto: 'behind', at: { x: 48, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'playPath', { goto: 'playground', at: { x: 432, y: 114, face: 'W' } }, ...comeIn),
  on('walk', 'ladder', { goto: 'booth', at: { x: 72, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'hatch', { goto: 'lot', at: { x: 56, y: 110, face: 'S' } }, ...comeIn),
  when([flag('restroomOpen')], on('walk', 'restroomDoor', { goto: 'restroom', at: { x: 56, y: 114, face: 'E' } }, ...comeIn)),
  on('walk', 'restroomDoor', ...cue('Walk to: restroom')),
  on('walk', 'restroomOut', { goto: 'lot', at: { x: 188, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'road', ...cue('Walk to: road home')),

  on('open', 'snackDoor', ...cue('Open: snack bar')),
  on('close', 'snackDoor', ...cue('Close: snack bar')),
  on('whatis', 'snackDoor', ...cue('What is: snack bar')),
  on('whatis', 'ladder', ...cue('What is: ladder')),
  on('read', '#way', ...cue('Read: any way out')),
  on('whatis', '#way', ...cue('What is: any way out')),
  on('open', '#way', ...cue('Open: any way out')),
];

// ---- Mrs. Pell, her speaker, and the restroom ----

const pell: Rule[] = [
  pair('use', '*', 'deadSpeaker', ...cue('Use: anything with dead speaker')),
  when([state('deadSpeaker', 1)], on('whatis', 'deadSpeaker', ...cue('What is: dead speaker, dead speaker mended'))),
  when([state('deadSpeaker', 1)], on('turnon', 'deadSpeaker', ...cue('Turn on: dead speaker, dead speaker mended'))),
  on('pickup', 'deadSpeaker', ...cue('Pick up: dead speaker')),
  when([state('deadSpeaker', 1)], on('whatis', 'pell', ...cue('What is: Mrs. Pell, dead speaker mended'))),
  when([state('deadSpeaker', 1)], on('heckle', 'pell', ...cue('Heckle: Mrs. Pell, dead speaker mended'), talk('notice', 'pell'), talk('small', 'pell'))),
  pair('give', '*', 'pell', ...cue('Give: anything to Mrs. Pell')),
  pair('bribe', 'pell', '*', ...cue('Bribe: Mrs. Pell with anything')),
  on('whatis', 'convertible', ...cue('What is: convertible')),
  on('open', 'convertible', ...cue('Open: convertible')),
  on('pickup', 'convertible', ...cue('Pick up: convertible')),

  when([flag('restroomOpen')], pair('unlock', 'restroomDoor', '*', ...cue('Unlock: restroom with anything, once the restroom is open'))),
  pair('unlock', 'restroomDoor', '*', ...cue('Unlock: restroom with anything')),
  when([flag('restroomOpen')], on('open', 'restroomDoor', ...cue('Open: restroom, once the restroom is open'))),
  on('open', 'restroomDoor', ...cue('Open: restroom')),
  on('whatis', 'restroomDoor', ...cue('What is: restroom')),

  ...['stall', 'stallMan'].flatMap((id) => [
    on('heckle', id, ...cue('Heckle: occupied stall / the man in the stall'), talk('small', 'stallMan')),
    on('whatis', id, ...cue('What is: occupied stall / the man in the stall')),
    on('open', id, ...cue('Open: occupied stall / the man in the stall')),
    pair('give', '*', id, ...cue('Give: anything to occupied stall / the man in the stall')),
    on('pickup', id, ...cue('Pick up: occupied stall / the man in the stall')),
  ]),
  pair('bribe', 'stallMan', '*', ...cue('Bribe: the man in the stall with anything')),
  on('read', 'graffiti', ...cue('Read: graffiti')),
  on('whatis', 'graffiti', ...cue('What is: graffiti')),
  on('whatis', 'otherStall', ...cue('What is: other stall')),
  on('open', 'otherStall', ...cue('Open: other stall')),
  on('read', 'otherStall', ...cue('Read: other stall')),
  on('whatis', 'mirror', ...cue('What is: mirror')),
  on('heckle', 'mirror', ...cue('Heckle: mirror')),
  on('whatis', 'sink', ...cue('What is: sink')),
  on('turnon', 'sink', ...cue('Turn on: sink')),
  on('turnon', 'dryer', ...cue('Turn on: hand dryer')),
  on('whatis', 'dryer', ...cue('What is: hand dryer')),
];

// ---- The snack bar ----

const snackBar: Rule[] = [
  pair('bribe', 'clerk', '*', ...cue('Bribe: snack clerk with anything')),
  pair('give', '*', 'clerk', ...cue('Give: anything to snack clerk')),
  on('whatis', 'clerk', ...cue('What is: snack clerk')),
  on('heckle', 'clerk', ...cue('Heckle: snack clerk'), talk('notice', 'clerk'), talk('small', 'clerk')),
  on('rewind', 'clerk', ...cue('Rewind: snack clerk')),
  on('pickup', 'clerk', ...cue('Pick up: snack clerk')),
  on('pickup', 'cups', ...cue('Pick up: paper cones')),
  on('whatis', 'cups', ...cue('What is: paper cones')),
  on('turnon', 'cups', ...cue('Turn on: paper cones')),
  on('read', 'poster', ...cue('Read: poster')),
  on('whatis', 'poster', ...cue('What is: poster')),
  on('pickup', 'poster', ...cue('Pick up: poster')),
  on('turnon', 'popcorn', ...cue('Turn on: popcorn machine')),
  on('turnoff', 'popcorn', ...cue('Turn off: popcorn machine')),
  on('open', 'popcorn', ...cue('Open: popcorn machine')),
  on('whatis', 'popcorn', ...cue('What is: popcorn machine')),
  when([state('cabinet', 0)], on('open', 'cabinet', { state: 'cabinet', to: 1 }, ...cue('Open: supply cabinet, supply cabinet shut'))),
  when([state('cabinet', 1)], on('close', 'cabinet', { state: 'cabinet', to: 0 })),
  on('whatis', 'cabinet', ...cue('What is: supply cabinet')),
  on('read', 'menu', ...cue('Read: menu')),
  on('whatis', 'menu', ...cue('What is: menu')),
];

// ---- Light: a jar, a dark playground, and some volunteers ----

const lightsOut: Step[] = [{ state: 'playSwitch', to: 1 }, { state: 'darkness', to: 1 }, ...cue('Playground lights out')];
const lightsOn: Step[] = [{ state: 'playSwitch', to: 0 }, { state: 'darkness', to: 0 }, ...cue('Playground lights on')];
const grounds: Rule[] = [
  on('pickup', 'fireflies', ...cue('Pick up: fireflies')),
  pair('use', '*', 'fireflies', ...cue('Use: anything with fireflies')),
  on('whatis', 'fireflies', ...cue('What is: fireflies')),
  when([state('darkness', 1)], on('whatis', 'floodlight', ...cue('What is: floodlight, the dark there'))),
  on('whatis', 'floodlight', ...cue('What is: floodlight')),
  on('turnoff', 'floodlight', ...cue('Turn off: floodlight')),
  on('turnon', 'floodlight', ...cue('Turn on: floodlight')),
  on('whatis', 'swings', ...cue('What is: swings')),
  on('use', 'swings', ...cue('Use: swings')),
  on('whatis', 'slide', ...cue('What is: slide')),
  on('use', 'slide', ...cue('Use: slide')),
  on('heckle', 'slide', ...cue('Heckle: slide')),

  when([state('breakers', 0)], on('open', 'breakers', { state: 'breakers', to: 1 }, ...cue('Open: breaker box, breaker box shut'))),
  when([state('breakers', 1)], on('close', 'breakers', { state: 'breakers', to: 0 })),
  on('read', 'breakers', ...cue('Read: breaker box')),
  on('whatis', 'breakers', ...cue('What is: breaker box')),
  ...['use', 'turnoff', 'pickup'].map((verb) => when([state('playSwitch', 0)], on(verb, 'playSwitch', ...lightsOut))),
  ...['use', 'turnon'].map((verb) => when([state('playSwitch', 1)], on(verb, 'playSwitch', ...lightsOn))),
  on('whatis', 'playSwitch', ...cue('What is: playground switch')),
  on('read', 'playSwitch', ...cue('Read: playground switch')),
  pair('use', '*', 'fuseSocket', ...cue('Use: anything with fuse socket')),
  when([state('fuseSocket', 1)], on('whatis', 'fuseSocket', ...cue('What is: fuse socket, fuse socket filled'))),
  when([state('fuseSocket', 1)], on('pickup', 'fuseSocket', ...cue('Pick up: fuse socket, fuse socket filled'))),
  on('read', 'fuseSocket', ...cue('Read: fuse socket')),
  on('whatis', 'hole', ...cue('What is: hole')),
  on('walk', 'hole', ...cue('Walk to: hole')),
  on('whatis', 'crate', ...cue('What is: crate')),
  on('open', 'crate', ...cue('Open: crate')),
  on('pickup', 'crate', ...cue('Pick up: crate')),
  on('heckle', 'crate', ...cue('Heckle: crate')),
  pair('give', '*', 'crate', ...cue('Give: anything to crate')),
];

// ---- The pay phone, and what Gus can do to one ----

const phone: Rule[] = [
  ...['open', 'pickup', 'use'].map((verb) => on(verb, 'coinReturn', ...cue('Open / Pick up / Use: coin return'))),
  on('whatis', 'coinReturn', ...cue('What is: coin return')),
  pair('use', 'quarter', 'phone', ...cue('Use: quarter with pay phone')),
  on('use', 'phone', ...cue('Use: pay phone')),
  on('whatis', 'phone', ...cue('What is: pay phone')),
  on('pickup', 'phone', ...cue('Pick up: pay phone')),
  on('read', 'marquee', ...cue('Read: marquee')),
  on('whatis', 'marquee', ...cue('What is: marquee')),
  on('whatis', 'road', ...cue('What is: road home')),
];

// ---- The projector ----

const showtime: Step[] = [
  { state: 'beam', to: 1 },
  { state: 'screen', to: 1 },
  ...cue('Starting the projector'),
  { cut: 'lot', x: SCREEN_X },
  { wait: 60 },
  {
    if: [flag('wrapped')],
    then: mummyGoesHome,
    else: cue('Starting the projector', 2),
  },
  { back: true },
];

const inTomb = (settled: boolean) => (k: Kid): Rule => {
  const others = KIDS.filter((o) => o !== k);
  return when([at(k, 'tomb'), flag('settled', settled)], on('rewind', 'projector',
    ...cue('Winding the film back'),
    { cut: 'lot', x: SCREEN_X },
    ...(settled ? [{ state: 'screen', to: 1 }] as Step[] : []),
    { wait: 60 },
    { place: k, room: 'lot', at: { x: SCREEN_X, y: 112, face: 'S' } },
    ...(settled ? [
      ...cue('Winding the film back', 2, { by: k }),
      { place: others[0], room: 'lot', at: { x: SCREEN_X - 44, y: 116, face: 'E' } },
      { place: others[1], room: 'lot', at: { x: SCREEN_X + 44, y: 116, face: 'W' } },
      ...cue('Winding the film back', 3, { by: others[0] }),
      { wait: 30 },
      { state: 'screen', to: 3 },
      { wait: 60 },
      talk('lookBack', others[1]),
      ...partingWords,
      ...storms('lot', SCREEN_X + 184, SCREEN_X + 88, cue('Winding the film back', 4)),
      ...cue('Winding the film back', 5),
      ...KIDS.map((gone): Step => ({ if: [flag(lost(gone))], then: [
        { wait: 60 },
        ...cue('Winding the film back', 6, { as: 'theEnd', blanks: { them: gone } }),
      ] })),
      ...cue('Winding the film back', 7, { as: 'theEnd' }),
    ] as Step[] : [
      ...cue('Winding the film back', 8, { by: k }),
      { back: true },
    ] as Step[])));
};

const projector: Rule[] = [
  pair('use', '*', 'projector', ...cue('Use: anything with projector')),
  when([state('beam', 1)], on('turnon', 'projector', ...cue('Turn on: projector, the beam on'))),
  when([state('lamp', 0)], on('turnon', 'projector', ...cue('Turn on: projector, the lamp out'))),
  when([state('reelOn', 0)], on('turnon', 'projector', ...cue('Turn on: projector, the film missing'))),
  when([state('fuseSocket', 0)], on('turnon', 'projector', ...cue('Turn on: projector, fuse socket empty'))),
  on('turnon', 'projector', ...showtime),
  when([state('beam', 1)], on('turnoff', 'projector', ...cue('Turn off: projector, the beam on'))),
  on('turnoff', 'projector', ...cue('Turn off: projector')),
  ...KIDS.map(inTomb(true)),
  ...KIDS.map(inTomb(false)),
  when([state('beam', 1)], on('rewind', 'projector', ...cue('Rewind: projector, the beam on'))),
  on('rewind', 'projector', ...cue('Rewind: projector')),
  on('whatis', 'projector',
    ...cue('What is: projector'),
    { if: [state('lamp', 0)], then: cue('What is: projector', 2) },
    { if: [state('reelOn', 0)], then: cue('What is: projector', 3) },
    { if: [state('fuseSocket', 0)], then: cue('What is: projector', 4) },
    { if: [state('beam', 1)], then: cue('What is: projector', 5) }),
  on('use', 'projector', ...cue('Use: projector')),
  on('read', 'projector', ...cue('Read: projector')),
  on('open', 'projector', ...cue('Open: projector')),
  on('whatis', 'shelf', ...cue('What is: shelf of reels')),
  on('pickup', 'shelf', ...cue('Pick up: shelf of reels')),
  on('read', 'shelf', ...cue('Read: shelf of reels')),
  on('read', 'note', ...cue('Read: note')),
  on('whatis', 'note', ...cue('What is: note')),
  on('whatis', 'boothWindow', ...cue('What is: window')),
  on('heckle', 'boothWindow', ...cue('Heckle: window')),
];

// ---- The mummy, out here and in there ----

const mummy: Rule[] = [
  when([flag('wrapped')], pair('rewind', 'mummy', '*', ...cue('Rewind: mummy with anything, once he is wrapped'))),
  pair('rewind', 'mummy', '*', ...cue('Rewind: mummy with anything')),
  pair('bribe', 'mummy', '*', ...cue('Bribe: mummy with anything')),
  pair('give', '*', 'mummy', ...cue('Give: anything to mummy')),
  when([flag('wrapped')], on('whatis', 'mummy', ...cue('What is: mummy, once he is wrapped'))),
  on('whatis', 'mummy', talk('seeMummy')),
  when([flag('wrapped')], on('heckle', 'mummy', ...cue('Heckle: mummy, once he is wrapped'))),
  on('heckle', 'mummy', ...cue('Heckle: mummy'), talk('notice', 'mummy'), ...cue('Heckle: mummy', 2)),
  on('open', 'mummy', ...cue('Open: mummy')),
  on('pickup', 'mummy', ...cue('Pick up: mummy')),
  on('read', 'mummy', ...cue('Read: mummy')),

  ...KIDS.map((k) => when([state('screen', 2), at(k, 'tomb')], on('walk', 'screen', ...cue('Walk to: movie screen, movie screen showing him, with a kid in there')))),
  when([state('screen', 2)], on('walk', 'screen',
    { goto: 'tomb', at: { x: 264, y: 118, face: 'W' } },
    ...cue('Walk to: movie screen, movie screen showing him'))),
  when([state('screen', 1)], on('walk', 'screen', ...cue('Walk to: movie screen, movie screen running without him'))),
  on('walk', 'screen', ...cue('Walk to: movie screen')),
  when([state('screen', 2)], on('whatis', 'screen', ...cue('What is: movie screen, movie screen showing him'))),
  when([state('screen', 1)], on('whatis', 'screen', ...cue('What is: movie screen, movie screen running without him'))),
  on('whatis', 'screen', ...cue('What is: movie screen')),
  on('heckle', 'screen', ...cue('Heckle: movie screen')),
  on('rewind', 'screen', ...cue('Rewind: movie screen')),

  pair('rewind', 'filmMummy', '*', ...cue('Rewind: the mummy in the film with anything')),
  pair('give', '*', 'filmMummy', ...cue('Give: anything to the mummy in the film')),
  pair('bribe', 'filmMummy', '*', ...cue('Bribe: the mummy in the film with anything')),
  on('whatis', 'filmMummy', ...cue('What is: the mummy in the film')),
  on('heckle', 'filmMummy', ...cue('Heckle: the mummy in the film')),
  when([state('sarcophagus', 1)], on('whatis', 'sarcophagus', ...cue('What is: sarcophagus, sarcophagus closed'))),
  on('whatis', 'sarcophagus', ...cue('What is: sarcophagus')),
  when([state('sarcophagus', 1)], on('open', 'sarcophagus', ...cue('Open: sarcophagus, sarcophagus closed'))),
  on('open', 'sarcophagus', ...cue('Open: sarcophagus')),
  on('close', 'sarcophagus', ...cue('Close: sarcophagus')),
  on('read', 'hieroglyphs', ...cue('Read: hieroglyphs')),
  on('whatis', 'hieroglyphs', ...cue('What is: hieroglyphs')),
  on('whatis', 'torch', ...cue('What is: torch')),
  on('pickup', 'torch', ...cue('Pick up: torch')),
  on('whatis', 'audience', ...cue('What is: audience')),
  on('walk', 'audience', ...cue('Walk to: audience')),
  on('heckle', 'audience', ...cue('Heckle: audience')),
];

const speaker: Rule[] = [
  on('turnon', 'speaker', { set: 'speakerOn', to: true }, ...cue('Turn on: speaker')),
  when([flag('speakerOn')], on('turnoff', 'speaker', { set: 'speakerOn', to: false }, ...cue('Turn off: speaker, once it is on'))),
  on('turnoff', 'speaker', ...cue('Turn off: speaker')),
  on('use', 'speaker', ...cue('Use: speaker')),
  on('whatis', 'speaker', ...cue('What is: speaker')),
  on('heckle', 'speaker', ...cue('Heckle: speaker')),
  on('rewind', 'speaker', ...cue('Rewind: speaker')),
];

const kids: Rule[] = [
  pair('give', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ...cue('Give: something carried to a friend')),
  pair('use', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ...cue('Use: something carried with a friend')),
  on('whatis', '#kid', talk('sizeUp'), talk('chat', 'it')),
  on('heckle', '#kid', talk('jab'), { bond: -1, to: 'it' }, talk('comeback', 'it')),
  pair('bribe', '#kid', '*', ...cue('Bribe: a friend with anything')),
  on('rewind', '#kid', ...cue('Rewind: a friend')),
];

/** Nothing special: wrong answers still earn a joke. */
const otherwise: Rule[] = [
  on('whatis', '*', ...cue('What is: anything')),
  on('pickup', '#person', ...cue('Pick up: a person')),
  on('pickup', '#item', ...cue('Pick up: something carried')),
  on('pickup', '*', talk('noPickup')),
  on('open', '*', talk('noOpen')),
  on('close', '*', ...cue('Close: anything')),
  on('read', '*', ...cue('Read: anything')),
  on('unlock', '*', ...cue('Unlock: anything')),
  on('turnon', '#person', ...cue('Turn on: a person')),
  on('turnon', '*', ...cue('Turn on: anything')),
  on('turnoff', '*', ...cue('Turn off: anything')),
  on('heckle', '*', talk('boo')),
  on('rewind', '*', ...cue('Rewind: anything')),
  on('bribe', '*', ...cue('Bribe: anything')),
  pair('bribe', '*', '*', ...cue('Bribe: anything with anything')),
  on('give', '*', ...cue('Give: anything')),
  pair('give', '*', '*', talk('noGive')),
  on('use', '*', ...cue('Use: anything')),
  pair('use', '*', '*', talk('noUse')),
];

export const rules: Rule[] = [
  ...crumb, ...car, ...doors, ...pell, ...snackBar, ...grounds, ...phone, ...projector, ...mummy, ...speaker, ...kids, ...otherwise,
];
