import type { Game, Rule, Step } from '../../format/types.ts';
import { LOT_SHARED, SNACK_SHARED, images, lotImage, snackImage } from './art.ts';
import { clerk, gus, mummy, roxy } from './sprites.ts';

/** What the kid being played says: one line for both, or one each. */
const ego = (roxyLine: string, gusLine?: string): Step =>
  ({ say: 'ego', line: gusLine === undefined ? roxyLine : { roxy: roxyLine, gus: gusLine } });
const says = (who: string, line: string): Step => ({ say: who, line });

const sendMummyHome: Step[] = [
  ego('Hold still. This is two-ply.', 'Arms up, big guy. This is the good stuff.'),
  { lose: 'napkins' },
  { wait: 40 },
  says('mummy', 'Oh. OH. That is so supportive.'),
  says('mummy', 'Forget the refund. I have a third act to get to.'),
  { walk: 'mummy', to: { x: 536, y: 96 } },
  { hide: 'mummy' },
  { wait: 40 },
  ego('He fixed the plot hole. By standing in it.', 'Nobody tell him how it ends.'),
  { end: 'THE END. The mummy got his closure, and the snack bar is out of napkins.' },
];

const clerkTrade: Step[] = [
  says('clerk', 'Are those... dills?'),
  ego('They were in a hot car.', 'It hurts me to do this.'),
  says('clerk', "That's how I like them."),
  { lose: 'pickles' },
  { take: 'key' },
  says('clerk', 'Here. Supply cabinet. Take whatever. I was never here.'),
];

const rules: Rule[] = [
  // Getting around.
  { verb: 'walk', a: 'snackDoor', do: [{ goto: 'snackBar', at: { x: 48, y: 112, face: 'E' } }] },
  { verb: 'open', a: 'snackDoor', do: [ego("It's open. The hinges gave up in '79.")] },
  { verb: 'close', a: 'snackDoor', do: [ego('It has forgotten how.')] },
  { verb: 'walk', a: 'lotDoor', do: [{ goto: 'lot', at: { x: 112, y: 108, face: 'S' } }] },

  // The winning move, three ways to say it.
  { verb: 'rewind', a: 'mummy', b: 'napkins', do: sendMummyHome },
  { verb: 'give', a: 'napkins', b: 'mummy', do: sendMummyHome },
  { verb: 'use', a: 'napkins', b: 'mummy', do: sendMummyHome },

  // The mummy.
  {
    verb: 'whatis', a: 'mummy',
    do: [
      ego('Okay, no. That mummy keeps tucking itself in.', "He's leaving bits of himself everywhere."),
      ego("He's coming undone, and he knows it.", 'Dibs on not cleaning that up.'),
    ],
  },
  { verb: 'heckle', a: 'mummy', do: [ego('Down in front!', 'Hey! You make a better door than a window!'), says('mummy', 'I am AWARE that I am unraveling, thank you.')] },
  { verb: 'rewind', a: 'mummy', b: 'pickles', do: [ego('He needs wrapping, not brining.', "He's already preserved.")] },
  { verb: 'rewind', a: 'mummy', b: '*', do: [ego('Right idea. Wrong material.')] },
  { verb: 'bribe', a: 'mummy', b: '*', do: [says('mummy', 'I was buried with better.')] },
  { verb: 'give', a: '*', b: 'mummy', do: [says('mummy', 'Will that hold me together? No? Then no.')] },
  { verb: 'open', a: 'mummy', do: [says('mummy', 'Excuse me!')] },
  { verb: 'pickup', a: 'mummy', do: [ego('He comes away in my hand. A little.', 'He sheds.'), says('mummy', 'Put that BACK.')] },
  { verb: 'read', a: 'mummy', do: [ego('It says "Dry clean only."')] },

  // The trunk and what's in it.
  { verb: 'open', a: 'trunk', when: [{ state: 'trunk', is: 0 }], do: [{ state: 'trunk', to: 1 }, ego("It wasn't even locked.")] },
  { verb: 'open', a: 'trunk', do: [ego("It's open.")] },
  { verb: 'close', a: 'trunk', when: [{ state: 'trunk', is: 1 }], do: [{ state: 'trunk', to: 0 }] },
  { verb: 'close', a: 'trunk', do: [ego("It's closed.")] },
  { verb: 'unlock', a: 'trunk', do: [ego("It isn't locked. Nobody steals a wagon.")] },
  { verb: 'whatis', a: 'trunk', do: [ego('The trunk of a wagon. Somebody left in a hurry.', "A trunk. Trunks have snacks. That's science.")] },
  { verb: 'pickup', a: 'pickles', when: [{ has: 'pickles', is: false }], do: [{ take: 'pickles' }, ego('Warm pickles. My night is complete.', 'Come to papa.')] },
  { verb: 'whatis', a: 'pickles', do: [ego('A jar of dills. Best before last summer.', 'A whole jar. Unattended. In this economy.')] },
  { verb: 'open', a: 'pickles', do: [ego('If I open it, Gus will hear.', 'If I open it, there will be no pickles.')] },
  { verb: 'read', a: 'pickles', do: [ego('"Property of the night shift. Yes, YOU."')] },

  // The speaker gives one clue.
  {
    verb: 'turnon', a: 'speaker',
    do: [
      { set: 'speakerOn', to: true },
      says('narrator', '"Professor! He is unraveling! Only a fresh wrapping can send him back!"'),
      ego('Subtle.', 'Fresh wrap? Now I want a burrito.'),
    ],
  },
  { verb: 'use', a: 'speaker', do: [ego('It has a knob. I should turn it on.')] },
  { verb: 'turnoff', a: 'speaker', when: [{ flag: 'speakerOn', is: true }], do: [{ set: 'speakerOn', to: false }, says('narrator', '*click*')] },
  { verb: 'turnoff', a: 'speaker', do: [ego("It's off. That's just the wind.")] },
  { verb: 'whatis', a: 'speaker', do: [ego('A drive-in speaker. Mono, and proud of it.', "It's a tiny drive-thru that never takes your order.")] },
  { verb: 'heckle', a: 'speaker', do: [ego('Get to the plot!', 'Nobody talks like that!')] },
  { verb: 'rewind', a: 'speaker', do: [says('narrator', '"!kcab mih dnes nac gnipparw hserf a ylnO"')] },

  // The screen.
  { verb: 'whatis', a: 'screen', do: [ego('"Curse of the Loose Thread." It has a mummy-shaped hole in it.', 'A movie screen. The mummy part is missing.')] },
  { verb: 'walk', a: 'screen', do: [ego("The hole isn't my size.")] },
  { verb: 'heckle', a: 'screen', do: [ego('The book was better!', 'More explosions!')] },
  { verb: 'rewind', a: 'screen', do: [ego("You can't rewind a movie from out here. I've tried.", 'I missed the start too.')] },

  // The clerk.
  { verb: 'give', a: 'pickles', b: 'clerk', do: clerkTrade },
  { verb: 'bribe', a: 'clerk', b: 'pickles', do: clerkTrade },
  { verb: 'use', a: 'pickles', b: 'clerk', do: clerkTrade },
  { verb: 'bribe', a: 'clerk', b: '*', do: [says('clerk', 'I do not want that. I want pickles. I always want pickles.')] },
  { verb: 'give', a: '*', b: 'clerk', do: [says('clerk', 'Is it a pickle? Then no.')] },
  {
    verb: 'whatis', a: 'clerk',
    do: [ego('The snack clerk. Name tag says "ASK ME LATER."', "The snack clerk. They're out of pickles and it shows.")],
  },
  {
    verb: 'heckle', a: 'clerk',
    do: [ego('Is there any service here?', 'Hey! My nachos had a hair in them!'), says('clerk', 'No questions. No refunds. No pickles, either. Some night.')],
  },
  { verb: 'rewind', a: 'clerk', do: [says('clerk', 'Please. Any earlier in this shift and I scream.')] },
  { verb: 'pickup', a: 'clerk', do: [says('clerk', 'I get off at never.')] },

  // The poster gives the other clue.
  {
    verb: 'read', a: 'poster',
    do: [says('narrator', '"NEW! Jumbo napkin roll. Now 2-PLY! Holds ANYTHING together!"'), ego('Bold claim for a napkin.', 'It has never met my nachos.')],
  },
  { verb: 'whatis', a: 'poster', do: [ego('A poster about napkins. There is small print to read.', 'Napkins got a poster. I never got a poster.')] },
  { verb: 'pickup', a: 'poster', do: [ego("It's load-bearing.")] },

  // The popcorn machine.
  { verb: 'turnon', a: 'popcorn', do: [ego("It's on. It has been on since Tuesday.")] },
  { verb: 'turnoff', a: 'popcorn', do: [says('clerk', 'Touch that and we both go up.')] },
  { verb: 'open', a: 'popcorn', do: [says('clerk', 'Do not let them out.')] },
  { verb: 'whatis', a: 'popcorn', do: [ego('Popcorn. It moves when I look away.', 'Popcorn! ...It blinked at me.')] },

  // The cabinet and the napkins.
  { verb: 'unlock', a: 'cabinet', b: 'key', when: [{ flag: 'unlocked', is: false }], do: [{ set: 'unlocked', to: true }, ego('Click. I feel like a manager.', 'Click. Snack vault, here I come.')] },
  { verb: 'use', a: 'key', b: 'cabinet', when: [{ flag: 'unlocked', is: false }], do: [{ set: 'unlocked', to: true }, ego('Click. I feel like a manager.', 'Click. Snack vault, here I come.')] },
  { verb: 'unlock', a: 'cabinet', b: 'key', do: [ego("It's already unlocked.")] },
  { verb: 'use', a: 'key', b: 'cabinet', do: [ego("It's already unlocked.")] },
  { verb: 'unlock', a: 'cabinet', b: '*', do: [ego("That's not a key. I checked with my eyes.")] },
  { verb: 'open', a: 'cabinet', when: [{ flag: 'unlocked', is: false }], do: [ego('Locked.'), says('clerk', 'Staff only. I am staff. I also may not.')] },
  { verb: 'open', a: 'cabinet', when: [{ state: 'cabinet', is: 0 }], do: [{ state: 'cabinet', to: 1 }, ego('Napkins. Nothing but napkins and regret.', 'This is the worst vault.')] },
  { verb: 'open', a: 'cabinet', do: [ego("It's open.")] },
  { verb: 'close', a: 'cabinet', when: [{ state: 'cabinet', is: 1 }], do: [{ state: 'cabinet', to: 0 }] },
  { verb: 'close', a: 'cabinet', do: [ego("It's closed.")] },
  { verb: 'whatis', a: 'cabinet', do: [ego('The supply cabinet. The clerk guards it by not caring.', 'If I were a snack, I would hide in there.')] },
  { verb: 'pickup', a: 'napkins', when: [{ has: 'napkins', is: false }], do: [{ take: 'napkins' }, ego('Jumbo. Two-ply. I feel powerful.', 'This is as big as my head.')] },
  { verb: 'whatis', a: 'napkins', do: [ego('A jumbo roll of two-ply. You could wrap a car.', 'A roll of napkins the size of a ham.')] },
  { verb: 'rewind', a: 'napkins', do: [ego("It's rolled already. Something else here isn't.")] },
  { verb: 'whatis', a: 'key', do: [ego('A key on a pickle-shaped fob.')] },

  // The other kid.
  { verb: 'give', a: '#item', b: '#kid', do: [{ handOver: true }, ego('Here. Hold this.', "Hold this. Don't eat it.")] },
  { verb: 'whatis', a: 'roxy', do: [ego('Roxy. She has seen this one eleven times.')] },
  { verb: 'whatis', a: 'gus', do: [ego('Gus. He came for the food.')] },
  { verb: 'heckle', a: '#kid', do: [ego('Nice hat, Gus.', 'Nice glasses, Rox.')] },
  { verb: 'bribe', a: '#kid', b: '*', do: [ego("Gus can be bought. I'd rather not start.", 'Roxy only takes film trivia.')] },
  { verb: 'rewind', a: '#kid', do: [ego('We have all said things tonight.')] },

  // Nothing special: wrong answers still earn a joke.
  { verb: 'whatis', a: '*', do: [ego('Exactly what it looks like.')] },
  { verb: 'pickup', a: '#person', do: [ego('We are not on those terms.')] },
  { verb: 'pickup', a: '#item', do: [ego('I already have it.')] },
  { verb: 'pickup', a: '*', do: [ego('It would ruin the line of my jacket.', "I'm saving my arms for snacks.")] },
  { verb: 'open', a: '*', do: [ego("That doesn't open. Not twice, anyway.")] },
  { verb: 'close', a: '*', do: [ego("It's as closed as it gets.")] },
  { verb: 'read', a: '*', do: [ego("I'll wait for the movie.", 'No menu on it. Not interested.')] },
  { verb: 'unlock', a: '*', do: [ego('No keyhole. I looked.')] },
  { verb: 'turnon', a: '#person', do: [ego('This is not that kind of movie.')] },
  { verb: 'turnon', a: '*', do: [ego('No switch.')] },
  { verb: 'turnoff', a: '*', do: [ego("It's as off as it's going to be.")] },
  { verb: 'heckle', a: '*', do: [ego('Boo! ...It takes it well.')] },
  { verb: 'rewind', a: '*', do: [ego("I can't take that back.")] },
  { verb: 'bribe', a: '*', do: [ego('It has principles.')] },
  { verb: 'give', a: '*', do: [ego("That isn't mine to give.")] },
  { verb: 'give', a: '*', b: '*', do: [ego("It doesn't want that. Nobody does.")] },
  { verb: 'use', a: '*', do: [ego('Use it how?')] },
  { verb: 'use', a: '*', b: '*', do: [ego('In the sequel, maybe.', 'I tried that once. Never again.')] },
];

export const drivein: Game = {
  format: 1,
  id: 'drivein',
  title: 'Drive-In of the Damned',
  flags: ['speakerOn', 'unlocked'],
  // Drawn in reading order, five to a row.
  verbs: [
    { id: 'open', name: 'Open', key: 'q' },
    { id: 'walk', name: 'Walk to', key: 'w' },
    { id: 'pickup', name: 'Pick up', key: 'e' },
    { id: 'use', name: 'Use', key: 'r', prep: 'with', promptOn: ['item'] },
    { id: 'turnon', name: 'Turn on', key: 't' },
    { id: 'close', name: 'Close', key: 'a' },
    { id: 'whatis', name: 'What is', key: 's', far: true },
    { id: 'unlock', name: 'Unlock', key: 'd', prep: 'with', promptOn: ['lockable'] },
    { id: 'give', name: 'Give', key: 'f', prep: 'to', promptOn: ['item'] },
    { id: 'turnoff', name: 'Turn off', key: 'g' },
    { id: 'read', name: 'Read', key: 'z' },
    { id: 'newkid', name: 'New kid', key: 'x' },
    { id: 'heckle', name: 'Heckle', key: 'c', far: true },
    { id: 'rewind', name: 'Rewind', key: 'v', prep: 'with', promptOn: ['unwound'] },
    { id: 'bribe', name: 'Bribe', key: 'b', prep: 'with', promptOn: ['person'] },
  ],
  actors: [
    { id: 'roxy', name: 'Roxy', color: 14, traits: ['person', 'kid'], kid: true, at: { room: 'lot', x: 232, y: 116, face: 'S' }, costume: roxy },
    { id: 'gus', name: 'Gus', color: 7, traits: ['person', 'kid'], kid: true, at: { room: 'lot', x: 184, y: 120, face: 'S' }, costume: gus },
    { id: 'mummy', name: 'mummy', color: 15, traits: ['person', 'unwound'], at: { room: 'lot', x: 568, y: 112, face: 'S' }, stand: { x: 528, y: 114, face: 'E' }, costume: mummy },
    { id: 'clerk', name: 'snack clerk', color: 13, traits: ['person'], at: { room: 'snackBar', x: 168, y: 73, face: 'S' }, stand: { x: 168, y: 110, face: 'N' }, costume: clerk },
  ],
  rooms: [
    {
      id: 'lot',
      name: 'The lot',
      shared: LOT_SHARED,
      image: lotImage,
      walk: { x1: 16, y1: 106, x2: 624, y2: 130 },
      objects: [
        // Listed front to back: the first one under the pointer wins.
        { id: 'pickles', name: 'jar of pickles', x: 392, y: 80, w: 16, h: 16, traits: ['item'], stand: { x: 420, y: 108, face: 'W' }, images: [images.pickles], state: 1, within: { object: 'trunk', state: 1 } },
        { id: 'trunk', name: 'trunk', x: 392, y: 64, w: 32, h: 40, traits: [], stand: { x: 420, y: 108, face: 'W' }, images: [images.trunkOpen] },
        { id: 'snackDoor', name: 'snack bar', x: 96, y: 40, w: 32, h: 56, traits: [], stand: { x: 112, y: 106, face: 'N' } },
        { id: 'speaker', name: 'speaker', x: 272, y: 56, w: 16, h: 48, traits: [], stand: { x: 280, y: 110, face: 'N' } },
        { id: 'screen', name: 'movie screen', x: 464, y: 8, w: 160, h: 72, traits: [], stand: { x: 488, y: 106, face: 'N' } },
      ],
    },
    {
      id: 'snackBar',
      name: 'The snack bar',
      shared: SNACK_SHARED,
      image: snackImage,
      walk: { x1: 24, y1: 108, x2: 304, y2: 130 },
      objects: [
        { id: 'napkins', name: 'jumbo napkins', x: 272, y: 64, w: 16, h: 24, traits: ['item'], stand: { x: 280, y: 110, face: 'N' }, images: [images.napkins], state: 1, within: { object: 'cabinet', state: 1 } },
        { id: 'cabinet', name: 'supply cabinet', x: 248, y: 40, w: 64, h: 64, traits: ['lockable'], stand: { x: 280, y: 110, face: 'N' }, images: [images.cabinetOpen] },
        { id: 'lotDoor', name: 'way out', x: 8, y: 32, w: 40, h: 72, traits: [], stand: { x: 32, y: 108, face: 'W' } },
        { id: 'poster', name: 'poster', x: 56, y: 24, w: 56, h: 40, traits: [], stand: { x: 88, y: 108, face: 'N' } },
        { id: 'popcorn', name: 'popcorn machine', x: 200, y: 32, w: 32, h: 40, traits: [], stand: { x: 216, y: 110, face: 'N' } },
        { id: 'key', name: 'cabinet key', x: 152, y: 72, w: 8, h: 8, traits: ['item'], stand: { x: 168, y: 110, face: 'N' }, offstage: true },
      ],
    },
  ],
  rules,
  start: {
    kid: 'roxy',
    do: [
      says('narrator', 'DRIVE-IN OF THE DAMNED'),
      says('mummy', 'I want my money back!'),
      says('gus', 'Is he with the snack bar?'),
      says('roxy', 'He climbed out of reel three. We have to get him back in.'),
    ],
  },
};
