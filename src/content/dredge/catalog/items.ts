/** Everything a kid can end up carrying. Lines are in the order badge, tape, dare. */
import type { Item } from '../../../generator/catalog.ts';
import type { Rule } from '../../../format/types.ts';
import { ego, narrator, on } from '../script.ts';
import { gotIt } from '../rules.ts';

/** Something to carry. What `rules` don't say is up to the house. */
const item = (id: string, name: string, serves: string, words: Record<string, string>, ...rules: Rule[]): Item => ({ id, name, serves: [serves], words, rules: [gotIt(id), on('pickup', id, { take: id }, ego('Be prepared, they say. They never said for this.', '*rustle* Got it.', 'MINE!')), ...rules] });

// ---- What opens the cellar ----

const keys: Item[] = [
  item('cellarKey', 'cellar key', 'cellar', {
    a: 'the cellar key',
    openBadge: 'Righty... no. Lefty. There.', openTape: 'Listen to that. *clunk* Beautiful.', openDare: 'It WORKS! I was going to use my head!',
  },
  on('whatis', 'cellarKey', ego('A big black key. The tag says "CELLAR."', 'A big black key. It rings in D.', 'A big old key! It weighs as much as my shoe!')),
  on('read', 'cellarKey', ego('"CELLAR. I MEAN IT."'))),
  item('skeletonKey', 'skeleton key', 'cellar', {
    a: 'a skeleton key',
    openBadge: 'A skeleton key opens anything old. The door qualifies.', openTape: 'It rattled, and then the DOOR rattled. They know each other.', openDare: 'Skeleton key! Go on, bones!',
  },
  on('whatis', 'skeletonKey', ego('A skeleton key. It fits most old locks. This whole house is old locks.')),
  on('read', 'skeletonKey', ego("It has a tiny skull on it. It's smiling. They all do that."))),
  item('hatpin', 'hatpin', 'cellar', {
    a: 'a long hatpin',
    openBadge: 'I have a badge for this. We do not talk about that badge.', openTape: 'Left. Left. *tick* There. You can hear when it gives up.', openDare: 'I saw this in a movie! ...It WORKED? It never works!',
  },
  on('whatis', 'hatpin', ego('A long steel hatpin. You could pick a lock with that. I mean, one could.')),
  on('use', 'hatpin', ego('I have no hat.'))),
];

// ---- What lights it ----

const lights: Item[] = [
  item('flashlight', 'flashlight', 'light', {
    a: 'a flashlight', hangBadge: 'Clip it on, point it down. By the book.', hangTape: 'There. It buzzes a little. I like it.', hangDare: 'LIGHTS! ...Oh. Oh, wow. Lights off?',
    thanks: "I left my light down there. It can keep it.",
  },
  on('whatis', 'flashlight', ego("A flashlight. There's one good long shine left in it. One.")),
  on('read', 'flashlight', ego('"ONE USE LEFT. DO NOT WASTE IT LOOKING AT YOUR OWN CHIN."')),
  on('turnon', 'flashlight', ego("Not up here. I'm saving it for somewhere dark."))),
  item('lantern', 'lantern', 'light', {
    a: 'a lantern', hangBadge: 'A lantern goes on a hook. There is a diagram in the handbook.', hangTape: "It hisses. That's one more thing hissing down here.", hangDare: 'LIGHTS! ...Oh. Oh, wow. Lights off?',
    thanks: 'Somebody left a good lantern in that cellar. It was us.',
  },
  on('whatis', 'lantern', ego('A lantern. The oil in it is good for one lighting. It sloshes, but only just.')),
  on('read', 'lantern', ego('"FILL ONCE. LIGHT ONCE." Everything in this house has a rule.')),
  on('turnon', 'lantern', ego("Not yet. There's only one lighting in it."))),
  item('nightLight', 'night-light', 'light', {
    a: 'a night-light', hangBadge: 'It is a small moon with a face. It will have to do.', hangTape: 'It plays a lullaby when you plug it in. Down HERE. Great.', hangDare: "It's a little moon! It's SMILING! ...It's the only thing down here that is.",
    thanks: 'That night-light is the bravest thing in the house.',
  },
  on('whatis', 'nightLight', ego('A night-light, shaped like the moon. It runs on one tiny battery and hope.')),
  on('read', 'nightLight', ego('"FOR CELLARS, CLOSETS, AND UNDER THE BED. ONE NIGHT ONLY."')),
  on('turnon', 'nightLight', ego("It's for one night only. I'll wait until it's really dark."))),
];

// ---- What carries a voice ----

const cords: Item[] = [
  item('stringLights', 'string of lights', 'cord', {
    a: 'a string of holiday lights', long: 'something with bulbs on it',
    fixBadge: 'Red to red, green to green. The phone is festive now.', fixTape: 'It hums! That is a dial tone! In three colors!', fixDare: "It's a PARTY phone!",
  },
  on('whatis', 'stringLights', ego('A string of holiday lights. Forty feet of wire, with cheer on it. Neatly coiled. Keep it that way.')),
  on('read', 'stringLights', ego('"DO NOT PULL. EVER. IT KNOTS OUT OF SPITE."')),
  on('turnon', 'stringLights', ego("One bulb is out, so they're all out. It's only wire. Wire will do."))),
  item('pianoWire', 'piano wire', 'cord', {
    a: 'a piano wire', long: 'something that can hold a note',
    fixBadge: 'A loop at each end, and a half hitch. Perfect.', fixTape: 'Middle C, all the way to the exchange. Best line in the county.', fixDare: 'TWANG! ...Hey! It has a dial tone!',
  },
  on('whatis', 'pianoWire', ego('A piano wire. It carries a sound from one end to the other. Pull it, though, and it will snap.')),
  on('push', 'pianoWire', narrator('*pinnnng*'))),
  item('tinsel', 'tinsel', 'cord', {
    a: 'a rope of tinsel', long: 'something shiny',
    fixBadge: 'It is metal. Metal carries. That is just science.', fixTape: "It crackles. But there's a dial tone under it. Hear that?", fixDare: "It's the fanciest phone I ever SAW!",
  },
  on('whatis', 'tinsel', ego("A rope of tinsel. Real metal, the old kind. It'll carry a spark. It'll carry a voice. It'd melt in a second, too.")),
  on('open', 'tinsel', ego("There's no inside to it. It's all outside."))),
];

// ---- What gets a stuck door moving ----

const slippery: Item[] = [
  item('oilCan', 'oil can', 'loosen', {
    a: 'an oil can',
    oilBadge: 'One drop on each hinge. All right, nine drops.', oilTape: '*glip* *glip* Now listen. ...Nothing. That is the sound of a good hinge.', oilDare: 'EVERYBODY STAND BACK! ...It just sort of opened.',
  },
  on('whatis', 'oilCan', ego("A can of oil. Good for hinges. The cap's loose, so nobody open it.")),
  on('read', 'oilCan', ego('"FOR DOORS THAT TALK."'))),
  item('butter', 'stick of butter', 'loosen', {
    a: 'a stick of butter',
    oilBadge: 'Rub it in with the grain. This is a waste of toast.', oilTape: 'Buttered hinges. No squeak at all. You can not even tape it.', oilDare: "I'm BUTTERING a DOOR! This is the best day of my LIFE!",
  },
  on('whatis', 'butter', ego('A stick of butter. The slipperiest thing in the kitchen, and the floor is trying.')),
  on('read', 'butter', ego('"NOT YET."'))),
  item('hairTonic', 'hair tonic', 'loosen', {
    a: 'a bottle of hair tonic',
    oilBadge: 'It says "scalp only." I am going to ignore that.', oilTape: 'It fizzes. The hinge went "ahh."', oilDare: 'Smells like a barber shop! Go, door, GO!',
  },
  on('whatis', 'hairTonic', ego('Hair tonic. It is mostly oil, and it smells like somebody\'s uncle.')),
  on('read', 'hairTonic', ego('"SLICKS DOWN ANYTHING."')),
  on('use', 'hairTonic', ego("I like my hair how it is. It's doing its best."))),
];

// ---- What shuts up whoever is behind it all ----

const muzzles: Item[] = [
  item('mustard', 'jar of mustard', 'muteHam', {
    a: 'a jar of mustard',
    doBadge: 'Even strokes. Corner to corner.', doTape: '*splorp* I am so glad I am taping this.', doDare: 'MUSTARD! MUSTARD! MUSTARD!',
    last: 'No! Not the MUSTARD! Nobody takes orders from something with MUST-',
    after: "And now it's lunch. That's the whole spell. It was only ever a ham.",
  },
  on('whatis', 'mustard', ego('A jar of mustard. The hot kind. It would put anything in its place.')),
  on('read', 'mustard', ego('"NOT YET." Then when?'))),
  item('apple', 'apple', 'muteHam', {
    a: 'an apple',
    doBadge: 'Excuse me. Open wide.', doTape: '*pop* Oh, that is a GOOD sound.', doDare: 'Hey, HAM! Eat THIS!',
    last: 'I forbid you to put that in my mmf. MMF. Mmmmmmf.',
    after: "It can't give an order with its mouth full. Good manners win again.",
  },
  on('whatis', 'apple', ego("A red apple. Just the size of a mouth. An open one. One that won't stop talking."))),
  item('woodenNickel', 'wooden nickel', 'muteMachine', {
    a: 'a wooden nickel',
    doBadge: 'It says "coins only." It never said what KIND.', doTape: '*clink* ...*clunk* ...*crunch* Got it.', doDare: 'Keep the CHANGE!',
    last: 'THANK YOU FOR YOUR... THIS IS NOT... THIS IS WOOD. THIS IS W-W-W-W-',
    after: 'It choked on it. Thirty years of orders, and it took five cents. Fake ones.',
  },
  on('whatis', 'woodenNickel', ego('A wooden nickel. "Don\'t take any," they always say. A machine might.')),
  on('read', 'woodenNickel', ego('"GOOD FOR NOTHING. 1957."'))),
  item('orderSign', 'cardboard sign', 'muteMachine', {
    a: 'an OUT OF ORDER sign',
    doBadge: 'There. It is official now.', doTape: '*riiip* *pat* *pat* And... quiet.', doDare: "You're OUT OF ORDER! HA! It SAYS so!",
    last: 'I AM NOT OUT OF ORDERS. I HAVE MANY ORD... IT IS ON A SIGN. I MUST OBEY.',
    after: 'It believes anything that is printed. So that is where the family gets it.',
  },
  on('whatis', 'orderSign', ego('A sign that says "OUT OF ORDER." The tape on the back is still sticky.')),
  on('read', 'orderSign', ego('"OUT OF ORDER." Small print: "STICKS ONCE. CHOOSE WISELY."'))),
  item('checker', 'red checker', 'muteChess', {
    a: 'a red checker',
    doBadge: 'I believe this is a legal move. In checkers.', doTape: '*tok* Hear that? It stopped ticking.', doDare: 'KING ME!',
    last: 'That is not a... where does it... it has no FACE. How does it MOVE?',
    after: "It's thinking. It'll be thinking about that for another thirty years.",
  },
  on('whatis', 'checker', ego("One red checker. A checker on a chess board would drive somebody up the wall."))),
  item('domino', 'domino', 'muteChess', {
    a: 'a domino',
    doBadge: 'Double four. Your turn.', doTape: '*tick* ...*tick tick tick tick tick* Oh, that is lovely. They ALL fell.', doDare: 'TIMBERRRRR!',
    last: 'That is not even the right SHAPE. Take it away. Take... no. No! Not the bishops!',
    after: "Every last piece fell over. It can't give orders lying down.",
  },
  on('whatis', 'domino', ego("A domino. The double four. It's from the wrong game, whatever the game is.")),
  on('push', 'domino', ego('It fell over. It seemed pleased.'))),
];

// ---- What the family wants ----

const bells: Item[] = [
  item('bikeBell', 'bicycle bell', 'chime', { a: 'a bicycle bell', ring: '*bring bring*', kind: 'something off a bicycle', love: "It's a BICYCLE! It's a doorbell for people who are LEAVING!" },
    on('whatis', 'bikeBell', ego('A bicycle bell. It still works.')), on('push', 'bikeBell', narrator('*bring bring*')), on('use', 'bikeBell', narrator('*bring bring*'))),
  item('dinnerBell', 'dinner bell', 'chime', { a: 'a dinner bell', ring: '*ting-a-ling*', kind: 'something that means soup', love: 'It rings, and there is SOUP! What a bell!' },
    on('whatis', 'dinnerBell', ego('A little brass dinner bell. I will ring it quietly, or we will be fed.')), on('use', 'dinnerBell', narrator('*ting-a-ling*'), ego('Oops. Nobody eat anything.'))),
  item('cowbell', 'cowbell', 'chime', { a: 'a cowbell', ring: '*TONK*', kind: 'something off a cow', love: "TONK! It goes TONK! None of mine go TONK!" },
    on('whatis', 'cowbell', ego('A cowbell. The cow is not included.')), on('use', 'cowbell', narrator('*TONK*')), on('push', 'cowbell', narrator('*TONK*'))),
];

const hushes: Item[] = [
  item('earmuffs', 'earmuffs', 'quiet', { a: 'a pair of earmuffs', thanks: 'Pink. Fluffy. SILENT.', kind: 'fluffy' },
    on('whatis', 'earmuffs', ego('Pink earmuffs. With these on, you would not hear a thing. Or an order.'))),
  item('cottonBalls', 'cotton balls', 'quiet', { a: 'a bag of cotton balls', thanks: 'One in each ear, and one for luck.', kind: 'soft' },
    on('whatis', 'cottonBalls', ego('Cotton balls. They go in the ears, if you have had enough.')),
    on('open', 'cottonBalls', ego("They'd go everywhere."))),
  item('teaCozy', 'tea cozy', 'quiet', { a: 'a tea cozy', thanks: 'It goes right down over the ears. And the eyes. Better still.', kind: 'knitted' },
    on('whatis', 'teaCozy', ego("A knitted tea cozy. It'd go right down over a pair of ears.")),
    on('use', 'teaCozy', ego('I put it on. I heard nothing. I looked wonderful.'))),
];

const naps: Item[] = [
  item('warmMilk', 'warm milk', 'nap', { a: 'a bottle of warm milk', how: 'Is that... warm? Just how I... just how...', kind: 'warm' },
    on('whatis', 'warmMilk', ego('A bottle of warm milk. It was in the ICEBOX. I have questions.', 'Warm milk. I yawned just looking at it.', 'Warm milk. I dare me to drink it. Somebody stop me.'))),
  item('cocoa', 'mug of cocoa', 'nap', { a: 'a mug of cocoa', how: 'Marshmallows. There are marshmallows in... in...', kind: 'chocolate' },
    on('whatis', 'cocoa', ego('Cocoa, extra sleepy. That is what it says on the mug.')),
    on('read', 'cocoa', ego('"WORLD\'S MOST TIRED UNCLE."'))),
  item('houseRules', 'volume of rules', 'nap', { a: 'volume nine of the house rules', how: '"Rule 4,112. Concerning spoons. A spoon is..." zzz.', kind: 'boring' },
    on('whatis', 'houseRules', ego('The House Rules, volume nine: Spoons. I read one line and my knees went.')),
    on('read', 'houseRules', ego('"Rule 4,112. Concerning spoons. A spoon is..." Hm? What? I was resting my eyes.')),
    on('open', 'houseRules', ego('"Rule 4,112. Concerning spoons. A spoon is..." Hm? What? I was resting my eyes.'))),
];

const disguises: Item[] = [
  item('jokeGlasses', 'joke glasses', 'disguise', { a: 'a pair of joke glasses', kind: 'with a mustache on it', love: 'A MUSTACHE. Worms do not have those. It is PERFECT.', worn: 'the joke glasses, over the sunglasses' },
    on('whatis', 'jokeGlasses', ego("Joke glasses, with a big nose and a mustache. Your own mother wouldn't know you.")),
    on('use', 'jokeGlasses', ego('How do I look? ...That bad?', 'It pinches. I sound like a duck.', "I'm a BANKER!"))),
  item('flowerpot', 'flowerpot', 'disguise', { a: 'a flowerpot', kind: 'with a daisy in it', love: "I'm a DAISY. Who looks twice at a daisy? Nobody.", worn: 'a flowerpot, with a daisy on top' },
    on('whatis', 'flowerpot', ego("A flowerpot with a plastic daisy in it. Upside down, it's nearly a hat. You could hide under that.")),
    on('use', 'flowerpot', ego("I'd only get dirt in my ears."))),
  item('paperBag', 'paper bag', 'disguise', { a: 'a paper bag', kind: 'with eyeholes in it', love: "It says GROCERIES. I'm GROCERIES now. This changes everything.", worn: 'a paper bag that says GROCERIES' },
    on('whatis', 'paperBag', ego('A paper bag with two eyeholes. Somebody has gone out in this. Somebody who wanted to be groceries.')),
    on('read', 'paperBag', ego('"GROCERIES."'))),
];

export const items: Item[] = [...keys, ...lights, ...cords, ...slippery, ...muzzles, ...bells, ...hushes, ...naps, ...disguises];
