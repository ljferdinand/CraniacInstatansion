/** Ways to ruin a night, and the bad endings. Every one has a warning somewhere, named in its `sign`. */
import type { BadEnding, Ruin } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { prop, ruin, show, stage, telling, waste } from '../../trouble.ts';
import * as art from '../rooms/endings.ts';
import { KIDS, ego, flag, has, kid, lost, narrator, on, pair, says, voiceOver, when } from '../script.ts';
import { verbs } from '../verbs.ts';

// ---- Wasting something the night can't do without ----

const scene = telling(verbs);
const both = (item: string, thing: string, ...steps: Step[]) => ['use', 'give'].map((verb) => pair(verb, item, thing, ...steps));

export const ruins: Ruin[] = [
  ruin('ateIt', 'Eating it on a dare', { verb: 'whatis', a: '$item' }, ['warmMilk', 'cocoa', 'mustard', 'apple', 'butter'], [
    when([kid('dare'), has('$item')], on('open', '$item', ego('I dare me to finish it in ONE GO!'), { wait: 60 }, narrator('*glug* *gulp* *gulp*'), ...waste('ateIt'), ego('...I WIN! ...Why is everybody looking at me like that?'))),
    on('whatis', '$item', ego("{item.Name}. Keep {dare} away from it. All it takes is one dare.", '{item.Name}. If {dare} opens that, it will be gone in one gulp. On tape.', "{item.Name}. If I open that, I'll have to finish it. Those are the RULES.")),
  ]),
  ruin('outWithTheWash', 'Dropping it down the chute', { verb: 'whatis', a: 'laundryChute' }, ['earmuffs', 'cottonBalls', 'teaCozy', 'tinsel', 'stringLights', 'houseRules'], [
    ...both('$item', 'laundryChute', narrator('*fwump* *whoooooosh*'), ...waste('outWithTheWash'), { wait: 60 }, ego("I'm still listening for it to land. I don't think it's going to.")),
    on('whatis', 'laundryChute', ego("A laundry chute. Nothing that goes down there ever comes out. Aunt Verity has been missing the same sock since 1957.")),
  ]),
  ruin('melted', 'Putting it on the stove', { verb: 'read', a: 'stove' }, ['butter', 'tinsel', 'checker', 'domino', 'nightLight'], [
    ...both('$item', 'stove', narrator('*fssssssssss*'), ...waste('melted'), ego('That was fast. That was {item.a}, and now it is a smell.')),
    on('read', 'stove', narrator('"HIGH. HIGHER. SUNDAY." And underneath: "WHATEVER YOU PUT ON ME IS SOUP."'), ego('No thanks, then.')),
  ]),
  ruin('coatsAteIt', 'Trying it on the wardrobe', { verb: 'read', a: 'wardrobe' }, ['cellarKey', 'skeletonKey', 'hatpin'], [
    ...[pair('unlock', 'wardrobe', '$item'), pair('use', '$item', 'wardrobe'), pair('give', '$item', 'wardrobe')].map((r) => ({
      ...r, do: [narrator('*click* ...*gulp*'), ...waste('coatsAteIt'), ego('It swallowed it. The wardrobe SWALLOWED it. It just licked its hinges.')],
    })),
    on('read', 'wardrobe', narrator('"COATS. DO NOT UNLOCK. IT EATS WHATEVER YOU PUT IN THE KEYHOLE."')),
  ]),
  ruin('tangled', 'Pulling the lights', { verb: 'read', a: 'stringLights' }, ['stringLights'], [
    on('pull', 'stringLights', ego('It only wants one little tug...'), narrator('*zip* *zzzzip* *ZZZZZIP*'), ...waste('tangled'), ego("It's a ball. It's one solid ball. It knotted itself out of SPITE.")),
  ]),
  ruin('snapped', 'Pulling the piano wire', { verb: 'whatis', a: 'pianoWire' }, ['pianoWire'], [
    on('pull', 'pianoWire', narrator('*creeeeak* ...*TWANG*'), ...waste('snapped'), ego("Two wires. Two short, useless wires. We still have our eyebrows, though.")),
  ]),
  ruin('harolds', 'Giving it to the fish', { verb: 'read', a: 'tank' }, ['woodenNickel', 'checker', 'domino', 'bikeBell', 'cowbell'], [
    ...both('$item', 'tank', narrator('*plip*'), ...waste('harolds'), narrator('Harold looks at it. Harold sits on it.'), ego("I'm not getting that back. That's Harold's now.")),
    on('read', 'tank', narrator('"HAROLD. WHAT GOES IN IS HIS. HE HAS A LAWYER."')),
  ]),
  ruin('burntOut', 'Using up the light', { verb: 'read', a: '$item' }, ['flashlight', 'lantern', 'nightLight'], [
    on('turnon', '$item', ego("Just to see if it works."), narrator('*fwip* ...*fzzzt*'), ...waste('burntOut'), ego('It works. It WORKED. It had one shine in it, and we spent it on my shoes.')),
  ]),
  ruin('beard', 'Giving the portrait a beard', { verb: 'read', a: 'hairTonic' }, ['hairTonic'], [
    ...['portrait', 'frame'].flatMap((id) => both('hairTonic', id, narrator('*splish* ...*fwoomp*'), ...waste('beard'), says('portrait', 'What have you... Is this a BEARD?'), { wait: 60 }, says('portrait', '...Leave it.'))),
    on('read', 'hairTonic', narrator('"SLICKS DOWN ANYTHING. WORKS ONCE. NOT FOR OIL PAINTINGS. THEY SOAK IT ALL UP."')),
  ]),
  ruin('handedBack', 'Handing it to Aunt Verity', { verb: 'read', a: 'hookBoard' }, ['cellarKey', 'skeletonKey', 'hatpin', 'dinnerBell', 'houseRules', 'teaCozy'], [
    ...both('$item', 'aunt', says('aunt', 'Why, THERE it is! I shall put it somewhere safe.'), ...waste('handedBack'), narrator('She puts it in her apron pocket. The pocket has a lock on it.'), ego('We needed that.')),
    on('read', 'hookBoard', narrator('"HANDS OFF. WHAT IS HANDED TO ME STAYS HANDED TO ME. -V.D."')),
  ]),
  ruin('stuckOnce', 'Sticking the sign on the wrong thing', { verb: 'read', a: 'orderSign' }, ['orderSign'], [
    ...['phone', 'stove', 'hallClock'].flatMap((id) => both('orderSign', id, narrator('*riiip* *pat* *pat*'), ...waste('stuckOnce'), ego("Well, it's TRUE. ...It won't come off again. It sticks once. It did say."))),
    on('read', 'orderSign', narrator('"OUT OF ORDER." Small print: "STICKS ONCE. ONCE. CHOOSE WISELY."')),
  ]),
  ruin('spilled', 'Opening the oil can', { verb: 'whatis', a: 'oilCan' }, ['oilCan'], [
    on('open', 'oilCan', narrator('*pop* *glug* *glug* *glug*'), ...waste('spilled'), ego('It was full. Now the FLOOR is full.')),
  ]),
  ruin('wellKeeps', 'Dropping it in the well', { verb: 'read', a: 'well' }, ['cowbell', 'bikeBell', 'dinnerBell', 'woodenNickel', 'apple', 'cocoa', 'warmMilk'], [
    ...both('$item', 'well', narrator('*sploosh*'), ...waste('wellKeeps'), { wait: 60 }, voiceOver('"Thank you," says the well.'), ego('...I would like it back now. ...Hello?')),
    on('read', 'well', narrator('"ASK." And under the moss: "THE WELL KEEPS WHAT IT IS GIVEN."')),
  ]),
  ruin('swallowed', 'Feeding it to Sly', { verb: 'read', a: 'sandbox' }, ['apple', 'butter', 'mustard', 'checker', 'domino', 'cocoa', 'dinnerBell', 'cottonBalls'], [
    ...both('$item', 'sly', says('sly', 'For ME?'), narrator('*gulp*'), ...waste('swallowed'), { wait: 60 }, says('sly', "Delicious. What was it?"), ego('We needed that.'), says('sly', "It's a long way down. You don't want to wait.")),
    on('read', 'sandbox', narrator('"SAND." Under it, on a card: "DO NOT FEED. IT DOES NOT COME BACK UP."')),
  ]),
];

const dark = stage('dark', 'Nowhere', art.dark);
/** What is said about whoever is already gone, or else something for when everybody is still here. */
const goneOr = (line: (k: string) => Step, all: Step[]): Step =>
  ({ if: [flag('lostOne')], then: KIDS.map((k): Step => ({ if: [flag(lost(k))], then: [line(`{${k}}`)] })), else: all });

const familyPortrait: BadEnding = {
  id: 'familyPortrait', name: 'Family Portrait', good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'chair' },
  rooms: [stage('gallery', 'The gallery', art.family, [prop('grownFamily', [0, 0, 320, 136], [art.grownFamily])])],
  rules: [
    on('read', 'chair', narrator('Carved into the back: "SIT, AND BE COUNTED."'), ego('Counted as what?')),
    on('use', 'chair', ego("My feet hurt. I'm only going to sit for a second."), ...scene('close',
      narrator('*scrape* The chair pulls itself in.'),
      { cut: 'dining', x: 216 },
      { wait: 60 },
      says('narrator', '"There," says Aunt Verity, from somewhere behind you. "Hold still, dear."'),
      { wait: 60 },
      show('gallery'),
      { wait: 90 },
      { tune: 'supper' },
      narrator('There is a picture of the family over the stairs. Three of them, at a table.'),
      { wait: 90 },
      narrator('Then somebody turns on the lamp.'),
      { state: 'grownFamily', to: 1 },
      { wait: 90 },
      narrator('It is a big family. They all have such nice posture.'),
      goneOr((k) => narrator(`One of the new ones looks a lot like ${k}. Nobody has painted the mouth yet.`), [narrator('The new ones are not finished yet. Somebody has only painted the eyes.')]),
      { wait: 60 },
      narrator('The eyes would like you to go home.'),
      { wait: 90 }), { end: 'FAMILY PORTRAIT. Please do not touch. It is still wet.', as: 'familyPortrait' }),
  ],
};

const housePhone: BadEnding = {
  id: 'housePhone', name: 'Please Hold', good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'phone' },
  rooms: [dark],
  rules: [
    on('read', 'phone', narrator('There is a card in the dial: "THIS TELEPHONE DOES NOT CALL OUT. IT CALLS IN. DO NOT LISTEN TO IT."'), ego('...In where?')),
    on('pickup', 'phone', ego("I'm only going to listen for a dial tone."), ...scene('use',
      { wait: 60 },
      narrator('There is no dial tone. There is somebody breathing in, about to speak.'),
      { wait: 90 },
      voiceOver('"Hello?" says the telephone, in your voice. "Is anybody there? I only came up here to use the phone."'),
      { wait: 60 },
      ego('That is what {pal} would say. That is what... who IS this?'),
      voiceOver('"Oh, good," says your voice. "Somebody picked up. Hold this for me."'),
      show('dark'),
      { wait: 120 },
      { tune: 'ringing' },
      narrator('It is small in here. There is one little round window, with holes in it.'),
      { wait: 60 },
      goneOr((k) => voiceOver(`"You get used to it," says ${k}, on another line.`), [narrator('Out in the hall, you hear yourself put down the receiver, and walk home.')]),
      { wait: 60 },
      narrator('Somebody will call. Somebody always needs to use the phone.'),
      { wait: 90 },
      { hush: true }), { end: 'PLEASE HOLD. Your call is important to somebody else.', as: 'housePhone' }),
  ],
};

const wellWish: BadEnding = {
  id: 'wellWish', name: 'Be Careful What You Ask', good: false, kind: 'dealt',
  sign: { verb: 'whatis', a: 'well' },
  rooms: [stage('wellUp', 'The well', art.wellUp, [prop('lookingDown', [120, 24, 80, 64], [art.lookingDown])]), dark],
  rules: [
    on('whatis', 'well', ego("A well. Everybody knows about this one. Ask it anything, and it asks you to come closer.", "A well. The echo comes back in a different voice, and it says 'come closer.' I'm not going to.", "A well! They say if you ask it something it says COME CLOSER! That's the BEST thing I ever heard!")),
    on('use', 'well', ego('Hello down there! How do we get {pal} home?'), ...scene('pull',
      { wait: 60 },
      voiceOver('"I know that one," says the well. "Come closer."'),
      { wait: 60 },
      voiceOver('"Closer."'),
      show('wellUp'),
      { wait: 120 },
      { tune: 'nobody' },
      narrator('It is quite nice down here. You can see one little circle of stars.'),
      { wait: 90 },
      { state: 'lookingDown', to: 1 },
      { wait: 60 },
      narrator('Somebody looks over the edge. They are wearing your face, a little crooked.'),
      { wait: 60 },
      voiceOver('"Thank you," they say. "I have been asking for years."'),
      { wait: 60 },
      { state: 'lookingDown', to: 0 },
      { wait: 60 },
      narrator('It does tell you the answer, after that. It was the telephone.'),
      { wait: 90 }), { end: 'BE CAREFUL WHAT YOU ASK. The echo has your voice now.', as: 'wellWish' }),
  ],
};

const houseArrest: BadEnding = {
  id: 'houseArrest', name: 'House Arrest', good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'alarm' },
  rooms: [stage('lineUp', 'The police station', art.lineUp)],
  rules: [
    on('read', 'alarm', narrator('"IN CASE OF GUESTS, PUSH. THE POLICE WILL COME AND FIND OUT WHO DID IT."'), ego('I would rather they did not.')),
    ...['push', 'pull', 'use', 'turnon'].map((verb) => on(verb, 'alarm', narrator('*WEEEOOOWEEEOOOWEEEOOO*'), ...scene('unlock',
      voiceOver('"All right," says a voice through a megaphone. "Nobody move. We have had complaints about this house for thirty years."'),
      { wait: 60 },
      voiceOver('"Come out with your shutters where we can see them."'),
      { wait: 60 },
      show('lineUp'),
      { tune: 'booked' },
      { wait: 90 },
      voiceOver('"Take your time," says the officer. "Which one of them did it?"'),
      { wait: 60 },
      narrator('It was number two. It was always number two.'),
      narrator('The house got two to five, with time off for good insulation.'),
      { wait: 60 },
      narrator('{pal} is still in the cellar. {pal} gets a visit every second Sunday.'),
      { wait: 60 }), { end: 'HOUSE ARREST. It was a porch job.', as: 'houseArrest' })),
  ],
};

const dictation: BadEnding = {
  id: 'dictation', name: 'Dictation', good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'speakingTube' },
  rooms: [dark],
  rules: [
    on('read', 'speakingTube', narrator('"LISTEN ONCE AND YOU WORK HERE."'), ego('That is a terrible interview.')),
    on('use', 'speakingTube', ego("I'll only listen for a second."), ...scene('read',
      { wait: 60 },
      voiceOver('"Take this down," says the tube.'),
      { wait: 60 },
      ego("With what? ...Where did I get this pen?"),
      { cut: 'study', x: 160 },
      { tune: 'dread' },
      { wait: 60 },
      narrator('There are two desks in the study. There have always been two desks in the study.'),
      { wait: 60 },
      narrator('It says things, and you write them down. It is easier than thinking.'),
      show('dark'),
      { wait: 60 },
      goneOr((k) => voiceOver(`One evening it says, "Do you remember ${k}?" You write that down, too.`), [narrator('One evening three kids come up the hill, looking for you. You write it down.')]),
      { wait: 60 },
      voiceOver('"Set three more places," says the tube.'),
      narrator('You have lovely handwriting.'),
      { wait: 90 }), { end: 'DICTATION. Read that back to me.', as: 'dictation' }),
  ],
};

const signedIn: BadEnding = {
  id: 'signedIn', name: 'Signed In', good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'guestBook' },
  rooms: [dark],
  rules: [
    on('read', 'guestBook', narrator('Forty names, in forty hands. After each one, in the SAME hand: "stayed."'), narrator('The last one is {pal}. Then an empty line. DO NOT SIGN, somebody has written, very small, in the margin.')),
    ...KIDS.map((k) => when([kid(k)], on('use', 'guestBook', ego('I should sign it. It is only polite.', "I'll write my name very quietly.", 'I sign EVERYTHING!'), ...scene('whatis',
      { wait: 60 },
      ego("...There's something on that line already. It's my name."),
      { wait: 60 },
      ego("It's my handwriting. The ink is dry."),
      { cut: 'hall', x: 160 },
      { wait: 60 },
      narrator('The date next to it is a Tuesday. It was a long time ago.'),
      { tune: 'dread' },
      { wait: 90 },
      narrator('You remember now. You only came up here to use the phone.'),
      show('dark'),
      { wait: 90 },
      narrator(`The others came looking for {${k}}, in the end. They were very brave. They are on the next page.`),
      { wait: 60 },
      narrator('There is always a next page.'),
      { wait: 90 }), { end: 'SIGNED IN. Checkout is at noon. Noon is a room upstairs.', as: 'signedIn' }))),
  ],
};

/** Where a small sandworm comes from. */
const mothersDay: BadEnding = {
  id: 'mothersDay', name: "Mother's Day", good: false, kind: 'dealt',
  sign: { verb: 'whatis', a: 'hills' },
  rooms: [stage('flatYard', 'The back yard', art.flat, [prop('rising', [0, 0, 320, 136], art.rising)]), dark],
  rules: [
    on('whatis', 'hills', ego('Hills. I would have said there were four. There are three.'), says('sly', "Don't stare. And whatever you do, don't KNOCK on my box. Knocking wakes up Mom.")),
    ...['push', 'use'].map((verb) => on(verb, 'sandbox', ego('Knock, knock! Anybody home?'), ...scene('close',
      narrator('*thump* ...*thump* ...*thump*'),
      { wait: 60 },
      says('sly', '...You KNOCKED.'),
      { wait: 60 },
      { hide: 'sly' },
      narrator('Sly is gone. For once, you really did not see it happen.'),
      { wait: 90 },
      narrator('It is very quiet. Even the washing has stopped waving.'),
      show('flatYard'),
      { wait: 120 },
      narrator('It takes you a moment to see what is wrong with the view.'),
      { wait: 60 },
      narrator('There are no hills. There were hills.'),
      { wait: 90 },
      { tune: 'rumble' },
      { state: 'rising', to: 1 },
      { wait: 120 },
      narrator('Behind the house, something stands up. It goes on standing up.'),
      { state: 'rising', to: 2 },
      { wait: 120 },
      voiceOver('"WHO KNOCKED?" It is not a loud voice. It is only everywhere.'),
      { wait: 60 },
      goneOr(() => narrator('Two hands go up. It is only polite.'), [narrator('Three hands go up. It is only polite.')]),
      show('dark'),
      { hush: true },
      { wait: 120 },
      voiceOver('"You must be the little friends," says the dark. "Stay for supper."'),
      { wait: 90 }), { end: "MOTHER'S DAY. Next time, just leave a card.", as: 'mothersDay' })),
  ],
};

// ---- Joining whoever gives the orders ----

const talking = flag('bossMuted', false);

const secondHelping: BadEnding = {
  id: 'secondHelping', name: 'Second Helping', good: false, kind: 'dealt', withTwist: 'ham',
  sign: { verb: 'read', a: 'ham' },
  rooms: [dark],
  rules: [
    on('read', 'ham', narrator('A small flag on a toothpick: "DO NOT EAT. WHOEVER EATS IT IS NEXT."'), says('ham', 'EYES on your own plate.')),
    ...['use', 'pickup'].map((verb) => when([talking], on(verb, 'ham', ego('One slice. What is it going to do, TELL on me?'), ...scene('give',
      narrator('*munch* *munch*'),
      { wait: 60 },
      says('ham', 'Oh. Oh, THANK you. Is it my turn to sit down? It has been so LONG.'),
      { wait: 90 },
      ego("It's delicious. It's honey glazed. It... SIT UP STRAIGHT, all of you."),
      { wait: 60 },
      ego('...I did not say that. Did I say that? NAPKINS.'),
      show('dark'),
      { tune: 'supper' },
      { wait: 90 },
      narrator('It is warm on the plate, and somebody has put a little flag in you.'),
      narrator('They all look so hungry. They all look so lost. They only want to be told.'),
      { wait: 60 },
      narrator('"MORE GUESTS," you say. "A table looks so EMPTY without guests."'),
      { wait: 90 }), { end: 'SECOND HELPING. Honey glazed, since 1987.', as: 'secondHelping' }))),
  ],
};

const exactChange: BadEnding = {
  id: 'exactChange', name: 'Exact Change', good: false, kind: 'dealt', withTwist: 'machine',
  sign: { verb: 'read', a: 'machine' },
  rooms: [stage('slot', 'Slot A2', art.inside, [prop('reaching', [192, 0, 128, 136], [art.reaching])])],
  rules: [
    on('read', 'machine', narrator('"B4: PRETZELS. B5: MINTS. DO NOT PUSH B6. B6 IS YOU."'), says('machine', 'THANK YOU FOR READING.')),
    ...['push', 'use'].map((verb) => when([talking], on(verb, 'machine', ego("What does B6 do?"), ...scene('pickup',
      narrator('*beep* *whirrrrrrr* *clunk*'),
      { wait: 60 },
      says('machine', 'THANK YOU. PLEASE STEP INSIDE.'),
      show('slot'),
      { wait: 90 },
      { tune: 'sales' },
      narrator('It is clean, and bright, and there is a spring behind you.'),
      { wait: 60 },
      narrator('Years go by like this. Pretzels come and go.'),
      { wait: 90 },
      { state: 'reaching', to: 1 },
      { wait: 60 },
      narrator('Then one day somebody has exact change.'),
      { wait: 60 },
      narrator('*whirrrrr* The one next to you starts to turn.'),
      { wait: 90 },
      { hush: true },
      narrator('It stops, one inch short. They kick the glass. They go away.'),
      { wait: 90 }), { end: 'EXACT CHANGE. Best before: see bottom of kid.', as: 'exactChange' }))),
  ],
};

const yourMove: BadEnding = {
  id: 'yourMove', name: 'Your Move', good: false, kind: 'dealt', withTwist: 'chess',
  sign: { verb: 'read', a: 'chess' },
  rooms: [stage('board', 'The board', art.chessboard)],
  rules: [
    on('read', 'chess', narrator('"TOUCH A PIECE, PLAY THE PIECE."'), says('chess', 'It is the only rule that matters.')),
    ...['push', 'pickup', 'use'].map((verb) => when([talking], on(verb, 'chess', ego("I'll just move this little one. Nobody will notice."), ...scene('walk',
      says('chess', 'You touched it.'),
      { wait: 60 },
      says('chess', 'Then you must play it.'),
      show('board'),
      { wait: 120 },
      { tune: 'dread' },
      narrator('It is cold on the squares. You can go forward, one at a time. That is all.'),
      { wait: 60 },
      goneOr((k) => narrator(`${k} was on the square to your left. Was.`), [narrator('{badge} is on your left, and {dare} is on your right. Nobody can turn to look.')]),
      { wait: 60 },
      narrator('Across the board, five of them are waiting. They have done this before.'),
      { wait: 90 },
      narrator('A very large hand comes down out of the dark, and thinks.'),
      { wait: 60 },
      narrator('It picks you.'),
      { wait: 90 }), { end: 'YOUR MOVE. You are only a pawn. It has plenty.', as: 'yourMove' }))),
  ],
};

// ---- Where a ruined night drifts to ----

const quiet: Step[] = [];

const dinnerTime: BadEnding = {
  id: 'dinnerTime', name: 'Dinner Time', good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'gong', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      [voiceOver('*GONNNNNG* Aunt Verity\'s voice, from nowhere: "Dinner in ten minutes, dears!"')],
      quiet, quiet, quiet,
      [narrator('*GONNNNNG* "Five minutes, dears! Wash your hands!" Your hands are already wet.')],
      quiet, quiet, quiet,
      [{ hush: true }, narrator('"One minute, dears." You are holding a fork. Everybody is holding a fork.')],
      quiet, quiet,
      [...scene('close',
        { hide: 'aunt' },
        { place: 'badge', room: 'dining', at: { x: 150, y: 110, face: 'S' } },
        { place: 'tape', room: 'dining', at: { x: 216, y: 110, face: 'S' } },
        { place: 'dare', room: 'dining', at: { x: 282, y: 110, face: 'S' } },
        { cut: 'dining', x: 216 },
        { wait: 90 },
        narrator('*GONNNNNG*'),
        { tune: 'supper' },
        { wait: 60 },
        narrator('Nobody remembers coming in. Nobody remembers sitting down.'),
        narrator('There is soup. You finish it. There is soup.'),
        { wait: 90 },
        voiceOver('"There is a pudding," says somebody, "for anyone who cleans their plate."'),
        { wait: 60 },
        narrator('You look down. There is soup.'),
        { wait: 60 },
        show('dark'),
        { hush: true },
        { wait: 90 },
        narrator('*clink* ...*clink* ...*clink*'),
        { wait: 90 }), { end: 'DINNER TIME. It is not over.', as: 'dinnerTime' }],
    ],
  },
};

const visitingHours: BadEnding = {
  id: 'visitingHours', name: 'Visiting Hours', good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'settling', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      [narrator('There is a draft, and then there is not. Somewhere downstairs, a window has decided to be a wall.')],
      quiet, quiet, quiet,
      [narrator('Your shoes know which boards creak. You have only been here for an hour.')],
      quiet, quiet, quiet,
      [{ hush: true }, narrator('You hear yourself humming. It is one long note. Everybody is humming it.')],
      quiet, quiet,
      [...scene('open',
        { hide: 'aunt' },
        { place: 'badge', room: 'hall', at: { x: 120, y: 116, face: 'W' } },
        { place: 'tape', room: 'hall', at: { x: 160, y: 120, face: 'W' } },
        { place: 'dare', room: 'hall', at: { x: 200, y: 116, face: 'W' } },
        { cut: 'hall', x: 160 },
        { wait: 90 },
        narrator('*DING* ...*dong*'),
        { wait: 60 },
        narrator('The front door creaks open. Two kids look in, with a flashlight. You do not know them.'),
        { wait: 60 },
        says('dare', 'HEY! Get OUT of here! RUN!'),
        { wait: 60 },
        voiceOver('"Did you hear something?" says one. "Just the house," says the other.'),
        { wait: 60 },
        voiceOver('"We just need to use the phone."'),
        show('dark'),
        { tune: 'nobody' },
        { wait: 90 },
        narrator('It is a very old house. It is nice to have the company.'),
        { wait: 90 }), { end: 'VISITING HOURS. Wipe your feet.', as: 'visitingHours' }],
    ],
  },
};

// ---- The big one ----

const lit = flag('furnaceLit');
const broke = flag('knobBroke');
const tooLate = ego("The metal's too hot to touch. Everything is. We have to get OUT of here!");
/** Cold since 1957, for a reason. It can be shut off until the knob breaks. */
const pilotLight: BadEnding = {
  id: 'pilotLight', name: 'The Pilot Light', good: false, kind: 'always',
  sign: { verb: 'read', a: 'furnace' },
  dooms: [{ id: 'pilotDoom', name: 'Letting the furnace burn', when: [broke], sign: { verb: 'read', a: 'furnace' } }],
  rooms: [
    ...art.glare.map((image, i) => stage(`glare${i + 1}`, 'The hill', image)),
    stage('childRoom', 'Four towns over', art.bedroom, [prop('childLight', [0, 0, 320, 136], art.bedroomLit)]),
    stage('white', 'Everywhere', art.white),
  ],
  rules: [
    // Too late for anything else.
    ...['use', 'give', 'fix'].flatMap((verb) => ['phone', 'guestDoor', '$boss'].map((id) => when([broke], verb === 'fix' ? pair(verb, id, '*', tooLate) : pair(verb, '*', id, tooLate)))),

    on('read', 'furnace', narrator('"OUT SINCE 1957. LEAVE IT OUT. LEAVE IT OUT. LEAVE IT OUT."'), ego('Somebody has gone over it so many times, the letters are holes.')),
    when([broke], on('turnoff', 'furnace', ego("The knob is a puddle. There's nothing left to turn."))),
    when([lit], on('turnoff', 'furnace',
      { set: 'furnaceLit', to: false }, { set: 'roaring', to: false }, { tune: null }, { state: 'furnaceFire', to: 0 }, { state: 'gauge', to: 1 },
      narrator('*squeak* *squeak* ...*fwp* ...*tick* ...*tick*'),
      ego("It's out. The whole house just breathed in. Nobody touch that knob again."))),
    when([lit], on('turnon', 'furnace', ego("It is ON. That's the problem."))),
    when([lit], on('open', 'furnace', ego('I can feel my eyebrows from here.'))),
    when([lit], pair('use', '*', 'furnace', ego("I'm not going near that."))),
    when([broke], on('whatis', 'furnace', ego("There's no coal in it. There never was. I don't know what's burning."))),
    when([lit], on('whatis', 'furnace', ego("It's lit, and there's no coal in it. It can still be turned off. I think it can."))),
    ...['turnon', 'push', 'use'].map((verb) => on(verb, 'furnace',
      { state: 'furnaceFire', to: 1 }, { state: 'gauge', to: 2 }, { set: 'furnaceLit', to: true },
      ego("It's freezing in here. How bad could it be?"),
      narrator('*squeak* ...*fwoomp*'),
      { wait: 60 },
      says('$boss', '{boss.sit}'),
      { wait: 60 },
      ego("...There's no coal in there. What is it burning?"))),
    when([{ state: 'gauge', is: 2 }], on('whatis', 'gauge', ego('The gauge says WARM. It said COLD a minute ago.'))),
    when([{ state: 'gauge', is: 3 }], on('whatis', 'gauge', ego('The gauge says HOT. I should turn that furnace off.'))),
    when([{ state: 'gauge', is: 4 }], on('whatis', 'gauge', ego("The gauge says GO. It doesn't say where."))),
    when([{ state: 'gauge', is: 5 }], on('whatis', 'gauge', ego("The needle has gone all the way around, and it's still going."))),
    on('read', 'gauge', ego('"COLD. WARM. HOT. GO."')),
  ],
  clock: {
    id: 'pilotClock', when: [lit],
    beats: [
      quiet,
      [narrator('*tick* *tick* All over the house, thirty years of cold pipes begin to stretch.')],
      quiet,
      [{ state: 'gauge', to: 3 }, narrator('Every candle in the house leans toward the cellar. Down there, a needle moves to HOT.')],
      quiet,
      [{ set: 'roaring', to: true }, { tune: 'hum' }, narrator('All the pipes start to hum, one note. Somebody should turn that furnace off. Now.')],
      quiet, quiet,
      [{ cut: 'cellar', x: 160 }, { state: 'gauge', to: 4 }, { wait: 60 }, narrator('*tink*'), narrator("The furnace's knob drops off, glowing, and runs across the floor like syrup."), { set: 'knobBroke', to: true }, { back: true }],
      [{ tune: 'loudHum' }, narrator('The hum gets louder. Every door swings open. The house wants you to run.')],
      quiet,
      [{ cut: 'cellar', x: 160 }, { state: 'gauge', to: 5 }, { wait: 90 }, narrator('There is no fire in the furnace now. There is only light.'), { back: true }],
      quiet,
      [{ hush: true }, narrator('The hum stops. That is worse.'), narrator('The wallpaper has shadows on it. They all point away from the cellar.')],
      quiet,
      [...scene('walk',
        { cut: 'glare1', x: 160 },
        { wait: 120 },
        narrator('From the road, you can see every window. They are all lit. Even the painted ones.'),
        { cut: 'glare2', x: 160 },
        { wait: 120 },
        narrator('Somebody is standing in the kitchen window. She waves. She has her mitts on.'),
        { cut: 'glare3', x: 160 },
        { wait: 90 },
        {
          if: [flag('lostOne')],
          then: [narrator('Three shadows on the road in front of you. You count them again.')],
          else: [narrator('{tape} has stopped recording. {dare} is not daring anybody.')],
        },
        { wait: 90 },
        { cut: 'glare4', x: 160 },
        { wait: 120 },
        show('white'),
        { wait: 180 },
        show('childRoom'),
        { tune: 'lullaby' },
        { wait: 120 },
        narrator('Four towns over, somebody small is up past bedtime, looking for shooting stars.'),
        { wait: 60 },
        { state: 'childLight', to: 1 },
        { wait: 120 },
        narrator('That was a big one.'),
        { state: 'childLight', to: 2 },
        { wait: 60 },
        narrator('You count the seconds between the flash and the bang. That is how far away it is.'),
        { wait: 60 },
        narrator('One. ...Two. ...Three. ...Four.'),
        { hush: true },
        { wait: 120 },
        narrator('Five.'),
        { state: 'childLight', to: 3 },
        { wait: 120 },
        show('white'),
        { wait: 90 },
        { tune: 'rumble' },
        { wait: 240 }), { end: 'THE PILOT LIGHT. It had been out for a reason.', as: 'pilotLight' }],
    ],
  },
};

export const endings: BadEnding[] = [
  pilotLight, dinnerTime, visitingHours, familyPortrait, housePhone, wellWish, houseArrest, dictation, signedIn, mothersDay, secondHelping, exactChange, yourMove,
];
