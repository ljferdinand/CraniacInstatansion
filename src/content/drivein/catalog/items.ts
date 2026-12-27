/** Everything a kid can end up carrying. Lines are in the order roxy, gus, dee. */
import type { Item } from '../../../generator/catalog.ts';
import { ego, flag, has, on, pair, says, when } from '../script.ts';

/** Most things start out lying around, or are handed over once. Either way a kid who has one can't take it again. */
const mine = (id: string) => when([has(id)], on('pickup', id, ego('I already have it.')));

const foods: Item[] = [
  {
    id: 'pickles', name: 'jar of pickles', serves: ['food'],
    words: { a: 'a jar of pickles', kind: 'pickles', shout: 'PICKLES', cry: 'Are those... dills?', sound: '*crunch* *crunch* *glug*', smell: 'brine' },
    rules: [
      mine('pickles'),
      on('pickup', 'pickles', { take: 'pickles' }, ego('Warm pickles. My night is complete.', 'Come to papa.', "I'm not eating these. I'm just holding them.")),
      on('whatis', 'pickles', ego('A jar of dills. Best before last summer.', 'A whole jar. Unattended. In this economy.', "Pickles. The jar's worth more than what's in it.")),
      on('open', 'pickles', ego('If I open it, {gus} will hear.', 'If I open it, there will be no pickles.', 'And smell like that all night? No.')),
      on('read', 'pickles', ego('"Property of the night shift. Yes, YOU."')),
      pair('rewind', 'mummy', 'pickles', ego('He needs wrapping, not brining.', "He's already preserved.", 'Wrong kind of preserving.')),
    ],
  },
  {
    id: 'sardines', name: 'tin of sardines', serves: ['food'],
    words: { a: 'a tin of sardines', kind: 'sardines', shout: 'SARDINES', cry: 'Is that... fish? In a TIN?', sound: '*peel* *slurp* *slurp*', smell: 'low tide' },
    rules: [
      mine('sardines'),
      on('pickup', 'sardines', { take: 'sardines' }, ego('I can smell them through the metal.', 'Tiny fish. Tiny bed. I respect it.', 'Sealed tight. Good. Let us keep it that way.')),
      on('whatis', 'sardines', ego('Sardines. A sleepover nobody wanted.', 'Twelve fish, one room, no complaints.', 'Sardines. The tin is better built than our car.')),
      on('open', 'sardines', ego('In front of everybody? I have a reputation.', 'If I pull that key, I will not stop.', 'The key is right there. The answer is still no.')),
      on('read', 'sardines', ego('"PACKED IN OIL. PACKED IN 1971."')),
    ],
  },
  {
    id: 'marshmallows', name: 'marshmallows', serves: ['food'],
    words: { a: 'a bag of marshmallows', kind: 'marshmallows', shout: 'MARSHMALLOWS', cry: 'Those are marshmallows. Real ones.', sound: '*pmf* *pmf* *pmf*', smell: 'campfires' },
    rules: [
      mine('marshmallows'),
      on('pickup', 'marshmallows', { take: 'marshmallows' }, ego('A pillow fight you can eat.', 'Hello, my soft friends.', 'They have fused into one big one. Impressive.')),
      on('whatis', 'marshmallows', ego('Marshmallows. They bounce back. Good for them.', "Marshmallows. I'm being very brave right now.", 'Marshmallows. You could caulk a window with these.')),
      on('open', 'marshmallows', ego("Not without a fire, and we've had enough excitement.", 'If I open the bag, it is over for the bag.', 'My hands would be sticky until August.')),
      on('read', 'marshmallows', ego('"MAY CONTAIN MARSHMALLOW."')),
    ],
  },
  {
    id: 'licorice', name: 'licorice rope', serves: ['food'],
    words: { a: 'a licorice rope', kind: 'licorice', shout: 'LICORICE', cry: 'Is that the BLACK licorice?', sound: '*gnaw* *gnaw* *gnaw*', smell: 'medicine' },
    rules: [
      mine('licorice'),
      on('pickup', 'licorice', { take: 'licorice' }, ego('Black licorice. Somebody was being punished.', "It's candy's scary uncle. I'll take it.", 'You could tow something with this.')),
      on('whatis', 'licorice', ego('Six feet of black licorice. Nobody buys it twice.', 'Licorice rope. It fights back. I like that in a snack.', 'Licorice. Good tensile strength.')),
      on('open', 'licorice', ego('It has no wrapper. That explains the lint.', 'If I start at one end, I wake up at the other.', 'It is already as open as rope gets.')),
      on('read', 'licorice', ego('"NOT FOR CLIMBING."')),
      pair('rewind', 'mummy', 'licorice', ego('Long enough. Far too delicious.', 'I would follow him around with a fork.', 'It would hold. He would attract ants.')),
    ],
  },
];

const lights: Item[] = [
  {
    id: 'glowJar', name: 'jar of fireflies', serves: ['light'], madeFrom: ['jar'],
    words: {
      a: 'a jar of fireflies',
      fitRoxy: 'Places, everyone!', fitGus: 'There you go, guys. Big break.', fitDee: 'Fits like a bulb. Buzzes like one, too.',
      liveRoxy: 'It lives! On bugs!', liveGus: "It's going! Look at the little guys work!", liveDee: 'Bug-powered cinema. I should patent that.',
      on: 'On bugs.', thanks: 'Somebody let those fireflies go. They earned it.',
    },
    rules: [
      ...[when([has('$jar')], on('pickup', 'fireflies')), pair('use', '$jar', 'fireflies')].map((r) => ({
        ...r, do: [
          { lose: '$jar' }, { take: 'glowJar' }, { set: 'caught', to: true },
          ego("In you go. You're going to be in pictures.", 'Come on, guys. It only smells odd for a while.', 'That is brighter than any bulb I ever paid for.'),
        ],
      })),
      when([flag('caught')], on('pickup', 'fireflies', ego('We have plenty. These ones are understudies.'))),
      on('pickup', 'fireflies', ego('They slip right through my fingers. I need something with a lid.')),
      pair('use', '*', 'fireflies', ego("They'd get out of that. I need something with a lid.")),
      on('whatis', 'fireflies', ego("Fireflies! Together they're as bright as a movie bulb.", 'Fireflies. Bright little fellas. I wonder if... no. No eating.', 'Fireflies. You could light a room with that many.')),
      on('whatis', 'glowJar', ego('A jar of fireflies. Bright enough to read by. If that lid comes off, they are gone for good.')),
      on('open', 'glowJar', ego('And lose the whole cast? No.')),
      on('turnoff', 'glowJar', ego("They don't take direction.")),
    ],
  },
  {
    id: 'flashlight', name: 'flashlight', serves: ['light'],
    words: {
      a: 'a flashlight',
      fitRoxy: 'Stick it in on high. There. Lights!', fitGus: 'It looks like the projector swallowed it. Same, buddy.', fitDee: 'Taped it in pointing the right way. Mostly.',
      liveRoxy: 'It lives! On two batteries!', liveGus: "It's going! It's a very big flashlight now!", liveDee: 'Two batteries and some tape. Do not tell anyone how movies work.',
      on: 'On two batteries.', thanks: 'And the batteries are STILL going. I want to write to the company.',
    },
    rules: [
      on('whatis', 'flashlight', ego('A big square flashlight. Not on. Not yet.', "A flashlight. I use mine to find the fridge.", 'Six volts, one big bulb. Nearly a projector lamp.')),
      on('read', 'flashlight', ego('"GOOD FOR ONE LAST USE. SAVE IT."')),
      on('turnon', 'flashlight', ego("I'll save the batteries for something bigger.")),
      on('open', 'flashlight', ego('Batteries. Two. Old enough to vote.')),
    ],
  },
  {
    id: 'headlight', name: 'headlight', serves: ['light'],
    words: {
      a: 'a headlight',
      fitRoxy: 'From a station wagon to show business. Classic story.', fitGus: 'The car and the movie are cousins now.', fitDee: 'High beam. Those people up front are going to feel this one.',
      liveRoxy: 'It lives! On half a car!', liveGus: "It's going! I can see my own bones!", liveDee: 'High-beam cinema. This is my best work.',
      on: 'On a station wagon.', thanks: 'We should put that headlight back before anybody drives home.',
    },
    rules: [
      when([has('headlight')], on('pickup', 'headlight', ego('I already have it.'))),
      on('whatis', 'headlight', ego('Half of the car\'s face.', 'It is like carrying a very bright pie.', 'A sealed beam. Twice as bright as it needs to be. My favorite kind.')),
      on('read', 'headlight', ego('"SEALED BEAM. OPEN IT AND IT IS JUST GLASS."')),
      on('turnon', 'headlight', ego('It needs something to plug into.')),
      on('open', 'headlight', ego("It says sealed. I'm choosing to believe it.")),
    ],
  },
];

const wraps: Item[] = [
  {
    id: 'paper', name: 'toilet paper', serves: ['wrap'],
    words: {
      a: 'the last roll of two-ply', graffiti: '2-ply or he WILL unravel.', poster: 'Anything? Even a guest?',
      wrapRoxy: 'Hold still. This is two-ply.', wrapGus: 'Arms up, big guy. This is the good stuff.', wrapDee: "Quit wriggling. I've wrapped pipes easier than this.",
      ahh: 'Oh. OH. That is so supportive.',
    },
    rules: [
      on('whatis', 'paper', ego('Toilet paper. The last two-ply in the county.')),
      on('rewind', 'paper', ego("It's rolled already. Somebody else here isn't.")),
      pair('use', 'paper', 'sink', ego('Wet paper is no paper.')),
    ],
  },
  {
    id: 'tickets', name: 'roll of tickets', serves: ['wrap'],
    words: {
      a: 'a whole roll of tickets', graffiti: 'ANYTHING that comes on a ROLL.', poster: "We're out of two-ply. It must be the idea that counts.",
      wrapRoxy: 'Admit one. Admit one. Admit one. Admit one...', wrapGus: 'Congratulations. You are now four hundred people.', wrapDee: 'Perforated. That is handy for the elbows.',
      ahh: 'ADMIT ONE. All over me. I have never felt so welcome.',
    },
    rules: [
      when([has('tickets')], on('pickup', 'tickets', ego('I already have it.'))),
      on('whatis', 'tickets', ego('Four hundred tickets on one roll. Longer than a football field.', 'A roll of tickets. None of them say popcorn.', 'Heavy paper, one long strip. That could hold something together.')),
      on('read', 'tickets', ego('"ADMIT ONE. PROPERTY OF W. CRUMB, WHO WANTS IT BACK."')),
      on('rewind', 'tickets', ego("It's rolled already. Somebody else here isn't.")),
      on('open', 'tickets', ego('It just gets longer.')),
    ],
  },
  {
    id: 'scarf', name: 'endless scarf', serves: ['wrap'],
    words: {
      a: 'my knitting', graffiti: 'Knit one, purl two, SAVE HIM.', poster: "We're out of two-ply. Something softer, maybe.",
      wrapRoxy: 'Round and round. Stripes suit you.', wrapGus: 'You look like the best Christmas present.', wrapDee: 'Forty feet, and it fits. She knits to code.',
      ahh: 'It is WARM. Three thousand years, and nobody ever thought of warm.',
    },
    rules: [
      on('whatis', 'scarf', ego('Forty feet of scarf, and one loose thread. If anybody pulls that, it is over.', 'You could wrap a whole person in this. Or me.', 'One continuous strand. One loose end. Nobody touch the loose end.')),
      on('rewind', 'scarf', ego("That's how you un-knit a scarf. No.")),
      on('open', 'scarf', ego('It has been open since 1961.')),
      pair('give', 'scarf', 'pell', ego('She said to keep it.')),
    ],
  },
];

const payments: Item[] = [
  {
    id: 'quarter', name: 'quarter', serves: ['pay'],
    words: {
      a: 'a quarter', thing: 'his money back', want: 'I want my money back', until: 'I get my money back',
      opening: 'This picture is TERRIBLE. I was IN it, and I want my money back!',
      gripe: 'I paid one quarter for a front seat, and I want it BACK.', wrong: 'That is not twenty-five cents.', glyph: 'A coin', marquee: 'KIDS 1 QUARTER.', marqueeEgo: 'One quarter. You get what you pay for.',
      later: 'Out here? In front of everyone? Later. In my own tomb.',
      payRoxy: "One quarter. Kid's admission. Paid in full.", payGus: "Here. It's the only money I've ever given anybody.", payDee: 'Your refund, sir. Do not tell Mr. Crumb.',
      ahh: 'My... my money back.', never: 'Three thousand years, and nobody ever once gave me my money back.',
      crumb: 'Did somebody give out a REFUND?', end: 'The mummy got his money back. Nobody else ever has.',
    },
    rules: [
      on('whatis', 'quarter', ego("A quarter. Exactly one kid's admission.", 'A quarter. One ticket, or half a hot dog.', "A quarter. That's what a kid's ticket costs here.")),
      on('read', 'quarter', ego('"In God We Trust." Everybody else pays cash.')),
      pair('use', 'quarter', 'restroomDoor', ego("It spits it out. Tokens only. Even the door won't take money.")),
      pair('unlock', 'restroomDoor', 'quarter', ego("It spits it out. Tokens only. Even the door won't take money.")),
      pair('use', 'quarter', 'fuseSocket', ego('That is how barns burn down. It needs a real fuse.')),
      pair('bribe', 'crumb', 'quarter', says('crumb', 'I accept money. I do not give it back. Think hard.')),
    ],
  },
  {
    id: 'popcornBox', name: 'box of popcorn', serves: ['pay'],
    words: {
      a: 'a box of popcorn', thing: 'his popcorn', want: 'I was promised POPCORN', until: 'I get my popcorn',
      opening: 'This picture is TERRIBLE. I was IN it, and nobody ever brought me my popcorn!',
      gripe: 'Everybody out there is EATING. I can hear them. For three thousand years.', wrong: 'That is not buttered.', glyph: 'A puffy cloud in a box', marquee: 'FREE POPCORN FOR THE CAST.', marqueeEgo: 'For the cast? Somebody is owed a snack.',
      later: 'Out here? With these FINGERS? They would come off. Later, in my own tomb.',
      payRoxy: 'One box. Extra butter. On the house.', payGus: 'Take it. Take it before I change my mind.', payDee: 'Popcorn for the cast. It is in the contract.',
      ahh: 'My... my popcorn.', never: 'It is stale. It is PERFECT.',
      crumb: 'Did somebody give away POPCORN?', end: 'The mummy got his popcorn. He says it needs salt.',
    },
    rules: [
      on('whatis', 'popcornBox', ego("A box of popcorn. It's still warm. It shouldn't be.", "Popcorn, and it isn't for me. This is what growing up feels like.", 'Popcorn. It shifts when I tilt it. It also shifts when I don\'t.')),
      on('open', 'popcornBox', ego('It is open. It is looking at me.', 'If I start, there will be no box. Somebody hold this.', 'It is open. I have counted it. {gus} knows I counted it.')),
      on('read', 'popcornBox', ego('"FRESH." It has quotation marks on the box, too.')),
    ],
  },
  {
    id: 'pillow', name: 'good pillow', serves: ['pay'],
    words: {
      a: 'a good pillow', thing: 'a decent pillow', want: 'I want a PILLOW', until: 'I get a decent pillow',
      opening: 'This picture is TERRIBLE. I was IN it! Three thousand years on a stone slab, and not ONE pillow!',
      gripe: 'Have you ever slept on a ROCK? With your arms like THIS?', wrong: 'I cannot sleep on that.', glyph: 'A cushion', marquee: 'BRING YOUR OWN PILLOW.', marqueeEgo: 'Somebody around here must have one to spare.',
      later: 'Out here? In front of everyone? I snore. Later. In my own tomb.',
      payRoxy: 'Goose down. Only the best for the talent.', payGus: 'Fluffed it myself.', payDee: 'Proper neck support. You will feel the difference by the next dynasty.',
      ahh: 'It is... soft.', never: 'Three thousand years, and nobody ever once asked about my neck.',
      crumb: 'Is somebody SLEEPING on my property?', end: 'The mummy got his pillow. He sleeps through all his own scenes now.',
    },
    rules: [
      on('whatis', 'pillow', ego('A proper pillow. It smells of lavender and long movies.', "A pillow. Looks like a marshmallow. Isn't. I checked.", 'A good pillow. The tag is the only thing holding the seam shut.')),
      on('read', 'pillow', ego('"DO NOT OPEN. IT IS ALL FEATHERS AND IT IS ALL AT ONCE."')),
      on('open', 'pillow', ego("Then it's a bag, and a lot of birds.")),
      on('use', 'pillow', ego("No naps. I've seen how those movies end.")),
    ],
  },
];

const others: Item[] = [
  {
    id: 'reel', name: 'reel three', serves: ['reel'], words: { a: 'reel three' },
    rules: [
      when([has('reel')], on('pickup', 'reel', ego('I already have it.'))),
      on('whatis', 'reel', ego('Reel three of "Curse of the Loose Thread." Keep it shut. Film hates light.')),
      on('read', 'reel', ego('"REEL 3. THE TOMB. DO NOT RUN BACKWARD." Well, now I want to.', '"REEL 3. DO NOT RUN BACKWARD." Or what?', '"DO NOT RUN BACKWARD." So it CAN run backward.')),
      on('open', 'reel', ego('Film hates light, and so would everybody waiting for this one.')),
    ],
  },
  {
    id: 'fuse', name: 'glass fuse', serves: ['power'], words: { a: 'a glass fuse' },
    rules: [
      on('whatis', 'fuse', ego('Some kind of glass doodad. {dee} would know.', 'A tiny jar with nothing in it. {dee} would know.', 'A thirty-amp fuse. Same kind they use in old breaker boxes.')),
      on('read', 'fuse', ego('"30A." Is that a grade?', '"30A." Thirty of what?', '"30A." Heavy duty. And only good for one mistake.')),
      pair('use', 'fuse', 'projector', ego("The fuse doesn't go in here. There must be a breaker box somewhere.")),
      pair('use', 'fuse', 'popcorn', ego('That machine has had enough excitement.')),
    ],
  },
  {
    id: 'token', name: 'restroom token', serves: ['restroom'], words: { a: 'a restroom token' },
    rules: [
      on('whatis', 'token', ego('A brass token. It says "ONE VISIT. MAKE IT COUNT."')),
      on('read', 'token', ego('"ONE VISIT. MAKE IT COUNT."')),
    ],
  },
  {
    id: 'jar', name: 'empty jar', serves: ['jar'], words: { a: 'an empty jar' },
    rules: [
      on('whatis', 'jar', ego('An empty jar, with a lid. It still has a smell.', 'The saddest jar in the world.', 'An empty jar with a good tight lid.')),
      on('open', 'jar', ego('Best kept shut until there is something in it.')),
      pair('give', 'jar', 'clerk', says('clerk', 'Do not show me that. It is a sad jar now.')),
      pair('use', 'jar', 'projector', ego("It would fit where the bulb goes. But it's an empty jar. No light in it.")),
    ],
  },
  {
    id: 'cup', name: 'paper cone', serves: ['cone'], words: { a: 'a paper cone', fix: 'A paper cone for a paper cone.' },
    rules: [
      on('whatis', 'cup', ego('A paper cone. Holds ice, or sound, I suppose.', 'A snow cone without the snow. So, a cone.', 'A paper cone. Same shape as what is inside a speaker.')),
    ],
  },
  {
    id: 'hat', name: 'party hat', serves: ['cone'], words: { a: 'a party hat', fix: 'It sounds like a birthday in there now.' },
    rules: [
      on('whatis', 'hat', ego('A party hat. The saddest cone in show business.', 'A party hat. Where there is a hat, there was cake.', 'A paper cone with an elastic. Same shape as what is inside a speaker.')),
      on('use', 'hat', ego('Woo.')),
      pair('give', 'hat', 'mummy', says('mummy', 'It is not my birthday. I do not REMEMBER my birthday.')),
      on('pickup', 'cups', says('clerk', 'Display only. Somebody wore the rest home as hats.')),
      on('whatis', 'cups', ego('Paper cones, glued to the counter. A cone like that would come in handy.')),
    ],
  },
];

export const items: Item[] = [...foods, ...lights, ...wraps, ...payments, ...others];
