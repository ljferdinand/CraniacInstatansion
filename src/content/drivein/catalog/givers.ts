/** Everybody and everything that has something a kid needs, and what it takes to get it. Lines are in the order roxy, gus, dee. */
import type { Giver } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { KIDS, type Kid, at, ego, flag, has, kid, lost, narrator, offer, on, pair, says, state, talk, when } from '../script.ts';
import { news, recalling } from './dialog.ts';
import { resume, storms } from '../rules.ts';
import * as pictures from './pictures.ts';

const once = (verb: string, ...steps: Step[]): Rule => when([flag('sawBooth', false)], on(verb, 'ladder',
  { set: 'sawBooth', to: true },
  { goto: 'booth', at: { x: 72, y: 114, face: 'E' } },
  ego("The projector. No movie, no hum, and there's a reel missing.", 'So this is where movies are made.', 'No reel three. Let me see what else is wrong with it.'),
  { wait: 30 },
  ...steps,
  { back: true }));

// ---- Mr. Crumb's ticket booth ----

const lectured = (k: Kid) => `lectured${k[0].toUpperCase()}${k.slice(1)}`;
const eachKid = (steps: (k: Kid) => Step): Step[] => KIDS.map(steps);
const backInBooth: Step[] = [
  { hide: 'crumbOut' },
  { state: 'ticketWindow', to: 0 },
  { place: 'crumb', room: 'gate', at: { x: 364, y: 74, face: 'S' } },
];
const booth = {
  place: 'ticketBooth',
  needs: [],
  holds: {
    reel: 'Reel three! The good one!',
    tickets: 'Four hundred tickets, unattended.',
  },
  shows: { room: 'gate', box: [360, 40, 24, 24] as [number, number, number, number], stand: { x: 372, y: 110, face: 'N' as const }, within: 'ticketWindow', pictures: { reel: pictures.reel, tickets: pictures.tickets } },
  holding: {
    reel: [once('walk',
      { cut: 'gate', x: 360 },
      narrator('Meanwhile, at the front gate...'),
      says('crumb', "No, ma'am, it's not BROKEN. It's an INTERMISSION."),
      says('crumb', "Reel three's right here behind me, where nobody can climb out of it."),
      { back: true },
      ego("I can't explain it, but I suddenly want to see that ticket booth."))],
    tickets: [
      on('whatis', 'ticketBooth', ego('The ticket booth. He has a roll of tickets in there as big as his head.')),
    ],
  },
};
const gotIt = when([has('$gift')], on('pickup', '$gift', ego('I already have it.')));
const taken = (from: string, x: number, farewell: string): Rule => on('pickup', '$gift',
  { take: '$gift' },
  { set: 'gotReel', to: true },
  // Whoever was stuck with him won't forget who got them out.
  ...eachKid((k) => ({ if: [flag(lectured(k))], then: [{ bond: 2, to: k }] })),
  ego('{gift.line}'),
  { cut: from, x },
  says('crumbOut', farewell),
  { tune: 'storming' },
  { walk: 'crumbOut', to: { x: x - 224, y: 112 } },
  ...resume,
  ...backInBooth,
  ...eachKid((k) => ({ set: lectured(k), to: false })),
  { back: true },
  says('crumb', 'What are you doing at my window?'),
  ego('Just admiring the counter.'));

const byHorn: Giver = {
  id: 'boothByHorn', ...booth,
  rules: [
    ...KIDS.map((k) => when([kid(k), flag(lectured(k))],
      on('walk', '#lotExit', says('crumbOut', "I'm not finished! Back in '74 a kid honked TWICE..."), ego('He could go all night. Somebody else will have to do it.')))),
    ...['use', 'turnon'].flatMap((verb) => [
      when([flag('gotReel')], on(verb, 'horn', narrator('*honk*'), ego("He's not coming twice. We got what we needed."))),
      when([at('crumbOut', 'lot')], on(verb, 'horn', says('crumbOut', "I'm RIGHT HERE!"))),
      on(verb, 'horn',
        narrator('*HOOOOOOOONK*'),
        { cut: 'gate', x: 360 },
        says('crumb', 'Honking? HONKING? On MY lot?'),
        { hide: 'crumb' },
        { state: 'ticketWindow', to: 1 },
        { wait: 60 },
        { back: true },
        ...storms('lot', 240, 440, 'WHO! HONKED! THAT! HORN!', ego("Oh no. He's coming over here. He's coming over here FAST.", "He's coming! Act natural! What's natural?", "Here he comes. He walks like he's late for his own parade."),
          { face: 'ego', to: 'W' }),
        ...eachKid((k) => ({ if: [kid(k)], then: [{ set: lectured(k), to: true }] })),
        says('crumbOut', "YOU! Don't move. You and I are gonna have a talk about the SIGN."),
        ego("He left the ticket booth empty. I'm stuck here, but my friends aren't.", "I'm stuck here. Somebody go look in that ticket booth!", "Worth it. Now, who's near the ticket booth?")),
    ]),
    gotIt,
    taken('lot', 440, "...and THAT'S why there's a sign. Now scram."),
    on('read', 'honkSign', narrator('"NO HONKING! Honkers will be lectured IN PERSON. -W. Crumb, Mgr."'), ego('In person. So he would have to come out.', 'He leaves his booth for that?', 'In person, huh?')),
  ],
};

const byDark: Giver = {
  id: 'boothByDark', ...booth,
  rules: [
    ...['use', 'turnoff', 'pickup'].map((verb) => when([state('playSwitch', 0), flag('gotReel', false)], on(verb, 'playSwitch',
      { state: 'playSwitch', to: 1 },
      { state: 'darkness', to: 1 },
      narrator('*clack*'),
      { cut: 'gate', x: 360 },
      says('crumb', 'My floodlight! Somebody is being YOUNG over there!'),
      { hide: 'crumb' },
      { state: 'ticketWindow', to: 1 },
      { wait: 60 },
      { cut: 'playground', x: 320 },
      ...storms('playground', 136, 400, 'WHO! TOUCHED! MY LIGHT!'),
      says('crumbOut', "Come on, you. Shine. SHINE! That's an ORDER!"),
      { back: true },
      ego("He's off to look at a light bulb. Who is looking at the ticket booth?", 'He runs pretty well for a man made of coupons. So, that ticket booth...', "He'll be a while. He doesn't know about this switch. The booth is empty.")))),
    ...['use', 'turnon'].map((verb) => when([state('playSwitch', 1), at('crumbOut', 'playground')], on(verb, 'playSwitch',
      { state: 'playSwitch', to: 0 },
      { state: 'darkness', to: 0 },
      narrator('*clack*'),
      { cut: 'playground', x: 360 },
      says('crumbOut', 'Ha! Fixed it. I only had to SHOUT at it.'),
      ...backInBooth,
      { back: true },
      ego("And he's back in his booth.")))),
    gotIt,
    taken('playground', 360, "Loose bulb. Knew it. I should charge for that. Now scram, whoever you are."),
    on('whatis', 'honkSign', ego("A sign. It's about the playground, and it's upset.")),
    on('read', 'honkSign', narrator('"IF THE PLAYGROUND LIGHT GOES OUT, I COME RUNNING. -W. Crumb, Mgr."'), ego("Running? Him? I'd pay to see that.", 'He leaves his booth for that?', 'So where does that light get switched off?')),
    on('whatis', 'crumbOut', ego("Mr. Crumb. He's waving his fist at a floodlight.")),
    on('heckle', 'crumbOut', ego('Have you tried jiggling it?'), says('crumbOut', 'I INVENTED jiggling it.')),
  ],
};

// ---- People who can be fed ----

const fed: Step[] = [{ lose: '$food' }];

const clerk: Giver = {
  id: 'clerk', needs: ['food'],
  holds: {
    jar: 'Here. Take the jar. If anyone asks, there was never a jar.',
    token: "Here. My restroom token. I don't get breaks anyway.",
    quarter: 'Here. My tip jar. All of it.',
    popcornBox: 'Here. A box of popcorn. It blinked, so I closed the lid.',
    hat: "Here, a party hat. It was my birthday. I was at work.",
    flashlight: 'Here. A flashlight. For finding the exit. I never have.',
    fuse: "Here. This fell out of the popcorn machine. It runs better without it, and I'm scared.",
  },
  only: { jar: { need: 'food', item: 'pickles' } },
  facts: [{ id: 'clerkWants', when: [flag('clerkFed', false)], in: 'snackBar' }],
  pieces: news('clerkWants', [flag('clerkFed', false)], 'The snack clerk would trade {gift.a} for {food.kind}. It is a tragic scene in there.', "The snack bar's out of {food.kind}. I'm not okay. The clerk will swap {gift.a} for some.", 'The snack clerk has {gift.a}, and wants {food.kind} for it.'),
  rules: [
    ...offer('$food', 'clerk',
      says('clerk', '{food.cry}'),
      ego('It was in a hot car.', 'It hurts me to do this.', 'Since last summer, I think.'),
      ...fed,
      says('clerk', "That's how I like them."),
      { wait: 60 },
      narrator('{food.sound}'),
      { take: '$gift' },
      { set: 'clerkFed', to: true },
      says('clerk', '{gift.line}')),
    when([flag('clerkFed')], on('whatis', 'clerk', ego('The snack clerk. That might be a smile. It might be gas.'))),
    when([flag('clerkFed')], on('heckle', 'clerk', ego('Feeling better?'), talk('notice', 'clerk'), talk('small', 'clerk'))),
    when([flag('clerkFed', false)], pair('bribe', 'clerk', '*', says('clerk', "No thanks. Unless it's {food.kind}. I'd trade anything for {food.kind}."))),
    when([flag('clerkFed', false)], pair('give', '*', 'clerk', says('clerk', "Is it {food.kind}? No? Then I'm good."))),
    on('whatis', 'clerk', ego('The snack clerk. Name tag says "ASK ME ABOUT {food.shout}."', "The snack clerk. They're out of {food.kind} and it shows.", 'The snack clerk. Dead inside, but on time.')),
    on('heckle', 'clerk', ego('Is there any service here?', 'Hey! My nachos had a hair in them!', 'Does anything in here work?'), talk('notice', 'clerk'), says('clerk', "Sorry, I just work here. We're even out of {food.kind}. I'd trade {gift.a} for some {food.kind}.")),
  ],
};

const raccoonFeast: Step[] = [
  narrator('*sniff* *sniff*'),
  ...fed,
  narrator('{food.sound}'),
  { take: '$gift' },
  { set: 'raccoonFed', to: true },
  narrator('{gift.line}'),
];
const raccoon: Giver = {
  id: 'raccoon', needs: ['food'],
  holds: {
    flashlight: 'A small gray hand pushes out a flashlight. He really is an usher.',
    quarter: 'A small gray hand pushes out a quarter. He washed it first.',
    token: 'A small gray hand pushes out a restroom token. He won\'t be needing it.',
    hat: 'A small gray hand pushes out a party hat. The party is over.',
    fuse: 'A small gray hand pushes out a glass fuse. So THAT is where it went.',
    reel: 'Two small gray hands roll out reel three. He has been sleeping in it.',
    jar: 'A small gray hand pushes out the jar. It is spotless.',
    pillow: 'Two small gray hands push out a pillow. He is giving up a lot here.',
  },
  only: { jar: { need: 'food', item: 'pickles' } },
  holding: {
    reel: [once('walk',
      { cut: 'behind', x: 160 },
      narrator('Meanwhile, behind the screen...'),
      narrator('*rustle* *rustle* Something is making its bed out of reel three.'),
      { back: true },
      ego("I can't explain it, but I suddenly want to look in a crate."))],
  },
  facts: [{ id: 'usherWants', when: [flag('raccoonFed', false)], in: 'behind' }],
  pieces: news('usherWants', [flag('raccoonFed', false)], 'There is a raccoon behind the screen, guarding {gift.a}. He has range.', "There's a raccoon behind the screen with {gift.a}. I think he wants {food.kind}. I would.", 'A raccoon has {gift.a}, in a crate behind the screen. It smells like {food.smell} in there.'),
  rules: [
    pair('use', '$food', 'crate', ...raccoonFeast),
    pair('give', '$food', 'crate', ...raccoonFeast),
    when([flag('raccoonFed')], on('whatis', 'crate', ego("He's asleep on his back, with one hand on his belly."))),
    when([flag('raccoonFed')], on('heckle', 'crate', narrator('*burp*'))),
    when([flag('raccoonFed', false)], pair('give', '*', 'crate', narrator('*sniff*'), ego('It sniffed it, and gave it back. It wants {food.kind}. I can tell.'))),
    on('whatis', 'crate', ego("Two eyes in a crate. He's sitting on {gift.a}.", "A raccoon! He's sitting on {gift.a}, and he looks hungry. I know the look.", 'A raccoon, guarding {gift.a}. Smells like {food.smell} in there.')),
    on('read', 'crate', narrator('"USHER. WILL TRADE FOR {food.shout}."'), ego('Somebody gave him a sign.')),
  ],
};

// ---- Mrs. Pell, whose speaker is torn ----

const fixSpeaker: Step[] = [
  { lose: '$cone' },
  { state: 'deadSpeaker', to: 1 },
  narrator('*crackle* "...and now a word from Uncle Lou\'s Mattress Barn!"'),
  says('pell', 'Oh, my program! You clever thing. {cone.fix}'),
  { take: '$gift' },
  says('pell', '{gift.line}'),
];
const torn = state('deadSpeaker', 0);
const pell: Giver = {
  id: 'pell', needs: ['cone'],
  setup: { states: { deadSpeaker: 0 } },
  holds: {
    token: "Here's a restroom token, dear. At my age you carry spares.",
    quarter: "Here's a quarter, dear. Don't spend it all in one place. You couldn't.",
    scarf: 'Take my knitting, dear. I started it in 1961. I never did find out what it was.',
    flashlight: 'Take my flashlight, dear. I use it to look disappointed in people.',
    jar: 'Take my butterscotch jar, dear. It is empty. It was a long first reel.',
    pillow: 'Take my good pillow, dear. I have sat through four sequels on it.',
  },
  rules: [
    pair('use', '$cone', 'deadSpeaker', ...fixSpeaker),
    pair('give', '$cone', 'deadSpeaker', ...fixSpeaker),
    when([torn], pair('use', '*', 'deadSpeaker', ego("That won't sit right. It wants something light, papery and cone-shaped."))),
    when([torn], on('whatis', 'deadSpeaker', ego('Her speaker has a hole in it. The paper cone is torn.', 'Broken. The pointy paper bit inside is all ripped.', 'Torn cone. A speaker is just a paper cone and a magnet.'))),
    when([torn], on('turnon', 'deadSpeaker', narrator('*pffffft*'), ego('Torn. It needs a new paper cone.'))),
    when([torn], on('pickup', 'deadSpeaker', says('pell', 'Put that back, dear. It is broken enough.'))),
    pair('give', '$cone', 'pell', says('pell', 'Not for me, dear. It is my speaker that needs one.')),
    when([torn], on('whatis', 'pell', ego("Mrs. Pell. She comes for the sound. Tonight there isn't any.", 'Mrs. Pell. She gives out raisins at Halloween.', 'Mrs. Pell. Nice car. Dead speaker.'))),
    when([torn], on('heckle', 'pell', ego('How are you doing, Mrs. Pell?'), talk('notice', 'pell'), says('pell', "I can't hear my program, dear. The little cone in my speaker is torn. I would give {gift.a} to hear it again."))),
  ],
};

// ---- The man in the stall wants to know how it ends. Only the film buff has stayed awake for it. ----

const spoiler: Step[] = [
  ego('Hey! It was the UNCLE! The mummy is his own UNCLE!'),
  says('stallMan', '...His UNCLE. Eleven tickets, and I never made it to the end.'),
  { take: '$gift' },
  { set: 'gotRoll', to: true },
  says('stallMan', '{gift.line}'),
];
const stallMan: Giver = {
  id: 'stallMan', needs: ['restroom'],
  holds: {
    paper: "Take the roll. I don't need it. I have closure.",
    reel: 'I took reel three to look for the ending myself. Here. I am free.',
    tickets: 'I bought the whole roll, to keep coming back until I saw it. Take it.',
    quarter: 'Here. That is what I saved on ticket number twelve.',
  },
  holding: {
    reel: [once('walk',
      { cut: 'restroom', x: 160 },
      narrator('Meanwhile, in the restroom...'),
      says('stallMan', 'Reel three... reel three... it must say how it ENDS on here somewhere.'),
      { back: true },
      ego("I can't explain it, but I suddenly want to see that restroom."))],
  },
  facts: [{ id: 'stallWants', when: [flag('gotRoll', false)], in: 'restroom' }],
  pieces: news('stallWants', [flag('gotRoll', false)], 'A man in the restroom never saw the ending. I have so much to tell him.', "There's a guy in the stall with {gift.a}. He won't come out until he knows how the movie ends.", 'Man in the stall, sitting on {gift.a}. He wants the ending. That is one for {roxy}.').concat(
    recalling('roxy', 'stallWants', [flag('gotRoll', false)], "The man in the stall wants the ending. We've heard {roxy} tell it eleven times. We can do it.")),
  rules: [
    ...['stall', 'stallMan'].flatMap((id) => [
      when([flag('gotRoll')], on('heckle', id, ego('You okay in there?'), talk('small', 'stallMan'))),
      when([kid('roxy')], on('heckle', id, ...spoiler, ego('A spoiler fixed something. That has to be a first.'))),
      when([flag(lost('roxy'))], on('heckle', id, ego('{roxy} would know this. {roxy} told us so many times... Wait. I DO know this.'), ...spoiler, ego('Thanks, {roxy}. Wherever you are.'))),
      on('heckle', id, ego('Hey! You done in there?'), says('stallMan', 'Not until I know how the movie ends. I have {gift.a}, and I can WAIT.'),
        ego('I could just tell him.', 'I always fall asleep. {roxy} has seen it eleven times, though.', 'I walked out. {roxy} is the one who knows the ending.')),
      when([flag('gotRoll')], on('whatis', id, ego("He's at peace now. I hope."))),
      on('whatis', id, ego("Somebody's shoes, with somebody in them. He has {gift.a} in there.")),
      pair('give', '*', id, says('stallMan', "Is it the ending? Then I don't want it.")),
    ]),
    pair('bribe', 'stallMan', '*', says('stallMan', "Is it the ending? Then I don't want it.")),
  ],
};

// ---- Things ----

const coinReturn: Giver = {
  id: 'coinReturn', needs: [],
  holds: { quarter: 'One quarter. The phone and I are even.', token: 'One restroom token. Somebody tried to call the restroom.' },
  facts: [{ id: 'coinStuck', when: [flag('gotQuarter', false)], in: 'gate' }],
  pieces: news('coinStuck', [flag('gotQuarter', false)], "There's {gift.a} stuck in the pay phone. {gus} knows a trick. I'd rather not know how.", "There's {gift.a} jammed in the pay phone. I know EXACTLY where to hit it.", "The pay phone's got {gift.a} stuck in it. {gus} has a way with those.").concat(
    recalling('gus', 'coinStuck', [flag('gotQuarter', false)], "There's {gift.a} stuck in the pay phone. We've all seen {gus} do it. How hard can it be?")),
  rules: [
    ...['open', 'pickup', 'use'].flatMap((verb) => [
      when([flag('gotQuarter')], on(verb, 'coinReturn', ego('Empty. It had {gift.a} in it, and one dream.'))),
      when([kid('gus')], on(verb, 'coinReturn',
        ego("Stand back. I've done this to every vending machine in town."),
        narrator('*WHAM* ...clink.'),
        { take: '$gift' },
        { set: 'gotQuarter', to: true },
        ego('{gift.line}'))),
      when([flag(lost('gus'))], on(verb, 'coinReturn',
        ego('{gus} always hit them right HERE. With the hip. Like this.'),
        narrator('*wham* ...*WHAM* ...clink.'),
        { take: '$gift' },
        { set: 'gotQuarter', to: true },
        ego('{gift.line}'),
        ego('That was for {gus}.'))),
      on(verb, 'coinReturn', ego("There's {gift.a} stuck in there. This is a job for {gus}.", 'I know this trick.', 'Jammed, with {gift.a} in it. {gus} has a way with vending machines.')),
    ]),
    when([flag('gotQuarter')], on('whatis', 'coinReturn', ego('An empty coin return.'))),
    on('whatis', 'coinReturn', ego("There's {gift.a} stuck in the coin return.")),
    when([flag('gotQuarter', false)], on('whatis', 'phone', ego('A pay phone. Something is stuck in the coin return.'))),
  ],
};

const hood: Giver = {
  id: 'hood', needs: [],
  holds: { fuse: 'Out you come. Thirty amps. That would run a small theater.', headlight: 'Out you come. Two screws and a grudge. That would light up half the county.' },
  shows: { room: 'lot', box: [456, 72, 16, 16], stand: { x: 464, y: 110, face: 'N' }, within: 'hood', pictures: { fuse: pictures.fuse, headlight: pictures.headlight } },
  rules: [
    gotIt,
    when([kid('dee')], on('pickup', '$gift', { take: '$gift' }, ego('{gift.line}'))),
    when([flag(lost('dee'))], on('pickup', '$gift', ego('What would {dee} do? Lefty loosey. Righty... no. Lefty.'), { take: '$gift' }, narrator('*pop*'), ego("{dee} made that look easier. {dee} made everything look easier."))),
    on('pickup', '$gift', ego("I'd only pull out something important. {dee} does engines.", "It all looks like car to me. {dee}'s the one who knows engines.", 'Give me a second with it.')),
    when([state('hood', 0)], on('open', 'hood', { state: 'hood', to: 1 }, ego('Engine! I assume.', 'Nothing in here is food.', 'Hello, beautiful. Straight six, and {gift.a} that nobody is using.'))),
  ],
};

const slide: Giver = {
  id: 'slide', needs: [],
  holds: {
    hat: 'A party hat! The clown was wearing it on the inside.',
    token: 'A restroom token. The clown has been holding it.',
    quarter: 'A quarter! Heads, clown loses.',
    sardines: 'A tin of sardines. That explains the smile.',
    licorice: 'A licorice rope. Six feet of it. It just kept coming.',
    marshmallows: 'A bag of marshmallows. It cushioned the fall.',
  },
  facts: [{ id: 'clownFull', when: [flag('clownSpat', false)], in: 'playground' }],
  pieces: news('clownFull', [flag('clownSpat', false)], 'The clown slide has something behind its teeth. I bet it cannot take a joke.', "That clown slide's got its mouth full. I've never been so jealous, or so scared.", "Something's stuck in that clown slide. Its sign says it can take a joke. I have doubts."),
  rules: [
    when([flag('clownSpat')], on('heckle', 'slide', ego("That's all it had."))),
    on('heckle', 'slide',
      ego("I've seen better clowns in a deck of CARDS!", "You're not funny, and you're not even STEEP!", 'Your welds are a DISGRACE!'),
      { wait: 40 },
      narrator('*hrrrk* ...*PTOO*'),
      { take: '$gift' },
      { set: 'clownSpat', to: true },
      ego('{gift.line}')),
    when([flag('clownSpat')], on('whatis', 'slide', ego('A clown slide. It looks hurt.'))),
    on('whatis', 'slide', ego('A slide shaped like a clown. Something is stuck behind its teeth.')),
    on('read', 'slide', narrator('"JOLLY JIM CAN TAKE A JOKE." Under it: "no he can NOT."')),
    ...['open', 'pickup', 'use'].map((verb) => when([flag('clownSpat', false)], on(verb, 'slide', ego("Its teeth are clenched. Something is in there. I'll not be reaching for it.")))),
  ],
};

const cups: Giver = {
  id: 'cups', needs: [], holds: { cup: "Cups are free. It's the ice that broke us." },
  rules: [
    when([flag('gotCup', false)], on('pickup', 'cups', { take: 'cup' }, { set: 'gotCup', to: true }, says('clerk', '{gift.line}'),
      ego('A paper cone. No ice, no syrup. Just potential.', 'An empty snow cone. This is a tragedy.', 'Light, stiff paper. Decent little cone.'))),
    on('pickup', 'cups', ego('One paper cone is plenty.')),
  ],
};

const trunk: Giver = {
  id: 'trunk', needs: [], holds: { pickles: '', sardines: '', marshmallows: '', licorice: '' },
  shows: { room: 'lot', box: [568, 64, 16, 24], stand: { x: 576, y: 110, face: 'N' }, within: 'trunk', pictures: pictures.inTrunk },
  rules: [],
};

const cabinet: Giver = {
  id: 'cabinet', needs: [], holds: { pickles: '', sardines: '', marshmallows: '', licorice: '' },
  shows: { room: 'snackBar', box: [272, 48, 16, 16], stand: { x: 280, y: 110, face: 'N' }, within: 'cabinet', pictures: pictures.inCabinet },
  rules: [
    when([state('cabinet', 0)], on('open', 'cabinet', { state: 'cabinet', to: 1 }, ego('Nearly empty!'), says('clerk', 'Some kids used every last napkin on a mummy. Last night. Different mummy.'))),
  ],
};

export const givers: Giver[] = [byHorn, byDark, clerk, raccoon, pell, stallMan, coinReturn, hood, slide, cups, trunk, cabinet];
