/** Everybody and everything that has something a kid needs, and what it takes to get it. Lines are in the order badge, tape, dare. */
import type { Giver } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { AUNT, KIDS, type Kid, at, ego, flag, has, kid, lost, narrator, offer, on, pair, says, state, voiceOver, when } from '../script.ts';
import { auntHome, resume } from '../rules.ts';
import { news, recalling } from './dialog.ts';
import * as pictures from './pictures.ts';

const gotIt = when([has('$gift')], on('pickup', '$gift', ego('I already have it.')));

// ---- Aunt Verity's hook ----

export const keptFor = (k: Kid) => `kept${k[0].toUpperCase()}${k.slice(1)}`;
const eachKid = (steps: (k: Kid) => Step): Step[] => KIDS.map(steps);

const hook = {
  place: 'hook',
  needs: [],
  holds: {
    cellarKey: "The cellar key! It's still warm from her looking at it.",
    skeletonKey: 'A skeleton key. Funny thing to keep next to the oven mitts.',
    hatpin: "A hatpin, on its own hook. It's either very precious or very dangerous.",
    lantern: 'A lantern. It has "CELLAR ONLY" painted on it.',
    flashlight: "A flashlight. So that's how she sees who's under the bed.",
  },
  shows: { room: 'kitchen', box: [160, 40, 24, 24] as [number, number, number, number], stand: { x: 172, y: 110, face: 'N' as const }, within: 'hookBoard', pictures: pictures.onHook },
};
/** She's in the way as long as she's in the kitchen. */
const guarded: Rule[] = [
  when([at('aunt', 'kitchen')], on('whatis', 'hookBoard', ego("There's {gift.a} on Aunt Verity's hook, right behind her. She won't budge."))),
  ...['pickup', 'open', 'pull', 'use'].map((verb) => when([at('aunt', 'kitchen')], on(verb, 'hookBoard', says('aunt', 'Hands, dear. Those are for OTHER people\'s business.'), ego('I need her out of this kitchen.')))),
  gotIt,
];
const taken = (from: string, x: number, farewell: string, ...before: Step[]): Rule => on('pickup', '$gift',
  { take: '$gift' },
  { set: 'gotHook', to: true },
  // Whoever had to talk to her won't forget who got them out of it.
  ...eachKid((k) => ({ if: [flag(keptFor(k))], then: [{ bond: 2, to: k }] })),
  ego('{gift.line}'),
  { cut: from, x },
  ...before,
  says('aunt', farewell),
  { walk: 'aunt', to: { x: from === 'porch' ? 224 : 56, y: 110 } },
  ...resume,
  ...auntHome,
  ...eachKid((k) => ({ set: keptFor(k), to: false })),
  { back: true },
  says('aunt', 'What are you doing by my hook, dear?'),
  ego('Admiring it.'));

/** Ring, and she comes to the door, and whoever rang gets the whole speech. */
const auntByBell: Giver = {
  id: 'auntByBell', ...hook,
  facts: [{ id: 'hookGuarded', when: [flag('gotHook', false), at('aunt', 'kitchen')], in: 'kitchen' }],
  pieces: news('hookGuarded', [flag('gotHook', false), at('aunt', 'kitchen')],
    "There's {gift.a} on Aunt Verity's hook. We need her somewhere else. She does love a proper doorbell.",
    "Aunt Verity has {gift.a}, and she won't leave the kitchen. I bet she'd go for a doorbell.",
    "There's {gift.a} right behind Aunt Verity! Somebody go make a NOISE at the front door!"),
  rules: [
    ...guarded,
    ...KIDS.map((k) => when([kid(k), flag(keptFor(k))],
      on('walk', '#porchExit', says('aunt', "I haven't got to the weather yet, dear."), ego("She's still going. Somebody else will have to do it.")))),
    on('read', 'doorbell', narrator('"PRESS ONCE. SOMEBODY WILL BE ALONG TO TELL YOU ALL ABOUT IT."'), ego('Then she would have to come to the door.', 'All about what?', 'Ooh. Then who would be in the kitchen?')),
    ...['push', 'use'].flatMap((verb) => [
      when([flag('gotHook')], on(verb, 'doorbell', narrator('*DING* ...*dong*'), ego("She isn't falling for it twice. We've got what we needed."))),
      when([at('aunt', 'porch')], on(verb, 'doorbell', says('aunt', "I'm right here, dear."))),
      on(verb, 'doorbell',
        narrator('*DING* ...*dong*'),
        { cut: 'kitchen', x: 200 },
        says('aunt', 'The DOOR! With my apron on!'),
        { walk: 'aunt', to: { x: 40, y: 112 } },
        { hide: 'aunt' },
        { state: 'hookBoard', to: 1 },
        { wait: 60 },
        { back: true },
        { place: 'aunt', room: 'porch', at: AUNT },
        { face: 'ego', to: 'W' },
        ...eachKid((k) => ({ if: [kid(k)], then: [{ set: keptFor(k), to: true }] })),
        says('aunt', 'Visitors! We do not get visitors. We only get guests. Let me tell you about the HOUSE, dear. It was built in the usual way...'),
        ego("She's left the kitchen empty. I'm stuck here, but my friends aren't.", "I'm stuck here. Somebody go look at that hook. I'll tape this.", "I'm TRAPPED! It's being POLITE at me! Somebody go look in the KITCHEN!")),
    ]),
    taken('porch', 224, '...and that is why we do not discuss the weather. Run along, dear. My oven.'),
  ],
};

/** She sets the table at seven, whatever time it is. */
const auntByClock: Giver = {
  id: 'auntByClock', ...hook,
  facts: [{ id: 'hookGuarded', when: [flag('gotHook', false), at('aunt', 'kitchen')], in: 'kitchen' }],
  pieces: news('hookGuarded', [flag('gotHook', false), at('aunt', 'kitchen')],
    "There's {gift.a} on Aunt Verity's hook. She only leaves the kitchen at seven. That clock says one.",
    'Aunt Verity has {gift.a}, right behind her. Everything she does, she does by that clock.',
    "There's {gift.a} right behind Aunt Verity! She leaves at SEVEN! Can we MAKE it seven?"),
  rules: [
    ...guarded,
    on('read', 'hallClock', narrator('"AT SEVEN, THE TABLE IS SET. NOT BEFORE. NOT AFTER. -V.D."'), ego("It says it's five past one. It would only take a push.", 'It is five past one. The hands are loose. I can hear them rattle.', "It's only five past one! ...Unless somebody PUSHES it.")),
    on('read', 'fridge', narrator('"7:00, SET TABLE. 7:01, SET TABLE. 7:02, SET TABLE."'), ego('She does love a schedule.')),
    ...['push', 'use', 'fix'].flatMap((verb) => [
      when([flag('gotHook')], on(verb, 'hallClock', ego("We got what we needed. She's set enough tables tonight."))),
      when([state('hallClock', 0)], on(verb, 'hallClock',
        { state: 'hallClock', to: 1 },
        narrator('*tick* *tick* *tickticktick* *BONG* *BONG* *BONG* *BONG* *BONG* *BONG* *BONG*'),
        { cut: 'kitchen', x: 200 },
        says('aunt', 'Seven! And the forks not even COUNTED!'),
        { walk: 'aunt', to: { x: 40, y: 112 } },
        { hide: 'aunt' },
        { state: 'hookBoard', to: 1 },
        { wait: 60 },
        { cut: 'dining', x: 216 },
        { place: 'aunt', room: 'dining', at: AUNT },
        says('aunt', 'One for you. One for you. One for whoever that is...'),
        { back: true },
        ego("She's setting the table. Nobody is watching that hook.", "I can hear forks. She'll be at that for a while.", 'It WORKED! Quick! The KITCHEN!'))),
      on(verb, 'hallClock', ego("It's already seven. It's going to be seven for a while.")),
    ]),
    when([state('hallClock', 1), flag('gotHook', false)], on('pull', 'hallClock',
      { state: 'hallClock', to: 0 },
      narrator('*kcit* *kcit* *kcit*'),
      { cut: 'dining', x: 216 },
      says('aunt', 'Five past one? Then who set this TABLE?'),
      ...auntHome,
      { back: true },
      ego("And now she's back in the kitchen."))),
    when([at('aunt', 'dining')], on('whatis', 'aunt', ego("Aunt Verity. She's counted that fork four times."))),
    when([state('hallClock', 1)], on('whatis', 'hallClock', ego("A tall clock. It says seven. It's wrong, and it's helping."))),
    on('whatis', 'hallClock', ego('A tall clock. The whole house runs by it, and it runs by whoever pushes it.')),
    taken('dining', 216, '...seven, eight. EIGHT forks. Now, what did I leave on the stove?', { state: 'hallClock', to: 0 }),
  ],
};

// ---- The family ----

const wick: Giver = {
  id: 'wick', needs: ['chime'],
  holds: {
    skeletonKey: "Take my skeleton key! It gets me onto any porch. I'm retired. Until Thursday.",
    stringLights: 'Take my holiday lights! They blink, but they never RING.',
    checker: "Take this checker! I pressed it for an hour. Nothing.",
    flashlight: 'Take my flashlight! I only collect at night.',
    orderSign: 'Take this sign! It was on Mrs. Plunk\'s bell. It LIED.',
    cottonBalls: "Take my cotton balls! They're for ears. I've never once needed them.",
    woodenNickel: "Take this wooden nickel! I left it on a porch, and they gave it BACK.",
    oilCan: 'Take my oil can! It was for a squeaky bell. I decided that I love the squeak.',
  },
  facts: [{ id: 'wickWants', when: [flag('wickPaid', false)], in: 'wickRoom' }],
  pieces: news('wickWants', [flag('wickPaid', false)], "Cousin Wick has {gift.a}, and collects bells. I'd say {chime.kind} would do it.",
    "Cousin Wick has every bell there is, except {chime.kind}. I've heard the whole board. There's a gap.", "Cousin Wick would trade {gift.a} for a new bell! I'd trade a LOT for that bell board!"),
  rules: [
    ...offer('$chime', 'wick',
      narrator('{chime.ring}'),
      says('wick', '{chime.love}'),
      { lose: '$chime' },
      { take: '$gift' },
      { set: 'wickPaid', to: true },
      says('wick', '{gift.line}')),
    ...offer('$chime', 'bellBoard', says('wick', "Let me SEE it! No, don't hang it. GIVE it!")),
    when([flag('wickPaid')], on('whatis', 'wick', ego("Cousin Wick, listening to one bell with both ears. I've never seen anybody so happy."), says('wick', '{chime.ring}! Ha!'))),
    when([flag('wickPaid', false)], pair('give', '*', 'wick', says('wick', "Does it RING? I'd give {gift.a} for a bell I haven't got. I'm still missing {chime.kind}."))),
    when([flag('wickPaid', false)], on('whatis', 'wick', ego('Cousin Wick. Collects doorbells. Leaves a card where each one was.', 'Cousin Wick. The only person I know who likes sound more than I do.', "Cousin Wick! Steals DOORBELLS! I've never been so impressed!"),
      says('wick', "I've got every bell on this side of the valley! Except {chime.kind}. I'd swap {gift.a} for {chime.kind}!"))),
    when([flag('wickPaid', false)], on('read', 'bellBoard', narrator('"MRS. PLUNK, 1981. THE DENTIST, 1983. SOME CHURCH, 1984." And an empty nail: "WANTED: {chime.kind}."'))),
  ],
};

const lodger: Giver = {
  id: 'lodger', needs: ['quiet'],
  holds: {
    cellarKey: 'Here. The cellar key. I asked for a room with a view.',
    oilCan: 'Here. An oil can. My door used to squeak. Now nobody knows I am in.',
    domino: 'Here. A domino. It came through the slot with the mail.',
    nightLight: 'Here. My night-light. With this on, I shall not need to see.',
    hatpin: 'Here. A hatpin. I was saving it for the landlord.',
    apple: 'Here. An apple. It is all I have ever paid in rent.',
    tinsel: 'Here. Some tinsel. I did the place up. It is a very small place.',
  },
  facts: [{ id: 'lodgerWants', when: [flag('lodgerPaid', false)], in: 'hall' }],
  pieces: news('lodgerWants', [flag('lodgerPaid', false)], "Somebody lives under the stairs, and can't sleep for the humming. They'd trade {gift.a} for something {quiet.kind}.",
    "There's a lodger in that little cupboard who HATES noise. We're not going to be friends. They do have {gift.a}.", "There's a person in the CUPBOARD! They'll swap {gift.a} for something {quiet.kind}, for their ears!"),
  rules: [
    ...['lodger', 'cupboard'].flatMap((id) => [
      ...offer('$quiet', id,
        says('lodger', 'Is that... for ears?'),
        { lose: '$quiet' },
        { take: '$gift' },
        { set: 'lodgerPaid', to: true },
        says('lodger', '{quiet.thanks}'),
        says('lodger', '{gift.line}')),
      when([flag('lodgerPaid')], on('whatis', id, ego('The Lodger. The eyes are closed. Somebody finally got some sleep.'))),
      when([flag('lodgerPaid', false)], pair('give', '*', id, says('lodger', "Will it stop the HUMMING? Then no. I want something {quiet.kind}, for my ears."))),
      on('whatis', id, ego('A pair of eyes, in a slot, in a very small door.'), says('lodger', 'Can you hear that hum? I pay RENT. I would give {gift.a} for something {quiet.kind} to put over my ears.')),
    ]),
    when([flag('lodgerPaid')], on('open', 'cupboard', says('lodger', 'zzz.'))),
    on('read', 'cupboard', narrator('"LODGER. PAID UP TO 1994. QUIET, PLEASE. PLEASE. PLEASE."')),
  ],
};

const uncle: Giver = {
  id: 'uncle', needs: ['nap'],
  holds: {
    cellarKey: 'The cellar key was under his elbow. It left a dent.',
    hairTonic: "There's a bottle of hair tonic in his hat. That explains the hat.",
    lantern: 'The lantern was by his foot. He has been working by the light of being told to.',
    orderSign: 'He was sitting on a sign. "OUT OF ORDER." You said it, Uncle Orrin.',
    checker: 'A red checker rolled out of his sleeve. He has been cheating at something.',
    pianoWire: "There's a piano wire holding his glasses on. He won't need those until morning.",
    mustard: 'A jar of mustard, hidden behind the minutes. It has a skull drawn on it.',
  },
  facts: [{ id: 'uncleWants', when: [flag('uncleAsleep', false)], in: 'study' }],
  pieces: news('uncleWants', [flag('uncleAsleep', false)], "Uncle Orrin hasn't slept since 1957. Something {nap.kind} would do it. And he's guarding {gift.a}.",
    "Uncle Orrin yawns every nine seconds. I timed it. One nudge and he's gone, and then we can get {gift.a}.", "Uncle Orrin has {gift.a}, and he can hardly keep his eyes OPEN! Give him something {nap.kind}!"),
  rules: [
    ...['uncle', 'desk'].flatMap((id) => offer('$nap', id,
      says('uncle', 'For me? Nobody ever... {nap.how}'),
      { lose: '$nap' },
      { wait: 60 },
      narrator('*thud*'),
      { take: '$gift' },
      { set: 'uncleAsleep', to: true },
      ego('{gift.line}'))),
    when([flag('uncleAsleep')], on('whatis', 'uncle', ego("Uncle Orrin. Asleep with his eyes open. The pen's still going. It's writing 'z.'"))),
    when([flag('uncleAsleep')], pair('give', '*', 'uncle', ego("Let him sleep. He's thirty years behind."))),
    when([flag('uncleAsleep')], pair('use', '*', 'uncle', ego("Let him sleep. He's thirty years behind."))),
    ...['push', 'pull'].map((verb) => when([flag('uncleAsleep')], on(verb, 'uncle', says('uncle', 'zzz... yes, dear... zzz... eight forks...')))),
    pair('give', '*', 'uncle', says('uncle', "I can't. I mustn't. Not unless it's something {nap.kind}. And it mustn't be something {nap.kind}.")),
    on('whatis', 'uncle', ego("Uncle Orrin. He writes down whatever the tube says. He hasn't slept since 1957."), says('uncle', "If I nod off, somebody could walk away with {gift.a}. So nobody must bring me anything {nap.kind}. *yaaawn*")),
  ],
};

/** Convinced that nobody can see a sandworm in a sandbox. */
const sly: Giver = {
  id: 'sly', needs: ['disguise'],
  holds: {
    cellarKey: "Take this key. It says CELLAR. I buried it. I'm good at that.",
    skeletonKey: "Take this skeleton key. The skeleton isn't using it.",
    oilCan: "Take this oil can. I thought it was lunch. It was not lunch.",
    woodenNickel: "Take this wooden nickel. It's from my secret fortune. That IS my secret fortune.",
    checker: "Take this checker. I swallowed the board. I'm sorry about the board.",
    domino: "Take this domino. I sneaked up on it. It never knew.",
    flashlight: "Take this flashlight. What do I want with being SEEN?",
    hatpin: "Take this hatpin. I found it the hard way.",
    cowbell: "Take this cowbell. You try sneaking around in a cowbell.",
  },
  facts: [{ id: 'slyWants', when: [flag('slyPaid', false)], in: 'yard' }],
  pieces: news('slyWants', [flag('slyPaid', false)], "Sly has {gift.a} buried in that sandbox, and wants a disguise for it. Something {disguise.kind}. We are helping a worm hide from us.",
    "Sly will swap {gift.a} for a disguise. Something {disguise.kind}. I said I could hear the worm. The worm said no, I couldn't.", "Sly's got {gift.a}! And wants a DISGUISE! Something {disguise.kind}! I LOVE Sly!"),
  rules: [
    ...['sly', 'sandbox'].flatMap((id) => offer('$disguise', id,
      says('sly', 'Is that what I think it is? Turn around. Don\'t look.'),
      { lose: '$disguise' },
      { face: 'ego', to: 'E' },
      narrator('*rustle* *rustle* *shuffle*'),
      { face: 'ego', to: 'W' },
      says('sly', '{disguise.love}'),
      { take: '$gift' },
      { set: 'slyPaid', to: true },
      says('sly', '{gift.line}'),
      ego('Sly? Where did you go?', "I can't hear a worm anywhere.", 'WHOA! Where did SLY go?'),
      says('sly', '...Heh heh heh.'))),
    when([flag('slyPaid')], on('whatis', 'sly', ego('Sly, in {disguise.worn}. I am not going to say anything. Look how happy that worm is.'), says('sly', 'Nice evening. For somebody who is not a worm. Like me.'))),
    when([flag('slyPaid', false)], pair('give', '*', 'sly', says('sly', "Can I HIDE in it? I need something {disguise.kind}. I'd give you {gift.a} for that."))),
    when([flag('slyPaid', false)], on('whatis', 'sly', ego('Sly, a sandworm in sunglasses. Sly thinks that nobody can see that.', "Sly. That's the loudest whisper I've ever heard.", "It's SLY! Sly is a WORM! This is the best yard in the WORLD!"),
      says('sly', "You SAW me? It's the glasses. I need a better disguise. Get me something {disguise.kind}, and I'll dig up {gift.a}."))),
  ],
};

// ---- Things that take a certain kid, or somebody who remembers how that kid did it ----

const frame: Giver = {
  id: 'frame', needs: [],
  holds: {
    hatpin: 'My good hatpin! It has been holding me up. Take it. I am level now.',
    woodenNickel: "There's a wooden nickel behind me. He put it there in 1957, and called that straight.",
    skeletonKey: 'There. And take that awful key from behind me. It is digging into my landscape.',
    nightLight: 'And take that night-light. I was painted in daylight, and I prefer it.',
    oilCan: "And take his oil can. He was going to oil me. I am an oil PAINTING. He never listens.",
    tinsel: 'And take this tinsel down. It has been the holidays since 1971.',
    domino: 'There was a domino under my corner. That man would prop up a house with toast.',
  },
  facts: [{ id: 'frameCrooked', when: [flag('frameDone', false)], in: 'landing' }],
  pieces: news('frameCrooked', [flag('frameDone', false)], "That portrait upstairs is crooked. I have a badge in straight. I can't stop thinking about it.",
    "The painting on the landing wants straightening. {badge} has a badge for that. There's something behind it. It rattles.", "The lady in the painting YELLED at me! She's crooked! {badge} loves a straight line!").concat(
    recalling('badge', 'frameCrooked', [flag('frameDone', false)], 'That portrait is still crooked. {badge} would have fixed it first thing. We know how. Thumb up, one eye shut.')),
  rules: [
    ...['frame', 'portrait'].flatMap((id) => [
      ...['fix', 'push', 'pull'].flatMap((verb) => [
        when([flag('frameDone')], on(verb, id, says('portrait', 'Leave it. LEAVE it. It is perfect.'))),
        when([kid('badge')], on(verb, id,
          ego('Thumb up. One eye shut. And... half an inch.'),
          { state: 'frame', to: 1 },
          narrator('*scrape* ...*tink*'),
          { take: '$gift' },
          { set: 'frameDone', to: true },
          says('portrait', '{gift.line}'))),
        when([flag(lost('badge'))], on(verb, id,
          ego('What did {badge} always do? Thumb up. One eye shut.'),
          { state: 'frame', to: 1 },
          narrator('*scrape* *scrape* ...*tink*'),
          { take: '$gift' },
          { set: 'frameDone', to: true },
          says('portrait', '{gift.line}'),
          ego('{badge} would have got it in one.'))),
        on(verb, id, narrator('*scrape*'), says('portrait', 'LEFT. No. Your OTHER left. Now I am worse.'), ego('Half an inch.', "I can't tell when it's level. {badge} has a badge for that.", "It keeps going too FAR! {badge} is the one who can do straight!")),
      ]),
      when([flag('frameDone', false)], on('whatis', id, ego("Great-Grandmother Dredge, hanging crooked. There's something stuck behind her."), says('portrait', 'Thirty years at an ANGLE. Is there nobody in this house with a steady hand?'))),
    ]),
    pair('fix', 'frame', '*', says('portrait', 'Not with THAT. By hand. By a steady one.')),
  ],
};

const tank: Giver = {
  id: 'tank', needs: [],
  holds: {
    cellarKey: 'The cellar key! It was under the little castle! GROSS! GREAT!',
    woodenNickel: 'A wooden nickel! It was floating the whole TIME!',
    checker: 'A checker! He was using it as a PLATE!',
    cowbell: 'A COWBELL! In a FISH TANK! This house is AMAZING!',
    bikeBell: 'A bicycle bell! I bet he rings it when he wants FOOD!',
    domino: 'A domino! He had it standing UP!',
    skeletonKey: 'A skeleton key! He was GUARDING it!',
  },
  facts: [{ id: 'tankFull', when: [flag('tankDone', false)], in: 'dining' }],
  pieces: news('tankFull', [flag('tankDone', false)], "There's {gift.a} at the bottom of that fish tank. My badges aren't waterproof. {dare} would do it. {dare} would do it for nothing.",
    "There's {gift.a} in with that fish. I'm not reaching in there. {dare}?", "There's {gift.a} in the FISH TANK! Dare me? Somebody DARE me!").concat(
    recalling('dare', 'tankFull', [flag('tankDone', false)], "There's still {gift.a} in that tank. {dare} would have had an arm in there by now. I think it's our turn.")),
  rules: [
    ...['open', 'pickup', 'use'].flatMap((verb) => [
      when([flag('tankDone')], on(verb, 'tank', ego("There's only gravel in there now, and Harold."))),
      when([kid('dare')], on(verb, 'tank',
        ego('Everybody WATCH! I\'m putting my WHOLE ARM IN!'),
        narrator('*splish* *SPLOSH* *chomp*'),
        ego("Ow! Ha! He's got a GOOD one!"),
        { take: '$gift' },
        { set: 'tankDone', to: true },
        ego('{gift.line}'))),
      when([flag(lost('dare'))], on(verb, 'tank',
        ego('I dare me. ...That is how {dare} does it. I DARE me.'),
        narrator('*splish* *chomp*'),
        { take: '$gift' },
        { set: 'tankDone', to: true },
        ego('Got it! {dare}, did you see... Oh. Right.'))),
      on(verb, 'tank', ego("There's {gift.a} in there, under a fish with TEETH. That's one for {dare}.", "It snapped at me. I got it on tape. {dare} might be silly enough.", 'Watch THIS!')),
    ]),
    when([flag('tankDone')], on('whatis', 'tank', ego("A fish tank. Harold looks impressed. It's hard to tell."))),
    on('whatis', 'tank', ego("A fish tank. There's {gift.a} at the bottom, and a fish on top of it. He has eyebrows, and teeth.")),
  ],
};

const linenCloset: Giver = {
  id: 'linenCloset', needs: [],
  holds: {
    earmuffs: 'Pink earmuffs, folded in with the sheets.',
    cottonBalls: 'Cotton balls. A lifetime supply, if you have small ears.',
    nightLight: "A night-light. It's still smiling, after all that time in the dark.",
    teaCozy: 'A tea cozy. Or a hat for a very round person.',
    hairTonic: 'A bottle of hair tonic, tucked up in a pillowcase.',
    tinsel: 'A rope of tinsel, ironed flat.',
    paperBag: 'A paper bag with eyeholes, folded in with the good napkins.',
    stringLights: 'A string of holiday lights, coiled up very neatly.',
  },
  facts: [{ id: 'closetShut', when: [flag('closetOpen', false)], in: 'landing' }],
  pieces: news('closetShut', [flag('closetOpen', false)], 'The linen closet only opens for Aunt Verity. For her VOICE. {tape} has that on tape.',
    "That closet upstairs only listens to Aunt Verity. Luckily, I've got her on side B.", "The linen closet won't open! It says I'm not Aunt Verity! {tape}, play the THING!").concat(
    recalling('tape', 'closetShut', [flag('closetOpen', false)], "That closet only listens to Aunt Verity. {tape} used to do her voice at lunch. We all learned it.")),
  rules: [
    ...['open', 'pull', 'use'].flatMap((verb) => [
      when([flag('closetOpen')], on(verb, 'linenCloset', ego('Sheets, pillowcases and a hot water bottle in a tiny bed. That is all.'))),
      when([kid('tape')], on(verb, 'linenCloset',
        ego('Side B. Hang on. *whirr* ...*click*'),
        voiceOver('"Open up, dear," says the tape recorder, in two polite notes.'),
        narrator('*creak* The closet opens at once, and stands up straighter.'),
        { take: '$gift' },
        { set: 'closetOpen', to: true },
        ego('{gift.line}'))),
      when([flag(lost('tape'))], on(verb, 'linenCloset',
        ego("{tape} could do her voice. How did it go? ...Open UP, dear."),
        { wait: 60 },
        narrator('*creak* The closet opens. It does not look sure.'),
        { take: '$gift' },
        { set: 'closetOpen', to: true },
        ego('{gift.line}'),
        ego('Good one, {tape}.'))),
      on(verb, 'linenCloset', narrator('*click* It holds itself shut.'), ego("It only opens for Aunt Verity's voice. {tape} has been taping everybody.", 'Side B.', "I yelled at it! It wants Aunt Verity to ask! {tape} has her on TAPE!")),
    ]),
    when([flag('closetOpen')], on('whatis', 'linenCloset', ego("The linen closet, open. It looks like it's hoping nobody tells her."))),
    on('whatis', 'linenCloset', ego("The linen closet. There's {gift.a} in there, I can see it through the keyhole. The door is waiting to be asked. By HER.")),
    on('read', 'linenCloset', narrator('"OPENS ONLY WHEN SPOKEN TO. BY VERITY."')),
  ],
};

// ---- Things ----

const well: Giver = {
  id: 'well', needs: [],
  holds: {
    oilCan: 'An oil can, in the bucket. That must be why the rope only squeaks a bit.', cowbell: 'A cowbell, in the bucket. I am choosing not to think about the cow.',
    woodenNickel: 'A wooden nickel. Somebody made a very cheap wish.', apple: 'An apple, bobbing in the bucket. It is the cleanest thing in this house.', domino: 'A domino. That explains the splash.',
    flowerpot: 'A flowerpot, in the bucket. The daisy is plastic. It is still the healthiest thing out here.',
    lantern: 'A lantern, in the bucket. Still lit a second ago. I do not want to know.',
  },
  facts: [{ id: 'wellHeavy', when: [flag('wellDone', false)], in: 'yard' }],
  pieces: news('wellHeavy', [flag('wellDone', false)], "There's something in the bucket of that well. That rope is too tight for water.", "That well rope creaks like there's something heavy on it. Give it a pull.", 'Something is DOWN that well! Pull the ROPE!'),
  rules: [
    when([flag('wellDone', false)], on('pull', 'well', narrator('*squeak* *squeak* *squeak*'), { take: '$gift' }, { set: 'wellDone', to: true }, ego('{gift.line}'))),
    when([flag('wellDone', false)], on('whatis', 'well', ego('A well. The rope is pulled tight. Something heavy is on the end of it.'))),
  ],
};

const mailbox: Giver = {
  id: 'mailbox', needs: [],
  holds: {
    woodenNickel: 'A wooden nickel. "Enclosed please find your refund."', orderSign: 'A sign. "OUT OF ORDER." The mail carrier has given up.', domino: 'A domino, by registered mail.',
    houseRules: 'The House Rules, volume nine. There is a mailing list.', bikeBell: 'A bicycle bell. The card says, "Please stop taking ours."', butter: 'A stick of butter. First class.',
    jokeGlasses: 'Joke glasses. "Dear Occupant, you may already be a banker."', paperBag: 'A paper bag with eyeholes. The return address says "NOBODY."',
  },
  rules: [
    when([state('mailbox', 0), flag('mailTaken', false)], on('open', 'mailbox', { state: 'mailbox', to: 1 }, { take: '$gift' }, { set: 'mailTaken', to: true }, ego('{gift.line}'))),
    when([flag('mailTaken', false)], on('whatis', 'mailbox', ego("A mailbox. The flag is up. There's something in it."))),
  ],
};

const piano: Giver = {
  id: 'piano', needs: [], holds: { pianoWire: 'One piano wire. Middle C.' },
  rules: [
    ...['open', 'fix'].map((verb) => when([flag('pianoDone', false)], on(verb, 'piano', narrator('*creak* ...*PINNNNG*'), { take: '$gift' }, { set: 'pianoDone', to: true }, ego('A wire just came loose. I hardly touched it.', 'That was middle C. I have it. I mean, I HAVE it.', 'It SHOT at me! It MISSED!')))),
    when([flag('pianoDone', false)], on('whatis', 'piano', ego('A piano. The lid is bulging. One of the wires inside wants out.'))),
    when([flag('pianoDone', false)], on('use', 'piano', narrator('*plink* *plonk* *BZZZZT*'), ego('One of the wires in there is loose.'))),
    when([flag('pianoDone')], on('use', 'piano', narrator('*plink* *plonk* *...*'), ego('There used to be a note there.'))),
  ],
};

const dumbwaiter: Giver = {
  id: 'dumbwaiter', needs: [],
  holds: {
    dinnerBell: 'A dinner bell. Whoever rang it got tired of waiting.', cocoa: 'A mug of cocoa. It is hot. Who is DOWN there?', butter: 'A stick of butter, on a doily.', apple: 'An apple. One bite would be a mistake, so nobody has.',
    oilCan: 'An oil can. The dumbwaiter has been looking after itself.', warmMilk: 'A bottle of warm milk, with a note: "FOR ORRIN. OVER MY DEAD BODY. -V."', mustard: 'A jar of mustard. Something down there sent it BACK.', teaCozy: 'A tea cozy. The teapot went down without it.',
    flowerpot: 'A flowerpot. The daisy has a bite out of it.',
  },
  rules: [
    ...['pull', 'use'].flatMap((verb) => ['rope', 'dumbwaiter'].map((id) => when([flag('liftDone', false)], on(verb, id,
      narrator('*squeak* *squeak* ...*ding*'), { take: '$gift' }, { set: 'liftDone', to: true }, ego('{gift.line}'))))),
    when([flag('liftDone', false)], on('whatis', 'dumbwaiter', ego("A dumbwaiter. It's stuck between floors, with something on it. There's a rope."))),
    when([flag('liftDone', false)], on('whatis', 'rope', ego("The rope for the dumbwaiter. There's weight on it."))),
  ],
};

const fridge: Giver = {
  id: 'fridge', needs: [], holds: { mustard: '', apple: '', butter: '', warmMilk: '' },
  shows: { room: 'kitchen', box: [64, 64, 16, 16], stand: { x: 76, y: 110, face: 'N' }, within: 'fridge', pictures: pictures.inFridge },
  rules: [
    when([at('aunt', 'kitchen')], on('open', 'fridge', { state: 'fridge', to: 1 }, says('aunt', 'Close it when you are done, dear. The cold gets lonely.'))),
  ],
};

const trunk: Giver = {
  id: 'trunk', needs: [], holds: { earmuffs: '', stringLights: '', checker: '', domino: '', cowbell: '', bikeBell: '', tinsel: '', houseRules: '', jokeGlasses: '', flowerpot: '' },
  shows: { room: 'attic', box: [88, 72, 24, 16], stand: { x: 100, y: 110, face: 'N' }, within: 'trunk', pictures: pictures.inTrunk },
  rules: [],
};

export const givers: Giver[] = [auntByBell, auntByClock, wick, lodger, uncle, sly, frame, tank, linenCloset, well, mailbox, piano, dumbwaiter, fridge, trunk];
