/**
 * What people say that depends on the night: who is there, what they've seen, what they're wearing and how they're getting along.
 *
 * Every line is a piece on its own, and any opener has to make sense before any point. Clues that a night can't be won without don't belong
 * here: those are in the rules, where they're said every time. Lines are in the order badge, tape, dare.
 */
import type { Dialog } from '../../../generator/catalog.ts';
import type { Fact, Piece, Talk } from '../../../format/types.ts';
import { always, cool, here, knows, once, outfits, together, warm, writer } from '../../dialog.ts';
import { KIDS, type Kid, at, flag, lost, state } from '../script.ts';

const { lines, missed, kids, news, recalling, aside, without } = writer(KIDS);
export { news, recalling };
const same = (line: string): [string, string, string] => [line, line, line];

const talks: Talk[] = [
  // The first minute of the night.
  always('firstLook'), always('whereFrom'), always('thePlan'),
  // Kids and each other. `chat` is what they say when looked at, and `comeback` when shoved.
  always('sizeUp'), always('chat', 'opener'), always('jab'), always('comeback'),
  // Walking in somewhere, and whoever was there already.
  once('arrive', 'point'), once('greet', 'point'),
  // A friend who saw that.
  once('aside', 'point'),
  // Grown-ups: something they noticed, and what they say when nobody needs anything from them.
  once('notice', 'point'), always('small'),
  // Things that don't work.
  always('noPickup'), always('noUse'), always('noOpen'), always('noGive'), always('noPush'), always('noFix'),
  // The last word.
  always('lookBack'),
];

const held = (k: Kid) => `held${k[0].toUpperCase()}${k.slice(1)}`;
const keptFor = (k: Kid) => `kept${k[0].toUpperCase()}${k.slice(1)}`;

/** The first one on this list that somebody has only just found out is the one they talk about. */
const facts: Fact[] = [
  ...KIDS.map((k): Fact => ({ id: missed(k), when: [flag(lost(k))] })),
  { id: 'sawFurnace', when: [flag('furnaceLit')], in: 'here' },
  { id: 'sawRuin', when: [flag('ruined')], in: 'here' },
  { id: 'gotOut', when: [flag('palFree')], in: 'cellar' },
  { id: 'shutItUp', when: [flag('bossMuted')], in: 'cellar' },
  { id: 'sheCame', when: [at('aunt', 'porch')], in: 'porch' },
  ...KIDS.map((k): Fact => ({ id: held(k), when: [flag(keptFor(k))], in: 'porch' })),
  { id: 'hookEmpty', when: [flag('gotHook')], in: 'here' },
  { id: 'lineUp', when: [state('phone', 1)], in: 'hall' },
  { id: 'lightUp', when: [state('gloom', 2)], in: 'cellar' },
  { id: 'wickHappy', when: [flag('wickPaid')], in: 'wickRoom' },
  { id: 'lodgerHappy', when: [flag('lodgerPaid')], in: 'hall' },
  { id: 'uncleDown', when: [flag('uncleAsleep')], in: 'study' },
  { id: 'slyHidden', when: [flag('slyPaid')], in: 'yard' },
  { id: 'frameLevel', when: [flag('frameDone')], in: 'landing' },
  { id: 'tankEmpty', when: [flag('tankDone')], in: 'dining' },
  { id: 'closetTalked', when: [flag('closetOpen')], in: 'landing' },
  { id: 'cellarWide', when: [flag('cellarOpen')], in: 'hall' },
  { id: 'phoneDead', when: [state('phone', 0)], in: 'hall' },
  { id: 'pitchDark', when: [state('gloom', 1)], in: 'cellar' },
  { id: 'doorStuck', when: [state('guestDoor', 1), state('gloom', 2)], in: 'cellar' },
];

// ---- The first minute ----

const beginning: Piece[] = [
  ...lines('firstLook', 'point', 'dare', [], [
    "It's PERFECT! Look at it! It's got a creaky gate and EVERYTHING!", 'I dare us to go in! I double dare us! I already dared us!', "Is that a TOWER? It's got a TOWER! We should have come here YEARS ago!",
    "Whoever lives here OWNS A BAT. I'd bet my shoes.", 'Everybody at school says nobody ever comes out! Let\'s go IN!',
  ]),
  ...lines('whereFrom', 'point', 'tape', [], [
    'Shh. I got it on tape. {pal}\'s voice, coming up through the ground. "Is it still Tuesday?"', "Listen. Under the wind. That's {pal}. That's coming from the CELLAR.",
    'Hear that? One long note. The whole house hums it. And {pal} is humming along.', "My tape's been running since the gate. {pal} is in there. Somewhere low.",
  ]),
  ...lines('thePlan', 'point', 'badge', [], [
    "We find {pal}, we find a phone, we're home by breakfast. I made a list.", 'Right. In, down, {pal}, phone, home. Nobody touch anything with a sign on it.',
    'Rule one: stay together. Rule two: read the signs. Rule three: find {pal}. ...{dare}, come BACK.', 'I have a badge in rescuing. It was a cat. The idea is the same.',
  ]),
];

// ---- Kids and each other ----

const eachOther: Piece[] = [
  // The first look is an introduction.
  ...KIDS.flatMap((k, i) => kids('sizeUp', 'point', [{ you: k, is: true }], ...same([
    '{badge}, in {badge.wearing}. Has a merit badge in everything, and one in counting them.',
    '{tape}, in {tape.wearing}. Tapes every sound there is. Says very little. It would be on the tape.',
    '{dare}, in {dare.wearing}. Has never once turned down a dare. We have tried to run out.',
  ][i])).filter((p) => p.by !== k)),
  ...kids('sizeUp', 'point', [],
    ['{you}! Buddy check!', "{you}, in {you.wearing}. Not regulation, but it'll do.", 'All present, {you}?'],
    ["{you}. I'd know those footsteps anywhere.", "It's {you}. Say something. Not that. Something else.", '{you}, in {you.wearing}. It rustles. I like it.'],
    ['{you}! What did you find? Was it GROSS?', 'Hey, {you}! I bet you {you.wearing} that I can lick that wall!', "{you}! You're still ALIVE!"]),
  ...kids('sizeUp', 'point', [], 'Report, please.', 'Shh. What was that? Oh. It was you.', 'Did you see that? You MISSED it!'),
  ...kids('sizeUp', 'point', [warm], ['If there was a badge for {you}, I would sew it on.'], ['I have a whole tape of just {you} laughing. It is a good tape.'], ["{you}! You're my favorite person to be CHASED with!"]),
  ...kids('sizeUp', 'point', [cool], ["{you}. I'm still filling out the form about earlier."], ["{you}. I have it on tape, you know. What you did."], ["{you}! I'm MAD at you! ...What did you find, though?"]),

  // What a kid says back. News comes first, whatever they feel.
  ...kids('chat', 'opener', [], ['Two things.', 'For the record.'], ['Shh. Okay.', 'Hang on. Side B. Go.'], ['Okay okay okay.', 'You will NOT believe this.']),
  ...kids('chat', 'opener', [warm], 'I was hoping you would ask.', "For you, I'll turn the tape off.", "You'll LOVE this one."),
  ...kids('chat', 'opener', [cool], "I'm only telling you because it's the rules.", "I'm still not talking to you. This is a recording.", "I'm not talking to you! But LISTEN!"),
  ...news('gotOut', [flag('palUp', false)], "{pal} is out of the guest room, and won't walk past that thing. We need to shut it up.", "{pal}'s out. Every time it says 'sit', {pal} sits. I taped it four times.", '{pal} is FREE! Sort of! That thing in the cellar keeps saying SIT!'),
  ...news('shutItUp', [], "No more orders. I'd forgotten what it's like to have only my own rules.", 'Hear that? ...Exactly. Nothing. I taped a whole minute of it.', 'We shut it UP! We shut it up FOREVER! I want to do it AGAIN!'),
  ...news('hookEmpty', [], "We got it off Aunt Verity's hook. I left an apology. In my head.", "We've got what was on the hook. It went 'ting.'", "We ROBBED an AUNT! She didn't even NOTICE!"),
  ...news('lineUp', [], 'The telephone works. I would like that on my record.', "The phone's got a dial tone. It's an F and an A. I nearly cried.", "The PHONE works! Who should we call? Can we call the MOON?"),
  ...news('lightUp', [], "There's a light in the cellar now. I can't say it helps with the mood.", "It's lit down there. It looks worse than it sounded.", "You can SEE in the cellar now! And it can see YOU!"),
  ...news('wickHappy', [], "Cousin Wick has a new bell. It's stolen goods, probably, but it was a fair trade.", "Wick rang it nine times. I've got all nine. Number six is the best.", "Cousin Wick cried! Over a BELL! I love it here!"),
  ...news('lodgerHappy', [], "The Lodger is asleep. I've never seen a slot look so peaceful.", "The Lodger's asleep. Walk on your toes. No, your OTHER toes.", 'We fixed the cupboard person! They SHUT the SLOT!'),
  ...news('uncleDown', [], 'Uncle Orrin is asleep at last. Thirty years late, but we got him there.', "Uncle Orrin snores in three-four. It's almost a waltz.", 'We knocked Uncle Orrin right OUT! Nicely! With a nice thing!'),
  ...news('slyHidden', [], 'We gave a worm a disguise. Nobody is to tell Sly it does not work.', "Sly's got a disguise. Now it's just somebody breathing in a sandbox. MUCH less strange.", "I can't find SLY! Sly's too GOOD! ...I'm kidding. Don't tell Sly!"),
  ...news('frameLevel', [], 'That portrait is level. You have no idea how much better I feel.', "{badge} got the painting straight. She stopped creaking. She started complaining, but quieter.", "{badge} fixed the painting lady! She said 'adequate'! I think that's GOOD!"),
  ...news('tankEmpty', [], '{dare} put an entire arm in a fish tank. I looked away. I heard it, though.', "{dare} got bitten by the fish. The fish sounded surprised.", 'I stuck my arm in the FISH TANK! He BIT me! Look! LOOK!'),
  ...news('closetTalked', [], '{tape} talked a closet open. There is no badge for that. There should be.', "I played the closet some Aunt Verity. It opened right up. It's all in the vowels.", '{tape} fooled a CLOSET! With a TAPE!'),
  ...news('cellarWide', [state('gloom', 1)], 'The cellar is open. Nobody goes down there alone. That is rule eleven, and for once I agree.', "The cellar's open. It breathes out every eleven seconds.", "The CELLAR'S open! It's PITCH BLACK! It's the best thing in the HOUSE!"),
  ...news('phoneDead', [state('phone', 0)], "The telephone in the hall has no cord. We need something long, to carry a voice.", "That phone's dead. No cord. Something long and metal would do. Wire carries sound.", "Somebody CUT the phone cord! We need a new one! Anything long and STRINGY!"),
  ...news('pitchDark', [state('gloom', 1)], 'We need a light for that cellar. There is a hook in the ceiling for one.', "It's too dark in the cellar. Two things are breathing. One of them is {pal}.", "I walked into the cellar and I couldn't see my own HAND! We need a LIGHT!"),
  ...news('doorStuck', [state('guestDoor', 1)], "{pal} is behind a stuck door. The hinges are all rust. We need something slippery.", "The guest room door squeals like a train. It wants oil. Or anything, really, that's slippery.", "The door on {pal}'s room is STUCK! I kicked it! We need something SLIPPERY!"),
  ...news('sawRuin', [], "Something got wasted. I've gone through my list twice. We needed that.", "Something's wrong. The house is humming a different note. It sounds pleased.", "I think we BROKE it. The night. I think we broke the night."),
  ...news('sawFurnace', [flag('furnaceLit')], 'Somebody lit the furnace. The sign says LEAVE IT OUT. THREE TIMES. Turn it OFF.', "The furnace is on. That hum isn't in the pipes, it's in my TEETH. Turn it off.", "The furnace is ON, and I don't LIKE it, and I like EVERYTHING! Turn it OFF!"),

  // Being stuck with Aunt Verity, and having been.
  ...KIDS.flatMap((k, i) => lines('chat', 'point', k, [flag(keptFor(k)), at('aunt', 'porch')], [
    ["I can't leave. It would be RUDE. Go. Go to the kitchen.", "She's explaining the drains. I'm taking notes. I can't help it."],
    ["I've run out of tape. She has not run out of house.", "She breathes in through the commas. There's never a gap."],
    ["She's telling me about CURTAINS. Send HELP.", "I dared myself to listen to the whole thing. I'm LOSING."],
  ][i])),
  ...KIDS.flatMap((k, i) => lines('chat', 'point', k, [knows(held(k)), flag(keptFor(k), false)], [
    'I know every curtain in that house by name now.', "I've got forty minutes of Aunt Verity on drains. It's strangely soothing.", 'I heard a whole speech about GUTTERS! That was the scariest thing so FAR!',
  ][i])),

  // What's going on with everybody.
  ...kids('chat', 'point', [knows('sawRuin')], ["I don't have a badge for this.", 'Stay where I can count you. Please.'],
    ["I played the tape back. There's an extra voice on it. It's saying our names.", "Do you hear a gong? I hear a gong."],
    ["I dare somebody to say it's going to be okay. ...Anybody?", "I don't want to play anymore."]),
  ...kids('chat', 'point', [flag('furnaceLit')], 'The wallpaper is warm. Wallpaper should not be warm.', "That note's getting lower. Things that get lower are about to land.", "My shoes are STICKING to the FLOOR!"),
  ...kids('chat', 'point', [flag('bossMuted'), flag('palUp', false)], "It's quiet, but {pal} is still stuck in the guest room.", 'You can hear {pal} much better now. Mostly complaining.', "Now we just have to get {pal} OUT!"),
  ...kids('chat', 'point', [flag('palUp')], '{pal} is in the hall, holding a dead telephone. One thing left.', "{pal} keeps pressing the buttons. I don't have the heart to say it.", '{pal} is upstairs! We just need the PHONE!'),
  ...kids('chat', 'point', [warm], ["When I write this up, {you}, you get a whole paragraph.", 'You are a credit to the troop, {you}. There is no troop. You know what I mean.'],
    ["You're a good sound, {you}.", "If this tape's the only thing they find, I'm glad you're on it, {you}."],
    ["You're the BRAVEST, {you}! After me! It's CLOSE!", "I'd let you have the first go on ANYTHING, {you}. Except the scary bits. Those are mine."]),
  ...kids('chat', 'point', [cool], ['I am deducting points, {you}.', "I'm being civil. It's a badge. I have it."],
    ["I'm going to tape over you, {you}.", "I'll be over here, being quiet AT you."],
    ["I'm not daring you to do ANYTHING, {you}. That's how mad I am.", 'You SHOVED me, {you}! ...It was a pretty good shove.']),
  ...kids('chat', 'point', [],
    ["Every sign in here is a warning, and there are a LOT of signs. That's a hint.", 'I have a badge in knots, one in maps, and none at all in this.', "I've counted the doors twice. I'd rather not count them again.", 'The table is set for eight. There are four of them. I did the subtraction.', "I packed a whistle, a map and three spare socks. I'm not telling you which one I need."],
    ["The third stair is an E flat. The rest are just stairs.", "I've got forty minutes left on this side. I hope we've got forty minutes.", "Old houses talk. This one has been interrupting.", "The fish tank bubbles once a minute. It was twice a minute when we came in.", "Everybody in this family talks like they're reading it off a card."],
    ["I bet I could slide down that banister. I bet I could do it STANDING.", "If there's a secret passage, I called it. I called it at the GATE.", 'I licked the doorknob. It tastes like PENNIES. And, a little bit, like soup.', "This is the best haunted house I've ever been in, and I've been in TWO.", "I'm not scared. I'm just JUMPING because I like jumping."]),

  // Shoving a friend, which they remember.
  ...kids('jab', 'point', [],
    ['Straighten UP, {you}.', 'Single file!', 'That is not how you wear {you.wearing}!'],
    ['Quit humming.', 'Your shoes squeak, {you}. They ALWAYS squeak.', "You're standing on my cord."],
    ["TAG! You're it!", 'Boo! HA! You should have seen your FACE!', 'I dare you to stand still! HA! You MOVED!']),
  ...kids('jab', 'point', [], 'Move along, please.', 'Shoo. I am recording.', 'OUT of the WAY!'),
  ...kids('comeback', 'point', [], ['Shoving is a demerit.', 'I have a badge in balance, thank you.', 'I am writing that down.'], ["I've got that on tape.", 'Ow. Do it again, closer to the microphone.', 'That was a D minor shove. Rude.'],
    ['Is that all you GOT?', 'HA! I was going that way ANYWAY!', "Do it HARDER! I bet you CAN'T!"]),
  ...kids('comeback', 'point', [warm], "I'll allow it. This once.", "Heh. That one's going on the good tape.", "HA! Good one! My turn NEXT!"),
  ...kids('comeback', 'point', [cool], ['That is three demerits, {you}.', 'I had a badge in patience. I had it a minute ago.'], ["That's it, {you}. You're getting taped over.", "One more, and I'll play them what you said about their cooking."], ['Quit it, {you}! I mean it! I NEVER mean it!', "I'm telling! I don't know WHO! But I'm TELLING!"]),
  ...kids('comeback', 'point', [knows('sawRuin')], 'Not now. Count the candles. There were more candles.', "Don't. Listen. ...Do you hear forks?", "Don't. I don't feel like it. That's never HAPPENED before."),
  ...KIDS.flatMap((k, i) => lines('comeback', 'point', k, [flag(keptFor(k)), at('aunt', 'porch')], ["I'm being talked at AND shoved? This is a badge. It has to be a badge.", 'Shove me again. Shove me right off this porch. Please.', "Push HARDER! Push me into the YARD!"][i])),
];

// ---- Walking in ----

const rooms: Piece[] = [
  ...kids('arrive', 'point', [here('porch')], 'Fresh air. I had forgotten about air.', 'Wind, gate, owl. That owl has said the same thing four times.', "The moon's HUGE! I bet you could HIT it!"),
  ...kids('arrive', 'point', [here('hall')], ['The front hall. I have wiped my feet twice, and nobody has even asked.', 'Everything in here is dusted. That is somehow worse.'], ["That clock's ticking a little faster than when we came in.", 'Good echo. Hello. ...It said "hello, dear."'],
    ["Look at those STAIRS! Look at that BANISTER!", "It smells like SOUP and SECRETS in here!"]),
  ...kids('arrive', 'point', [here('kitchen')], ['A clean kitchen is a safe kitchen. This one is VERY clean. I do not feel safe.', 'Every knife is in its place. There is an empty place.'], ['*bubble* *bubble* That pot is trying to say something.', "The icebox hums. The kettle hums. She hums. It's all one note."],
    ["What's in the POT? Can I look in the POT?", 'I could eat a HORSE! ...It smells like I might have to.']),
  ...kids('arrive', 'point', [here('kitchen'), at('aunt', 'kitchen', false)], 'Nobody here. Quick, and touch nothing. I mean, touch ONE thing.', "She's out. You can hear the kitchen relax.", "She's GONE! It's a free-for-all!"),
  ...kids('arrive', 'point', [here('dining')], ['Eight places. The forks are on the correct side. I checked.', 'That is a lot of dinner for four people.'], ['That fish is breathing in time with me.', "That metronome started when I walked in. I'd like it to stop."],
    ["That fish has EYEBROWS!", 'I call the BIG chair!']),
  ...kids('arrive', 'point', [here('dining'), at('aunt', 'dining')], "She's counting the forks again. She got a different number.", 'Fork. Fork. Fork. Fork. She has a nice rhythm.', "Don't let her SEE you! She'll make you SIT!"),
  ...kids('arrive', 'point', [here('yard')], ["That well needs a fence. And a sign. And a lawyer.", 'There is a worm in that sandbox. It is pretending to be sand. I shall pretend, too.', 'A back yard. Even the grass is behaving itself.'], ['Something under that sand just went "shhh."', 'Crickets, washing, and something at the bottom of that well, saying "what?"', "It's quiet out here. The well is louder than it should be."],
    ['I bet I could jump ACROSS that well!', 'There\'s a WORM in the SANDBOX! A big one! In SUNGLASSES!', 'SHEETS! We could be GHOSTS! We could haunt them BACK!']),
  ...kids('arrive', 'point', [here('landing')], ['Three doors, a ladder and a woman in oils. In that order of alarm.', 'Somebody hung that chute at exactly my height. I would rather they had not.'], ["Two of those doors have a draft. The third one's holding its breath.", 'Creak. Creak. Creak. That was only two of my feet.'],
    ["A LADDER! There's a whole other floor of HOUSE!", 'That painting BLINKED! She blinked FIRST! I WIN!']),
  ...kids('arrive', 'point', [here('wickRoom')], ['Fourteen counts of theft, nicely mounted.', 'It is alphabetical. I hate that I am impressed.'], ["Oh. Oh, this is the best room in the WORLD.", "Nobody breathe. I'm getting the whole wall."], ['BELLS! BELLS! BELLS!', "I'm going to push ALL of them. I'm going to push them with my FACE."]),
  ...kids('arrive', 'point', [here('study')], ['At last, somebody with a filing system.', 'He has numbered the dust.'], ["That pen scratches like a mouse with a deadline.", "There's breathing in that tube. It breathes when he writes."],
    ["Boooooks. ...Hey! A TELESCOPE!", "He looks so TIRED! Somebody give that man a PILLOW!"]),
  ...kids('arrive', 'point', [here('study'), flag('uncleAsleep')], 'Tiptoe. That is thirty years of sleep, and he has only just started.', 'Zzz. Zzz-zzz. He harmonizes with the tube.', "I'll be quiet! I'm BEING QUIET!"),
  ...kids('arrive', 'point', [here('attic')], ['Nothing up here is labeled. This is where they keep what they are embarrassed about.', 'Watch your head. That is not a rule, it is only good advice.'], ["It's raining up here, very quietly. It isn't raining.", 'The moon is in that window. It hums, too.'],
    ['An ATTIC! With a TRUNK! And a creepy little HOUSE! This place has EVERYTHING!', 'I touched a cobweb with my MOUTH!']),
  ...kids('arrive', 'point', [here('cellar'), state('gloom', 2), flag('furnaceLit', false)], ['It is colder than it was. The carpet is worn in the shape of somebody listening.', 'I would like it noted that I came down here on purpose.'], ["This is where the hum comes from. I've been standing on it all night.", "There's an echo down here, and it answers late."],
    ["This is the WORST room! I LOVE it!", "Nobody do what it SAYS! ...I just sat down. Why did I sit DOWN?"]),
  ...kids('arrive', 'point', [here('cellar'), flag('bossMuted'), flag('furnaceLit', false)], 'It is only a cellar now. A badly organized one.', "Quiet. Just drips. I'll take drips.", "It's so much less SCARY now! That's kind of a SHAME!"),
  ...kids('arrive', 'point', [here('cellar'), flag('furnaceLit')], "Who lit that? It says LEAVE IT OUT. Turn it off. Turn it OFF.", "That's not fire. Fire crackles. That's just one note.", "It's too BRIGHT! Where's the KNOB?"),
  ...kids('arrive', 'point', [here('hall'), knows('sawRuin')], 'The front door was closer than that. I paced it out.', "The clock's stopped. I can still hear it, though.", "The poster has more RULES on it! There's one with my NAME!"),

  ...kids('greet', 'point', [], ['There you are. I had you down as missing.', 'One, two. Good.'], ["I heard you coming. You breathe through your mouth.", 'Shh. ...Okay, go ahead.'], ['There you ARE! You missed the BEST bit!', 'BOO! ...Aw. You saw me.']),
  ...kids('greet', 'point', [warm], '{you}! Now we are getting somewhere.', '{you}. Good. It was too quiet, even for me.', "{you}! YES! The TEAM!"),
  ...kids('greet', 'point', [cool], '{you}. I see you are still at large.', "{you}. I'm not saying anything. It's on purpose.", "Oh. {you}. I was just LEAVING. ...I'm not leaving. I got here FIRST."),
  ...KIDS.flatMap((k, i) => lines('greet', 'point', k, [flag(keptFor(k)), here('porch'), at('aunt', 'porch')], ["Don't stop. Don't wave. She has moved on to the gutters.", "Psst. Keep walking. She took a breath, but it was only for the next part.", "Save YOURSELVES! GO! ...No, wait, save ME!"][i])),
  ...kids('greet', 'point', [here('kitchen')], "Don't touch anything. I've been looking at everything, very hard.", 'The pot said your name. I think. It has a lisp.', "I looked in the POT! Don't look in the POT!"),
  ...kids('greet', 'point', [here('landing')], "She's been telling me how I ought to stand.", "Don't knock on the third door. Something knocked back.", 'I had a staring contest with the PAINTING!'),
  ...kids('greet', 'point', [here('wickRoom')], 'I keep finding bells I recognize.', "I live here now. Bring my mail.", "Push THAT one! It goes BZZZZZT!"),
  ...kids('greet', 'point', [here('attic')], "I've been putting the hats in order.", "Shh. There's a clock ticking in that dollhouse.", "I found a DEAD THING! It was a GLOVE!"),
  ...kids('greet', 'point', [here('cellar'), state('gloom', 2), flag('bossMuted', false)], "Good. Rule eleven. Don't leave me alone with that again.", "It's been whispering. It wants to know how many of us there are.", "It told me to STAND STRAIGHT! And I DID! I feel GROSS!"),
  ...kids('greet', 'point', [here('cellar'), state('gloom', 1)], 'Who is that? Say something only you would say.', "That's you, isn't it? There's somebody else breathing down here.", 'AAH! ...Oh. Hi!'),
  ...kids('greet', 'point', [knows('sawRuin')], "Oh, thank goodness. I'd got down to one.", "Is that you? Really you? Say it into the microphone.", "Don't go AWAY again. Okay?"),
  // Everybody in one place.
  ...KIDS.flatMap((k, i) => lines('greet', 'point', k, [...KIDS.filter((o) => o !== k).map((o) => together(o)), here('porch', false)], ['All three of us. Buddy check complete.', "That's all of us. Say something, for the levels.", "The whole GANG! Let's break a RULE!"][i])),
];

// ---- A friend who saw that ----

const witnesses: Piece[] = [
  ...aside('sawFurnace', '{you}. The sign. It says it THREE TIMES, {you}.', "That's not a fire sound. That's not any sound I've got.", 'Turn it off. {you}, turn it OFF. I dare you. PLEASE.'),
  ...aside('sawRuin', ['...We were going to need that.', 'I am crossing that off the list. I am crossing a lot off the list.'], ['That sounded important.', 'The house just laughed. Very low. Did you hear it?'], ['Uh-oh.', '...Can we get another one?']),
  ...aside('gotOut', "{pal}! Four days! Did you brush your TEETH?", "{pal}. Say something. ...Yep. That's {pal}.", "{pal}! You're OUT! Was it AWFUL? Tell me EVERYTHING!"),
  ...aside('shutItUp', ['Thirty years, and nobody ever thought to just stop listening.', 'Order. Real order. The kind without orders.'], ["...Oh, listen to that. It's stopped.", 'The hum is gone. My ears feel bigger.'], ['HA! TAKE that!', "{you}, that was the coolest thing I've ever SEEN!"]),
  ...aside('sheCame', "Well done, {you}. Keep nodding. We'll be quick.", "Got her. That's {you} gone for an hour. Kitchen's clear.", 'She GOT {you}! Run! To the KITCHEN! While she\'s TALKING!'),
  ...aside('hookEmpty', 'I am going to put it back afterwards. I am going to TRY.', 'Ting. Off the hook, clean as a whistle.', "GOT it! We're BURGLARS!"),
  ...aside('lineUp', "That is a working telephone. In THIS house. You should get a badge.", "*bzzzzzz* Oh, that's lovely. That's a dial tone.", 'Call somebody! Call ANYBODY! Order a PIZZA!'),
  ...aside('lightUp', "Oh. I preferred it when I couldn't see that.", 'So THAT is what has been humming.', "WOW! It's so much WORSE! It's GREAT!"),
  ...aside('wickHappy', 'A satisfied customer.', 'Do it again. Ring it again.', "I want a bell ROOM! I want a room of ONLY BELLS!"),
  ...aside('lodgerHappy', 'Sweet dreams. Whoever you are.', "Shh. Finally, somebody who gets it.", 'NIGHT NIGHT! ...Oops. Night night.'),
  ...aside('uncleDown', 'He even sleeps in straight lines.', "That's a B flat snore. Good, deep, no rattle.", "TIMBER!"),
  ...aside('slyHidden', 'Very convincing. I mean, who said that?', 'Shh. If you listen closely, you can hear a worm being smug.', 'Where did SLY go? HA! Wink, wink!'),
  ...aside('frameLevel', "Level. Oh, that's level. Look at that.", "She stopped creaking.", 'It looks the SAME! ...No! No, it looks GREAT!'),
  ...aside('tankEmpty', "Wash that arm. Wash it twice.", "I got the splash AND the scream. It's a perfect take.", 'Did it hurt? Can I go NEXT?'),
  ...aside('closetTalked', 'It curtsied. The closet curtsied.', "She'd have done it with more sigh. But it bought it.", 'Do me! Do ME next! Say WIPE YOUR FEET!'),
  ...aside('cellarWide', 'Handrail. Everybody use the handrail.', "That's one long, slow breath out.", 'Me FIRST! ...Actually, you can go first.'),
];

// ---- Somebody is missing ----

const missing: Piece[] = [
  ...without('aside', 'point', (k) => [{ news: missed(k) }],
    (k) => `Buddy check. One. Two. ...One. Two. ${k}?`, (k) => `${k}? ...I had ${k}'s footsteps. I had them a second ago.`, (k) => `Very FUNNY, ${k}! ...You can come out now. ...${k}?`),
  ...without('chat', 'point', (k) => [knows(missed(k)), flag(lost(k))],
    (k) => [`I keep writing "3" and having to cross it out.`, `I promised ${k}'s dad. I shook hands on it, {you}.`, `There's a badge for finding people. I have it. It doesn't seem to matter.`],
    (k) => [`I've still got ${k} on side A. I'm not playing it. I just checked it's there.`, `I can hear ${k}. Behind the wallpaper. Not words. Just breathing.`, `Keep talking, {you}. I like to know where you are.`],
    (k) => [`${k} dared me to go last once. I should have gone FIRST.`, `This isn't fun anymore, {you}. I want ${k} back.`, `I'm not doing any more dares. ...Unless it gets ${k} back.`]),
  ...without('greet', 'point', (k) => [knows(missed(k)), flag(lost(k))],
    () => 'Two. Still two. Good.', () => "I knew it was you. I counted the steps. Don't do that again.", () => "You came BACK! Don't go anywhere! I mean it!"),
  ...without('arrive', 'point', (k) => [flag(lost(k)), here('hall')],
    (k) => `There's a new name in the guest book. I'm not going to look. It starts like ${k}'s.`, (k) => `The house hums in four notes now. It was three. The new one sounds like ${k}.`, (k) => `Is that ${k}'s shoe? ...No. No, it's just a shoe. There's lots of shoes.`),
  ...KIDS.flatMap((k) => [
    ...lines('notice', 'point', 'aunt', [flag(lost(k))], `Such a well-behaved child, that {${k}}. So quiet, now. More soup, dear?`),
    ...lines('notice', 'point', 'uncle', [flag(lost(k))], `It says to put {${k}} down as "staying." I've put it down. I'm sorry. I've put it down.`),
    ...lines('notice', 'point', 'wick', [flag(lost(k))], 'Weren\'t there three of you? This house does that. I tied a bell on ME.'),
    ...lines('notice', 'point', 'sly', [flag(lost(k))], `I can feel footsteps, you know. There were six feet. I'm getting four. Where's {${k}}?`),
    ...lines('notice', 'point', 'portrait', [flag(lost(k))], `I saw where {${k}} went. I see everything from here. You would not thank me.`),
  ]),
  ...without('lookBack', 'point', (k) => [flag(lost(k))],
    () => `I'm not signing us out. There's still one of us in there.`, (k) => `I'm leaving the tape running. In case ${k} says something.`, (k) => `We're coming BACK, ${k}! You hear me? That's a DARE!`),
];

// ---- Grown-ups ----

const grownUps: Piece[] = [
  ...outfits('aunt', {
    purplejacket: 'What a purple jacket, dear. We had a sofa that color. It left.',
    bowling: 'A bowling shirt. We had a ball once. It got out.',
    coveralls: 'Coveralls! The drains are that way, dear. Mind the one that talks.',
    letterman: 'A letter on your jacket? Whatever it is short for, dear, spell it out at the table.',
    tracksuit: 'We do not run in the house, dear. It only runs after you.',
    overalls: 'Overalls. Lovely. The garden has been asking for somebody.',
    plaid: 'Flannel! You will blend right in with the guest room curtains, dear.',
    raincoat: 'A raincoat, indoors. You have heard about the upstairs bathroom, then.',
    scout: 'A little sash! How nice. Is there a badge for finishing your soup?',
    marching: 'A marching uniform. We do ask that all marching be done by nine, dear.',
    prom: 'So nicely dressed for dinner! Take note, everybody. THAT is how one dresses for dinner.',
    hawaiian: 'My, what flowers. I shall fetch a vase.',
    skeleton: 'You are nothing but bones, dear! Sit. Eat.',
    mascot: 'No pets at the table, dear. No, not even large ones.',
    karate: 'White, dear? With MY gravy? You are very brave.',
    hotdog: 'Oh! You are early, dear. You are not until Thursday.',
  }),
  ...outfits('uncle', {
    purplejacket: '"Item: one purple jacket." There. It likes to know what is coming up the drive.',
    bowling: '"Item: one bowler." I used to bowl. I used to have thumbs that did not cramp.',
    coveralls: '"Item: one mechanic." Can you fix a hand? This one has been writing since 1957.',
    letterman: '"Item: one letter, on a jacket." I shall file that under correspondence.',
    tracksuit: '"Item: one runner." Run, then. I would. I have a chair with wheels, and nowhere to roll it.',
    overalls: '"Item: overalls, one." Overall what? It never lets me finish a sentence.',
    plaid: '"Item: one grid, wearable." Oh, I like that. It is like a form.',
    raincoat: '"Item: one raincoat." Is it raining? I have not looked up since March.',
    scout: '"Item: one sash, with badges." I would give my pen arm for a badge in napping.',
    marching: '"Item: half a parade." Where is the other half? Never mind. I shall leave a space.',
    prom: '"Item: evening wear." Is it evening? It is always evening in here.',
    hawaiian: '"Item: one shirt, loud." It says to turn it down. I said it was a shirt.',
    skeleton: '"Item: bones." Good heavens. I thought that you were my reflection.',
    mascot: '"Item: one tail." It wants to know if it is housebroken. I have put "mostly."',
    karate: '"Item: one belt." If you could chop this desk in half, I could go to bed.',
    hotdog: '"Item: one sausage, walking." I need a nap. I need such a nap.',
  }),
  ...outfits('wick', {
    purplejacket: 'Purple! I know a doorbell that color. Did. It knows ME now.',
    bowling: 'Bowling! CRASH! That is the best one that is not a bell.',
    coveralls: 'Coveralls! So many pockets! Do you know how many BELLS that is?',
    letterman: 'A big letter! Is it for BELL? It is not for bell. That is all right.',
    tracksuit: 'Can I borrow that? You would not believe how fast some people answer the door.',
    overalls: 'Buckles! They jingle! Walk around a bit!',
    plaid: 'You look like a cozy sofa. Do you squeak?',
    raincoat: 'Rain on that hood must sound like tiny doorbells.',
    scout: 'Do you go door to door? Can I come? I only want to do the DING part.',
    marching: 'Are you with the CYMBALS? Please say cymbals.',
    prom: 'Fancy! You should have a little bell on. Everybody should.',
    hawaiian: 'That shirt is so loud, I heard you on the stairs.',
    skeleton: 'You would make a wonderful xylophone.',
    mascot: 'A tail! Put a bell on the tail! PLEASE put a bell on the tail!',
    karate: 'Do you do the yell? I collect yells, too. Only small ones.',
    hotdog: 'A hot dog! The cart that sold those had a BELL. I mean, it has a hook now.',
  }),
  ...outfits('portrait', {
    purplejacket: 'Purple. In my day that took nine thousand snails, and they complained less.',
    bowling: 'Is that your NAME on your chest? Do you forget it often?',
    coveralls: 'At last, the tradesmen. The house is crooked. Begin.',
    letterman: 'One letter. I suppose one must start somewhere.',
    tracksuit: 'Stripes down the leg. Are you a sofa, or an admiral?',
    overalls: 'Is there a barn? Then why are you dressed for one?',
    plaid: 'I was nearly painted in plaid. The artist ran out of straight.',
    raincoat: 'Do not drip on the frame. I am oils.',
    scout: 'Badges! One of those had better be for straightening.',
    marching: 'Half dressed for a war, and half for lunch.',
    prom: 'Now THAT is a gown. The shoes we shall never speak of.',
    hawaiian: 'I have been hung next to wallpaper less busy than that.',
    skeleton: 'I sat for this portrait for nine weeks. I looked much like that by the end.',
    mascot: 'I have seen a dinosaur. My brother had one stuffed. It had better posture.',
    karate: 'You are wearing your bed linen. With a rope.',
    hotdog: 'I do not know what you are, and I refuse to have it explained.',
  }),
  ...outfits('sly', {
    purplejacket: "Purple. In the dark. Now THAT'S sneaking. ...I can still see you, though.",
    bowling: "There's a name on your shirt. That's how they GET you.",
    coveralls: 'Coveralls cover all of you? ALL of you? Do they come in worm?',
    letterman: "What's the letter for? No, don't tell me. A secret letter. Nice.",
    tracksuit: 'Swish, swish, swish. I heard you from under the ground.',
    overalls: 'Straps. I tried straps once. You need shoulders.',
    plaid: "You'd vanish against a picnic. Remember that.",
    raincoat: 'Is it going to rain? Sand and rain is just mud. I do not DO mud.',
    scout: 'Is there a badge for hiding? Do I have it? Have you SEEN me not have it?',
    marching: 'Gold buttons. Bold. The opposite of me.',
    prom: "Fancy. I've got nothing to wear. I mean that. I'm a worm.",
    hawaiian: 'Flowers! Go and stand by the fence. See? Where did you GO?',
    skeleton: "Bones on the OUTSIDE? I don't even have them on the inside.",
    mascot: "Now THAT'S a disguise. I thought you were a real one. What is it a real one OF?",
    karate: 'You look like the washing. Hang still, and nobody will ever know.',
    hotdog: "Cousin? ...Oh. No. Sorry. You look a lot like my cousin.",
  }),
  // What they've noticed about the night. The more particular, the sooner they bring it up.
  ...lines('notice', 'point', 'aunt', [flag('furnaceLit')], "It is getting warm, isn't it, dear? It has not been warm since... Oh. Oh, no. WHO lit it?"),
  ...lines('notice', 'point', 'aunt', [flag('ruined')], 'I have put out the good plates, dear. I had a feeling that you would be staying.'),
  ...lines('notice', 'point', 'aunt', [flag('bossMuted')], "Nobody has told me what to cook. I've made toast. I don't know why. I think I LIKE toast."),
  ...lines('notice', 'point', 'aunt', [flag('cellarOpen')], 'There is a draft from the cellar, dear. Somebody has been where they should not. I do hope they wiped their feet.'),
  ...lines('notice', 'point', 'aunt', [flag('gotHook')], 'My hook feels lighter, dear. You would not know anything about that. Would you?'),
  ...lines('notice', 'point', 'uncle', [flag('furnaceLit')], 'It has stopped giving orders. It only says "warm." "Warm. Warm. Warm." I do not care for that at all.'),
  ...lines('notice', 'point', 'uncle', [flag('ruined')], 'It just said "good." It has never said "good." What did you DO?'),
  ...lines('notice', 'point', 'uncle', [flag('bossMuted')], "It has gone quiet. I've been sitting here with my pen up. I don't know how to put it down."),
  ...lines('notice', 'point', 'uncle', [state('gloom', 2)], 'It says there is a light on in the cellar. It says it does not like your tone.'),
  ...lines('notice', 'point', 'wick', [flag('furnaceLit')], 'All my bells are humming. I did not push any. ALL my bells are humming.'),
  ...lines('notice', 'point', 'wick', [flag('ruined')], "Something rang just now. It wasn't one of mine. It was more of a gong."),
  ...lines('notice', 'point', 'wick', [at('aunt', 'porch')], "Did you hear that? That was OUR bell! I've never dared take that one."),
  ...lines('notice', 'point', 'wick', [flag('bossMuted')], "It's so quiet! You can hear every single DING!"),
  ...lines('notice', 'point', 'sly', [flag('furnaceLit')], "My sand's hot. Not beach hot. The other kind. Did somebody touch something?"),
  ...lines('notice', 'point', 'sly', [flag('ruined')], "I felt the house laugh. Right through the sand. Houses shouldn't laugh."),
  ...lines('notice', 'point', 'sly', [at('aunt', 'porch')], "She's out front, isn't she? One foot taps when she gets to the gutters."),
  ...lines('notice', 'point', 'sly', [flag('bossMuted')], "The hum stopped! Do you know how hard it is to sneak around with a HUM?"),
  ...lines('notice', 'point', 'portrait', [flag('furnaceLit')], 'My varnish is running. In 1957 my varnish ran. I remember what came next.'),
  ...lines('notice', 'point', 'portrait', [flag('ruined')], 'They are measuring for a new frame downstairs. A group portrait. I am so sorry.'),
  ...lines('notice', 'point', 'portrait', [flag('bossMuted')], 'It has stopped. Thirty years I told them. "Do not bring that thing into the house." Nobody listens to a painting.'),

  ...lines('small', 'point', 'aunt', [], ['Are you staying for dinner, dear? That was not a question.', 'I do not make the rules, dear. I only laminate them.', 'We never lock the front door. We have never needed to.', 'Your friend is no trouble at all. Such a good eater. No choice, really.', 'If you hear humming, dear, hum along. It is only polite.']),
  ...lines('small', 'point', 'aunt', [flag('bossMuted')], ['I might go OUT, dear. Just to the gate. Just to see what a gate is like.', 'What do I want? Nobody has asked me that since 1957. ...I want a sandwich.']),
  ...lines('small', 'point', 'uncle', [], ['"Monday, more of the same." It is very fond of that one.', "It said I could stop when I ran out of ink. Then it sent for ink.", 'I was only going to do this for a week.', 'Do not listen to the tube. I listened to the tube. Look at my HANDS.']),
  ...lines('small', 'point', 'uncle', [flag('bossMuted')], ['I wrote my own name. I had to look up how it goes.', 'I have thirty years of minutes. That is only about a week of hours, if you leave out the soup.']),
  ...lines('small', 'point', 'wick', [], ["I always leave a card! It says 'thank you for the ding.'", "Do you know what the best part of a doorbell is? It's the DONG.", "I don't do knockers. Anybody can do knockers.", "They're not stolen. They're rescued. From being pushed by STRANGERS."]),
  ...lines('small', 'point', 'portrait', [], ['Stand up straight. One of us ought to.', 'I was painted from my good side. They hung me on the other one.', 'My eyes do not follow you. YOU keep walking past.', 'I have looked at that wallpaper since 1911. We are not on speaking terms.']),
  ...lines('small', 'point', 'portrait', [state('frame', 1)], ['Level! I can see the whole landing! It is dreadful. I love it.', 'So THAT is what the floor looks like.']),
  ...lines('small', 'point', 'sly', [], ["You didn't see me. You're still not seeing me. Keep it up.", "This is the biggest desert on the hill. It's four feet wide.", "I sneak up on things. Mostly the well.", "One day I'll be as long as a train. I'm as long as a lunch right now.", "Eight inches of sand and a dream. That's all I've got.", "I'm not allowed past the fence. Mom's a light sleeper."]),
  ...lines('small', 'point', 'sly', [flag('bossMuted')], ["Nobody's telling me to stay in the box anymore. ...I like the box."]),
  ...lines('small', 'point', 'palIn', [], ['There are nineteen mints in here. There were forty. It was a long Wednesday.', "They're not mean! They just keep TUCKING ME IN!", 'I only wanted to call for a ride. My bike had a FLAT.', "Every hour she asks if I'd like more pillows. I have a WALL of pillows."]),
];

// ---- Things that don't work ----

const shrugs: Piece[] = [
  ...kids('noPickup', 'point', [], ['Leave a place as you found it. This place is not making it easy.', 'It would crease my {badge.garment}.', 'That belongs to somebody. Somebody ODD.', 'Too heavy. I would need a buddy, and a form.'],
    ["No. It'd clank.", "I've got a tape recorder. My arms are spoken for.", 'It creaked when I touched it. It meant it.', "It's stuck down. It's humming, too."],
    ["I can't lift it! I tried with my TEETH!", "It's STUCK! I even said please! I never say PLEASE!", 'Too BIG! It would never fit up my {dare.garment}!', "Nah. It's not even GROSS."]),
  ...kids('noUse', 'point', [], ['That is not the approved use of either of those.', 'There is a badge for improvising. That would lose it for me.', 'I cannot see how that would help. I made a small chart.', 'No. Safety first. Then sense.'],
    ["That'd make a terrible noise. The boring kind.", '*tap* *tap* No. Nothing.', "Those two don't go together. You can hear it.", "I tried. It's on the tape. We'll laugh about it later."],
    ["I smashed them TOGETHER! Nothing!", "Even I'M not doing that!", "Boring! Try it on something that BITES!", 'It just sort of SAT there!']),
  ...kids('noOpen', 'point', [], ['It does not open. I checked for a latch, twice.', 'That is not a door. Not everything here is a door. Only most of it.', 'Sealed. Properly, too. I approve.'],
    ["No click. If it doesn't click, it doesn't open.", "It's solid. Knock on it. Hear that? Solid.", "There's nothing in there. You'd hear it rolling."],
    ["I PULLED and I PULLED!", "It won't open! What's it HIDING?", 'No lid! No door! No FUN!']),
  ...kids('noGive', 'point', [], ['A kind thought. It has nowhere to put it.', 'I offered. It did not say thank you, so I took it back.', 'Gifts should be useful. That was neither.'],
    ['It said nothing. I listened.', "No takers. That's a wrap.", 'I held it out. We both just stood there.'],
    ["It doesn't WANT it! Its LOSS!", 'HERE! CATCH! ...It did not catch.', "It's no good at presents!"]),
  ...kids('noPush', 'point', [], ['It is exactly where it should be. I would leave it.', 'Lift with the knees. ...No. It is not going anywhere.', 'I moved it a quarter of an inch. Then I moved it back.'],
    ['*scrape* Ugh. No. That sound is staying off the tape.', "It won't budge. It grunted, though.", "I leaned on it. It leaned on me. We're even."],
    ["HNNNNNGH! ...Nope!", "I ran at it! From over THERE! Did you SEE?", "It's WINNING!"]),
  ...kids('noFix', 'point', [], ["It isn't broken. It's only old. There's a difference, and a badge.", 'I tightened it. It was not loose. I feel better anyway.'],
    ["Sounds fine to me.", "If it's not rattling, leave it."],
    ["I hit it! It was ALREADY working!", "I could fix it, but I'd have to break it FIRST!"]),
];

// ---- The last word ----

const lookingBack: Piece[] = [
  ...kids('lookBack', 'point', [], ['Everybody accounted for. Home by breakfast. I will need a bigger sash.', 'I am leaving them a list of better rules. Number one: open a window.', '{light.thanks}'],
    ["I got the whole night on tape. ...I had it on pause.", "One long, quiet, ordinary night. I'm going to play it at parties.", "Listen. No humming. That's what a house is supposed to sound like."],
    ['Can we come back TOMORROW?', "Best house EVER! I want to be buried here! Not YET!", 'I dare us to do it AGAIN!']),
  ...KIDS.flatMap((k, i) => lines('lookBack', 'point', k, [knows(held(k))], ['And I now know a great deal about gutters. That goes on the sash.', 'And I have forty minutes of Aunt Verity on drains. Side A AND side B.', "And I survived the CURTAIN SPEECH! Nobody can ever scare me AGAIN!"][i])),
  ...kids('lookBack', 'point', [knows('uncleDown')], 'Somebody put a blanket on Uncle Orrin. He has earned it.', "I'm leaving Uncle Orrin the lullaby side.", 'Uncle Orrin slept through the WHOLE THING!'),
  ...kids('lookBack', 'point', [knows('slyHidden')], 'I waved at the sandbox. Nobody waved back. Very professional, Sly.', "There's a whisper on the tape. It says 'you never saw me.'", 'BYE, SLY! ...I mean, bye, NOBODY!'),
  ...kids('lookBack', 'point', [knows('wickHappy')], 'I made Cousin Wick promise to give one back. One. It is a start.', "I'm coming back on Saturdays. For the bells.", "Cousin Wick is coming to MY house! ...I should hide our doorbell."),
];

export const dialog: Dialog = {
  talks, facts, aside: 'aside',
  pieces: [...beginning, ...eachOther, ...rooms, ...witnesses, ...missing, ...grownUps, ...shrugs, ...lookingBack],
};
