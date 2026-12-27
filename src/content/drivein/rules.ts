/** Everything that can happen at the Drive-In. The first rule that fits wins, so exceptions come first. */
import type { Rule, Step } from '../../format/types.ts';
import { KIDS, type Kid, at, ego, flag, has, kid, narrator, offer, on, pair, says, state, when } from './script.ts';

/** In front of the screen, where everything comes to a head. */
const SCREEN_X = 752;
const lectured = (k: Kid) => `lectured${k[0].toUpperCase()}${k.slice(1)}`;
const forEachKid = (steps: (k: Kid) => Step): Step[] => KIDS.map(steps);

// ---- Mr. Crumb, who can be honked for ----

const noLeaving: Rule[] = KIDS.map((k) => when([kid(k), flag(lectured(k))],
  on('walk', '#lotExit', says('crumbOut', "I'm not finished! Back in '74 a kid honked TWICE..."), ego('He could go all night. Somebody else will have to do it.'))));

const honk: Step[] = [
  narrator('*HOOOOOOOONK*'),
  { cut: 'gate', x: 360 },
  says('crumb', 'Honking? HONKING? On MY lot?'),
  { hide: 'crumb' },
  { state: 'ticketWindow', to: 1 },
  { wait: 60 },
  { back: true },
  { place: 'crumbOut', room: 'lot', at: { x: 440, y: 112, face: 'S' } },
  ...forEachKid((k) => ({ if: [kid(k)], then: [{ set: lectured(k), to: true }] })),
  says('crumbOut', "YOU! Don't move. You and I are gonna have a talk about the SIGN."),
  ego("He left the ticket booth empty. I'm stuck here, but my friends aren't.", "I'm stuck here. Somebody go look in that ticket booth!", "Worth it. Now, who's near the ticket booth?"),
];

const takeReel: Step[] = [
  { take: 'reel' },
  { set: 'gotReel', to: true },
  ego('Reel three! The good one!', 'Got it. It smells like a museum.', 'Evidence, my foot. Got it.'),
  { cut: 'lot', x: 440 },
  says('crumbOut', "...and THAT'S why there's a sign. Now scram."),
  { hide: 'crumbOut' },
  ...forEachKid((k) => ({ set: lectured(k), to: false })),
  { state: 'ticketWindow', to: 0 },
  { place: 'crumb', room: 'gate', at: { x: 364, y: 74, face: 'S' } },
  { back: true },
  says('crumb', "What are you doing at my window?"),
  ego('Just admiring the counter.'),
];

const crumb: Rule[] = [
  ...noLeaving,
  ...['use', 'turnon'].flatMap((verb) => [
    when([flag('gotReel')], on(verb, 'horn', narrator('*honk*'), ego("He's not coming twice. We got what we needed."))),
    when([at('crumbOut', 'lot')], on(verb, 'horn', says('crumbOut', "I'm RIGHT HERE!"))),
    on(verb, 'horn', ...honk),
  ]),
  on('whatis', 'horn', ego('The horn. The sign at the gate says I must never.', 'A horn. Oh, I want to.', 'The horn. It works. Everything loud on this car works.')),
  on('turnoff', 'horn', ego("It's off. Peaceful, isn't it?")),
  on('pickup', 'reel', ...takeReel),
  on('whatis', 'reel', ego('Reel three of "Curse of the Loose Thread."')),
  on('read', 'reel', ego('"REEL 3. THE TOMB. DO NOT RUN BACKWARD." Well, now I want to.', '"REEL 3. DO NOT RUN BACKWARD." Or what?', '"DO NOT RUN BACKWARD." So it CAN run backward.')),
  on('whatis', 'crumb', ego('Mr. Crumb. He runs the place like a submarine.', 'Mr. Crumb. He once shushed me for chewing.', 'Mr. Crumb. Guards that booth like it has a crown in it.')),
  on('heckle', 'crumb', ego('Your picture broke!', 'Your nachos are mostly air!', 'Your wiring is a crime!'), says('crumb', "It's not broken. It's an intermission. And NO REFUNDS.")),
  pair('bribe', 'crumb', '*', says('crumb', "Nice try, pal. I had two older brothers.")),
  pair('give', '*', 'crumb', says('crumb', "If that's a complaint, the box is out back. It's a trash can.")),
  on('whatis', 'crumbOut', ego("Mr. Crumb. He's warming up.")),
  on('heckle', 'crumbOut', ego('Is there going to be a test?'), says('crumbOut', 'There is NOW.')),
  on('whatis', 'ticketWindow', ego('The ticket window, and for once nobody in it.')),
  on('whatis', 'ticketBooth', ego('The ticket booth. Mr. Crumb keeps everything he confiscates in there.')),
  on('open', 'ticketBooth', ego('It locks from the inside. So does he.')),
  on('whatis', 'honkSign', ego('A sign. It has strong feelings.')),
  on('read', 'honkSign', narrator('"NO HONKING! Honkers will be lectured IN PERSON. -W. Crumb, Mgr."'), ego('In person. So he would have to come out.', 'He leaves his booth for that?', 'In person, huh?')),
  on('pickup', 'honkSign', ego("It's nailed down. He knew.")),
];

// ---- The car, every inch of it ----

const car: Rule[] = [
  when([state('trunk', 0)], on('open', 'trunk', { state: 'trunk', to: 1 }, ego("It wasn't even locked."))),
  when([state('trunk', 1)], on('close', 'trunk', { state: 'trunk', to: 0 })),
  on('whatis', 'trunk', ego('The trunk. Somebody packed for a siege.', "A trunk. Trunks have snacks. That's science.", 'The trunk. The latch is hanging by a thread.')),
  on('pickup', 'pickles', { take: 'pickles' }, ego('Warm pickles. My night is complete.', 'Come to papa.', "I'm not eating these. I'm just holding them.")),
  on('whatis', 'pickles', ego('A jar of dills. Best before last summer.', 'A whole jar. Unattended. In this economy.', "Pickles. The jar's worth more than what's in it.")),
  on('open', 'pickles', ego('If I open it, {gus} will hear.', 'If I open it, there will be no pickles.', 'And smell like that all night? No.')),
  on('read', 'pickles', ego('"Property of the night shift. Yes, YOU."')),

  when([state('hood', 0)], on('open', 'hood', { state: 'hood', to: 1 }, ego('Engine! I assume.', 'Nothing in here is food.', 'Hello, beautiful. Straight six, and a big fat fuse.'))),
  when([state('hood', 1)], on('close', 'hood', { state: 'hood', to: 0 })),
  on('whatis', 'hood', ego("The hood. That's where they keep the car parts.", 'The hood. I burned my hand on one once. I was cooking.', "The hood. I'd love a look under there.")),
  when([kid('dee')], on('pickup', 'fuse', { take: 'fuse' }, ego('Out you come. Thirty amps. That would run a small theater.'))),
  on('pickup', 'fuse', ego("I'd only pull out something important. {dee} does engines.", "It all looks like car to me. {dee}'s the one who knows engines.", 'Give me a second with it.')),
  on('whatis', 'fuse', ego('Some kind of glass doodad. {dee} would know.', 'A tiny jar with nothing in it. {dee} would know.', 'A thirty-amp fuse. Same kind they use in old breaker boxes.')),
  on('read', 'fuse', ego('"30A." Is that a grade?', '"30A." Thirty of what?', '"30A." Heavy duty.')),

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

const mummyGoesHome: Step[] = [
  says('mummy', "There's my light. There's my good side. I'm going in."),
  { walk: 'mummy', to: { x: 712, y: 98 } },
  { hide: 'mummy' },
  { state: 'screen', to: 2 },
  { wait: 60 },
  narrator('"Ah. Home. ...But I am NOT lying down until I get my money back!"'),
];

const doors: Rule[] = [
  on('walk', 'gateRoad', { goto: 'gate', at: { x: 440, y: 114, face: 'W' } }),
  on('walk', 'lotRoad', { goto: 'lot', at: { x: 48, y: 114, face: 'E' } }),
  on('walk', 'snackDoor', { goto: 'snackBar', at: { x: 56, y: 114, face: 'E' } }),
  on('walk', 'lotDoor', { goto: 'lot', at: { x: 120, y: 110, face: 'S' } }),
  on('walk', 'swingsPath', { goto: 'playground', at: { x: 40, y: 114, face: 'E' } }),
  on('walk', 'lotPath', { goto: 'lot', at: { x: 904, y: 114, face: 'W' } }),
  on('walk', 'backPath', { goto: 'behind', at: { x: 48, y: 114, face: 'E' } }),
  on('walk', 'playPath', { goto: 'playground', at: { x: 432, y: 114, face: 'W' } }),
  when([flag('sawBooth', false)], on('walk', 'ladder',
    { set: 'sawBooth', to: true },
    { goto: 'booth', at: { x: 72, y: 114, face: 'E' } },
    ego("The projector. No light, no hum, and there's a reel missing.", 'So this is where movies are made.', "No bulb, no power, no reel three. Otherwise it's perfect."),
    { wait: 30 },
    { cut: 'gate', x: 360 },
    narrator('Meanwhile, at the front gate...'),
    says('crumb', "No, ma'am, it's not BROKEN. It's an INTERMISSION."),
    says('crumb', "Reel three's right here behind me, where nobody can climb out of it."),
    { back: true },
    ego("I can't explain it, but I suddenly want to see that ticket booth."))),
  on('walk', 'ladder', { goto: 'booth', at: { x: 72, y: 114, face: 'E' } }),
  on('walk', 'hatch', { goto: 'lot', at: { x: 56, y: 110, face: 'S' } }),
  when([flag('restroomOpen')], on('walk', 'restroomDoor', { goto: 'restroom', at: { x: 56, y: 114, face: 'E' } })),
  on('walk', 'restroomDoor', ego('Locked. It takes a token. What a world.', "Locked! Who locks a restroom? We're all in this together!", 'Locked. There is a slot for a token.')),
  on('walk', 'restroomOut', { goto: 'lot', at: { x: 188, y: 110, face: 'S' } }),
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

const fixSpeaker: Step[] = [
  { lose: 'cup' },
  { state: 'deadSpeaker', to: 1 },
  narrator('*crackle* "...and now a word from Uncle Lou\'s Mattress Barn!"'),
  says('pell', 'Oh, my program! You clever thing. A paper cone for a paper cone.'),
  { take: 'token' },
  says('pell', "Here's a restroom token, dear. At my age you carry spares."),
];

const unlockRestroom: Step[] = [
  { lose: 'token' },
  { set: 'restroomOpen', to: true },
  narrator('*clunk*'),
  ego('And we are in. Lucky us.', 'Sweet freedom!', "One use only. I'll wedge it open."),
];

const pell: Rule[] = [
  pair('use', 'cup', 'deadSpeaker', ...fixSpeaker),
  pair('give', 'cup', 'deadSpeaker', ...fixSpeaker),
  pair('use', '*', 'deadSpeaker', ego("That won't sit right. It wants something light, papery and cone-shaped.")),
  when([state('deadSpeaker', 1)], on('whatis', 'deadSpeaker', ego('It sounds like a snow cone now. In a good way.'))),
  on('whatis', 'deadSpeaker', ego('Her speaker has a hole in it. The paper cone is torn.', 'Broken. The pointy paper bit inside is all ripped.', 'Torn cone. A speaker is just a paper cone and a magnet.')),
  when([state('deadSpeaker', 1)], on('turnon', 'deadSpeaker', ego("It's on. Uncle Lou has a LOT of mattresses."))),
  on('turnon', 'deadSpeaker', narrator('*pffffft*'), ego('Torn. It needs a new paper cone.')),
  on('pickup', 'deadSpeaker', says('pell', 'Put that back, dear. It is broken enough.')),
  offer('cup', 'pell', says('pell', 'Not for me, dear. It is my speaker that needs one.'))[1],
  when([state('deadSpeaker', 1)], on('whatis', 'pell', ego("Mrs. Pell. She's having the best night of anyone here."))),
  on('whatis', 'pell', ego("Mrs. Pell. She comes for the sound. Tonight there isn't any.", 'Mrs. Pell. She gives out raisins at Halloween.', 'Mrs. Pell. Nice car. Dead speaker.')),
  when([state('deadSpeaker', 1)], on('heckle', 'pell', ego('Enjoying the show?'), says('pell', 'What show? I am listening to the ads.'))),
  on('heckle', 'pell', ego('How are you doing, Mrs. Pell?'), says('pell', "I can't hear my program, dear. The little cone in my speaker is torn.")),
  pair('give', '*', 'pell', says('pell', 'How thoughtful. No.')),
  pair('bribe', 'pell', '*', says('pell', 'I was a judge for thirty years, dear. Try that again.')),
  on('whatis', 'convertible', ego('A convertible, waxed by someone with time.')),
  on('open', 'convertible', says('pell', 'Hands, dear.')),
  on('pickup', 'convertible', says('pell', 'Hands, dear.')),

  pair('unlock', 'restroomDoor', 'token', ...unlockRestroom),
  pair('use', 'token', 'restroomDoor', ...unlockRestroom),
  pair('give', 'token', 'restroomDoor', ...unlockRestroom),
  pair('use', 'quarter', 'restroomDoor', ego("It spits it out. Tokens only. Even the door won't take money.")),
  pair('unlock', 'restroomDoor', 'quarter', ego("It spits it out. Tokens only. Even the door won't take money.")),
  when([flag('restroomOpen')], pair('unlock', 'restroomDoor', '*', ego("It's already open."))),
  pair('unlock', 'restroomDoor', '*', ego("That doesn't fit the slot. It wants a token.")),
  when([flag('restroomOpen')], on('open', 'restroomDoor', ego("It's open. You can tell from here."))),
  on('open', 'restroomDoor', ego('Locked. There is a slot for a token.')),
  on('whatis', 'restroomDoor', ego('The restroom. The door takes tokens.')),
  on('whatis', 'token', ego('A brass token. It says "ONE VISIT. MAKE IT COUNT."')),
  on('read', 'token', ego('"ONE VISIT. MAKE IT COUNT."')),

  // The man in the stall wants to know how it ends. Only Roxy has stayed awake for it.
  ...['stall', 'stallMan'].flatMap((id) => [
    when([flag('gotRoll')], on('heckle', id, ego('You okay in there?'), says('stallMan', 'His own UNCLE. I just need a minute.'))),
    when([kid('roxy')], on('heckle', id,
      ego('Hey! It was the UNCLE! The mummy is his own UNCLE!'),
      says('stallMan', '...His UNCLE. Eleven tickets, and I never made it to the end.'),
      { take: 'paper' },
      { set: 'gotRoll', to: true },
      says('stallMan', "Take the roll. I don't need it. I have closure."),
      ego('Two-ply. The good stuff. I know somebody who could use this.'))),
    on('heckle', id, ego('Hey! You done in there?'), says('stallMan', "Not until I know how the movie ends. I have the last roll, and I can WAIT."),
      ego('I could just tell him.', 'I always fall asleep. {roxy} has seen it eleven times, though.', 'I walked out. {roxy} is the one who knows the ending.')),
    when([flag('gotRoll')], on('whatis', id, ego("He's at peace now. I hope."))),
    on('whatis', id, ego("Somebody's shoes, with somebody in them. He has the last roll.")),
    on('open', id, says('stallMan', 'OCCUPIED! I missed the ending AGAIN, and I am NOT coming out!')),
    pair('give', '*', id, says('stallMan', "Is it the ending? Then I don't want it.")),
    on('pickup', id, says('stallMan', 'HEY.')),
  ]),
  pair('bribe', 'stallMan', '*', says('stallMan', "Is it the ending? Then I don't want it.")),
  on('read', 'graffiti', narrator('"WRAP UR MUMMY." Under it: "2-ply or he WILL unravel."'), ego('Every restroom has a poet.', 'Deep.', 'Oddly specific.')),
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
  on('whatis', 'paper', ego('Toilet paper. The last two-ply in the county.')),
  on('rewind', 'paper', ego("It's rolled already. Somebody else here isn't.")),
];

// ---- The snack bar ----

const feedClerk: Step[] = [
  says('clerk', 'Are those... dills?'),
  ego('They were in a hot car.', 'It hurts me to do this.', 'Since last summer, I think.'),
  { lose: 'pickles' },
  says('clerk', "That's how I like them."),
  { wait: 60 },
  narrator('*crunch* *crunch* *glug*'),
  { take: 'jar' },
  says('clerk', 'Here. Take the jar. If anyone asks, there was never a jar.'),
];

const snackBar: Rule[] = [
  ...offer('pickles', 'clerk', ...feedClerk),
  pair('give', 'jar', 'clerk', says('clerk', "Don't show me that. It's a sad jar now.")),
  pair('bribe', 'clerk', '*', says('clerk', "No thanks. Unless it's a pickle. I'd trade anything for a pickle.")),
  pair('give', '*', 'clerk', says('clerk', "Is it a pickle? No? Then I'm good.")),
  on('whatis', 'clerk', ego('The snack clerk. Name tag says "ASK ME LATER."', "The snack clerk. They're out of pickles and it shows.", 'The snack clerk. Dead inside, but on time.')),
  on('heckle', 'clerk', ego('Is there any service here?', 'Hey! My nachos had a hair in them!', 'Does anything in here work?'), says('clerk', "Sorry, I just work here. We're even out of pickles. Some night.")),
  on('rewind', 'clerk', says('clerk', "Please don't. If this shift starts over, I'll scream.")),
  on('pickup', 'clerk', says('clerk', 'I get off at never.')),
  when([flag('gotCup', false)], on('pickup', 'cups', { take: 'cup' }, { set: 'gotCup', to: true }, says('clerk', "Cups are free. It's the ice that broke us."), ego('A paper cone. No ice, no syrup. Just potential.', 'An empty snow cone. This is a tragedy.', 'Light, stiff paper. Decent little cone.'))),
  on('pickup', 'cups', ego('One paper cone is plenty.')),
  on('whatis', 'cups', ego('Paper cones for snow cones. The machine died, the cups live on.')),
  on('turnon', 'cups', ego('The machine is dead. The cups are free, though.')),
  on('whatis', 'cup', ego('A paper cone. Holds ice, or sound, I suppose.', 'A snow cone without the snow. So, a cone.', 'A paper cone. Same shape as what is inside a speaker.')),
  on('read', 'poster', narrator('"NEW! Now 2-PLY! Holds ANYTHING together!"'), ego('Bold claim for a paper product.', 'It has never met my nachos.', 'Anything? Anyone?')),
  on('whatis', 'poster', ego('A poster about paper goods. There is small print to read.')),
  on('pickup', 'poster', ego("It's load-bearing.")),
  on('turnon', 'popcorn', ego("It's on. It has been on since Tuesday.")),
  on('turnoff', 'popcorn', says('clerk', 'Touch that and we both go up.')),
  on('open', 'popcorn', says('clerk', "Don't let them out.")),
  on('whatis', 'popcorn', ego('Popcorn. It moves when I look away.', 'Popcorn! ...It blinked at me.', 'That thermostat is a cry for help.')),
  when([state('cabinet', 0)], on('open', 'cabinet', { state: 'cabinet', to: 1 }, ego('Empty!'), says('clerk', 'Some kids used every last napkin on a mummy. Last night. Different mummy.'))),
  when([state('cabinet', 1)], on('close', 'cabinet', { state: 'cabinet', to: 0 })),
  on('whatis', 'cabinet', ego('The supply cabinet.')),
  on('read', 'menu', ego('"HOT DOGS. WARM ICE." They mean water.', '"HOT DOGS. WARM ICE." I have tried both. Never again. Friday.', '"WARM ICE." At least they are honest.')),
  on('whatis', 'menu', ego('The menu. It is short, and still too long.')),
];

// ---- Light: a jar, a dark playground, and some volunteers ----

const catchThem: Step[] = [
  { lose: 'jar' },
  { take: 'glowJar' },
  { set: 'caught', to: true },
  ego("In you go. You're going to be in pictures.", "Come on, guys. It only smells like pickles for a while.", 'That is brighter than any bulb I ever paid for.'),
];
const lightsOut: Step[] = [{ state: 'playSwitch', to: 1 }, { state: 'darkness', to: 1 }, narrator('*clack*'), ego('Playground off. Enjoy the dark, whoever is out there.')];
const lightsOn: Step[] = [{ state: 'playSwitch', to: 0 }, { state: 'darkness', to: 0 }, narrator('*clack*'), ego('Playground on.')];
const plugFuse: Step[] = [
  { lose: 'fuse' },
  { state: 'fuseSocket', to: 1 },
  narrator('*FZZT* ...hummmmmm.'),
  ego('Power to the booth! I have always wanted to say that.', 'I did electricity!', 'Snug. The projection booth has power.'),
];

const grounds: Rule[] = [
  when([has('jar')], on('pickup', 'fireflies', ...catchThem)),
  pair('use', 'jar', 'fireflies', ...catchThem),
  when([flag('caught')], on('pickup', 'fireflies', ego('We have plenty. These ones are understudies.'))),
  on('pickup', 'fireflies', ego('They slip right through my fingers. I need something with a lid.')),
  pair('use', '*', 'fireflies', ego("They'd get out of that. I need something with a lid.")),
  on('whatis', 'fireflies', ego("Fireflies! Together they're as bright as a movie bulb.", 'Fireflies. Bright little fellas. I wonder if... no. No eating.', 'Fireflies. You could light a room with that many.')),
  when([state('darkness', 1)], on('whatis', 'floodlight', ego("It's off, and the fireflies came out."))),
  on('whatis', 'floodlight', ego("A floodlight. Fireflies won't come out with that thing on.", 'So bright. No wonder you never see fireflies here.', 'A floodlight. The wire runs off behind the screen.')),
  on('turnoff', 'floodlight', ego("There's no switch here. The wire goes round behind the screen.")),
  on('turnon', 'floodlight', ego("There's no switch here. The wire goes round behind the screen.")),
  on('whatis', 'swings', ego('Swings. One is haunted. You can tell by the squeak.', "Swings. I'm not allowed. There was an incident.", 'Swings. Those bolts are a lawsuit.')),
  on('use', 'swings', narrator('*squeeeeak*'), ego('Whee. That is enough whee.')),
  on('whatis', 'slide', ego('A slide shaped like a clown the lawyers got to.')),
  on('use', 'slide', ego("I'd get stuck, and then this is a different movie.")),
  on('heckle', 'slide', ego('It just keeps smiling.')),

  when([state('breakers', 0)], on('open', 'breakers', { state: 'breakers', to: 1 }, ego('P for playground, B for booth. The booth is missing a fuse.'))),
  when([state('breakers', 1)], on('close', 'breakers', { state: 'breakers', to: 0 })),
  on('read', 'breakers', ego('"DANGER. ZAP." Brief, but I got it.')),
  on('whatis', 'breakers', ego('A breaker box. It runs the whole drive-in.')),
  ...['use', 'turnoff', 'pickup'].map((verb) => when([state('playSwitch', 0)], on(verb, 'playSwitch', ...lightsOut))),
  ...['use', 'turnon'].map((verb) => when([state('playSwitch', 1)], on(verb, 'playSwitch', ...lightsOn))),
  on('whatis', 'playSwitch', ego('The switch marked P. For playground, I hope.')),
  on('read', 'playSwitch', ego('"P." For playground.')),
  pair('use', 'fuse', 'fuseSocket', ...plugFuse),
  pair('give', 'fuse', 'fuseSocket', ...plugFuse),
  pair('use', 'quarter', 'fuseSocket', ego('That is how barns burn down. It needs a real fuse.')),
  pair('use', '*', 'fuseSocket', ego("That's not a fuse. That's a way to get on the news.")),
  when([state('fuseSocket', 1)], on('whatis', 'fuseSocket', ego("The booth's fuse. Humming like it means it."))),
  on('whatis', 'fuseSocket', ego('An empty socket marked B, for booth. A fuse goes there.', 'An empty hole marked B. It wants a doodad.', 'No fuse for the booth. A big car fuse would fit.')),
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

const whack: Step[] = [
  ego("Stand back. I've done this to every vending machine in town."),
  narrator('*WHAM* ...clink.'),
  { take: 'quarter' },
  { set: 'gotQuarter', to: true },
  ego('One quarter. The phone and I are even.'),
];

const phone: Rule[] = [
  ...['open', 'pickup', 'use'].flatMap((verb) => [
    when([flag('gotQuarter')], on(verb, 'coinReturn', ego('Empty. It had one quarter in it, and one dream.'))),
    when([kid('gus')], on(verb, 'coinReturn', ...whack)),
    on(verb, 'coinReturn', ego("There's a quarter stuck in there. This is a job for {gus}.", 'I know this trick.', "Jammed, with a quarter in it. {gus} has a way with vending machines.")),
  ]),
  when([flag('gotQuarter')], on('whatis', 'coinReturn', ego('An empty coin return.'))),
  on('whatis', 'coinReturn', ego("There's a quarter stuck in the coin return.")),
  pair('use', 'quarter', 'phone', narrator('"The number you have dialed is still at the movies."'), ego('And it gave the quarter back. Nice phone.')),
  on('use', 'phone', ego('It wants a quarter, and I have nobody to call.')),
  on('whatis', 'phone', ego('A pay phone. Something is stuck in the coin return.')),
  on('pickup', 'phone', narrator('*boooooooop*'), ego("It's for nobody.")),
  on('whatis', 'quarter', ego('A quarter. Exactly one kid\'s admission.', 'A quarter. One ticket, or half a hot dog.', "A quarter. That's what a kid's ticket costs here.")),
  on('read', 'quarter', ego('"In God We Trust." Everybody else pays cash.')),
  on('read', 'marquee', narrator('"NOW SHOWING. CURSE OF THE LOOSE THREAD. KIDS 1 QUARTER."'), ego('One quarter. You get what you pay for.')),
  on('whatis', 'marquee', ego("The marquee. Half the bulbs work. They're doing their best.")),
  on('whatis', 'road', ego('The road home. It can wait.')),
];

// ---- The projector ----

const showtime: Step[] = [
  { state: 'beam', to: 1 },
  { state: 'screen', to: 1 },
  narrator('*clackclackclackclack*'),
  ego('It lives! On bugs!', "It's going! Look at the little guys work!", 'Bug-powered cinema. I should patent that.'),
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
      says(others[1], { roxy: 'Twelve times now. Best ending yet.', gus: "I'm going to need another hot dog.", dee: 'Somebody let those fireflies go. They earned it.' }[others[1]]),
      { place: 'crumbOut', room: 'lot', at: { x: SCREEN_X + 88, y: 112, face: 'S' } },
      says('crumbOut', 'Did somebody give out a REFUND?'),
      { end: 'THE END. The mummy got his money back. Nobody else ever has.' },
    ] as Step[] : [
      says(k, { roxy: "I'm out! He's still sulking. He wants his money back.", gus: "I'm out! He still wants a refund.", dee: 'Out. He is not budging without that refund.' }[k]),
      { back: true },
    ] as Step[])));
};

const projector: Rule[] = [
  pair('use', 'glowJar', 'projector', { lose: 'glowJar' }, { state: 'lamp', to: 1 }, ego('Places, everyone!', 'There you go, guys. Big break.', 'Fits like a bulb. Buzzes like one, too.')),
  pair('use', 'reel', 'projector', { lose: 'reel' }, { state: 'reelOn', to: 1 }, ego('Over, under, through the gate. I have read about this.', 'I just kept looping it until it stopped falling off.', 'Threaded. It is only a sewing machine for light.')),
  pair('use', 'jar', 'projector', ego("It would fit where the bulb goes. But it's an empty jar. No light in it.")),
  pair('use', 'fuse', 'projector', ego("The fuse doesn't go in here. There must be a breaker box somewhere.")),
  pair('use', '*', 'projector', ego("That's not a projector part. Not even a loose one.")),
  when([state('beam', 1)], on('turnon', 'projector', ego("It's running. On bugs."))),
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
  on('open', 'projector', ego("The lamp housing's open already. The bulb in there is toast.")),
  on('whatis', 'shelf', ego('Reels one, two and four. Three is the good one.', 'Movie wheels. One is missing.', 'Reels. There is a gap where three goes.')),
  on('pickup', 'shelf', ego("We don't need one, two or four. Nobody does.")),
  on('read', 'shelf', ego('"1. 2. 4." Even I can see the problem.')),
  on('read', 'note', narrator('"Gone for a sandwich. Back in 5. -Reg, 1974"'), ego('That must be some sandwich.', 'I get it, Reg.', 'So nobody has fixed this since 1974.')),
  on('whatis', 'note', ego('A note from the projectionist.')),
  on('whatis', 'boothWindow', ego('You can see the whole lot from up here.')),
  on('heckle', 'boothWindow', ego('DOWN IN FRONT!'), narrator('"YOU down in front!"')),
];

// ---- The mummy, out here and in there ----

const rewrap: Step[] = [
  ego('Hold still. This is two-ply.', 'Arms up, big guy. This is the good stuff.', "Quit wriggling. I've wrapped pipes easier than this."),
  { lose: 'paper' },
  { set: 'wrapped', to: true },
  { wait: 40 },
  says('mummy', 'Oh. OH. That is so supportive.'),
  {
    if: [state('screen', 0)],
    then: [says('mummy', "But I can't go home to a dark screen. Somebody get my picture back on.")],
    else: mummyGoesHome,
  },
];

const refund: Step[] = [
  ego('One quarter. Kid\'s admission. Paid in full.', "Here. It's the only money I've ever given anybody.", 'Your refund, sir. Do not tell Mr. Crumb.'),
  { lose: 'quarter' },
  says('filmMummy', 'My... my money back.'),
  says('filmMummy', 'Three thousand years, and nobody ever once gave me my money back.'),
  { hide: 'filmMummy' },
  { state: 'sarcophagus', to: 1 },
  { set: 'settled', to: true },
  { wait: 40 },
  ego("He's down. Now, how do I get out of a movie?", "Night, buddy. ...Hey, how do I get out?", 'Good. Now somebody out there has to get me back.'),
];

const mummy: Rule[] = [
  pair('rewind', 'mummy', 'paper', ...rewrap),
  ...offer('paper', 'mummy', ...rewrap),
  when([flag('wrapped')], pair('rewind', 'mummy', '*', says('mummy', 'I am wrapped. I am ready. I need my picture back on.'))),
  pair('rewind', 'mummy', 'pickles', ego('He needs wrapping, not brining.', "He's already preserved.", 'Wrong kind of preserving.')),
  pair('rewind', 'mummy', '*', ego('Right idea. Wrong material.')),
  pair('give', 'quarter', 'mummy', says('mummy', 'Out here? In front of everyone? Later. In my own tomb.')),
  pair('bribe', 'mummy', 'quarter', says('mummy', 'Out here? In front of everyone? Later. In my own tomb.')),
  pair('bribe', 'mummy', '*', says('mummy', 'I was buried with better.')),
  pair('give', '*', 'mummy', says('mummy', 'Will that hold me together? No? Then no.')),
  when([flag('wrapped')], on('whatis', 'mummy', ego("Fully wrapped, and he knows it. He's waiting for the movie to start."))),
  on('whatis', 'mummy',
    ego('Okay. That mummy keeps tucking itself in.', "He's leaving bits of himself everywhere.", 'That is a man in need of a roll of something.'),
    ego("He's coming undone, and he knows it.", 'Dibs on not cleaning that up.', 'And his movie is off. No wonder he looks lost.')),
  when([flag('wrapped')], on('heckle', 'mummy', ego('Looking sharp!'), says('mummy', 'I KNOW. Now get my picture back on.'))),
  on('heckle', 'mummy', ego('Down in front!', 'Hey! You make a better door than a window!', 'Your seams are showing!'), says('mummy', 'I am AWARE that I am unraveling, thank you. And I want my money back.')),
  on('open', 'mummy', says('mummy', 'Excuse me!')),
  on('pickup', 'mummy', ego('He comes away in my hand. A little.'), says('mummy', 'Put that BACK.')),
  on('read', 'mummy', ego('It says "Dry clean only."')),

  ...KIDS.map((k) => when([state('screen', 2), at(k, 'tomb')], on('walk', 'screen', ego('One at a time. It is a small movie.')))),
  when([state('screen', 2)], on('walk', 'screen',
    { goto: 'tomb', at: { x: 264, y: 118, face: 'W' } },
    ego("I'm in reel three. I'm IN REEL THREE. Everything is gray!", "I'm in the movie! Why can't I taste anything?", 'I am inside a movie. In black and white. Fine.'))),
  when([state('screen', 1)], on('walk', 'screen', ego("I could walk right in. But not without the star."))),
  on('walk', 'screen', ego("With the picture off it's only a hole.")),
  when([state('screen', 2)], on('whatis', 'screen', ego("He's sitting on his coffin with his arms crossed. Somebody should go in."))),
  when([state('screen', 1)], on('whatis', 'screen', ego('The film is running, but nobody is in it.'))),
  on('whatis', 'screen', ego('"Curse of the Loose Thread." It has a mummy-shaped hole in it.', 'A movie screen. The mummy part is missing.', "The picture died the second he climbed out. That's cause and effect.")),
  on('heckle', 'screen', ego('The book was better!', 'More explosions!', 'I can see the zipper!')),
  on('rewind', 'screen', ego("You can't rewind a movie from out here. That takes a projector.")),

  ...offer('quarter', 'filmMummy', ...refund),
  pair('rewind', 'filmMummy', '*', says('filmMummy', 'I am wound just fine. I am also out one quarter.')),
  pair('give', '*', 'filmMummy', says('filmMummy', 'That is not twenty-five cents.')),
  pair('bribe', 'filmMummy', '*', says('filmMummy', 'That is not twenty-five cents.')),
  on('whatis', 'filmMummy', ego("He's home, he's wrapped, and he's still owed a quarter.")),
  on('heckle', 'filmMummy', ego('Bedtime!'), says('filmMummy', 'I paid one quarter for a front seat and I never even got popcorn.')),
  when([state('sarcophagus', 1)], on('whatis', 'sarcophagus', ego('Closed. I can hear snoring.'))),
  on('whatis', 'sarcophagus', ego('His bed. Lid open, light on, nobody in it.')),
  when([state('sarcophagus', 1)], on('open', 'sarcophagus', ego('No! It took all night to get him in there!'))),
  on('open', 'sarcophagus', ego("It's open. It's the mummy that won't get in.")),
  on('close', 'sarcophagus', ego("He'd have to be in it first.")),
  on('read', 'hieroglyphs', ego('An eye. A bird. A coin. A reel. Wavy bits.'), ego('"Pay the sleeper what he is owed. Then wind back the day."')),
  on('whatis', 'hieroglyphs', ego('Hieroglyphs. They look readable, for a movie.')),
  on('whatis', 'torch', ego("A torch. It's a light bulb in a paper bag.")),
  on('pickup', 'torch', ego("It's painted on.")),
  on('whatis', 'audience', ego('I can see the lot from here. Everybody is staring.')),
  on('walk', 'audience', ego("It's flat! The film only runs one way. Somebody would have to run it backward.")),
  on('heckle', 'audience', ego('HEY! SOMEBODY GO UP AND REWIND THIS THING!')),
];

const speaker: Rule[] = [
  on('turnon', 'speaker', { set: 'speakerOn', to: true }, narrator('"Professor! He is unraveling! Only a fresh wrapping can send him back!"'),
    ego('The picture died, but the sound kept going. Subtle.', 'Fresh wrap? Now I want a burrito.', 'So the picture is out, but the sound still works.')),
  when([flag('speakerOn')], on('turnoff', 'speaker', { set: 'speakerOn', to: false }, narrator('*click*'))),
  on('turnoff', 'speaker', ego("It's off. That's just the wind.")),
  on('use', 'speaker', ego('It has a knob. I should turn it on.')),
  on('whatis', 'speaker', ego('A drive-in speaker. Mono, and proud of it.', "It's a tiny drive-thru that never takes your order.", 'A speaker. This one works.')),
  on('heckle', 'speaker', ego('Get to the plot!', 'Nobody talks like that!', 'Turn it down! Or up!')),
  on('rewind', 'speaker', narrator('"!kcab mih dnes nac gnipparw hserf a ylnO"')),
];

const kids: Rule[] = [
  pair('give', '#item', '#kid', { handOver: true }, ego('Here. Hold this.', "Hold this. Don't eat it.", "Hold this. Don't drop it.")),
  pair('use', '#item', '#kid', { handOver: true }, ego('Here. You use it.')),
  on('whatis', 'roxy', ego('{roxy}, in {roxy.wearing}. Has seen this movie eleven times, and will tell you.'), ego('{roxy.remark}')),
  on('whatis', 'gus', ego('{gus}, in {gus.wearing}. Came for the food. Vending machines know that face.'), ego('{gus.remark}')),
  on('whatis', 'dee', ego('{dee}, in {dee.wearing}. Fixes cars. Fixed ours, and it was running.'), ego('{dee.remark}')),
  on('heckle', '#kid', ego('Try to keep up!', "I'm not sharing!", "Don't touch anything!")),
  pair('bribe', '#kid', '*', ego("We're all on the same side. Give it to them instead.")),
  on('rewind', '#kid', ego('We have all said things tonight.')),
];

/** Nothing special: wrong answers still earn a joke. */
const otherwise: Rule[] = [
  on('whatis', 'jar', ego('An empty pickle jar, with a lid. It still has the smell.', 'The saddest jar in the world.', 'An empty jar with a good tight lid.')),
  on('open', 'jar', ego('Best kept shut until there is something in it.')),
  on('whatis', 'glowJar', ego('A jar of fireflies. Bright enough to read by.')),
  on('open', 'glowJar', ego('And lose the whole cast? No.')),
  on('turnoff', 'glowJar', ego("They don't take direction.")),
  on('whatis', '*', ego('Exactly what it looks like.')),
  on('pickup', '#person', ego('We are not on those terms.')),
  on('pickup', '#item', ego('I already have it.')),
  on('pickup', '*', ego('It would ruin my {roxy.garment}.', "I'm saving my arms for snacks.", 'Not without a truck.')),
  on('open', '*', ego("That doesn't open. Not twice, anyway.")),
  on('close', '*', ego("It's as closed as it gets.")),
  on('read', '*', ego("I'll wait for the movie.", 'No menu on it. Not interested.', 'Nothing to read. No manual, either.')),
  on('unlock', '*', ego('No keyhole. I looked.')),
  on('turnon', '#person', ego('This is not that kind of movie.')),
  on('turnon', '*', ego('No switch.')),
  on('turnoff', '*', ego("It's as off as it's going to be.")),
  on('heckle', '*', ego('Boo! ...It takes it well.')),
  on('rewind', '*', ego("I can't take that back.")),
  on('bribe', '*', ego('It has principles.')),
  pair('bribe', '*', '*', ego('No deal.')),
  on('give', '*', ego("That isn't mine to give.")),
  pair('give', '*', '*', ego("It doesn't want that. Nobody does.")),
  on('use', '*', ego('Use it how?')),
  pair('use', '*', '*', ego('In the sequel, maybe.', 'I tried that once. Never again.', 'Wrong tool, wrong job.')),
];

/** Things that start out lying around, so "Pick up" means something the first time only. */
const inHand: Rule[] = ['pickles', 'fuse', 'reel'].map((id) => when([has(id)], on('pickup', id, ego('I already have it.'))));

export const rules: Rule[] = [
  ...inHand,
  ...crumb, ...car, ...doors, ...pell, ...snackBar, ...grounds, ...phone, ...projector, ...mummy, ...speaker, ...kids, ...otherwise,
];
