/** What can happen at the Drive-In on any night, when nothing in catalog/ has a better idea. The first rule that fits wins, so exceptions come first. */
import type { Rule, Step } from '../../format/types.ts';
import { KIDS, type Kid, at, ego, flag, lost, narrator, on, pair, says, state, talk, voiceOver, when } from './script.ts';

/** In front of the screen, where everything comes to a head. */
export const SCREEN_X = 752;

/** Back to the music there was before a scene brought its own: the room's, or the hum of reel seven. */
export const resume: Step[] = [{ if: [flag('sevenHum')], then: [{ tune: 'hum' }], else: [{ tune: null }] }];

/** Mr. Crumb on his way to have a word with somebody. He's heard before he's seen, and doesn't slow down. Look at the place he's going first. */
export const storms = (room: string, from: number, to: number, shout: string, ...reaction: Step[]): Step[] => [
  { place: 'crumbOut', room, at: { x: from, y: 112, face: from < to ? 'E' : 'W' } },
  { tune: 'storming' },
  says('crumbOut', shout),
  ...reaction,
  { walk: 'crumbOut', to: { x: to, y: 112 } },
  { face: 'crumbOut', to: 'S' },
  ...resume,
];

// ---- Mr. Crumb and his booth ----

const crumb: Rule[] = [
  ...['use', 'turnon'].map((verb) => on(verb, 'horn', narrator('*HOOOOOOOONK*'), { cut: 'gate', x: 360 }, says('crumb', "I HEARD that! It's going on your BILL!"), { back: true },
    ego("He's not budging for a honk. Not tonight."))),
  on('whatis', 'horn', ego('The horn. The sign at the gate says I must never.', 'A horn. Oh, I want to.', 'The horn. It works. Everything loud on this car works.')),
  on('turnoff', 'horn', ego("It's off. Peaceful, isn't it?")),
  on('whatis', 'crumb', ego('Mr. Crumb. He runs the place like a submarine.', 'Mr. Crumb. He once shushed me for chewing.', 'Mr. Crumb. Guards that booth like it has a crown in it.')),
  on('heckle', 'crumb', ego('Your picture broke!', 'Your nachos are mostly air!', 'Your wiring is a crime!'), talk('notice', 'crumb'), talk('small', 'crumb')),
  pair('bribe', 'crumb', '*', says('crumb', "Nice try, pal. I had two older brothers.")),
  pair('give', '*', 'crumb', says('crumb', "If that's a complaint, the box is out back. It's a trash can.")),
  on('whatis', 'crumbOut', ego("Mr. Crumb. He's warming up.")),
  on('heckle', 'crumbOut', ego('Is there going to be a test?'), says('crumbOut', 'There is NOW.')),
  on('whatis', 'ticketWindow', ego('The ticket window, and for once nobody in it.')),
  on('whatis', 'ticketBooth', ego('The ticket booth. Mr. Crumb keeps everything he confiscates in there.')),
  on('open', 'ticketBooth', ego('It locks from the inside. So does he.')),
  on('whatis', 'honkSign', ego('A sign. It has strong feelings.')),
  on('read', 'honkSign', narrator('"NO HONKING! Honkers will be BILLED. -W. Crumb, Mgr."'), ego('Billed. Not even yelled at.')),
  on('pickup', 'honkSign', ego("It's nailed down. He knew.")),
];

// ---- The car, every inch of it ----

const car: Rule[] = [
  when([state('trunk', 0)], on('open', 'trunk', { state: 'trunk', to: 1 }, ego("It wasn't even locked."))),
  when([state('trunk', 1)], on('close', 'trunk', { state: 'trunk', to: 0 })),
  on('whatis', 'trunk', ego('The trunk. Somebody packed for a siege.', "A trunk. Trunks have snacks. That's science.", 'The trunk. The latch is hanging by a thread.')),

  when([state('hood', 0)], on('open', 'hood', { state: 'hood', to: 1 }, ego('Engine! I assume.', 'Nothing in here is food.', 'Hello, beautiful. Straight six. Nothing in here we need, though.'))),
  when([state('hood', 1)], on('close', 'hood', { state: 'hood', to: 0 })),
  on('whatis', 'hood', ego("The hood. That's where they keep the car parts.", 'The hood. I burned my hand on one once. I was cooking.', "The hood. I'd love a look under there.")),

  when([state('frontDoor', 0)], on('open', 'frontDoor', { state: 'frontDoor', to: 1 }, ego("Keys aren't in it. The horn never needs keys."))),
  when([state('frontDoor', 1)], on('close', 'frontDoor', { state: 'frontDoor', to: 0 })),
  when([state('frontDoor', 0)], on('whatis', 'frontDoor', ego('The front door. The steering wheel is right behind it.'))),
  on('whatis', 'frontDoor', ego('Vinyl seats. A steering wheel. A big, tempting horn.')),
  on('open', 'backDoor', ego('Child lock. It knows about us.')),
  on('whatis', 'backDoor', ego('The back seat. Three towels and a law textbook.', "The back seat. There's a fry in there from March.", 'The back seat. Somebody lives here on weekends.')),
  on('whatis', 'windshield', ego('A windshield. Bugs have given everything to it.')),
  on('read', 'windshield', ego('Somebody wrote "WASH ME." Somebody else wrote "NO."')),
  on('whatis', 'roofRack', ego('A roof rack. For when the trunk is full.', "A roof rack. You'd put big snacks there.", 'A roof rack. The trunk must be packed.')),
  on('whatis', 'tire', ego('A tire. Round. Good work, everybody.', 'A tire. I kicked it. It won.', "A tire. It's bald, but it's distinguished.")),
  on('whatis', '#car', ego('Another tire. Same as the other one.')),
  on('open', '#car', ego("That part doesn't open. Other parts do.")),
  on('heckle', '#car', ego('Nice wood paneling!', 'Hey, wagon! Got any food?', 'You need an oil change!')),
  on('pickup', '#car', ego("It's a car. Parts of it open, though.")),
  on('use', '#car', ego("I can't drive for two more years. I could open things, though.", "I'd rather open it.", 'No keys. But plenty of it opens.')),
  on('turnon', '#car', ego('No keys. The horn would work, though.')),
  on('unlock', '#car', ego("It isn't locked. Nobody steals a wagon.")),
];

// ---- Getting around ----

export const mummyGoesHome: Step[] = [
  says('mummy', "There's my light. There's my good side. I'm going in."),
  { walk: 'mummy', to: { x: 712, y: 98 } },
  { hide: 'mummy' },
  { state: 'screen', to: 2 },
  { wait: 60 },
  narrator('"Ah. Home. ...But I am NOT lying down until {pay.until}!"'),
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
  on('walk', 'restroomDoor', ego('Locked. It takes a token. What a world.', "Locked! Who locks a restroom? We're all in this together!", "Locked. There's a slot for a token.")),
  on('walk', 'restroomOut', { goto: 'lot', at: { x: 188, y: 110, face: 'S' } }, ...comeIn),
  on('walk', 'road', ego("I'm not leaving before the ending.", "I still have popcorn money.", 'And walk home? Along the highway? With a mummy loose?')),

  on('open', 'snackDoor', ego("It's open. The hinges gave up in '79.")),
  on('close', 'snackDoor', ego('It has forgotten how.')),
  on('whatis', 'snackDoor', ego('The snack bar. Smells like butter and doubt.', 'The snack bar. My home away from home.', 'The snack bar. Two health inspectors went in.')),
  on('whatis', 'ladder', ego('A ladder up to the projection booth.')),
  on('read', '#way', ego('It says which way to go. I respect that.')),
  on('whatis', '#way', ego("That's the way to somewhere else.")),
  on('open', '#way', ego("It's open. It's mostly air.")),
];

// ---- Mrs. Pell, her speaker, and the restroom ----

const pell: Rule[] = [
  pair('use', '*', 'deadSpeaker', ego("It's working. Let's not.")),
  when([state('deadSpeaker', 1)], on('whatis', 'deadSpeaker', ego('Her speaker. It plays nothing but ads, beautifully.'))),
  when([state('deadSpeaker', 1)], on('turnon', 'deadSpeaker', ego("It's on. Uncle Lou has a LOT of mattresses."))),
  on('pickup', 'deadSpeaker', says('pell', 'Put that back, dear.')),
  when([state('deadSpeaker', 1)], on('whatis', 'pell', ego("Mrs. Pell. She's having the best night of anyone here."))),
  when([state('deadSpeaker', 1)], on('heckle', 'pell', ego('Enjoying the show?'), talk('notice', 'pell'), talk('small', 'pell'))),
  pair('give', '*', 'pell', says('pell', 'How thoughtful. No.')),
  pair('bribe', 'pell', '*', says('pell', 'I was a judge for thirty years, dear. Try that again.')),
  on('whatis', 'convertible', ego('A convertible, waxed by someone with time.')),
  on('open', 'convertible', says('pell', 'Hands, dear.')),
  on('pickup', 'convertible', says('pell', 'Hands, dear.')),

  when([flag('restroomOpen')], pair('unlock', 'restroomDoor', '*', ego("It's already open."))),
  pair('unlock', 'restroomDoor', '*', ego("That doesn't fit the slot. It wants a token.")),
  when([flag('restroomOpen')], on('open', 'restroomDoor', ego("It's open. You can tell from here."))),
  on('open', 'restroomDoor', ego("Locked. There's a slot for a token.")),
  on('whatis', 'restroomDoor', ego('The restroom. Somebody propped it open.')),

  ...['stall', 'stallMan'].flatMap((id) => [
    on('heckle', id, ego('Hey! You done in there?'), talk('small', 'stallMan')),
    on('whatis', id, ego("Somebody's shoes, with somebody in them.")),
    on('open', id, says('stallMan', 'OCCUPIED! I missed the ending AGAIN, and I am NOT coming out!')),
    pair('give', '*', id, says('stallMan', 'Not now. I am grieving a plot.')),
    on('pickup', id, says('stallMan', 'HEY.')),
  ]),
  pair('bribe', 'stallMan', '*', says('stallMan', 'Not now. I am grieving a plot.')),
  on('read', 'graffiti', narrator('"WRAP UR MUMMY." Under it: "{wrap.graffiti}"'), ego('Every restroom has a poet.', 'Deep.', 'Oddly specific.')),
  on('whatis', 'graffiti', ego('Somebody scratched a message into the stall.')),
  on('whatis', 'otherStall', ego('It says NOPE. I believe it.')),
  on('open', 'otherStall', ego('No. There are things a door is for.')),
  on('read', 'otherStall', ego('"NOPE."')),
  on('whatis', 'mirror', ego("There I am. Eleven viewings and I don't look a day over ten.", 'Hey, handsome. You have mustard on you.', 'I look like someone with a plan. Good.')),
  on('heckle', 'mirror', ego('It heckled me right back.')),
  on('whatis', 'sink', ego('A sink. Hot, cold and brown.')),
  on('turnon', 'sink', narrator('*glorp*'), ego('No, thank you.')),
  on('turnon', 'dryer', narrator('*WHIRRRRRR*'), ego('It dries nothing, loudly.')),
  on('whatis', 'dryer', ego('A hand dryer. Push button, receive noise.')),
];

// ---- The snack bar ----

const snackBar: Rule[] = [
  pair('bribe', 'clerk', '*', says('clerk', "I can't be bought. I can barely be scheduled.")),
  pair('give', '*', 'clerk', says('clerk', 'I just got this counter clean.')),
  on('whatis', 'clerk', ego('The snack clerk. Name tag says "ASK ME LATER."', "The snack clerk. We have an understanding. It's about nachos.", 'The snack clerk. Dead inside, but on time.')),
  on('heckle', 'clerk', ego('Is there any service here?', 'Hey! My nachos had a hair in them!', 'Does anything in here work?'), talk('notice', 'clerk'), talk('small', 'clerk')),
  on('rewind', 'clerk', says('clerk', "Please don't. If this shift starts over, I'll scream.")),
  on('pickup', 'clerk', says('clerk', 'I get off at never.')),
  on('pickup', 'cups', ego('No ice, no syrup. No point.')),
  on('whatis', 'cups', ego('Paper cones for snow cones. The machine died, the cups live on.')),
  on('turnon', 'cups', ego('The machine is dead. The cups are free, though.')),
  on('read', 'poster', narrator('"NEW! Now 2-PLY! Holds ANYTHING together!"'), ego('{wrap.poster}')),
  on('whatis', 'poster', ego("A poster about paper goods. There's small print to read.")),
  on('pickup', 'poster', ego("It's load-bearing.")),
  on('turnon', 'popcorn', ego("It's on. It has been on since Tuesday.")),
  on('turnoff', 'popcorn', says('clerk', 'Touch that and we both go up.')),
  on('open', 'popcorn', says('clerk', "Don't let them out.")),
  on('whatis', 'popcorn', ego('Popcorn. It moves when I look away.', 'Popcorn! ...It blinked at me.', 'That thermostat is a cry for help.')),
  when([state('cabinet', 0)], on('open', 'cabinet', { state: 'cabinet', to: 1 }, ego('Empty!'), says('clerk', 'Some kids used every last napkin on a mummy. Last night. Different mummy.'))),
  when([state('cabinet', 1)], on('close', 'cabinet', { state: 'cabinet', to: 0 })),
  on('whatis', 'cabinet', ego('The supply cabinet.')),
  on('read', 'menu', ego('"HOT DOGS. WARM ICE." They mean water.', '"HOT DOGS. WARM ICE." I have tried both. Never again. Friday.', '"WARM ICE." At least they are honest.')),
  on('whatis', 'menu', ego("The menu. It's short, and still too long.")),
];

// ---- Light: a jar, a dark playground, and some volunteers ----

const lightsOut: Step[] = [{ state: 'playSwitch', to: 1 }, { state: 'darkness', to: 1 }, narrator('*clack*'), ego('Playground off. Enjoy the dark, whoever is out there.')];
const lightsOn: Step[] = [{ state: 'playSwitch', to: 0 }, { state: 'darkness', to: 0 }, narrator('*clack*'), ego('Playground on.')];
const grounds: Rule[] = [
  on('pickup', 'fireflies', ego('They slip right through my fingers. Good for them.')),
  pair('use', '*', 'fireflies', ego("They'd get out of that. Besides, they look busy.")),
  on('whatis', 'fireflies', ego('Fireflies! Nobody rehearsed this, and it shows.', 'Fireflies. Bright little fellas. I wonder if... no. No eating.', 'Fireflies. No wires, no switch. Show-offs.')),
  when([state('darkness', 1)], on('whatis', 'floodlight', ego("It's off, and the fireflies came out."))),
  on('whatis', 'floodlight', ego("A floodlight. Fireflies won't come out with that thing on.", 'So bright. No wonder you never see fireflies here.', 'A floodlight. The wire runs off behind the screen.')),
  on('turnoff', 'floodlight', ego("There's no switch here. The wire goes round behind the screen.")),
  on('turnon', 'floodlight', ego("There's no switch here. The wire goes round behind the screen.")),
  on('whatis', 'swings', ego('Swings. One is haunted. You can tell by the squeak.', "Swings. I'm not allowed. There was an incident.", 'Swings. Those bolts are a lawsuit.')),
  on('use', 'swings', narrator('*squeeeeak*'), ego("Whee. That's enough whee.")),
  on('whatis', 'slide', ego('A slide shaped like a clown the lawyers got to.')),
  on('use', 'slide', ego("I'd get stuck, and then this is a different movie.")),
  on('heckle', 'slide', ego('It just keeps smiling.')),

  when([state('breakers', 0)], on('open', 'breakers', { state: 'breakers', to: 1 }, ego('P for playground, B for booth. Both fuses look fine.'))),
  when([state('breakers', 1)], on('close', 'breakers', { state: 'breakers', to: 0 })),
  on('read', 'breakers', ego('"DANGER. ZAP." Brief, but I got it.')),
  on('whatis', 'breakers', ego('A breaker box. It runs the whole drive-in.')),
  ...['use', 'turnoff', 'pickup'].map((verb) => when([state('playSwitch', 0)], on(verb, 'playSwitch', ...lightsOut))),
  ...['use', 'turnon'].map((verb) => when([state('playSwitch', 1)], on(verb, 'playSwitch', ...lightsOn))),
  on('whatis', 'playSwitch', ego('The switch marked P. For playground, I hope.')),
  on('read', 'playSwitch', ego('"P." For playground.')),
  pair('use', '*', 'fuseSocket', ego("That's not a fuse. That's a way to get on the news.")),
  when([state('fuseSocket', 1)], on('whatis', 'fuseSocket', ego("The booth's fuse. Humming like it means it."))),
  when([state('fuseSocket', 1)], on('pickup', 'fuseSocket', ego("Leave it. It's holding up show business."))),
  on('read', 'fuseSocket', ego('"B. 30A." Booth, thirty amps.')),
  on('whatis', 'hole', ego('The hole he climbed out of. From here it looks like the night has arms.')),
  on('walk', 'hole', ego("It only goes to the other side of the screen. I've had days like that.")),
  on('whatis', 'crate', ego('Two eyes in a crate. A raccoon, or a very committed usher.', 'A raccoon! We nodded at each other. He knows.', "A raccoon. That's who has been at the wiring.")),
  on('open', 'crate', narrator('*hisssss*'), ego("It's taken.")),
  on('pickup', 'crate', narrator('*hisssss*'), ego('We have agreed to stay strangers.')),
  on('heckle', 'crate', narrator('*chitter*'), ego("That was uncalled for. And accurate.")),
  pair('give', '*', 'crate', ego('It washed it, looked at it and gave it back.')),
];

// ---- The pay phone, and what Gus can do to one ----

const phone: Rule[] = [
  ...['open', 'pickup', 'use'].map((verb) => on(verb, 'coinReturn', ego('Empty. It had one dream, and that was a quarter.'))),
  on('whatis', 'coinReturn', ego('An empty coin return.')),
  pair('use', 'quarter', 'phone', voiceOver('"The number you have dialed is still at the movies."'), ego('And it gave the quarter back. Nice phone.')),
  on('use', 'phone', ego('It wants a quarter, and I have nobody to call.')),
  on('whatis', 'phone', ego('A pay phone. The last thing here that takes money and admits it.')),
  on('pickup', 'phone', narrator('*boooooooop*'), ego("It's for nobody.")),
  on('read', 'marquee', narrator('"NOW SHOWING. CURSE OF THE LOOSE THREAD. {pay.marquee}"'), ego('{pay.marqueeEgo}')),
  on('whatis', 'marquee', ego("The marquee. Half the bulbs work. They're doing their best.")),
  on('whatis', 'road', ego('The road home. It can wait.')),
];

// ---- The projector ----

const showtime: Step[] = [
  { state: 'beam', to: 1 },
  { state: 'screen', to: 1 },
  narrator('*clackclackclackclack*'),
  ego('{light.liveRoxy}', '{light.liveGus}', '{light.liveDee}'),
  { cut: 'lot', x: SCREEN_X },
  { wait: 60 },
  {
    if: [flag('wrapped')],
    then: mummyGoesHome,
    else: [says('mummy', 'My film! My scene! ...I can\'t go on like THIS. Look at me. I am in tatters.')],
  },
  { back: true },
];

const inTomb = (settled: boolean) => (k: Kid): Rule => {
  const others = KIDS.filter((o) => o !== k);
  return when([at(k, 'tomb'), flag('settled', settled)], on('rewind', 'projector',
    narrator('*kcalckcalckcalckcalc*'),
    { cut: 'lot', x: SCREEN_X },
    ...(settled ? [{ state: 'screen', to: 1 }] as Step[] : []),
    { wait: 60 },
    { place: k, room: 'lot', at: { x: SCREEN_X, y: 112, face: 'S' } },
    ...(settled ? [
      says(k, { roxy: 'I was IN it. I was in reel THREE.', gus: 'I walked out backward! I un-tripped!', dee: 'We are never telling anyone how that worked.' }[k]),
      { place: others[0], room: 'lot', at: { x: SCREEN_X - 44, y: 116, face: 'E' } },
      { place: others[1], room: 'lot', at: { x: SCREEN_X + 44, y: 116, face: 'W' } },
      says(others[0], { roxy: 'So? How does it end?', gus: 'Did they have snacks in there?', dee: 'You are still a little bit gray.' }[others[0]]),
      { wait: 30 },
      { state: 'screen', to: 3 },
      { wait: 60 },
      talk('lookBack', others[1]),
      ...storms('lot', SCREEN_X + 184, SCREEN_X + 88, 'WHAT is going on over here?'),
      says('crumbOut', '{pay.crumb}'),
      ...KIDS.map((gone): Step => ({ if: [flag(lost(gone))], then: [
        { wait: 60 },
        narrator('The car has three seats taken on the way here, and two on the way home.'),
        narrator(`Nobody sits where {${gone}} sat.`),
        { end: `THE END. {pay.end} {${gone}} is still out there.`, as: 'theEnd' },
      ] })),
      { end: 'THE END. {pay.end}', as: 'theEnd' },
    ] as Step[] : [
      says(k, { roxy: "I'm out! He's still sulking. He wants {pay.thing}.", gus: "I'm out! He still wants {pay.thing}.", dee: 'Out. He is not budging without {pay.thing}.' }[k]),
      { back: true },
    ] as Step[])));
};

const projector: Rule[] = [
  pair('use', '*', 'projector', ego("That's not a projector part. Not even a loose one.")),
  when([state('beam', 1)], on('turnon', 'projector', ego("It's running. {light.on}"))),
  when([state('lamp', 0)], on('turnon', 'projector', ego('Nothing. The bulb is burnt out. It needs something bright in there.'))),
  when([state('reelOn', 0)], on('turnon', 'projector', ego('No use. Reel three is missing.'))),
  when([state('fuseSocket', 0)], on('turnon', 'projector', ego("Click. Click. There's no power up here. There must be a breaker box."))),
  on('turnon', 'projector', ...showtime),
  when([state('beam', 1)], on('turnoff', 'projector', ego('After all that? No.'))),
  on('turnoff', 'projector', ego("It couldn't be more off.")),
  ...KIDS.map(inTomb(true)),
  ...KIDS.map(inTomb(false)),
  when([state('beam', 1)], on('rewind', 'projector', narrator('*kcalckcalckcalc*'), ego('Everything went backward for a second. Then it caught up.'))),
  on('rewind', 'projector', ego("It has a rewind lever. It's no use until the film is running.")),
  on('whatis', 'projector',
    ego('The projector. It has a big lever marked REWIND.'),
    { if: [state('lamp', 0)], then: [ego("The bulb's burnt out. Anything bright enough would do.")] },
    { if: [state('reelOn', 0)], then: [ego('Reel three is missing.')] },
    { if: [state('fuseSocket', 0)], then: [ego("And there's no power.")] },
    { if: [state('beam', 1)], then: [ego("It's running beautifully.")] }),
  on('use', 'projector', ego('I should turn it on.')),
  on('read', 'projector', ego('"FORWARD. OFF. REWIND."')),
  on('open', 'projector', ego("The lamp housing's open already. The bulb in there's toast.")),
  on('whatis', 'shelf', ego('Reels one, two and four. Three is the good one.', 'Movie wheels. One is missing.', "Reels. There's a gap where three goes.")),
  on('pickup', 'shelf', ego("We don't need one, two or four. Nobody does.")),
  on('read', 'shelf', ego('"1. 2. 4." Even I can see the problem.')),
  on('read', 'note', narrator('"Gone for a sandwich. Back in 5. -Reg, 1974"'), ego('That must be some sandwich.', 'I get it, Reg.', 'So nobody has fixed this since 1974.')),
  on('whatis', 'note', ego('A note from the projectionist.')),
  on('whatis', 'boothWindow', ego('You can see the whole lot from up here.')),
  on('heckle', 'boothWindow', ego('DOWN IN FRONT!'), narrator('"YOU down in front!"')),
];

// ---- The mummy, out here and in there ----

const mummy: Rule[] = [
  when([flag('wrapped')], pair('rewind', 'mummy', '*', says('mummy', 'I am wrapped. I am ready. I need my picture back on.'))),
  pair('rewind', 'mummy', '*', ego('Right idea. Wrong material.')),
  pair('bribe', 'mummy', '*', says('mummy', 'I was buried with better.')),
  pair('give', '*', 'mummy', says('mummy', 'Will that hold me together? No? Then no.')),
  when([flag('wrapped')], on('whatis', 'mummy', ego("Fully wrapped, and he knows it. He's waiting for the movie to start."))),
  on('whatis', 'mummy', talk('seeMummy')),
  when([flag('wrapped')], on('heckle', 'mummy', ego('Looking sharp!'), says('mummy', 'I KNOW. Now get my picture back on.'))),
  on('heckle', 'mummy', ego('Down in front!', 'Hey! You make a better door than a window!', 'Your seams are showing!'), talk('notice', 'mummy'), says('mummy', 'I am AWARE that I am unraveling, thank you. And {pay.want}.')),
  on('open', 'mummy', says('mummy', 'Excuse me!')),
  on('pickup', 'mummy', ego('He comes away in my hand. A little.'), says('mummy', 'Put that BACK.')),
  on('read', 'mummy', ego('It says "Dry clean only."')),

  ...KIDS.map((k) => when([state('screen', 2), at(k, 'tomb')], on('walk', 'screen', ego("One at a time. It's a small movie.")))),
  when([state('screen', 2)], on('walk', 'screen',
    { goto: 'tomb', at: { x: 264, y: 118, face: 'W' } },
    ego("I'm in reel three. I'm IN REEL THREE. Everything is gray!", "I'm in the movie! Why can't I taste anything?", "I'm inside a movie. In black and white. Fine."))),
  when([state('screen', 1)], on('walk', 'screen', ego("I could walk right in. But not without the star."))),
  on('walk', 'screen', ego("With the picture off it's only a hole.")),
  when([state('screen', 2)], on('whatis', 'screen', ego("He's sitting on his coffin with his arms crossed. Somebody should go in."))),
  when([state('screen', 1)], on('whatis', 'screen', ego('The film is running, but nobody is in it.'))),
  on('whatis', 'screen', ego('"Curse of the Loose Thread." It has a mummy-shaped hole in it.', 'A movie screen. The mummy part is missing.', "The picture died the second he climbed out. That's cause and effect.")),
  on('heckle', 'screen', ego('The book was better!', 'More explosions!', 'I can see the zipper!')),
  on('rewind', 'screen', ego("You can't rewind a movie from out here. That takes a projector.")),

  pair('rewind', 'filmMummy', '*', says('filmMummy', 'I am wound just fine. I am also without {pay.a}.')),
  pair('give', '*', 'filmMummy', says('filmMummy', '{pay.wrong}')),
  pair('bribe', 'filmMummy', '*', says('filmMummy', '{pay.wrong}')),
  on('whatis', 'filmMummy', ego("He's home, he's wrapped, and he's still owed {pay.a}.")),
  on('heckle', 'filmMummy', ego('Bedtime!'), says('filmMummy', '{pay.gripe}')),
  when([state('sarcophagus', 1)], on('whatis', 'sarcophagus', ego('Closed. I can hear snoring.'))),
  on('whatis', 'sarcophagus', ego('His bed. Lid open, light on, nobody in it.')),
  when([state('sarcophagus', 1)], on('open', 'sarcophagus', ego('No! It took all night to get him in there!'))),
  on('open', 'sarcophagus', ego("It's open. It's the mummy that won't get in.")),
  on('close', 'sarcophagus', ego("He'd have to be in it first.")),
  on('read', 'hieroglyphs', ego('An eye. A bird. {pay.glyph}. A reel. Wavy bits.'), ego('"Pay the sleeper what he is owed. Then wind back the day."')),
  on('whatis', 'hieroglyphs', ego('Hieroglyphs. They look readable, for a movie.')),
  on('whatis', 'torch', ego("A torch. It's a light bulb in a paper bag.")),
  on('pickup', 'torch', ego("It's painted on.")),
  on('whatis', 'audience', ego('I can see the lot from here. Everybody is staring.')),
  on('walk', 'audience', ego("It's flat! The film only runs one way. Somebody would have to run it backward.")),
  on('heckle', 'audience', ego('HEY! SOMEBODY GO UP AND REWIND THIS THING!')),
];

const speaker: Rule[] = [
  on('turnon', 'speaker', { set: 'speakerOn', to: true }, voiceOver('"Professor! He is unraveling! Only a fresh wrapping can send him back!"'),
    ego('The picture died, but the sound kept going. Subtle.', 'Fresh wrap? Now I want a burrito.', 'So the picture is out, but the sound still works.')),
  when([flag('speakerOn')], on('turnoff', 'speaker', { set: 'speakerOn', to: false }, narrator('*click*'))),
  on('turnoff', 'speaker', ego("It's off. That's just the wind.")),
  on('use', 'speaker', ego('It has a knob. I should turn it on.')),
  on('whatis', 'speaker', ego('A drive-in speaker. Mono, and proud of it.', "It's a tiny drive-thru that never takes your order.", 'A speaker. This one works.')),
  on('heckle', 'speaker', ego('Get to the plot!', 'Nobody talks like that!', 'Turn it down! Or up!')),
  on('rewind', 'speaker', voiceOver('"!kcab mih dnes nac gnipparw hserf a ylnO"')),
];

const kids: Rule[] = [
  pair('give', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ego('Here. Hold this.', "Hold this. Don't eat it.", "Hold this. Don't drop it.")),
  pair('use', '#item', '#kid', { handOver: true }, { bond: 1, to: 'other' }, ego('Here. You use it.')),
  on('whatis', '#kid', talk('sizeUp'), talk('chat', 'it')),
  on('heckle', '#kid', talk('jab'), { bond: -1, to: 'it' }, talk('comeback', 'it')),
  pair('bribe', '#kid', '*', ego("We're all on the same side. Give it to them instead.")),
  on('rewind', '#kid', ego('We have all said things tonight.')),
];

/** Nothing special: wrong answers still earn a joke. */
const otherwise: Rule[] = [
  on('whatis', '*', ego('Exactly what it looks like.')),
  on('pickup', '#person', ego("We're not on those terms.")),
  on('pickup', '#item', ego('I already have it.')),
  on('pickup', '*', talk('noPickup')),
  on('open', '*', talk('noOpen')),
  on('close', '*', ego("It's as closed as it gets.")),
  on('read', '*', ego("I'll wait for the movie.", 'No menu on it. Not interested.', 'Nothing to read. No manual, either.')),
  on('unlock', '*', ego('No keyhole. I looked.')),
  on('turnon', '#person', ego("This isn't that kind of movie.")),
  on('turnon', '*', ego('No switch.')),
  on('turnoff', '*', ego("It's as off as it's going to be.")),
  on('heckle', '*', talk('boo')),
  on('rewind', '*', ego("I can't take that back.")),
  on('bribe', '*', ego('It has principles.')),
  pair('bribe', '*', '*', ego('No deal.')),
  on('give', '*', ego("That isn't mine to give.")),
  pair('give', '*', '*', talk('noGive')),
  on('use', '*', ego('Use it how?')),
  pair('use', '*', '*', talk('noUse')),
];

export const rules: Rule[] = [
  ...crumb, ...car, ...doors, ...pell, ...snackBar, ...grounds, ...phone, ...projector, ...mummy, ...speaker, ...kids, ...otherwise,
];
