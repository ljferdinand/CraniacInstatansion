/**
 * What people say that depends on the night: who is there, what they've seen, what they're wearing and how they're getting along.
 *
 * Every line is a piece on its own, and any opener has to make sense before any point, and any kicker after it. Clues that a night can't be
 * won without don't belong here: those are in the rules, where they're said every time. Lines are in the order roxy, gus, dee.
 */
import type { Dialog } from '../../../generator/catalog.ts';
import type { Cond, Fact, Piece, Talk, TalkCond } from '../../../format/types.ts';
import { KIDS, type Kid, at, flag, lost, state } from '../script.ts';

const knows = (fact: string, is = true): TalkCond => ({ knows: fact, is });
const youKnow = (fact: string, is = true): TalkCond => ({ youKnow: fact, is });
const here = (room: string, is = true): TalkCond => ({ here: room, is });
const together = (kid: Kid): TalkCond => ({ with: kid, is: true });
const warm: TalkCond = { bond: 'warm', is: true };
const cool: TalkCond = { bond: 'cool', is: true };

type Lines = string | string[];
/** Nobody talks about a friend as if they were still around once they're gone, unless the piece is about that. */
const around = (line: string, by: string, when: TalkCond[]): TalkCond[] =>
  KIDS.filter((k) => k !== by && line.includes(`{${k}`) && !when.some((c) => ('you' in c && c.you === k) || ('flag' in c && c.flag === lost(k)) || ('knows' in c && c.knows === missed(k)) || ('news' in c && c.news === missed(k))))
    .map((k) => flag(lost(k), false));
/** Lines for one part of a talk, for one speaker. */
const lines = (talk: string, part: string, by: string, when: TalkCond[], said: Lines): Piece[] =>
  [said].flat().map((line) => {
    const all = [...when, ...around(line, by, when)];
    return { talk, part, by, ...(all.length ? { when: all } : {}), line };
  });
/** The fact that a kid is gone. */
const missed = (k: Kid): string => `missed${k[0].toUpperCase()}${k.slice(1)}`;
/** The same, for each kid in turn. */
const kids = (talk: string, part: string, when: TalkCond[], ...said: [roxy: Lines, gus: Lines, dee: Lines]): Piece[] =>
  KIDS.flatMap((k, i) => lines(talk, part, k, when, said[i]));
const same = (line: string): [string, string, string] => [line, line, line];
/** Something one kid can tell another, who then knows it too. */
export const news = (fact: string, when: Cond[], ...said: [roxy: string, gus: string, dee: string]): Piece[] =>
  kids('chat', 'point', [knows(fact), youKnow(fact, false), ...when], ...said).map((p) => ({ ...p, tells: fact }));
/** News that used to be one kid's business, now that they're gone. */
export const recalling = (gone: Kid, fact: string, when: Cond[], line: string): Piece[] =>
  KIDS.filter((k) => k !== gone).flatMap((k) => lines('chat', 'point', k, [knows(fact), youKnow(fact, false), ...when, flag(lost(gone))], line)).map((p) => ({ ...p, tells: fact }));
/** What a friend says on seeing something happen. */
export const aside = (fact: string, ...said: [roxy: Lines, gus: Lines, dee: Lines]): Piece[] => kids('aside', 'point', [{ news: fact }], ...said);
/** What a grown-up makes of what a kid is wearing. */
const outfits = (by: string, said: Record<string, string>): Piece[] =>
  Object.entries(said).map(([wearing, line]) => ({ talk: 'notice', part: 'point', by, wearing, line }));

const once = (id: string, ...parts: string[]): Talk => ({ id, parts: parts.map((p) => ({ id: p })) });
const always = (id: string, ...openers: string[]): Talk => ({ id, parts: [...openers.map((p) => ({ id: p })), { id: 'point', again: true }] });

const talks: Talk[] = [
  // The first minute of the night.
  always('firstLook'), always('whereFrom'), always('thePlan'),
  // Looking at the mummy, for the first time and after that.
  { id: 'seeMummy', parts: [{ id: 'opener' }, { id: 'point', again: true }, { id: 'kicker' }] },
  // Kids and each other. `chat` is what they say when looked at, and `comeback` when heckled.
  always('sizeUp'), always('chat', 'opener'), always('jab'), always('comeback'),
  // Walking in somewhere, and whoever was there already.
  once('arrive', 'point'), once('greet', 'point'),
  // A friend who saw that.
  once('aside', 'point'),
  // Grown-ups: something they noticed, and what they say when nobody needs anything from them.
  once('notice', 'point'), always('small'),
  // Things that don't work.
  always('noPickup'), always('noUse'), always('noOpen'), always('noGive'), always('boo'),
  // The last word.
  always('lookBack'),
];

const caught = (k: Kid) => `caught${k[0].toUpperCase()}${k.slice(1)}`;
const lectured = (k: Kid) => `lectured${k[0].toUpperCase()}${k.slice(1)}`;

/** The first one on this list that somebody has only just found out is the one they talk about. */
const facts: Fact[] = [
  ...KIDS.map((k): Fact => ({ id: missed(k), when: [flag(lost(k))] })),
  { id: 'sawSeven', when: [flag('sevenRunning')], in: 'here' },
  { id: 'sawRuin', when: [flag('ruined')], in: 'here' },
  { id: 'wentHome', when: [state('screen', 2)] },
  { id: 'showtime', when: [state('beam', 1)] },
  { id: 'gotWrapped', when: [flag('wrapped')], in: 'lot' },
  { id: 'crumbCame', when: [at('crumbOut', 'lot')], in: 'lot' },
  ...KIDS.map((k): Fact => ({ id: caught(k), when: [flag(lectured(k))], in: 'lot' })),
  { id: 'reelBack', when: [flag('gotReel')], in: 'here' },
  { id: 'clerkHappy', when: [flag('clerkFed')], in: 'snackBar' },
  { id: 'usherHappy', when: [flag('raccoonFed')], in: 'behind' },
  { id: 'speakerWorks', when: [state('deadSpeaker', 1)], in: 'lot' },
  { id: 'stallCalm', when: [flag('gotRoll')], in: 'restroom' },
  { id: 'clownDone', when: [flag('clownSpat')], in: 'playground' },
  { id: 'phoneHit', when: [flag('gotQuarter')], in: 'gate' },
  { id: 'bugsCaught', when: [flag('caught')], in: 'here' },
  { id: 'reelLoaded', when: [state('reelOn', 1)], in: 'booth' },
  { id: 'lampLit', when: [state('lamp', 1)], in: 'booth' },
  { id: 'powerUp', when: [state('breakers', 1), state('fuseSocket', 1)], in: 'behind' },
  { id: 'lampDead', when: [state('lamp', 0)], in: 'booth' },
  { id: 'socketEmpty', when: [state('breakers', 1), state('fuseSocket', 0)], in: 'behind' },
  { id: 'reelGone', when: [state('reelOn', 0)], in: 'booth' },
];

// ---- The first minute ----

const beginning: Piece[] = [
  ...lines('firstLook', 'point', 'gus', [], [
    'Is he with the snack bar?', 'Is this the free gift?', 'Did anybody else order a mummy?', "I had one hot dog. ONE. And now I'm seeing things.", 'Is he staying? We only have three straws.',
  ]),
  ...lines('whereFrom', 'point', 'roxy', [], [
    'He climbed out of reel three! And the whole movie went dark!', "That's the STAR! He climbed right out of reel three! It's gone dark without him!",
    'Eleven times I have seen reel three. He has never climbed OUT of it before!', 'He walked out of his own movie. In reel three! Now there is no movie!',
  ]),
  ...lines('thePlan', 'point', 'dee', [], [
    'Then we fix the movie, fix the mummy and put him back.', 'So: get the movie running, patch him up, put him back in. Easy.',
    "Movie's broken. Mummy's broken. We fix both, and one goes inside the other.", 'Right. Fix the projector. Fix him. Then send him home.',
  ]),
];

// ---- The mummy ----

const mummy: Piece[] = [
  ...kids('seeMummy', 'opener', [], ['Oh, this is reel three!', "It's really him.", 'I know that walk.'], ['Whoa.', 'Hey, big guy.', 'Okay. Not a snack.'], ['Hm.', 'Okay, no.', "Let's have a look at you."]),
  ...kids('seeMummy', 'opener', [knows('sawRuin')], 'He does not know yet.', "Don't tell him what happened.", 'Act normal.'),
  ...kids('seeMummy', 'point', [],
    ["He's coming undone, and he knows it.", 'That mummy keeps tucking itself in.', "There's more of him on the ground than there was."],
    ["He's leaving bits of himself everywhere.", "He's unrolling like a bad burrito.", "There's a trail of him back to the screen."],
    ["That's a man in need of a roll of something.", 'The whole wrapping is shot. He needs a new one.', 'One loose end, and he keeps stepping on it.']),
  ...kids('seeMummy', 'kicker', [], ['The sequel fixes this with staples.', 'He does all his own stunts.', "I'd still give him an award."],
    ['Dibs on not cleaning that up.', "I'm still going to finish my popcorn.", 'I feel like I should offer him a napkin.'],
    ['I respect it, but no.', 'I have a clamp for that. Not with me.', "I've seen worse come in on a tow truck."]),
  ...kids('seeMummy', 'kicker', [state('beam', 0)], 'And his movie is off. No wonder he looks lost.', 'I bet he misses his movie.', "His picture's out, too. That's two repairs."),
  ...kids('seeMummy', 'kicker', [state('beam', 1)], "He can see his own film from here. He's not enjoying it.", "At least his movie's back on.", "The picture's running. It's only him that's broken now."),
];

// ---- Kids and each other ----

const eachOther: Piece[] = [
  // The first look is an introduction.
  ...KIDS.flatMap((k, i) => kids('sizeUp', 'point', [{ you: k, is: true }], ...same([
    '{roxy}, in {roxy.wearing}. Has seen this movie eleven times, and will tell you.',
    '{gus}, in {gus.wearing}. Came for the food. Vending machines know that face.',
    '{dee}, in {dee.wearing}. Fixes cars. Fixed ours, and it was running.',
  ][i])).filter((p) => p.by !== k)),
  ...kids('sizeUp', 'point', [],
    ['{you}! Report!', "It's {you}, still in {you.wearing}.", '{you}! Any plot developments?'],
    ['Hey, {you}. Got any food?', "It's {you}. I'd know {you.wearing} anywhere.", '{you}! What did I miss?'],
    ['{you}. Still in one piece. Good.', '{you}, in {you.wearing}. Practical? No. Brave? Yes.', "How's it going, {you}?"]),
  ...kids('sizeUp', 'point', [], 'You there! Report!', 'Hey. What did I miss?', 'How is it going?'),
  ...kids('sizeUp', 'point', [warm], ['My favorite co-star. Any news?'], ['My best friend, {you}. Any news? Any fries?'], ["{you}. If I had a spare wrench, I'd lend it to you."]),
  ...kids('sizeUp', 'point', [cool], ["Oh. It's {you}. We're not speaking. What's new?"], ["{you}. I'm still mad. ...So what's happening?"], ["{you}. I haven't forgotten. Anything to report?"]),

  // What a kid says back. News comes first, whatever they feel.
  ...kids('chat', 'opener', [], ['Finally, an audience.', 'Oh good, you.'], ['Mmf. Hang on. Swallowing.', 'Oh, hey.'], ['Listen.', 'One thing.']),
  ...kids('chat', 'opener', [warm], 'For you? Anything.', 'I saved you one. Then I ate it. But I SAVED it.', 'Good, somebody sensible.'),
  ...kids('chat', 'opener', [cool], "Oh, so NOW we're talking.", "I'm only telling you because I'm nice.", "I'm still annoyed. But."),
  ...news('reelBack', [], 'We have reel three! I nearly kissed the can.', "We got the movie wheel. Number three. It's the good one.", 'We have reel three. It goes on the projector.'),
  ...news('clerkHappy', [], 'The snack clerk smiled! I think it was a smile. There were teeth.', "We gave the clerk a perfectly good snack. I'm trying not to think about it.", "The clerk's sorted out. Fair trade."),
  ...news('usherHappy', [], 'We did business with a raccoon. He was very professional.', "The raccoon's asleep. He ate the lot. I've never been so proud.", 'The raccoon took the trade. Better manners than most customers.'),
  ...news('stallCalm', [], 'I told the man in the stall how it ends. He wept. I have that effect.', "That guy in the stall? He's fine now. {roxy} spoiled the movie for him.", "The stall situation is resolved. That's all I will say about it."),
  ...news('clownDone', [], "The clown slide is a broken clown. I'm not proud of us. I'm a little proud.", 'We made a slide cry. It started it.', 'Somebody insulted a slide until it gave us something. Strange night.'),
  ...news('phoneHit', [], "{gus} hit a pay phone, and it paid. I'm rethinking my whole life.", "I got the pay phone to cough it up. It's all in the hip.", "{gus} hit the phone. It's not how I'd do it, but it worked."),
  ...news('bugsCaught', [], "We have hired some fireflies. They work for free. It's show business.", "We've got a jar of bugs, and nobody's allowed to eat them. I asked.", 'We have fireflies in a jar. Brightest thing on the lot.'),
  ...news('reelLoaded', [], "Reel three is on the projector. I threaded it myself, or somebody did. It's beautiful.", 'The movie wheel is on the movie machine. Science!', 'The reel is loaded. One less thing.'),
  ...news('lampLit', [state('beam', 0)], 'The projector has a light in it now. A star needs a light.', "There's a light in the projector. I didn't touch it. Much.", 'The lamp up in the booth is good to go.'),
  ...news('powerUp', [state('beam', 0)], 'The booth has power. I have been behind the screen, like a professional.', "The breaker box is humming. I think that's good. Is that good?", 'The breaker for the booth is fine. I checked it myself.'),
  ...news('gotWrapped', [], 'Our star is out of wardrobe. He looks magnificent.', "The big guy's all wrapped up. Like a present, but he yells.", "Mummy's wrapped. It'll hold."),
  ...news('lampDead', [state('lamp', 0)], 'The projector bulb is dead. We need something bright. Something with star quality.', "The movie machine's got no light in it. We need a bright thing.", 'The projector lamp is burnt out. Anything bright enough would do.'),
  ...news('socketEmpty', [state('fuseSocket', 0)], "There's a hole in the breaker box behind the screen, marked B. It looks hungry.", "There's a box behind the screen with a doodad missing. {dee} would know.", 'Behind the screen, the booth is missing its fuse. No fuse, no movie.'),
  ...news('reelGone', [state('reelOn', 0), flag('gotReel', false)], "Reel three is missing from the booth. The GOOD one. I'm trying to stay calm.", "One of the movie wheels is gone. There's a gap. It's sad.", "No reel three in the booth. Somebody's got it."),
  ...news('sawRuin', [], "Something has gone wrong. Properly wrong. I'd rather not say it out loud.", "Don't be mad. Something got wasted. We might have needed it.", "We've lost something we needed. I've been doing the sums, and they don't work."),
  ...news('sawSeven', [flag('sevenRunning')], "There's a reel running up in the booth that's NOT a movie. Somebody turn it off!", "The movie machine is on, and it's not a movie, and I don't LIKE it.", "Something's running in the booth with no bulb and no power. Go and pull that lever. Now."),

  // Being stuck with Mr. Crumb, and having been.
  ...KIDS.flatMap((k, i) => lines('chat', 'point', k, [flag(lectured(k)), at('crumbOut', 'lot')], [
    ["Help. He's doing VOICES.", "He has a slide show. He's describing the slides."],
    ["He won't stop. I said sorry nine times. He's counting.", 'Bring me a snack. Throw it. I will catch it.'],
    ["He's explaining gravel to me. I KNOW gravel.", "Go. Do the thing. I'll keep him talking. I can't NOT."],
  ][i])),
  ...KIDS.flatMap((k, i) => lines('chat', 'point', k, [knows(caught(k)), flag(lectured(k), false)], [
    'Do you know how long he talked? I know the NAME of his first gate now.',
    "I got yelled at for a whole reel, and I'd do it again. The horn is GREAT.",
    "He told me all about his sign. Honestly, the mounting isn't bad.",
  ][i])),

  // What's going on with everybody.
  ...kids('chat', 'point', [knows('sawRuin')], ["It's gone very quiet, hasn't it? Movies do that before something happens.", 'Stay close, would you? Not for me. For the scene.'],
    ["I'm not even hungry. That has NEVER happened.", "Can we go home? ...Why isn't anybody saying yes?"],
    ['I keep counting cars. I keep getting fewer.', "I can fix most things. I don't think I can fix this one."]),
  ...kids('chat', 'point', [flag('sevenRunning')], 'Do you hear humming? Tell me you hear humming.', 'My fillings are buzzing.', 'That hum is getting lower. Things that hum lower are about to go.'),
  ...kids('chat', 'point', [state('screen', 2)], ["He's up there, sulking in black and white. Somebody should go in.", 'I have waited eleven viewings for a chance to walk into that screen.'],
    ["He's back in the movie and he's STILL complaining.", 'Do you think the food in there is black and white?'],
    ['Walk in through the screen, run it backward to get out. In theory.', "He's home, but he won't settle. We owe him something."]),
  ...kids('chat', 'point', [state('screen', 2), flag('settled')], "He's asleep! Up there, on the screen! Now roll it backward and get our friend out!", "The big guy's in bed. Somebody has to un-movie our friend.", "Lid's shut. Now somebody has to run that projector backward."),
  ...kids('chat', 'point', [state('beam', 1), flag('wrapped', false)], "The movie's back, and it's missing its lead. We need him wrapped.", "The movie is on! Nobody is in it. It's mostly sand.", "Picture's fine. He isn't. Find him something to wear."),
  ...kids('chat', 'point', [flag('wrapped'), state('beam', 0)], 'We have a star and no screen. So close.', "He's all dressed up with no movie to go to.", "He's fixed. Now the projector."),
  ...kids('chat', 'point', [warm], ['When they make a movie of tonight, you can play yourself.', "You're the best thing in this picture, {you}."],
    ['If we get out of this, half my fries are yours. HALF.', "You're all right, {you}. You always were."],
    ["You're good at this. Don't let it go to your head.", 'If I had to be stuck at a haunted drive-in, {you}, you would make the list.']),
  ...kids('chat', 'point', [cool], ["I'm giving you the silent treatment. Starting after this sentence.", 'In my review of tonight, you get one star, {you}.'],
    ["I'm eating with somebody else tonight, {you}.", 'You were mean to me, and I was VERY brave about it.'],
    ["Fine. I'm fine. Everything is fine.", "I'd fix the car without you, {you}, but you'd get lost."]),
  ...kids('chat', 'point', [],
    ["In the movie, this is where somebody says it's too quiet.", "I'd have given that mummy a better entrance.", "I've seen it eleven times. This is the first time it's seen me.", "Did you know the sequel has no mummy in it? It's mostly a boat.", "I'm taking mental notes. For the director."],
    ["I've been thinking about nachos. That's all. That's the thought.", 'I bet that popcorn knows my name.', "I'm not scared. I'm just standing near everybody.", "What's a mummy even eat? ...No reason.", 'I found a fry in my pocket. This night is turning around.'],
    ["This whole place runs on tape and hope. I've seen the tape.", "Everything here can be fixed. It's just nobody ever did.", "I'd like ten minutes with that popcorn machine and no witnesses.", "There's a noise in the third speaker from the left. It bothers me.", "If it's stuck, try the other verb. That's what my uncle says about bolts."]),

  // Heckling a friend, which they remember.
  ...kids('jab', 'point', [],
    ['Try to keep up!', 'Who wrote your lines?', 'You came to a monster movie in {you.wearing}!', "You're blocking my light!"],
    ["I'm not sharing!", 'You eat pizza with a FORK!', 'Hey, {you}! Whose idea was {you.wearing}?', "You'd be last in a one-person buffet line!"],
    ["Don't touch anything!", 'You hold a hammer like a sandwich!', 'Who lent you {you.wearing}?', 'You put the batteries in backward!']),
  ...kids('jab', 'point', [], 'Down in front! Yes, you!', 'Boo! With my mouth full!', 'I have met smarter lug nuts!'),
  ...kids('comeback', 'point', [], ['Everybody is a critic.', "I've had worse reviews.", 'That line needed another draft.'], ['Rude. I was going to share. I was not, but still.', 'Say that to my face. After I finish chewing.', 'Ouch. Right in the snacks.'],
    ['Noted.', "That's loose. I'd tighten it.", 'You had all night, and you went with that?']),
  ...kids('comeback', 'point', [warm], "From you, darling, that's a compliment.", 'Ha! Good one. Want a chip?', 'Ha. Okay. That one was all right.'),
  ...kids('comeback', 'point', [cool], ['That one was not funny, {you}.', "I'm writing you out of the sequel."], ["Okay, now I'm actually sad.", "You're off the fry list, {you}."], ["You're one joke away from walking home, {you}.", "I'm going to remember that the next time your bike breaks."]),
  ...kids('comeback', 'point', [knows('sawRuin')], 'Not now. Can you not feel that?', "Don't. Not tonight. Something's wrong.", 'Save it. Look at the cars. Look how many are gone.'),
  ...KIDS.flatMap((k, i) => lines('comeback', 'point', k, [flag(lectured(k)), at('crumbOut', 'lot')], ["I'm being lectured AND heckled. It's a double feature.", "I'm already in trouble! Take a number!", 'Get in line. He was here first.'][i])),
];

// ---- Walking in ----

const rooms: Piece[] = [
  ...kids('arrive', 'point', [here('gate')], 'The front gate. Every great picture starts with somebody refusing to give a refund.', 'Smells like gravel out here. Not the good kind.', 'Half those marquee bulbs are only loose. It hurts to look at.'),
  ...kids('arrive', 'point', [here('snackBar')], ['Smells like butter and regret. The classics.', 'The lobby. Every theater has one. Few have this carpet.'], ["I'm home.", "Everybody be cool. We're in the presence of nachos."], ['That popcorn machine is making a noise machines should not make.', 'Four violations, and I only just walked in.']),
  ...kids('arrive', 'point', [here('restroom')], 'I have seen this room in a movie. Nobody walked out of it.', "I'm going to breathe through my mouth. No. That's worse.", 'Somebody plumbed this place on a dare.'),
  ...kids('arrive', 'point', [here('playground')], ['A clown and an empty swing. Whoever built this had seen one movie too many.', 'Nothing good has ever happened on a set like this.'], ["Is that clown LOOKING at me? I didn't even do anything.", 'No snack stand. What kind of a playground is this?'], ['Those swings are held up by rust and good luck.', "That clown's welds were done by somebody in a hurry."]),
  ...kids('arrive', 'point', [here('playground'), state('darkness', 1)], "It's so dark. And so many little lights. Oh, it's GOOD.", "It's really dark. Clown? Are you still over there?", 'With the floodlight off you can see what this place is really like. Leave it off.'),
  ...kids('arrive', 'point', [here('behind')], ['Backstage. This is where they keep the magic. It smells like wet cardboard.', 'So the whole world is plywood from behind. I always suspected.'], ['Something moved in that crate. I respect its privacy.', "It's darker back here. Everybody hold hands. No? Okay."], ["Look at that wiring. No, don't look at that wiring.", 'So this is what holds it up. Two boards and an argument.']),
  ...kids('arrive', 'point', [here('booth'), flag('sevenRunning', false)], 'I have dreamed about this room. In my dream it had been dusted.', "It's hot up here. And there's a sandwich smell with no sandwich.", "She's a 1951. They don't make them like that. They stopped for a reason."),
  ...kids('arrive', 'point', [here('booth'), flag('sevenRunning')], "Oh. That's not a movie. Turn it off. Turn it OFF.", 'I want to leave. I want to leave right now.', "No bulb. No power. It's running anyway. Where's the lever?"),
  ...kids('arrive', 'point', [here('lot'), knows('sawRuin')], 'Were there more cars here before? There were more cars.', 'It got quiet. Nobody is honking. SOMEBODY always honks.', "That's three spaces empty that weren't. I didn't hear anybody drive off."),
  ...kids('arrive', 'point', [here('lot'), state('beam', 1), flag('wrapped', false)], "The picture is on! There's only a hole where the star should be.", 'Look at that! A whole movie of nobody!', 'Good, steady picture. I might cry. I will not, but I might.'),
  ...kids('arrive', 'point', [here('lot'), state('screen', 2)], 'There he is, forty feet tall and still in a mood.', "He's HUGE. And he's pouting. Hugely.", "He's back where he goes. Now it's paperwork."),

  ...kids('greet', 'point', [], ['There you are. You missed your cue.', 'You again! I was in the middle of a monologue.'], ['Hey! Did you bring food?', 'Oh good. I was getting bored of being brave.'], ['Took you long enough.', 'Good timing. I needed somebody to blame.']),
  ...kids('greet', 'point', [warm], "{you}! Now it's a scene.", "{you}! I saved you a spot! I'm standing in it.", 'Good. {you} is here. Now we will get something done.'),
  ...kids('greet', 'point', [cool], 'Oh. {you}. How nice for everybody.', 'I was here first, {you}.', '{you}. Try not to heckle anything load-bearing.'),
  ...KIDS.flatMap((k, i) => lines('greet', 'point', k, [flag(lectured(k)), here('lot'), at('crumbOut', 'lot')], ["Don't make eye contact. He will start over from the beginning.", "Psst. He's still going. He took a BREATH, and I thought it was over.", "Keep walking. Look busy. I'm up to the part about the gravel."][i])),
  ...kids('greet', 'point', [here('snackBar')], "Welcome to the lobby. I wouldn't touch that.", 'Welcome to my office.', "Don't lean on the counter. It leans back."),
  ...kids('greet', 'point', [here('restroom')], 'Of all the places to run into you.', "This isn't what it looks like. What does it look like?", 'We have got to stop meeting like this. In here, I mean.'),
  ...kids('greet', 'point', [here('playground')], "Don't look at the clown. It takes it as encouragement.", "It's just me and the clown over here. I don't like the odds.", 'Stay off those swings.'),
  ...kids('greet', 'point', [here('behind')], 'Quiet on the set.', "Shh. There's somebody in the crate. We've been getting along.", "Watch the wires. That one's live. That one, too."),
  ...kids('greet', 'point', [here('booth')], 'Best seat in the house. Come and look.', "You can see everybody's popcorn from up here.", "Don't touch anything until I've looked at it."),
  ...kids('greet', 'point', [knows('sawRuin')], 'You came back. I was starting to think you had... never mind.', "Don't go off alone again. Okay? Okay.", "Good. That's one of us accounted for."),
  // Everybody in one place.
  ...KIDS.flatMap((k, i) => lines('greet', 'point', k, [...KIDS.filter((o) => o !== k).map((o) => together(o)), here('lot', false)], ['The whole cast in one shot. Somebody should be filming this.', "All three of us! That's enough for a pizza!", 'Good, everybody is here. So who is doing the work?'][i])),
];

// ---- A friend who saw that ----

const witnesses: Piece[] = [
  ...aside('sawSeven', 'Why is it running? Nobody turned it on. WHY IS IT RUNNING?', 'Turn it off. Please turn it off. I will be good.', "It's not plugged in. {you}, it's NOT PLUGGED IN."),
  ...aside('sawRuin', ['Oh, {you}. I think that was important.', 'And there goes the third act.'], ['Was that... did we need that?', "Uh-oh. That's my uh-oh stomach. It's never wrong."], ['...We needed that.', "Nobody panic. I'm going to stand here and panic for all of us."]),
  ...aside('wentHome', "He's back in the picture. He's still arguing with it.", 'He walked right into the movie. Can WE do that?', 'Straight in through the screen. I have so many questions, and all of them are about wiring.'),
  ...aside('showtime', "And we have a PICTURE! I'm not crying. It's the dust.", 'Movie! MOVIE! We have a movie!', 'Listen to that. Twenty-four frames a second, smooth as butter.'),
  ...aside('gotWrapped', ['He looks better than he did in the premiere.', 'Costume department, take a bow.'], ['He looks like leftovers. GOOD leftovers.', 'Can he sit down in that? Can he do stairs?'], ["Nice tight seams. That's good work, {you}.", "That'll hold him. I'd still keep him away from doorknobs."]),
  ...aside('crumbCame', "Brave, {you}. Stupid, but brave. We'll take it from here.", 'They got {you}! ...So is nobody going to finish those fries?', "He's out of his booth. Good thinking, {you}. Now keep him busy."),
  ...aside('reelBack', "Reel three! Give it air! Don't give it LIGHT!", 'You got the movie wheel! Are you allowed to have that?', "That's the one. Keep the lid on until we're in the booth."),
  ...aside('clerkHappy', 'I have never seen that clerk have a feeling before.', "That was supposed to be MY snack. It's fine. I'm being very mature.", 'Good trade. We came out ahead.'),
  ...aside('usherHappy', 'That raccoon should have an agent.', "Look at him go. That's how you EAT.", 'He gave you change. The raccoon gave you CHANGE.'),
  ...aside('speakerWorks', "Sound! It's half the picture, you know.", "Now I want a mattress. That's a good ad.", 'Paper and a magnet. I love a simple machine.'),
  ...aside('stallCalm', "And that's the power of cinema.", "He sounds better. I'm still not going in there after him.", 'Never spoken to anybody through a door for that long. Good job.'),
  ...aside('clownDone', "You broke the clown. I didn't know that you could break a clown.", 'It coughed that UP? You can hold it.', "Something in that slide's loose. More than usual."),
  ...aside('phoneHit', 'Percussive maintenance. A lost art.', 'Did you see that? Right in the coin return!', "I'd have used a screwdriver. But fine."),
  ...aside('bugsCaught', 'A cast of thousands! In a jar!', 'Hi, guys. HI, guys. They like me.', 'About forty watts of bug. That should do it.'),
  ...aside('reelLoaded', 'Careful with the sprockets. CAREFUL with the sprockets.', 'It looks like spaghetti, and I mean that nicely.', "That's threaded right. Good tension."),
  ...aside('lampLit', "Lights! That's the first word of the best sentence there is.", 'Ow. My eyes. It works!', "Nice and bright. Don't stare at it. You're staring at it."),
  ...aside('powerUp', "Listen to it hum. That's the sound of a budget.", 'It hummed at me. Do I hum back?', "There's our thirty amps."),
];

// ---- Somebody is missing ----

/** The same line from either of the friends who are left. */
const without = (talk: string, part: string, when: (gone: Kid) => TalkCond[], roxy: (gone: string) => Lines, gus: (gone: string) => Lines, dee: (gone: string) => Lines): Piece[] =>
  KIDS.flatMap((gone) => KIDS.flatMap((k, i) => (k === gone ? [] : lines(talk, part, k, when(gone), [roxy, gus, dee][i](`{${gone}}`)))));
const missing: Piece[] = [
  ...without('aside', 'point', (k) => [{ news: missed(k) }],
    (k) => `Where's ${k}? This is the part where somebody says "very funny" and it isn't.`, (k) => `${k}? ...${k}? I don't like this. I don't like this at ALL.`, () => `That's two of us. Count again. ...That's two of us.`),
  ...without('chat', 'point', (k) => [knows(missed(k)), flag(lost(k))],
    (k) => [`They always go one at a time, {you}. I've seen it eleven times. Don't go anywhere without telling me.`, `${k} would have loved this part.`, `In the movie, ${k} comes back in the last reel. They always come back in the last reel.`],
    (k) => [`I saved ${k} half a hot dog. HALF. I'm not going to eat it.`, `What do we say to ${k}'s mom?`, `I keep hearing ${k}. Not close. Do you hear that?`],
    (k) => [`Nobody just goes, {you}. ${k} is somewhere. Things are always somewhere.`, `We finish this, we find ${k}, we go home. In that order.`, `I went back and looked for ${k}. It wasn't the kind of place you can look in.`]),
  ...without('greet', 'point', (k) => [knows(missed(k)), flag(lost(k))],
    () => "Oh, it's you. It's only you. Good.", () => "You're back! You're BACK! Don't do that!", () => "Two. Good. Let's keep it at two."),
  ...without('arrive', 'point', (k) => [flag(lost(k)), here('lot')],
    (k) => `Three of us got out of that car. I keep saving a spot for ${k}.`, (k) => `${k}'s soda is still on the roof of the car. The ice hasn't melted.`, () => 'I left the car door how it was. In case somebody needs to find it.'),
  ...KIDS.flatMap((k) => [
    ...lines('notice', 'point', 'clerk', [flag(lost(k))], `Weren't there three of you? I'm not asking. I don't get paid to ask.`),
    ...lines('notice', 'point', 'pell', [flag(lost(k))], `Your friend {${k}} was just at my window, dear. Waving. I said, come in out of the dark. No?`),
    ...lines('notice', 'point', 'crumb', [flag(lost(k))], "Three kids came in on one ticket stub. I count two. I'm not giving back the difference."),
  ]),
  ...without('lookBack', 'point', (k) => [flag(lost(k))],
    (k) => `We did it, ${k}. You should have seen it.`, (k) => `I'm not hungry. ...I want to go look for ${k}.`, (k) => `One thing left to fix. We're coming back for ${k}.`),
];

// ---- Grown-ups ----

const grownUps: Piece[] = [
  ...outfits('clerk', {
    purplejacket: "Nice jacket. Butter won't come out of that. Ask me how I know.",
    bowling: 'Did you win? Never mind. Nobody wins in here.',
    coveralls: 'Are you here to fix the popcorn machine? Please say yes.',
    letterman: "What's the letter for? We're out of that, too.",
    tracksuit: "You look fast. The line isn't.",
    overalls: "That's a lot of pockets. Good. We're out of bags.",
    plaid: "You're dressed to chop wood. Our hot dogs are close enough.",
    raincoat: "It isn't raining. ...Do you know something about the ceiling?",
    scout: "If you're selling cookies, I'll trade you this whole counter.",
    marching: "Half a uniform? I do half a job. We'd get along.",
    prom: "You're all dressed up. I should have mopped.",
    hawaiian: "Is that what a vacation looks like? I've heard stories.",
    skeleton: "Wow. How long have you been waiting in line?",
    mascot: "We don't serve dinosaurs. It's not a rule. We're just out of food.",
    karate: "Please don't chop the counter. It's holding me up.",
    hotdog: 'Oh no. One of them got out.',
  }),
  ...outfits('pell', {
    purplejacket: 'What a purple, dear. I could find you in a power cut.',
    bowling: 'A bowling shirt! I once fined a man for a gutter ball.',
    coveralls: 'Coveralls! Finally, somebody dressed for the evening we are having.',
    letterman: 'You got a letter, dear? I only ever got letters from lawyers.',
    tracksuit: "Are you running from something, dear? I won't tell. I'm retired.",
    overalls: 'Overalls. Very sensible. I gave my best verdicts in overalls.',
    plaid: 'Flannel, dear? In June? I admire your commitment.',
    raincoat: 'A raincoat on a clear night. You plan ahead. I like that in a witness.',
    scout: 'A uniform! Good. You can help my car across the parking lot later.',
    marching: 'Half a marching band, dear? I do hope the other half got home.',
    prom: 'What a lovely dress. And sneakers! You will go far, and quickly.',
    hawaiian: 'Your shirt is louder than my speaker, dear.',
    skeleton: 'A skeleton! For a moment I thought it was my old court clerk.',
    mascot: 'Did you lose the head, dear? Try the back seat. That is where I find things.',
    karate: 'Do you break boards, dear? I broke three gavels. It is all in the wrist.',
    hotdog: 'You look delicious, dear. I mean that as a character reference.',
  }),
  ...outfits('crumb', {
    purplejacket: "Purple. In MY line. What's next, GREEN?",
    bowling: 'This is a drive-in, pal, not an ALLEY.',
    coveralls: "If you're here about the wiring, there's NOTHING wrong with the wiring.",
    letterman: "A team jacket? There's no teams here. There's me, and there's everybody else.",
    tracksuit: "NO RUNNING! ...You weren't. But you're dressed for it.",
    overalls: 'What have you got in all those pockets? OUTSIDE SNACKS?',
    plaid: 'No campfires! I see that flannel, and I KNOW what you are thinking.',
    raincoat: "It's not going to rain. I didn't AUTHORIZE rain.",
    scout: "There's no uniform discount. There's no DISCOUNT.",
    marching: "If there's a tuba in that car, the tuba needs a TICKET.",
    prom: 'No proms on my lot. I have seen what those do to a lawn.',
    hawaiian: 'Turn that shirt DOWN. People are trying to watch a movie.',
    skeleton: 'Same price, living or dead. NO exceptions.',
    mascot: "That's one ticket for you, and one for the TAIL.",
    karate: 'You break any boards on my lot, you just BOUGHT some boards.',
    hotdog: 'No outside food! That includes YOU.',
  }),
  ...outfits('mummy', {
    purplejacket: 'That jacket has a LINING. Do you know what I would give for a lining?',
    bowling: 'You have BUTTONS. I have one loose end, and I am standing on it.',
    coveralls: 'One garment, neck to ankle, and it stays ON. How?',
    letterman: 'They gave you a letter? I starred in a whole movie. I got sand.',
    tracksuit: 'Your stripes go down the sides. Mine go around, and around, and off.',
    overalls: 'Straps. Of course. STRAPS.',
    plaid: 'So many little squares, and every one of them still attached.',
    raincoat: 'Waterproof! I met a puddle once. We do not speak of it.',
    scout: 'You must know KNOTS. Please. Tell me that you know knots.',
    marching: 'Half a costume. You see? You UNDERSTAND.',
    prom: 'You look wonderful. One of us should.',
    hawaiian: 'Flowers! I was buried with flowers. Not so many. Not so loud.',
    skeleton: 'Oh, do not wear THAT. That is my worst fear.',
    mascot: 'You have lost your head as well? This is a terrible production.',
    karate: 'A belt! ONE belt, and it holds the whole thing shut!',
    hotdog: 'You are wrapped in a BUN. And it FITS. I could weep.',
  }),
  // What they've noticed about the night. The more particular, the sooner they bring it up.
  ...lines('notice', 'point', 'clerk', [flag('sevenRunning')], "There's light coming through my ceiling. I'm not paid enough to look up."),
  ...lines('notice', 'point', 'clerk', [flag('ruined')], "Is it just me, or did it get quiet? I didn't hear anybody leave."),
  ...lines('notice', 'point', 'clerk', [state('beam', 1)], "The movie's back on. Now people want popcorn. Thanks for that."),
  ...lines('notice', 'point', 'clerk', [at('crumbOut', 'lot')], "The boss is out there yelling at somebody. It's the best break I've had all week."),
  ...lines('notice', 'point', 'clerk', [state('darkness', 1)], "Somebody turned the playground off. I didn't know that was allowed."),
  ...lines('notice', 'point', 'pell', [flag('sevenRunning')], 'There is an awful hum, dear. I would see to that, if I had your knees.'),
  ...lines('notice', 'point', 'pell', [flag('ruined')], 'I have sat in enough courtrooms to know when a thing has been decided, dear.'),
  ...lines('notice', 'point', 'pell', [state('screen', 2)], 'That nice bandaged man is back on the screen. He still looks cross.'),
  ...lines('notice', 'point', 'pell', [state('beam', 1)], 'The picture is back, dear! It is mostly sand. I like sand.'),
  ...lines('notice', 'point', 'pell', [flag('wrapped')], 'You wrapped that poor man up. I would have let you off with a warning for that.'),
  ...KIDS.flatMap((k) => lines('notice', 'point', 'pell', [flag(lectured(k))], `He has been at {${k}} for a while now, dear. I would have called a recess.`)),
  ...lines('notice', 'point', 'crumb', [flag('sevenRunning')], "What's that light over my snack bar? Who's paying for that LIGHT?"),
  ...lines('notice', 'point', 'crumb', [flag('ruined')], "Cars are leaving. Nobody drove past me. How are they LEAVING?"),
  ...lines('notice', 'point', 'crumb', [state('beam', 1)], "The picture's back? I fixed that. Tell everybody I fixed that."),
  ...lines('notice', 'point', 'crumb', [flag('gotReel')], "Something's missing from my shelf. I can FEEL it. Empty your... no. Get out."),
  ...lines('notice', 'point', 'mummy', [flag('ruined')], 'Something has changed. In my line of work, the wind picks up first.'),
  ...lines('notice', 'point', 'mummy', [state('deadSpeaker', 1)], 'That speaker keeps selling mattresses. I have slept on STONE.'),

  ...lines('small', 'point', 'clerk', [], ["Sorry, I just work here.", "I've been on break since March. In spirit.", "The nachos are fine. I didn't say which ones.", "If anybody asks, I'm a cardboard cutout.", "I used to dream. Then they gave me the fryer."]),
  ...lines('small', 'point', 'clerk', [flag('clerkFed')], ["I felt something. I'm gonna need a minute.", "I'm still thinking about that snack. It was the best four minutes of my shift."]),
  ...lines('small', 'point', 'clerk', [state('beam', 1)], "I can hear the movie from in here. It's better that way."),
  ...lines('small', 'point', 'crumb', [], ["It's not broken. It's an intermission. And NO REFUNDS.", "You want your money back? Get in line. There's no line. I ABOLISHED the line.", "I've been running this place for thirty years, and I've enjoyed NONE of them.", "Keep it down! There's people here trying to complain!", "One more crack like that, and I'm charging you for the AIR."]),
  ...lines('small', 'point', 'crumb', [state('beam', 1)], ["The picture's ON. What more do you people WANT?", 'It was never off. That was the QUIET part.']),
  ...lines('small', 'point', 'pell', [], ['What show? I am listening to the ads.', 'I sentenced a man to come here once, dear. He said it was too harsh.', 'I bring my own raisins, dear. I do not trust that popcorn.', 'I come every Friday. I have never once seen the end of anything.']),
  ...lines('small', 'point', 'pell', [state('beam', 1)], 'Now there is a picture AND a speaker. You will spoil me, dear.'),
  ...lines('small', 'point', 'stallMan', [], ['I missed the ending. Again. I am sitting with it.', 'I had a ticket. I had a soda. I should not have had the soda.', 'Tell my car I will be a while.']),
  ...lines('small', 'point', 'stallMan', [flag('gotRoll')], ['His own UNCLE. I just need a minute.', 'It was there all along. He had the same HANDS.']),
];

// ---- Things that don't work ----

const shrugs: Piece[] = [
  ...kids('noPickup', 'point', [], ['It would ruin my {roxy.garment}.', "I'm an artist. I don't carry furniture.", "That's part of the set.", 'In the movie, whoever picks that up goes first.'],
    ["I'm saving my arms for snacks.", 'Too heavy. I only lift with a fork.', "If I can't eat it, I'm not carrying it.", "I'd need both hands, and one is always for food."],
    ['Not without a truck.', "It's bolted down. Badly, but it is.", "I'd need a crane, and somebody to blame.", "It's holding something up. Everything here is holding something up."]),
  ...kids('noUse', 'point', [], ['In the sequel, maybe.', "I can see the twist, but I don't believe it.", 'Those two have no chemistry.', 'That scene would be cut.'],
    ['I tried that once. Never again.', 'That sounds like a recipe. A bad one.', "I'd rather use it with mustard.", "My stomach says no, and it's the brains of this outfit."],
    ['Wrong tool, wrong job.', "It doesn't fit. I could make it fit, but we'd both regret it.", 'That voids two warranties at once.', "I admire the thinking. I don't admire the plan."]),
  ...kids('noOpen', 'point', [], ["That doesn't open. Not twice, anyway.", "Some doors are only painted on. This isn't even a door.", 'I pulled. Nothing. The suspense is over.'],
    ["It won't open. There could be ANYTHING in there. There could be cake.", 'No lid. What a waste of a thing.', "I tried. It's one solid piece of no."],
    ['No hinge, no latch, no point.', "It opens if you break it. We're not there yet.", "That's a wall with ambitions."]),
  ...kids('noGive', 'point', [], ["It doesn't want that. Nobody does.", "I tried a dramatic pause. It still didn't take it.", 'A thoughtful gift for the wrong audience.'],
    ["It doesn't want it. More for us.", 'No hands, no mouth. How does it LIVE?', "It didn't even say thank you. Taking it back."],
    ["That's not how that works. That's not how anything works.", 'It has no use for it. It barely has a use for itself.', 'No takers.']),
  ...kids('boo', 'point', [], ['Boo! ...It takes it well.', 'You call that a performance?', 'I have seen better props in a school play!'],
    ['Boo! And you smell like a parking lot!', 'I bet you taste TERRIBLE!', "You're not even a SNACK!"],
    ['Boo! You were installed WRONG!', 'I have scraped better things than you off a gasket!', "You're not up to code!"]),
];

// ---- The last word ----

const lookingBack: Piece[] = [
  ...kids('lookBack', 'point', [], ['Twelve times now. Best ending yet.', "I'd like to thank the raccoon, the clown and the academy.", 'They should put that ending on the poster.'],
    ["I'm going to need another hot dog.", 'So the snack bar is still open, right?', "We did all that, and I only ate... I'm not going to say how much I ate."],
    ['{light.thanks}', "I'm leaving my phone number for that projector.", 'Fixed. All of it. I should send Mr. Crumb a bill.']),
  ...KIDS.flatMap((k, i) => lines('lookBack', 'point', k, [knows(caught(k))], ['I got a mummy home AND a lecture on signs. Twelve times, and never a night like it.', 'And I got yelled at by a professional! Best Friday ever!', 'And I know more about gravel than anybody should. Worth it.'][i])),
  ...kids('lookBack', 'point', [knows('clerkHappy')], 'Even the snack clerk smiled. THAT is the miracle ending.', "We gave away a perfectly good snack tonight. THAT was the scary part.", "And the clerk smiled. I wouldn't have believed that part."),
  ...kids('lookBack', 'point', [knows('usherHappy')], 'And the raccoon was the usher all along. I never saw it coming.', 'The raccoon and me are going to stay in touch.', 'We should hire that raccoon.'),
  ...kids('lookBack', 'point', [knows('clownDone')], "I made a clown slide cry, and I'd do it again.", 'We should go and say sorry to that clown.', "And I'm coming back with a welder for that clown."),
];

export const dialog: Dialog = {
  talks, facts, aside: 'aside',
  pieces: [...beginning, ...mummy, ...eachOther, ...rooms, ...witnesses, ...missing, ...grownUps, ...shrugs, ...lookingBack],
};
