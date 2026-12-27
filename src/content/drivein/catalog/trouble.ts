/** Ways to ruin a night, and the bad endings. Every one has a warning somewhere, named in its `sign`. */
import type { BadEnding, Ruin } from '../../../generator/catalog.ts';
import type { Facing, Image, Room, RoomObject, Rule, Step } from '../../../format/types.ts';
import { KIDS, type Kid, at, ego, flag, has, kid, lost, narrator, on, pair, says, state, when } from '../script.ts';
import { SCREEN_X } from '../rules.ts';
import { verbs } from '../verbs.ts';
import * as art from '../rooms/endings.ts';
import { canvases as booth } from '../rooms/booth.ts';

// ---- Wasting something the night can't do without ----

/** Loses the item for good. Once `ruined` is set, the clock of tonight's drifting ending starts. */
const waste = (id: string): Step[] => [{ lose: '$item' }, { set: id, to: true }, { set: 'ruined', to: true }];
const ruin = (id: string, name: string, sign: Ruin['sign'], items: string[], rules: Rule[], extra: Partial<Ruin> = {}): Ruin =>
  ({ id, name, sign, items, rules, when: [flag(id)], ...extra });

const foods = ['pickles', 'sardines', 'marshmallows', 'licorice'];

export const ruins: Ruin[] = [
  ruin('ateIt', 'Eating it', { verb: 'whatis', a: '$item' }, [...foods, 'popcornBox'], [
    when([kid('gus'), has('$item')], on('open', '$item', ego('Just one. To test it.'), { wait: 60 }, ...waste('ateIt'), ego('...That was all of them. I tested all of them.'))),
    on('whatis', '$item', ego("{item.Name}. Keep {gus} away from it. I've seen that look.", "{item.Name}. If I open this, I'll not be able to stop. Somebody take it from me.", '{item.Name}. If {gus} opens it, we can kiss it goodbye.')),
  ]),
  ruin('raccoonAteIt', 'Feeding the raccoon', { verb: 'read', a: 'crate' }, foods, [
    ...['give', 'use'].map((verb) => pair(verb, '$item', 'crate', narrator('*sniff* *sniff*'), narrator('{item.sound}'), ...waste('raccoonAteIt'), ego("He kept it. He didn't even say thank you."))),
    on('read', 'crate', narrator('"DO NOT FEED. HE EATS IT AND YOU GET NOTHING."'), ego('Fair warning.')),
  ], { wantedBy: 'clerk', withoutGiver: 'raccoon' }),
  ruin('wrongMouth', 'Feeding the usher the wrong snack', { verb: 'read', a: 'crate' }, foods, [
    ...['give', 'use'].map((verb) => pair(verb, '$item', 'crate', narrator('*sniff* *sniff*'), narrator('{item.sound}'), ...waste('wrongMouth'), ego("He ate it, and he's still waiting for the right one."))),
    on('read', 'crate', narrator('"USHER. TRADES FOR ONE SNACK ONLY. ANY OTHER SNACK, HE JUST EATS."'), ego('So bring him the right one. He keeps sniffing. That must be a hint.')),
  ], { wantedBy: 'clerk', withGiver: 'raccoon' }),
  ruin('letThemGo', 'Letting the fireflies out', { verb: 'whatis', a: 'glowJar' }, ['glowJar'], [
    on('open', 'glowJar', narrator('*pop*'), ego('Just a little air for the...'), ...waste('letThemGo'), { wait: 60 }, ego("Oh. There they go. All of them. They're not coming back for a sequel.")),
  ]),
  ruin('deadBatteries', 'Using up the flashlight', { verb: 'read', a: 'flashlight' }, ['flashlight'], [
    on('turnon', 'flashlight', narrator('*click*'), ego("Wow. That's bright. That's really..."), narrator('*fzzzt*'), ...waste('deadBatteries'), ego('One last use, it said. That was it.')),
  ]),
  ruin('brokeLamp', 'Breaking the headlight', { verb: 'read', a: 'headlight' }, ['headlight'], [
    on('open', 'headlight', narrator('*crack* *tinkle*'), ...waste('brokeLamp'), ego("Now it's just glass. It did say.")),
  ]),
  ruin('soaked', 'Wetting the toilet paper', { verb: 'read', a: 'sink' }, ['paper'], [
    pair('use', 'paper', 'sink', narrator('*glorp*'), ...waste('soaked'), ego("It's not paper anymore. It's a noise.")),
    on('read', 'sink', narrator('"TWO-PLY MELTS IN HERE. ASK ME HOW I KNOW."')),
  ]),
  ruin('confiscated', 'Handing the tickets to the manager', { verb: 'read', a: 'tickets' }, ['tickets'], [
    ...[pair('give', 'tickets', 'crumb'), pair('use', 'tickets', 'crumb'), pair('bribe', 'crumb', 'tickets')].map((r) => ({
      ...r, do: [says('crumb', 'MY TICKETS! All four hundred!'), ...waste('confiscated'), says('crumb', "I'm gonna count 'em. Then I'm gonna sleep on 'em.")],
    })),
  ]),
  ruin('unknit', 'Pulling the thread on the scarf', { verb: 'whatis', a: 'scarf' }, ['scarf'], [
    on('rewind', 'scarf', ego('What does this little thread do?'), narrator('*zzzzzzzzzzzzzip*'), ...waste('unknit'), ego("It was all one thread. Now it's only a thread.")),
  ]),
  ruin('blewFuse', 'Blowing the fuse', { verb: 'read', a: 'popcorn' }, ['fuse'], [
    pair('use', 'fuse', 'popcorn', narrator('*POP*'), ...waste('blewFuse'), says('clerk', "Yeah. It says so right on the machine.")),
    on('read', 'popcorn', narrator('"BLOWS EVERY FUSE YOU PUT IN IT. EVERY ONE."'), ego('Then it can go without.')),
  ]),
  ruin('swallowed', 'Feeding the pay phone', { verb: 'read', a: 'phone' }, ['quarter', 'token'], [
    pair('use', '$item', 'phone', narrator('*clink* ...*gulp*'), ...waste('swallowed'), narrator('"The number you have dialed is still at the movies."'), ego('It kept it. It said it would.')),
    on('read', 'phone', narrator('"OUT OF ORDER. EATS COINS. EATS TOKENS. DOES NOT GIVE THEM BACK."')),
  ]),
  ruin('feathers', 'Opening the pillow', { verb: 'read', a: 'pillow' }, ['pillow'], [
    on('open', 'pillow', narrator('*FWUMP*'), ...waste('feathers'), ego('It was all feathers, and it was all at once.')),
  ]),
  ruin('exposed', 'Opening the film reel', { verb: 'whatis', a: 'reel' }, ['reel'], [
    on('open', 'reel', ego("Let me just check that it's the right one."), ...waste('exposed'), { wait: 60 }, ego("It was. Now it's forty minutes of nothing. Film really does hate light.")),
  ]),
];

// ---- How a bad ending goes ----

/**
 * The room's music stops, for the ending to bring its own once it has been quiet for a while, and the verbs leave the screen a few at a time until only one is left. `last` is that one.
 */
function scene(last: string, ...steps: Step[]): Step[] {
  const leaving = verbs.map((v) => v.id).filter((v) => v !== last);
  const out: Step[] = [{ hush: true }];
  steps.forEach((s, i) => {
    out.push(s);
    for (const v of leaving.splice(0, Math.ceil(leaving.length / Math.max(1, steps.length - 1 - i)))) out.push({ drop: v });
  });
  return out;
}

const stage = (id: string, name: string, image: Image, objects: RoomObject[] = []): Room =>
  ({ id, name, image, walk: { x1: 24, y1: 108, x2: 296, y2: 130 }, objects });
const prop = (id: string, [x, y, w, h]: [number, number, number, number], images: Image[], more: Partial<RoomObject> = {}): RoomObject =>
  ({ id, name: id, x, y, w, h, traits: [], stand: { x: 160, y: 110, face: 'N' }, scenery: true, images, ...more });
const show = (room: string): Step => ({ cut: room, x: 160 });
const put = (id: string, room: string, x: number, y: number, face: Facing): Step => ({ place: id, room, at: { x, y, face } });

const dark = stage('dark', 'Nowhere', art.dark);
/** Out of sight. */
const vanish = (k: string): Step => put(k, 'dark', 160, 118, 'S');

const nowShowing: BadEnding = {
  id: 'nowShowing', name: 'Now Showing', good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'projector' },
  rooms: [dark],
  rules: [
    on('read', 'projector', narrator('"FORWARD. OFF. REWIND. WHILE RUNNING, DO NOT OPEN. IT LOOKS BACK."')),
    when([state('beam', 1)], on('open', 'projector', ...scene('rewind',
      ego('I only want to see how the light gets... oh.'),
      { hide: 'filmMummy' },
      put('roxy', 'tomb', 120, 122, 'E'),
      put('gus', 'tomb', 196, 126, 'E'),
      put('dee', 'tomb', 160, 116, 'E'),
      show('tomb'),
      { wait: 90 },
      { tune: 'crypt' },
      says('roxy', '{gus}? {dee}? Why are we gray?'),
      says('dee', 'There is glass here. I can feel it. It is warm.'),
      { walk: 'gus', to: { x: 280, y: 122 } },
      says('gus', 'HEY! HEY! WE ARE IN HERE!'),
      { cut: 'lot', x: SCREEN_X },
      { wait: 60 },
      narrator('*HONK* *HONK* *HOOONK*'),
      narrator('The cars love it. It is so realistic.'),
      show('dark'),
      narrator('STARRING {roxy}. {gus}. {dee}. As themselves.'),
      narrator('Somebody yawns, reaches over, and switches the projector off.'),
      { hush: true },
      { wait: 90 }), { end: 'NOW SHOWING. Every night at nine.', as: 'nowShowing' })),
  ],
};

const others = (k: Kid) => KIDS.filter((o) => o !== k);
const WE_DID_IT = 'We did it. Come on. The car is right over there, with the door open.';
const theBackSeat: BadEnding = {
  id: 'theBackSeat', name: 'The Back Seat', good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'windshield' },
  rooms: [stage('ride', 'The ride home', art.backSeat, [prop('mirrorGlass', [64, 8, 192, 48], art.mirrors)])],
  rules: [
    on('read', 'windshield', narrator('In the dust: "SHUT THE DOORS AT NIGHT. THEY LIKE A WARM SEAT."'), ego('Who does?')),
    ...KIDS.map((k) => when([at(k, 'tomb'), flag('settled'), state('frontDoor', 1)], on('rewind', 'projector',
      narrator('*kcalckcalckcalckcalc*'),
      { cut: 'lot', x: SCREEN_X },
      { state: 'screen', to: 1 },
      { wait: 60 },
      put(k, 'lot', SCREEN_X, 112, 'S'),
      says(k, { roxy: 'I was IN it. I was in reel THREE.', gus: 'I walked out backward! I un-tripped!', dee: 'We are never telling anyone how that worked.' }[k]),
      put(others(k)[0], 'lot', SCREEN_X - 44, 116, 'E'),
      put(others(k)[1], 'lot', SCREEN_X + 44, 116, 'W'),
      { state: 'screen', to: 3 },
      { wait: 90 },
      { if: [flag(lost(others(k)[0]))], then: [says(others(k)[1], WE_DID_IT)], else: [says(others(k)[0], WE_DID_IT)] },
      ...scene('close',
        show('ride'),
        { tune: 'carRadio' },
        { wait: 60 },
        narrator('The drive home is warm, and everybody talks at once.'),
        {
          if: [flag('lostOne')],
          then: [
            narrator('Well, nearly everybody. The driver looks in the mirror and counts heads. One. Two.'),
            { wait: 90 },
            { hush: true },
            { state: 'mirrorGlass', to: 1 },
            { wait: 60 },
            narrator('One. Two.'),
            { wait: 60 },
            { tune: 'dread' },
            narrator('Three.'),
          ],
          else: [
            { state: 'mirrorGlass', to: 1 },
            narrator('The driver looks in the mirror and counts heads. One. Two. Three.'),
            { wait: 90 },
            { hush: true },
            { state: 'mirrorGlass', to: 2 },
            { wait: 60 },
            narrator('One. Two. Three.'),
            { wait: 60 },
            { tune: 'dread' },
            narrator('Four.'),
          ],
        },
        { wait: 90 }), { end: 'THE BACK SEAT. Nobody remembers shutting the car door.', as: 'theBackSeat' }))),
  ],
};

const audioOnly: BadEnding = {
  id: 'audioOnly', name: 'Audio Only', good: false, kind: 'dealt',
  sign: { verb: 'read', a: 'speaker' },
  rooms: [stage('bedroom', 'A bedroom', art.bedroom, [prop('speakerGlow', [192, 24, 56, 40], [art.speakerOn])])],
  rules: [
    on('read', 'speaker', narrator('"DO NOT TAKE SPEAKER HOME. IT HAS BEEN LISTENING."'), ego('To what?')),
    on('pickup', 'speaker', ego('Nobody would miss one speaker.'), narrator('*snip*'), ...scene('turnoff',
      show('bedroom'),
      { wait: 90 },
      narrator('Weeks later it sits on a shelf, plugged into nothing.'),
      { state: 'speakerGlow', to: 1 },
      { tune: 'crackle' },
      { wait: 60 },
      narrator('"This picture is TERRIBLE," it says, one night. Then: "Is he with the snack bar?"'),
      narrator('It plays everything you all said, in order, very quietly.'),
      { wait: 60 },
      narrator('Tonight it gets to the end, and keeps going.'),
      { wait: 90 },
      {
        if: [flag('lostOne')],
        then: KIDS.map((k): Step => ({ if: [flag(lost(k))], then: [narrator(`"It's me," it says, in {${k}}'s voice. "I found the way back. I'm in the room."`)] })),
        else: [narrator('"{roxy}? {roxy}, wake up," it says, in your voice. "It is in the room."')],
      },
      { state: 'speakerGlow', to: 0 },
      { hush: true },
      { wait: 90 }), { end: 'AUDIO ONLY. You have not said that yet.', as: 'audioOnly' }),
  ],
};

const longVersion: BadEnding = {
  id: 'longVersion', name: 'The Long Version', good: false, kind: 'dealt', withGiver: 'boothByHorn',
  sign: { verb: 'read', a: 'honkSign' },
  rooms: [dark],
  rules: [
    on('read', 'honkSign', narrator('"NO HONKING! Honkers will be lectured IN PERSON. HONK TWICE AND YOU GET THE LONG VERSION. -W. Crumb, Mgr."'), ego('In person. So he would have to come out. Once.')),
    ...['use', 'turnon'].map((verb) => when([at('crumbOut', 'lot')], on(verb, 'horn', narrator('*HOOOOOOOONK*'), ...scene('bribe',
      says('crumbOut', 'TWICE. You honked it TWICE.'),
      { wait: 60 },
      says('crumbOut', "Then we're starting at the beginning. In 1931 my grandfather bought a field."),
      { wait: 60 },
      show('dark'),
      { tune: 'muzak' },
      narrator('Four hours later, he is up to 1938.'),
      { wait: 60 },
      {
        if: [flag('lostOne')],
        then: [narrator('Forty years later the lot is a parking garage. Everybody has a cane.')],
        else: [narrator('Forty years later the lot is a parking garage. {roxy} has a cane. {gus} has grandchildren.')],
      },
      narrator('He is up to 1952.'),
      { wait: 60 }), { end: 'THE LONG VERSION. There are slides.', as: 'longVersion' }))),
  ],
};

const madeToMeasure: BadEnding = {
  id: 'madeToMeasure', name: 'Made to Measure', good: false, kind: 'dealt',
  sign: { verb: 'whatis', a: 'hole' },
  rooms: [dark],
  rules: [
    on('whatis', 'hole', ego("The hole he climbed out of. Funny. It isn't his shape. It's mine, right down to the hair."), ego("I should not stand this close. I keep standing this close.")),
    ...KIDS.map((k) => when([kid(k)], on('walk', 'hole', ...scene('walk',
      ego(`It has my shoulders. It has my {${k}.garment}.`),
      { wait: 60 },
      ego('It was made for me. I only want to see if it fits.'),
      { cut: 'behind', x: 160 },
      vanish(k),
      { wait: 90 },
      { tune: 'dread' },
      narrator('It is a perfect fit. It only goes forward.'),
      { wait: 120 },
      narrator('In the morning a worker comes to patch the screen, and walks around to see the other side.'),
      narrator(`The hole goes in shaped like {${k}}.`),
      { wait: 60 },
      narrator('It comes out much longer.'),
      { wait: 60 }), { end: 'MADE TO MEASURE. There are two more, a little further along.', as: 'madeToMeasure' }))),
  ],
};

const headcount: BadEnding = {
  id: 'headcount', name: 'Headcount', good: false, kind: 'dealt',
  sign: { verb: 'open', a: 'crate' },
  rooms: [stage('eyes', 'The crate', art.eyes[0], [prop('moreEyes', [0, 0, 320, 136], art.eyes.slice(1))])],
  rules: [
    when([flag('warnedOff', false)], on('open', 'crate', narrator('*hisssss*'), { set: 'warnedOff', to: true }, ego("That was a lot of hissing for one raccoon. I'll not be doing that again."))),
    on('open', 'crate', narrator('*creeeeak*'), ...scene('give',
      show('eyes'),
      { wait: 90 },
      narrator('One raccoon.'),
      { tune: 'scurry' },
      { state: 'moreEyes', to: 1 },
      { wait: 60 },
      narrator('That is not one raccoon.'),
      { state: 'moreEyes', to: 2 },
      { wait: 60 },
      narrator('The crate is bigger on the inside. They have had it since 1974.'),
      { state: 'moreEyes', to: 3 },
      narrator('They have been waiting for somebody to bring dinner. Somebody did.'),
      { wait: 90 }), { end: 'HEADCOUNT. The scoreboard out front reads VISITORS 400, HOME 0.', as: 'headcount' }),
  ],
};

const theLift: BadEnding = {
  id: 'theLift', name: 'A Lift Home', good: false, kind: 'dealt',
  sign: { verb: 'whatis', a: 'road' },
  rooms: [stage('highway', 'The highway', art.highway, [prop('headlights', [80, 40, 160, 96], art.headlights)])],
  rules: [
    on('whatis', 'road', ego('The road home. We wait for our own ride. That was the one rule: nobody else\'s headlights.')),
    when([flag('thoughtTwice', false)], on('walk', 'road', { set: 'thoughtTwice', to: true }, ego("It's only two miles. ...No. We said we would wait for our ride. I should turn around."))),
    on('walk', 'road', ego("It's only two miles."), ...scene('open',
      show('highway'),
      { wait: 90 },
      { tune: 'lateRadio' },
      { state: 'headlights', to: 1 },
      { wait: 60 },
      narrator('Nobody has put a thumb out. The car slows down anyway.'),
      { state: 'headlights', to: 2 },
      { wait: 60 },
      { state: 'headlights', to: 3 },
      narrator('"Get in," says the driver. "You must be frozen, {gus}."'),
      { wait: 60 },
      narrator('It is warm in there. It smells of popcorn. It goes right past your street.'),
      {
        if: [flag(lost('dee'))],
        then: [narrator('"That was our house," says somebody in the back.')],
        else: [narrator('"That was us," says {dee}. "That was our house."')],
      },
      { wait: 60 },
      narrator('"I know," says the driver.'),
      { wait: 90 }), { end: 'A LIFT HOME. Nobody had told him your names.', as: 'theLift' }),
  ],
};

// ---- Where a ruined night drifts to ----

const quiet: Step[] = [];

const intermission: BadEnding = {
  id: 'intermission', name: 'Intermission', good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'countdown', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      [narrator('Every speaker in the lot says it at once: "TEN MINUTES TO SHOWTIME!"')],
      quiet, quiet, quiet,
      [narrator('"FIVE MINUTES TO SHOWTIME!" There is one fewer car in the lot than there was.')],
      quiet, quiet, quiet,
      [{ hush: true }, narrator('"ONE MINUTE TO SHOWTIME!" You can hear the gravel. You can not hear any cars.')],
      quiet, quiet,
      [...scene('whatis',
        { cut: 'lot', x: SCREEN_X },
        { hide: 'pell' },
        { hide: 'mummy' },
        put('roxy', 'lot', SCREEN_X - 50, 118, 'N'),
        put('gus', 'lot', SCREEN_X, 122, 'N'),
        put('dee', 'lot', SCREEN_X + 50, 118, 'N'),
        { wait: 90 },
        narrator('"It\'s SHOWTIME!"'),
        { wait: 90 },
        { tune: 'showtime' },
        narrator('Nothing comes on. Then: "TEN MINUTES TO SHOWTIME!"'),
        vanish('dee'),
        { wait: 90 },
        narrator('"FIVE MINUTES TO SHOWTIME!"'),
        vanish('gus'),
        { wait: 90 },
        narrator('"ONE MINUTE TO SHOWTIME!"'),
        { wait: 120 },
        { hush: true },
        vanish('roxy'),
        { wait: 90 }), { end: 'INTERMISSION. Please remain in your cars.', as: 'intermission' }],
    ],
  },
};

const lostAndFound: BadEnding = {
  id: 'lostAndFound', name: 'Lost and Found', good: false, kind: 'drift',
  rooms: [dark],
  rules: [],
  clock: {
    id: 'forgetting', when: [flag('ruined')],
    beats: [
      quiet, quiet,
      [narrator('Your ticket stub is in your pocket, where it was. It is blank now.')],
      quiet, quiet, quiet,
      [narrator('Somebody walks past and says good evening to the empty place beside you.')],
      quiet, quiet, quiet,
      [{ hush: true }, narrator('You wave at a car. The driver turns around, to see who you could be waving at.'), narrator('Your shoes have stopped making a sound on the gravel.')],
      quiet, quiet,
      [...scene('heckle',
        { cut: 'gate', x: 160 },
        put('roxy', 'gate', 130, 122, 'W'),
        put('gus', 'gate', 170, 118, 'W'),
        put('dee', 'gate', 210, 124, 'W'),
        { wait: 60 },
        narrator('Headlights at the gate. It is your ride home, right on time.'),
        says('gus', 'Over here! HEY! We are right here!'),
        { wait: 60 },
        narrator('They look left. They look right. They look straight through you.'),
        narrator('They wait a while, trying to remember what for. Then they drive home.'),
        show('dark'),
        { tune: 'nobody' },
        { wait: 60 },
        narrator('At home, your room is a sewing room. It has always been a sewing room.'),
        { wait: 90 }), { end: 'LOST AND FOUND. Nobody has reported you missing.', as: 'lostAndFound' }],
    ],
  },
};

// ---- The big one ----

const running = flag('sevenRunning');
/** It takes no bulb and no power, and it can be stopped until the lever breaks. */
const reelSeven: BadEnding = {
  id: 'reelSeven', name: 'Reel Seven', good: false, kind: 'always',
  sign: { verb: 'read', a: 'sevenCan' },
  dooms: [{ id: 'sevenDoom', name: 'Letting Reel Seven run', when: [flag('leverBroke')], sign: { verb: 'read', a: 'sevenCan' } }],
  rooms: [
    ...art.glare.map((image, i) => stage(`glare${i + 1}`, 'The lot', image)),
    stage('kitchen', 'Two towns over', art.kitchen, [prop('kitchenLight', [0, 0, 320, 136], art.kitchenLit)]),
    stage('white', 'Everywhere', art.white),
  ],
  objects: [
    { room: 'booth', object: prop('gauge', [208, 56, 16, 16], [0, 1, 2, 3].map((n) => art.gauge(booth.room, n).toImage()), { state: 1, scenery: false, stand: { x: 240, y: 110, face: 'N' } }) },
    { room: 'booth', object: prop('sevenOn', [168, 8, 32, 40], [art.sevenOn(booth.room).toImage()]) },
    { room: 'booth', object: prop('sevenCan', [0, 0, 8, 8], [], { name: 'unmarked reel', traits: ['item'], offstage: true, scenery: false, stand: { x: 32, y: 110, face: 'N' } }) },
  ],
  rules: [
    on('read', 'note', narrator('"Gone for a sandwich. Back in 5. Do NOT run the one with no label. -Reg, 1974"'), ego('He never came back for it. Or for the sandwich.')),
    on('read', 'shelf', narrator('"1. 2. 4." Behind them is a can with no number. Somebody has written "NO" on it.'), ego('No what?')),
    on('whatis', 'shelf', ego('Reels one, two and four. And behind them, one with no label.', 'Movie wheels. One is missing, and one is hiding.', 'Reels. A gap where three goes, and a spare at the back with no label.')),
    when([flag('tookSeven', false)], on('pickup', 'shelf', { take: 'sevenCan' }, { set: 'tookSeven', to: true }, ego("The one with no label. It's warm."))),
    on('whatis', 'sevenCan', ego("A reel with no label. It's warm, and it's heavier than it was a minute ago.")),
    on('read', 'sevenCan', narrator('Under the tape: "SEVEN. NOT A MOVIE. DO NOT RUN. DO NOT RUN. DO NOT RUN."'), ego('Somebody pressed so hard, the pen went through.')),
    on('open', 'sevenCan', ego("There's light coming out of the edges. I'm going to leave that alone.")),
    on('rewind', 'sevenCan', ego("It's wound very tight. I don't want to be there when it stops being.")),

    when([running, flag('leverBroke')], on('turnoff', 'projector', ego("The lever is on the floor. There's nothing left to turn."))),
    when([running], on('turnoff', 'projector',
      { set: 'sevenRunning', to: false }, { set: 'sevenHum', to: false }, { tune: null }, { state: 'sevenOn', to: 0 }, { state: 'gauge', to: 1 },
      narrator('*clack* ...*tick* ...*tick* ...*tick*'),
      ego("It stopped. The film crumbled when I touched it. I think that's the best thing it could have done."))),
    when([running], on('turnon', 'projector', ego("It is ON. That's the problem."))),
    when([running], on('rewind', 'projector', narrator('The film runs backward. The light does not.'))),
    when([running], on('open', 'projector', ego('I can feel my eyebrows from here.'))),
    when([running, flag('leverBroke')], on('whatis', 'projector', ego("No bulb, no power, no lever. It doesn't need any of them."))),
    when([running], on('whatis', 'projector', ego("It's running with no bulb and no power. It can still be turned off. I think it can."))),
    when([running], pair('use', '*', 'projector', ego("I'm not putting my hand in there."))),
    when([state('reelOn', 1)], pair('use', 'sevenCan', 'projector', ego("There's a reel on it already. Good."))),
    pair('use', 'sevenCan', 'projector',
      { lose: 'sevenCan' }, { state: 'sevenOn', to: 1 }, { state: 'gauge', to: 2 }, { set: 'sevenRunning', to: true },
      ego('It fits. It went in by itself, really.'),
      { wait: 60 },
      ego("It's running. I didn't turn it on. There's no bulb in... where is the light coming from?")),
    when([state('gauge', 1)], on('whatis', 'gauge', ego('A gauge on the projector. It says COLD.'))),
    when([state('gauge', 2)], on('whatis', 'gauge', ego('The gauge says WARM. It said COLD a minute ago.'))),
    when([state('gauge', 3)], on('whatis', 'gauge', ego('The gauge says HOT. I should turn that projector off.'))),
    on('whatis', 'gauge', ego("The needle has gone all the way around, and it's still going.")),
    on('read', 'gauge', ego('"COLD. WARM. HOT. GO HOME."')),
  ],
  clock: {
    id: 'sevenClock', when: [running],
    beats: [
      quiet,
      [narrator('Over the snack bar, light leaks out between the bricks of the projection booth.')],
      quiet,
      [{ state: 'gauge', to: 3 }, narrator('Every cricket for a mile stops at the same moment. In the booth, a needle moves to HOT.')],
      quiet,
      [{ set: 'sevenHum', to: true }, { tune: 'hum' }, narrator('All the speakers in the lot start to hum one note. Somebody should turn that projector off. Now.')],
      quiet, quiet,
      [{ cut: 'booth', x: 160 }, { state: 'gauge', to: 4 }, { wait: 60 }, narrator('*tink*'), narrator('The projector\'s lever drops off, glowing, and rolls under the shelf.'), { set: 'leverBroke', to: true }, { back: true }],
      [{ tune: 'loudHum' }, narrator('The hum gets louder. Every gate is open. Nothing is stopping you from running.')],
      quiet,
      [{ cut: 'lot', x: SCREEN_X }, { state: 'screen', to: 4 }, { wait: 90 }, narrator('The screen has gone white, and it is still getting brighter.'), { back: true }],
      quiet,
      [{ hush: true }, narrator('The hum stops. That is worse.'), narrator('Every shadow in the county is pointing away from here.')],
      quiet,
      [...scene('walk',
        { cut: 'glare1', x: 160 },
        { wait: 120 },
        narrator('From farther off, you only see it better.'),
        { cut: 'glare2', x: 160 },
        { wait: 120 },
        { cut: 'glare3', x: 160 },
        {
          if: [flag('lostOne')],
          then: [narrator('Somebody takes your hand. You do not look to see who.')],
          else: [narrator('{dee} takes your hand. {gus} has stopped chewing.')],
        },
        { wait: 90 },
        { cut: 'glare4', x: 160 },
        { wait: 120 },
        show('white'),
        { wait: 180 },
        show('kitchen'),
        { tune: 'kitchenRadio' },
        { wait: 120 },
        narrator('Two towns over, somebody is washing the dishes. They look up.'),
        { state: 'kitchenLight', to: 1 },
        { wait: 120 },
        narrator('The birds outside start singing. Then they stop. So does the radio.'),
        { hush: true },
        { state: 'kitchenLight', to: 2 },
        { wait: 90 },
        narrator('There is just time to put down the plate.'),
        { state: 'kitchenLight', to: 3 },
        { wait: 120 },
        show('white'),
        { wait: 90 },
        { tune: 'rumble' },
        { wait: 240 }), { end: 'REEL SEVEN. It was not a movie.', as: 'reelSeven' }],
    ],
  },
};

export const endings: BadEnding[] = [
  reelSeven, intermission, lostAndFound, nowShowing, theBackSeat, audioOnly, longVersion, madeToMeasure, headcount, theLift,
];
