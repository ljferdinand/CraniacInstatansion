/**
 * What can happen in the house on Dredge Hill in any run, when nothing in catalog/ has a better idea. The first rule that fits wins, so exceptions
 * come first. Lines are in the order badge, tape, dare.
 */
import type { Rule, Step } from '../../format/types.ts';
import { AUNT, KIDS, at, ego, flag, has, lost, narrator, on, pair, says, state, talk, voiceOver, when } from './script.ts';

/** Back to the music there was before a scene brought its own: the room's, or the noise of the furnace. */
export const resume: Step[] = [{ if: [flag('roaring')], then: [{ tune: 'knocking' }], else: [{ tune: null }] }];

// ---- Getting out ----

/** The good ending, in the hall, once there's nobody giving orders, a friend to go home with and a telephone that works. */
export const callHome: Step[] = [
  { walk: 'pal', to: { x: 152, y: 110 } },
  { face: 'pal', to: 'W' },
  { place: 'badge', room: 'hall', at: { x: 200, y: 118, face: 'W' } },
  { place: 'tape', room: 'hall', at: { x: 236, y: 122, face: 'W' } },
  { place: 'dare', room: 'hall', at: { x: 268, y: 116, face: 'W' } },
  narrator('*click* ...*rrrring* ...*rrrring*'),
  says('pal', "Hello? It's me. ...Yes. Since Tuesday."),
  says('pal', 'No, they FED me. They would not STOP feeding me.'),
  says('pal', "I'm on my way. I brought some friends. Or they brought me."),
  { place: 'aunt', room: 'hall', at: { x: 300, y: 114, face: 'S' } },
  { wait: 60 },
  says('aunt', '{boss.quiet}'),
  says('aunt', "Nobody has said what happens next. I believe I'll sit down. The last time was 1957."),
  talk('lookBack', 'badge'),
  talk('lookBack', 'dare'),
  ...KIDS.map((gone): Step => ({ if: [flag(lost(gone))], then: [
    { wait: 60 },
    narrator('Three walk back down the hill. That is as many as came up it.'),
    narrator("It isn't the same three."),
    { end: `THE END. {boss.end} {${gone}} is still in there.`, as: 'theEnd' },
  ] })),
  { end: 'THE END. {boss.end}', as: 'theEnd' },
];

/** Up from the cellar, and straight to the telephone. */
export const goUp: Step[] = [
  says('pal', "It's stopped. ...I'm going upstairs. I'm going to use that PHONE."),
  { walk: 'pal', to: { x: 64, y: 112 } },
  { hide: 'pal' },
  { set: 'palUp', to: true },
  { cut: 'hall', x: 160 },
  { place: 'pal', room: 'hall', at: { x: 256, y: 112, face: 'W' } },
  { wait: 60 },
  {
    if: [state('phone', 1)],
    then: callHome,
    else: [
      says('pal', "It's DEAD. There's no cord on it. Four days, and there's no CORD on it!"),
      { back: true },
      ego('One thing left to fix. That phone.', 'So that is the last thing. The phone needs a cord.', 'ONE more thing! We fix that phone and we are GONE!'),
    ],
  },
];

/** The kid takes a look around, and whoever is there says hello. */
export const comeIn: Step[] = [talk('arrive'), talk('greet', 'friend')];

const dark = state('gloom', 1);
const doors: Rule[] = [
  on('walk', 'frontDoor', { goto: 'hall', at: { x: 64, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'hallOut', { goto: 'porch', at: { x: 216, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'yardGate', { goto: 'yard', at: { x: 272, y: 114, face: 'W' } }, ...comeIn),
  on('walk', 'yardPath', { goto: 'porch', at: { x: 432, y: 114, face: 'W' } }, ...comeIn),
  on('walk', 'stairs', { goto: 'landing', at: { x: 72, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'stairsDown', { goto: 'hall', at: { x: 172, y: 114, face: 'S' } }, ...comeIn),
  on('walk', 'diningDoor', { goto: 'dining', at: { x: 64, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'diningOut', { goto: 'hall', at: { x: 384, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'kitchenDoor', { goto: 'kitchen', at: { x: 64, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'kitchenOut', { goto: 'hall', at: { x: 444, y: 110, face: 'W' } }, ...comeIn),
  on('walk', 'yardDoor', { goto: 'yard', at: { x: 48, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'backDoor', { goto: 'kitchen', at: { x: 268, y: 114, face: 'W' } }, ...comeIn),
  on('walk', 'wickDoor', { goto: 'wickRoom', at: { x: 56, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'wickOut', { goto: 'landing', at: { x: 260, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'studyDoor', { goto: 'study', at: { x: 56, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'studyOut', { goto: 'landing', at: { x: 316, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'atticLadder', { goto: 'attic', at: { x: 64, y: 114, face: 'E' } }, ...comeIn),
  on('walk', 'atticHatch', { goto: 'landing', at: { x: 432, y: 112, face: 'W' } }, ...comeIn),
  when([flag('cellarOpen')], on('walk', 'cellarDoor', { goto: 'cellar', at: { x: 64, y: 114, face: 'E' } },
    { if: [dark], then: [ego("It's pitch dark past the third step. We need a light down here.")], else: comeIn })),
  on('walk', 'cellarDoor', voiceOver('*rattle* From behind it, far down: "Hello? HELLO? Is somebody UP there?"'), ego("That's {pal}! It's locked!", 'That voice is {pal}. The door is locked.', "{pal}! HANG ON! ...It's LOCKED!")),
  on('walk', 'cellarStairs', { goto: 'hall', at: { x: 324, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'homePath', ego("We don't leave anybody behind. There's a badge for that.", "Not without {pal}. I'd have to erase the whole tape.", "Go HOME? We only just got to the GOOD part!")),
  on('walk', 'thirdDoor', ego("I'd have to open it first. I don't like how much I want to.")),

  on('open', 'frontDoor', ego("It isn't locked. That's worse, somehow.")),
  on('close', 'frontDoor', ego('It closes itself. It has been waiting to.')),
  on('whatis', 'frontDoor', ego('A front door. The wreath on it is made of keys.', 'The front door. The hinges are in B flat.', "The front door! It's not even locked! What kind of a haunted house IS this?")),
  on('push', 'frontDoor', narrator('*creeeeeeak*'), ego('I should walk in, then.')),
  on('whatis', 'homePath', ego('The way home. Down the hill, left at the light.')),
  on('read', 'homePath', ego('"HO." The "ME" fell off.')),
  on('whatis', 'yardGate', ego('A gate to the back yard.')),
  when([flag('cellarOpen')], on('whatis', 'cellarDoor', ego('The cellar door. Open, and breathing a little.'))),
  on('whatis', 'cellarDoor', ego('The cellar door. Three bolts, a chain and a big old lock. Something hums behind it.')),
  when([flag('cellarOpen')], on('open', 'cellarDoor', ego("It's open. Down we go."))),
  on('open', 'cellarDoor', ego('Locked. It takes a key. Or something shaped like one.')),
  ...['push', 'pull'].map((verb) => on(verb, 'cellarDoor', narrator('*rattle*'), ego('It pushes back.'))),
  on('read', 'cellarDoor', ego('"DOWN." Not very inviting.')),
  when([flag('cellarOpen')], pair('unlock', 'cellarDoor', '*', ego("It's unlocked. I'd like to keep it that way."))),
  pair('unlock', 'cellarDoor', '*', ego("That doesn't fit. It has to go in, and it has to turn.")),
  pair('use', '*', 'cellarDoor', ego("That won't open it.")),
  on('whatis', 'wickDoor', ego('A door covered in little bells. Whoever lives here wants a warning.')),
  ...['push', 'pull'].map((verb) => on(verb, 'wickDoor', narrator('*jingle* *jangle* *bong*'))),
  on('whatis', 'studyDoor', ego('A door with a sign.')),
  on('read', 'studyDoor', narrator('"SH."'), ego('It ran out of room to finish. I get it, though.')),
  on('whatis', 'atticLadder', ego('A ladder to the attic.')),
  on('read', '#way', ego('It says which way to go. More or less.')),
  on('whatis', '#way', ego("That's the way to somewhere else.")),
  on('open', '#way', ego("It's open.")),
];

// ---- Outside ----

const outside: Rule[] = [
  ...['push', 'use'].map((verb) => on(verb, 'doorbell', narrator('*DING* ...*dong*'), { cut: 'kitchen', x: 200 }, says('aunt', 'It is not a visiting day. If we do not answer, they go away.'), { back: true },
    ego("She isn't coming. We could just walk in, though."))),
  on('whatis', 'doorbell', ego('A doorbell. Polished, too.', 'A doorbell. Two notes. The second one is tired.', "A doorbell! I'm gonna push it. Can I push it?")),
  on('read', 'doorbell', narrator('"PRESS."'), ego('Bossy.')),
  on('pull', 'doorbell', ego('It goes the other way.')),
  on('whatis', 'alarm', ego('A red alarm. It has a little bell on it, and a list.')),
  on('read', 'alarm', narrator('"IN CASE OF GUESTS."')),
  ...['push', 'pull', 'use', 'turnon'].map((verb) => on(verb, 'alarm', ego("In case of guests? We ARE the guests."))),
  on('whatis', 'doormat', ego('A doormat. It says "NO."')),
  on('read', 'doormat', narrator('"NO."'), ego('I have been in friendlier dentists.')),
  on('pickup', 'doormat', ego('No key under it. There is a smaller doormat.'), narrator('"STILL NO."')),
  on('pull', 'doormat', ego('No key under it. There is a smaller doormat.'), narrator('"STILL NO."')),
  on('whatis', 'litWindow', ego("Somebody is setting a table in there. That's a lot of plates.", "Somebody's setting a table. I counted eight plates. I can hear eight.", "Somebody's setting the table! Is that for US?")),
  on('open', 'litWindow', ego('Painted shut. Twice.')),
  on('whatis', 'narrowWindow', ego("It's dark in there. Something moved the curtain, and there is no curtain.")),
  when([state('mailbox', 0)], on('open', 'mailbox', { state: 'mailbox', to: 1 }, ego('Empty. Not even a bill.'))),
  when([state('mailbox', 1)], on('close', 'mailbox', { state: 'mailbox', to: 0 })),
  on('whatis', 'mailbox', ego('A mailbox. The flag is up.')),
  on('read', 'mailbox', ego('"DREDGE." Under that: "NO CATALOGS."')),
  on('whatis', 'deadTree', ego("A tree. It's pointing at the way home.", 'A tree. It creaks even when there is no wind.', "A tree. I could climb that. I could ABSOLUTELY climb that.")),
  on('use', 'deadTree', ego('It leaned away from me.')),
  on('whatis', 'moon', ego('The moon. Full. Naturally.')),
  on('pickup', 'moon', ego("I can cover it with my thumb. That's nearly the same thing.")),
  on('whatis', 'house', ego('The Dredge house. {pal} came up here on Tuesday to use the phone.', 'The Dredge house. It hums. All of it, one note.', 'The Dredge house! Everybody at school says NOBODY goes in there! Come on!')),
  on('push', 'house', ego('It leaned back.')),

  on('whatis', 'well', ego('A well. The sign on it says "ASK."', 'A well. The echo comes back in a different voice.', "A well! I can't see the bottom! I LOVE it!")),
  on('read', 'well', narrator('"ASK."'), ego('Ask what?')),
  on('pull', 'well', narrator('*squeak* *squeak* *squeak*'), ego('A bucket of water. And a very old frog, who seems annoyed.')),
  on('push', 'well', narrator('*squeak* *squeak* ...*sploosh*'), ego('And back down it goes.')),
  on('use', 'well', ego("I'm not thirsty enough for that.")),
  on('whatis', 'washing', ego('Two sheets, a red vest and a very small towel. It has been waving at us.', "Washing. It's flapping, and there isn't any wind.", "Laundry. One of those sheets has eyeholes. They're not even HIDING it.")),
  ...['pickup', 'pull'].map((verb) => on(verb, 'washing', ego("It's still wet. It says it's been out since Sunday. It doesn't say which."))),
  on('whatis', 'sly', ego("Sly. A sandworm in sunglasses. At night.", "Sly. That's the loudest whisper I've ever heard.", "It's SLY! Sly is a WORM! This is the best yard in the WORLD!"), talk('notice', 'sly'), talk('small', 'sly')),
  pair('give', '*', 'sly', says('sly', "Not here! Somebody might see me. They'd see YOU, handing something to nobody.")),
  pair('use', '*', 'sly', says('sly', "Ow! How did you know where I was?")),
  on('push', 'sly', says('sly', "You just bumped into thin air. That's all that was."), ego('The air is a bit rubbery.')),
  on('pull', 'sly', narrator('*stretch* ...*boing*'), says('sly', "Nobody's here. Quit pulling nobody.")),
  on('pickup', 'sly', ego("There's a lot more of Sly down there than there is sandbox.")),
  on('whatis', 'sandbox', ego("A sandbox. It's eight inches deep. Sly is not eight inches long. I don't want to think about it.")),
  on('read', 'sandbox', narrator('"SAND." Under it, in very small letters: "NO WORM IN HERE."'), ego('That is just what a worm would write.')),
  ...['push', 'use'].map((verb) => on(verb, 'sandbox', narrator('*thump*'), says('sly', "Nobody's home!"))),
  ...['pickup', 'pull', 'open'].map((verb) => on(verb, 'sandbox', ego("I got a handful of sand. It wriggled, so I put it back."))),
  pair('use', '*', 'sandbox', says('sly', "No littering in the desert.")),
  pair('give', '*', 'sandbox', says('sly', "No littering in the desert.")),
  on('whatis', 'hills', ego('Hills. Behind them, more hills, and then people who have never heard of this place. Lucky them.')),
];

// ---- Downstairs ----

const downstairs: Rule[] = [
  on('whatis', 'rulesPoster', ego('The house rules, in a frame.')),
  on('read', 'rulesPoster', narrator('"1. Wipe your feet. 2. Clean your plate. 3. Do as it says." The rest is smaller.'),
    narrator('"9. Guests go home after dinner. 10. Dinner is not over."'),
    narrator('"11. It can not give orders to two at once. Never go down there by yourself."'),
    ego('Rule three. As WHAT says?', 'Do as WHAT says? Hang on. I want that on tape.', 'There are RULES? Which one do we break first?')),
  ...['pickup', 'pull'].map((verb) => on(verb, 'rulesPoster', ego("It's screwed to the wall. Under the frame there's another frame."))),

  when([state('phone', 1)], on('whatis', 'phone', ego('The telephone, with a cord on it. More or less.'))),
  on('whatis', 'phone', ego("A telephone. The cord's been cut, and somebody dusted the end.", "A telephone. No dial tone. The cord stops at the edge of the table.", "The PHONE! That's the one {pal} came for! ...Where's the rest of the cord?")),
  when([state('phone', 1)], on('use', 'phone', ego("It works. This call is {pal}'s, though. {pal} has been waiting since Tuesday."))),
  ...['use', 'turnon'].map((verb) => on(verb, 'phone', ego("Nothing. It isn't connected to anything. It needs a new cord."))),
  on('pickup', 'phone', narrator('...'), ego("Not even a hum. It's got no cord.")),
  on('read', 'phone', ego("There's a number on it. It's 1.")),
  when([state('phone', 1)], pair('fix', 'phone', '*', ego("It's fixed. I'm not touching it again."))),
  pair('fix', 'phone', '*', ego("That won't carry a voice. It needs something long and thin, that a voice could run down.")),
  pair('use', '*', 'phone', ego("That won't carry a voice. It needs something long and thin, that a voice could run down.")),

  when([state('hallClock', 0)], on('push', 'hallClock', ego("I'd be meddling with the time. ...It's behind anyway. It can stay there."))),
  on('whatis', 'hallClock', ego('A tall clock. It is five past something.', "A clock. It ticks, and then something in the cellar ticks back.", 'A big clock. I bet I could fit inside. I bet I could fit inside for a WEEK.')),
  on('read', 'hallClock', ego("It says it's five past one. It's lying.")),
  on('open', 'hallClock', ego('Gears, a pendulum and a sandwich from another time.')),
  on('pull', 'hallClock', narrator('*tick*'), ego('It would rather not.')),

  on('whatis', 'guestBook', ego('A guest book. The pen is wet.')),
  on('read', 'guestBook', narrator('Forty names, in forty hands. After each one, in the SAME hand: "stayed."'), narrator('The last one is {pal}.'), ego('And then an empty line.')),
  on('whatis', 'hallLamp', ego('A lamp. It gets a little brighter when we talk about leaving.')),
  on('whatis', 'cupboard', ego('A small door under the stairs, with a slot in it. The slot is looking at me.')),
  ...['open', 'pull', 'push'].map((verb) => on(verb, 'cupboard', says('lodger', 'Occupied.'))),
  on('read', 'cupboard', narrator('"LODGER. PAID UP TO 1994."')),
  on('whatis', 'lodger', ego('The Lodger. All I have ever seen is the eyes.'), says('lodger', 'And all I have ever seen is knees.')),
  pair('give', '*', 'lodger', says('lodger', "It won't fit through the slot, and I don't want it.")),
  pair('use', '*', 'lodger', says('lodger', 'Please do not post things.')),
  pair('give', '*', 'cupboard', says('lodger', "It won't fit through the slot, and I don't want it.")),

  when([state('fridge', 0)], on('open', 'fridge', { state: 'fridge', to: 1 }, ego('Everything in here has a label. They all say "NOT YET."'))),
  when([state('fridge', 1)], on('close', 'fridge', { state: 'fridge', to: 0 })),
  on('whatis', 'fridge', ego('An icebox with a list on it.', 'An icebox. It hums the same note as the rest of the house.', "A fridge! Dare me to eat something out of it?")),
  on('read', 'fridge', narrator('"TO DO: Dust. Polish. Three more places. Ask about the hum. DO NOT ask about the hum."')),
  on('whatis', 'stove', ego("The stove. It's on. There is one pot, and it is watching us boil.", 'The stove. It bubbles in four-four time.', "The stove. I touched it. It's HOT. I'm fine.")),
  on('read', 'stove', ego('"HIGH. HIGHER. SUNDAY."')),
  on('turnoff', 'stove', ego("There's no OFF on it. There's a scratch where OFF was.")),
  on('turnon', 'stove', ego("It's never been anything else.")),
  on('open', 'stove', ego('Bread, I think. It said "shut the door."')),
  when([at('aunt', 'kitchen')], on('whatis', 'hookBoard', ego("A board with a hook on it. Whatever hangs there is hers."))),
  on('whatis', 'hookBoard', ego('An empty hook.')),
  on('read', 'hookBoard', narrator('"HANDS OFF."')),
  on('pickup', 'hookBoard', ego("There's nothing on it I could take.")),
  ...['pull', 'use'].map((verb) => on(verb, 'rope', narrator('*squeak* *squeak*'), ego('The dumbwaiter comes up. Empty. It goes back down, disappointed.'))),
  on('whatis', 'rope', ego('A rope, for the dumbwaiter.')),
  ...['pull', 'use'].map((verb) => on(verb, 'dumbwaiter', ego('It goes by the rope.'))),
  on('whatis', 'dumbwaiter', ego('A dumbwaiter. A tiny elevator for lunch.', 'A dumbwaiter. The shaft has a lovely echo.', "It's an elevator for FOOD. I'd fit. I'd fit if I held my breath.")),
  on('open', 'dumbwaiter', ego('It stops wherever it likes. Try the rope.')),
  on('whatis', 'kitchenLamp', ego('A kitchen lamp. There is a dead fly in it, wearing a tiny napkin.')),

  on('whatis', 'dinnerTable', ego('Eight places. Each one has a card, and I am not going to read the cards.', 'Eight plates, eight forks. Somebody has tuned the glasses.', 'The table is SET. There are cards with our NAMES on them!')),
  on('read', 'dinnerTable', narrator('The cards say "{badge}", "{tape}" and "{dare}." The ink has faded, as if they were written years ago.')),
  on('whatis', 'chair', ego('An empty chair, pulled out. Just the right height for me.')),
  on('use', 'chair', ego("If I sit down, somebody's going to bring soup.")),
  ...['push', 'pull'].map((verb) => on(verb, 'chair', narrator('*scrape*'), ego("It scraped itself back out."))),
  on('whatis', 'armchair', ego('A big purple armchair. It looks very comfortable. It looks like it practices.')),
  on('use', 'armchair', ego("It's warm. Nobody has been sitting in it. I'm getting up now.")),
  on('whatis', 'soupPainting', ego('A painting of a pot roast. It looks tired.')),
  on('whatis', 'roastPainting', ego('A bigger painting of a bigger roast. There is a pattern here.')),
  on('whatis', 'tank', ego('A fish tank. The fish has eyebrows. It is using them.', 'A fish tank. It bubbles once a minute. I timed it.', "A fish tank! What IS that? It's looking at me like I owe it MONEY!")),
  on('read', 'tank', narrator('"HAROLD. DO NOT NAME HIM."')),
  ...['open', 'use', 'pickup'].map((verb) => on(verb, 'tank', ego("There's only gravel in there, and Harold."))),
  pair('give', '*', 'tank', ego('Harold looked at it, and then at me. I have never felt so judged.')),
  pair('use', '*', 'tank', ego("It'd only get wet.")),
  on('whatis', 'piano', ego("A piano. The sheet music only says 'AGAIN.'", "An upright. It's a quarter tone flat, and it's not sorry.", 'A piano! I know one song! It goes DUN DUN DUNNN!')),
  on('read', 'piano', ego('"AGAIN."')),
  ...['use', 'push'].map((verb) => on(verb, 'piano', narrator('*plink* *plonk* *CLUNK*'), ego("Somewhere upstairs, somebody clapped once."))),
  on('open', 'piano', ego('Hammers, strings and one very surprised moth.')),
  on('whatis', 'metronome', ego('A metronome. It stopped when I looked at it.')),
  ...['push', 'turnon', 'use'].map((verb) => on(verb, 'metronome', narrator('*tock* ...*tock* ...*tick*'), ego('It lost its place.'))),
];

// ---- Upstairs ----

const upstairs: Rule[] = [
  ...['frame', 'portrait'].flatMap((id): Rule[] => [
    ...['fix', 'push', 'pull'].map((verb) => when([state('frame', 0)], on(verb, id, { state: 'frame', to: 1 }, narrator('*scrape* *scrape*'), says('portrait', 'Up. Down. THERE. Thirty years, and it took a child.')))),
    ...['fix', 'push', 'pull'].map((verb) => on(verb, id, says('portrait', 'Leave it. LEAVE it. It is perfect.'))),
  ]),
  when([state('frame', 0)], on('whatis', 'frame', ego("A picture frame, hanging crooked. She's leaning to stay upright."))),
  on('whatis', 'frame', ego('A picture frame, perfectly straight.')),
  on('read', 'frame', narrator('"GREAT-GRANDMOTHER. SHE STARTED IT."'), ego('Started WHAT?')),
  on('whatis', 'portrait', ego("Great-Grandmother Dredge. She's painted, and she's not happy about it."), talk('notice', 'portrait'), talk('small', 'portrait')),
  pair('give', '*', 'portrait', says('portrait', 'And where would I PUT it? I have no hands. He ran out of canvas.')),
  pair('use', '*', 'portrait', says('portrait', 'Do not touch the varnish.')),
  on('pickup', 'portrait', says('portrait', 'Unhand me.')),

  on('whatis', 'laundryChute', ego('A laundry chute. It smells of soap and long distances.')),
  on('read', 'laundryChute', narrator('"DIRT."')),
  ...['use', 'push', 'open'].map((verb) => on(verb, 'laundryChute', ego("It's a straight drop. That's for socks."))),
  pair('use', '*', 'laundryChute', ego("I'd never see it again. I can hear how far down it goes.")),
  on('whatis', 'linenCloset', ego('The linen closet. It has very good posture, for a closet.')),
  ...['open', 'pull', 'use'].map((verb) => on(verb, 'linenCloset', ego('Sheets, pillowcases and a hot water bottle in a tiny bed. Nothing we need.'))),
  on('read', 'linenCloset', ego('"LINEN." I believe it.')),
  on('whatis', 'thirdDoor', ego("Another door. It's narrower than the others. It wasn't there from outside.")),
  on('read', 'thirdDoor', ego('No sign. Only scratches, at about my height.')),
  on('open', 'thirdDoor', ego("It's painted on. ...It wasn't painted on a minute ago.")),
  on('whatis', 'landingLamp', ego('A lamp. It flickers in Morse code. It says "GO HOME."')),

  on('whatis', 'bellBoard', ego('Fourteen doorbells, each with a little card saying whose it was.', "Fourteen doorbells. That's two octaves and a buzzer.", 'Doorbells! From other HOUSES! That is so BAD! Can I push them?')),
  on('read', 'bellBoard', narrator('"MRS. PLUNK, 1981. THE DENTIST, 1983. SOME CHURCH, 1984."')),
  ...['push', 'use'].map((verb) => on(verb, 'bellBoard', narrator('*DING* *bzzzt* *bong* *ding-a-ling*'), says('wick', "That's Mrs. Plunk! And that's the dentist! Oh, do it AGAIN!"))),
  on('pickup', 'bellBoard', says('wick', "Those are ALPHABETICAL.")),
  on('whatis', 'doSign', ego('A sign. "DO."')),
  on('read', 'doSign', narrator('"DO DISTURB."')),
  on('whatis', 'hillWindow', ego('You can see every porch in the valley. That explains the collection.')),
  on('whatis', 'bed', ego('A bed. The blanket has nine colors, and they have never met.')),
  on('use', 'bed', narrator('*jingle*'), ego('Even the bed has bells on it.')),
  on('whatis', 'wickLamp', ego("A lamp. It's the only thing in here that doesn't ring.")),
  on('whatis', 'wick', ego('Cousin Wick. Collects doorbells. Leaves a card where each one was.', 'Cousin Wick. The only person I know who likes sound more than I do.', "Cousin Wick! Steals DOORBELLS! I've never been so impressed!"), talk('notice', 'wick'), talk('small', 'wick')),
  pair('give', '*', 'wick', says('wick', "That's lovely, but does it RING?")),
  pair('use', '*', 'wick', says('wick', "That's lovely, but does it RING?")),

  on('whatis', 'uncle', ego('Uncle Orrin. He writes down whatever the tube says.'), talk('notice', 'uncle'), talk('small', 'uncle')),
  pair('give', '*', 'uncle', says('uncle', 'Put it on the pile. Everything goes on the pile.')),
  pair('use', '*', 'uncle', says('uncle', 'Put it on the pile. Everything goes on the pile.')),
  on('whatis', 'speakingTube', ego('A brass speaking tube. It goes down through the floor. A long way down.')),
  on('use', 'speakingTube', narrator('"{boss.tube}"'), ego('...I did not like that. It knew I was here.')),
  on('read', 'speakingTube', ego('"SPEAK UP." It means us. I think it is telling us to listen.')),
  on('whatis', 'blackboard', ego('Orders. Every inch of it is orders.')),
  on('read', 'blackboard', narrator('"MONDAY: DUST. TUESDAY: A GUEST. WEDNESDAY: KEEP THE GUEST. THURSDAY: MORE."'), narrator('"{boss.board}"'), ego("Something down there doesn't like {boss.fears}.")),
  on('whatis', 'minutes', ego('Thirty years of minutes. Every volume is called "More."')),
  on('read', 'minutes', narrator('"3:14 a.m. It wants the furnace dusted. 3:15. It wants the furnace left ALONE. 3:16. It is humming."')),
  on('pickup', 'minutes', ego("They're glued together. So is 1968.")),
  on('whatis', 'paperPile', ego("Tonight's orders. He's behind.")),
  on('read', 'paperPile', narrator('"Dear Sir or Madam," it says, and then only "no no no no no no."')),
  on('whatis', 'desk', ego('A desk. There is a dent in it the shape of a forehead.')),
  on('open', 'desk', ego('Pencils. Four hundred short ones.')),
  on('whatis', 'deskLamp', ego('A green lamp. It has seen things.')),
  ...['turnoff', 'push', 'pull'].map((verb) => on(verb, 'deskLamp', says('uncle', 'Leave it ON. It likes it on.'))),
  on('whatis', 'telescope', ego("A telescope, pointed at the floor. He isn't looking at stars.")),
  on('use', 'telescope', ego("Floorboards. Then more floorboards. Then an eye. I'm done with the telescope.")),
  on('whatis', 'studyWindow', ego('Stars. He has his back to them.')),

  when([state('trunk', 0)], on('open', 'trunk', { state: 'trunk', to: 1 }, ego('It opened before I touched the latch.'))),
  when([state('trunk', 1)], on('close', 'trunk', { state: 'trunk', to: 0 })),
  on('whatis', 'trunk', ego('An old trunk. There are stickers on it from places that closed.')),
  on('read', 'trunk', ego('"RETURN TO SENDER." The sender moved.')),
  on('whatis', 'dollhouse', ego('A dollhouse. It is THIS house, down to the mailbox. The lights are on.')),
  on('read', 'dollhouse', ego('"DREDGE", in letters you would need tweezers for.')),
  ...['open', 'use', 'push', 'pull'].map((verb) => on(verb, 'dollhouse', ego("It's stuck shut. I can hear a very small clock."))),
  on('whatis', 'wardrobe', ego("A wardrobe. It's locked, and it's humming to itself.")),
  on('open', 'wardrobe', ego("Locked. Something in there said 'occupied' in a coat's voice.")),
  on('read', 'wardrobe', ego('"COATS." I have some doubts.')),
  pair('unlock', 'wardrobe', '*', ego('No. The wardrobe and I both know that would be a mistake.')),
  pair('use', '*', 'wardrobe', ego('No. The wardrobe and I both know that would be a mistake.')),
  on('whatis', 'dressForm', ego("A dress form. It has a tape measure around its neck. It's about my size.")),
  on('push', 'dressForm', ego('It wobbled. Then it curtsied.')),
  on('whatis', 'paintCan', ego('A can of green paint. It says "WET" on it, and it still is.')),
  on('open', 'paintCan', ego("It's glued shut with paint. Paint is like that.")),
  on('whatis', 'atticWindow', ego("The moon's in it. It takes up the whole window, like it's leaning in to look.")),
  on('open', 'atticWindow', ego("It's round. I wouldn't know where to start.")),
  on('whatis', 'cobweb', ego('A cobweb. Somebody has labeled it: "KEEP."')),
];

// ---- Aunt Verity ----

const auntVerity: Rule[] = [
  on('whatis', 'aunt', ego("Aunt Verity. She's everybody's aunt. I don't think anybody checked.", 'Aunt Verity. She talks like a doorbell: two notes, both polite.', 'Aunt Verity! She said "wipe your feet" and I did it before I DECIDED to!'), talk('notice', 'aunt'), talk('small', 'aunt')),
  pair('give', '*', 'aunt', says('aunt', 'How kind. Put it back exactly where you found it.')),
  pair('use', '*', 'aunt', says('aunt', 'We do not poke, dear.')),
  ...['push', 'pull'].map((verb) => on(verb, 'aunt', says('aunt', 'House rule number six, dear. We do not shove.'))),
];

// ---- The cellar ----

const cellar: Rule[] = [
  when([dark], on('whatis', 'gloom', ego("Dark. Really dark. Something over there is breathing, and something else is asking what day it is."))),
  on('whatis', 'gloom', ego("It's only a corner now. That's what a light does.")),
  when([dark], on('walk', 'gloom', says('ego', "I can't see my own feet. We need a light first."))),
  when([dark], pair('use', '*', 'gloom', ego("That isn't going to shine."))),
  when([dark], on('turnon', 'gloom', ego("If only. It needs a light, and there's only a hook."))),
  when([state('lightHook', 1)], on('whatis', 'lightHook', ego('Our light, on a hook. It was a good hook.'))),
  on('whatis', 'lightHook', ego('A hook in the ceiling, where a light used to be. Something could hang there.')),
  when([state('lightHook', 1)], on('pickup', 'lightHook', ego("And be down here in the dark with THAT? No."))),
  when([state('lightHook', 1)], on('turnoff', 'lightHook', ego("And be down here in the dark with THAT? No."))),
  pair('use', '*', 'lightHook', ego("It'd hang there. It wouldn't help.")),

  on('whatis', 'furnace', ego('A furnace, as big as a bus. It is stone cold.', "A furnace. It's cold, and it's still humming.", "That's the biggest furnace I've EVER seen! Is there a button? There's a KNOB!")),
  on('read', 'furnace', narrator('"NO."')),
  on('open', 'furnace', ego('Ashes. They moved over to make room.')),
  on('whatis', 'gauge', ego('A gauge. It says COLD.')),
  on('whatis', 'carpet', ego("A bit of old carpet, worn through in two spots the shape of Aunt Verity's shoes.")),
  ...['pickup', 'pull'].map((verb) => on(verb, 'carpet', ego("There's nothing under it but floor. The floor looks relieved."))),

  when([state('guestDoor', 2)], on('whatis', 'guestDoor', ego('The guest room. Nice lamp. Nice wallpaper. Never again.'))),
  on('whatis', 'guestDoor', ego("A guest room door, in two halves. The top is open. The bottom is stuck fast."), says('palIn', "The hinges are all rust. I've pushed. I've pushed since TUESDAY.")),
  when([state('guestDoor', 2)], on('open', 'guestDoor', ego("It's open. Nobody is ever closing it again."))),
  ...['open', 'push', 'pull', 'unlock', 'fix'].map((verb) => when([state('guestDoor', 1)], on(verb, 'guestDoor', narrator('*creak* *CREAK*'), ego("Stuck. Those hinges need something slippery.")))),
  when([state('guestDoor', 1)], on('close', 'guestDoor', says('palIn', 'WHAT? No! OPEN it!'))),
  pair('use', '*', 'guestDoor', ego("That won't shift it. The hinges need something slippery.")),
  on('read', 'guestDoor', narrator('"GUESTS." Under it, scratched from the inside: "still here. still here."')),

  on('whatis', 'palIn', ego("{pal}, in {pal.wearing}! We FOUND you!", "It's {pal}, in {pal.wearing}. Alive, and annoyed.", "{pal}! We came to RESCUE you! You look FINE! You look kind of BORED!"), talk('small', 'palIn')),
  pair('give', '*', 'palIn', says('palIn', "Thanks, but I've got a lamp and a mint. What I need is OUT.")),
  pair('use', '*', 'palIn', says('palIn', "Not me! The DOOR! Do the hinges!")),
  ...['open', 'pull', 'pickup'].map((verb) => on(verb, 'palIn', says('palIn', "Ow. OW. It's the DOOR that's stuck, not me!"))),
  when([flag('palUp')], on('whatis', 'pal', ego('{pal}, in {pal.wearing}, holding a dead phone and staring at it.'), says('pal', 'It just needs a CORD. How hard is it to have a CORD?'))),
  on('whatis', 'pal', ego("{pal}, in {pal.wearing}. Out of the room, and not one step farther."), says('pal', "I'm not walking past THAT. Every time I try, it tells me to sit, and I SIT.")),
  pair('give', '*', 'pal', says('pal', "I don't want a present. I want to go HOME.")),
  pair('use', '*', 'pal', says('pal', 'Please. No more house games.')),
];

// ---- Kids ----

const kids: Rule[] = [
  pair('give', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ego("Here. Two hands. That's how you hold things.", 'Here. Try not to rattle it.', 'Here! CATCH! ...Okay, just take it.')),
  pair('use', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ego('Here. You use it.')),
  on('whatis', '#kid', talk('sizeUp'), talk('chat', 'it')),
  on('push', '#kid', talk('jab'), { bond: -1, to: 'it' }, talk('comeback', 'it')),
  on('pull', '#kid', ego("Come on. We've got work to do.", 'This way. Quietly.', 'COME ON!')),
];

/** Nothing special: wrong answers still earn a joke. */
const otherwise: Rule[] = [
  on('whatis', '*', ego('Exactly what it looks like.')),
  ...['push', 'pull'].map((verb) => on(verb, '#item', ego("It's in my pocket. That's far enough."))),
  ...['push', 'pull'].map((verb) => on(verb, '#person', ego('My hands are staying right here.'))),
  on('push', '*', talk('noPush')),
  on('pull', '*', talk('noPush')),
  on('pickup', '#person', ego("We're not on those terms.")),
  on('pickup', '#item', ego('I already have it.')),
  on('pickup', '*', talk('noPickup')),
  on('open', '#person', ego('People do not have a lid.')),
  on('open', '*', talk('noOpen')),
  on('close', '*', ego("It's as closed as it gets.")),
  on('read', '*', ego('Nothing on it. I checked the back, too.', "Nothing to read. I'd have to make something up.", "No writing. That's fine. I skip the instructions anyway.")),
  on('unlock', '*', ego('No keyhole. I looked.')),
  pair('unlock', '*', '*', ego("It doesn't fit.")),
  on('fix', '#person', ego("That's not my place to say.")),
  on('fix', '*', talk('noFix')),
  pair('fix', '*', '*', ego("That wouldn't fix it.")),
  on('turnon', '#person', ego('There is no switch. I am not going to look for one.')),
  on('turnon', '*', ego('No switch.')),
  on('turnoff', '*', ego("It's as off as it's going to be.")),
  on('give', '*', ego("That isn't mine to give.")),
  pair('give', '*', '*', talk('noGive')),
  on('use', '*', ego('Use it how?')),
  pair('use', '*', '*', talk('noUse')),
];

export const rules: Rule[] = [...doors, ...outside, ...downstairs, ...upstairs, ...auntVerity, ...cellar, ...kids, ...otherwise];

/** She's back where she always is. */
export const auntHome: Step[] = [{ state: 'hookBoard', to: 0 }, { place: 'aunt', room: 'kitchen', at: AUNT }];
export const gotIt = (id: string): Rule => when([has(id)], on('pickup', id, ego('I already have it.')));
