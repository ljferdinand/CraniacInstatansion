# The game format

A game is one JSON file holding only data, never code. `src/format/types.ts` is the full
definition; this page explains the ideas. `npm run build:data` checks a game and writes the file.

The words in a game come from text files that anybody can edit, which [scripts.md](scripts.md) explains. This page is about everything else.

## Pictures

The look is a C64 game as people remember it: chunky shapes and the C64's own colors, but with finer
pixels, in-between shades, and more light and shadow than the machine could manage.

Pictures are rows of text, one character per pixel: a color from `0` to `9` or `a` to `z`, or `.` for
see-through in characters. `0` to `f` are the sixteen C64 colors. `g` to `z` are shades between them,
such as night blue, brick and cream; `src/format/screen.ts` lists them all.

- **Rooms** are 136 rows high and 320 to 1,280 pixels wide.
- **Characters** are 24 wide, or up to 40 in a picture that needs room for a stride or a swinging arm, and drawn
  facing front, back and right. Left is a mirror image. Walking and
  standing figures are 52 high: 17 rows of head and 35 of body. A picture is centered on where the
  character stands, and its bottom row is on the ground. One character may use 31 colors.

Nobody types those by hand. Rooms are drawn with `src/content/canvas.ts`, which works in the C64's
double-wide pixels and shades in real ones. Characters start as heads 12 letters wide, where a letter
is a material such as skin or hair; `src/content/figure.ts` adds a body, rounds the corners and lights
them from the left. Anybody who walks gets the cast's jointed body and one of its walks through `dress` in
`src/cast/cast.ts`.

Chiaroscuro is painted another way: `src/content/chiaroscuro/easel.ts` has brushes that say what a thing is
made of and which way it faces, and the lamps hung in the room decide the colors. The result is the same kind
of picture, in the same 36 colors. `tools/build-web.ts` puts these pictures in the page already painted.

## Objects

Positions and sizes are multiples of 8 pixels. State 0 shows the room behind the object; states 1, 2
and so on show its pictures. Objects are listed front to back. An object can be `within` another
object's state, such as a jar inside an open trunk. An `offstage` object is never seen in a room, only
in a kid's pockets. A `scenery` object is drawn but can't be clicked, such as the dark when a light goes off.

An object's traits are plain words, such as `item` or `person`, that rules and verbs refer to.

## Rules

A rule says what a verb does to one or two things. The first rule that matches runs, so put
special cases above general ones.

```json
{
  "verb": "open", "a": "trunk",
  "when": [{ "state": "trunk", "is": 0 }],
  "do": [{ "state": "trunk", "to": 1 }, { "say": "ego", "line": "It wasn't even locked." }]
}
```

`a` and `b` can be an id, a trait such as `#person`, or `*` for anything. A line can be one text for
everybody or one per kid: `{ "roxy": "...", "gus": "...", "dee": "..." }`.

`when` can ask about a flag, an object's state, what the kid carries, which kid it is, or whether a
character is in a room. Two steps make cutscenes: `cut` looks at another place, and `back` returns to
the kid. `place` moves any character to any room. Only a character in the room on screen can speak;
anyone else needs a `narrator` line, because ScummVM drops their color.

## Talk

The step `{ "talk": "chat", "who": "gus" }` says something that depends on what has happened in this run. A **talk** has up to a few parts,
such as an opener, a point and a kicker. Each part is filled by a **piece**: one line, and when it fits.

```json
{ "talk": "chat", "part": "point", "by": "gus", "when": [{ "knows": "clerkWants", "is": true }, { "youKnow": "clerkWants", "is": false }],
  "line": "The snack bar's out of pickles.", "tells": "clerkWants" }
```

Pieces are listed best first, and the first that fits and hasn't been said is used. Said pieces rest. A part marked `again` starts
over when it runs out, and the others fall silent. Every piece has to make sense after any piece of the part before it, or say `last`.

| A piece can ask | Meaning |
| --- | --- |
| Anything a rule can | Flags, states, who is where |
| `knows`, `youKnow` | Whether the speaker, or the listener, knows a **fact** |
| `news` | What a friend has just seen happen |
| `bond` | Whether two kids are getting along: `warm` or `cool` |
| `with`, `here`, `you` | Who is around, where, and who is listening |

Facts are things that can happen, with where they can be seen. A kid knows one after seeing it, or after hearing a piece that `tells` it.
The step `{ "bond": 1, "to": "gus" }` moves a friendship up or down. When a kid sees something new happen next to a friend, the game's `aside` talk runs.

The pieces are written in `script/talk.txt`, as reactions. Rules can't ask about any of this. So the solver ignores talk, and nothing anybody says can change whether a game can be won. It also means a clue
that a player can't do without belongs in a rule, not in a piece.



`endings` lists how a game can end, good and bad. The step `{ "end": "THE END.", "as": "theEnd" }` reaches one.

`dooms` lists the situations a game can't be won from, each as a condition the player can check while playing, such as
"the food is gone". The player can be told, or offered a way back. An ending or a doom can have a `sign`: the thing
to read or look at that warns about it. A ruined game has to drift to a bad ending, which is what clocks are for.

A `clock` runs while its conditions hold. After each command the player gives, its next beat runs. When its conditions stop holding it waits where it is, and carries
on from there, unless the step `{ "rewind": "pilotClock" }` sets it back to the beginning.

```json
{ "id": "lights", "when": [{ "flag": "lateNow", "is": true }], "beats": [[], [{ "say": "narrator", "line": "..." }], [{ "end": "...", "as": "dark" }]] }
```

Some steps are for dread: `{ "hush": true }` stops the music for good, and `{ "drop": "open" }` takes a verb off the screen.
`{ "tune": "dread" }` plays a tune wherever the kids are, even after a `hush`, until `{ "tune": null }` or the next `hush`. A win always gets the `finale`.

### Losing a kid

`losses` lists the ways a kid can be taken out of the game. The step `{ "lost": "ego", "as": "longSlide" }` does it to the kid being played.
Whatever they carried goes to the next kid, who is played from there on, and "New kid" passes over them. Steps that would move or voice a lost kid
are skipped, so a scene written for three still runs with two, but narration that mentions them has to check. Rules can't ask who is lost, so set a flag
along with the step.

A loss mustn't ruin a game by itself. If a puzzle takes one particular kid, it needs another way through once that kid is gone, and the solver
rejects the game if there isn't one.

## The catalog

A scenario can be one handmade game, or a catalog that nights are dealt from. `src/generator/catalog.ts` is the full
definition, and `src/content/dredge/catalog`, `src/content/drivein/catalog`, `src/content/lowtide/catalog`, `src/content/chiaroscuro/catalog`, `src/content/station/catalog` and `src/content/afraid/catalog` are the six there are. A catalog is data too, so that people can add to it one day.

| Piece | What it is |
| --- | --- |
| Need | Something the night takes, such as light, and how things that meet it are used. `goals` are the needs of every night |
| Twist | One of a few versions of a big part of the story, such as who gives the orders in the cellar, with the needs, character, rules and dialog that come with it. A night gets one of each `kind`. An ending can ask for one with `withTwist`, or for any of a list. A twist's words can have blanks filled by the other twists, so what gives somebody away can depend on what everybody wears tonight. A kind with no needs at all, such as `occasion`, only changes what people talk about: `opening` is what's said about it at the start |
| Item | Something to carry, the needs it serves, and words about it |
| Giver | Somebody or something that hands over one item, and what they want first |
| Ruin | A way to waste an item, with its doom and its sign |
| Loss | A way to lose a kid, with its sign, its rules, and the doom for losing too many |
| Ending | A bad ending, with the rooms, rules and clock it brings along |
| Extra | Something a night can do without: another way to win, or something odd. An `alternate` lets the kids skip a goal (`instead`), often with one more item (`bonus`, `$bonus` in the rules); a night has one. A `lucky` one comes up whenever its `withGivers` are all there. A `wild` one is rare. Each has a `sign` |
| Dialog | The talks and facts above, with the pieces from `script/talk.txt`. Givers can bring their own. Pieces about things that aren't in a run are left out |

The generator deals backward from the goals: pick an item for each need, a giver for each item, then an item for whatever
that giver wants. Rules leave blanks for what was dealt: `$gift` is the id of the thing a giver has, and `{gift.a}` is a word about it, such as "a jar of
fireflies". Any giver's lines have to make sense with everything it can hold.

To add a scenario, give it a folder with a catalog and the six scripts, and add it to `src/content/shows.ts`. The page, the demos, the tools and the
general tests pick it up from there.

A scenario there can be `hidden`. Then it isn't among the others until somebody finds the way in, which is in `src/web/main.ts`. It can also list what it
`keeps`: pairs of flags, where winning with the first one set starts the next night in that browser with the second one set. Nothing that
a night needs should depend on one, since the solver and ScummVM start every night without them.

A game can also have `moments`: what the kid being played says when something happens to the game instead of in it. `lull` is for when nobody has clicked for about a minute, `cameBack` for a saved game
that's picked up again, and `tookBack` for a choice that was taken back. Any click cuts one short. They should only talk, turn and wait. The solver never sees them, and ScummVM leaves them out.

A seed always deals the same night, until pieces are added or changed. After that, old seeds deal something else.

## The cast

Kids are cast separately from the story. A kid's id is a role: what they can do and how they talk, which
puzzles depend on. A cast gives each role a name, a head, a haircut and an outfit, rolled from a five-letter
seed. The same seed always gives the same cast, and two kids in one game never share a part.

Until a game is cast, its lines can use these words, where `gus` is any kid's id:

| Write | Get |
| --- | --- |
| `{gus}` | The name |
| `{gus.wearing}` | "a bowling shirt" |
| `{gus.garment}` | "bowling shirt", to fit "It would ruin my ..." |
| `{gus.remark}` | What a friend says about the hair |
| `{you}`, `{you.wearing}` | The same, for whichever kid is listening. Only in dialog pieces |

A character who isn't one of the three can be cast too, with `"castAs": { "role": "pal" }`. They get a look and a name that nobody else has that night. With `"later"` as well,
the id of a uniform in `src/cast/wardrobe.ts`, it's the same person's face many years on, in other clothes and under the character's own name.

A kid with `asIs` isn't cast at all, and is the same every night, with its own name, drawing and words for `wearing`, `garment` and `remark`.

A dialog piece can also be for one outfit only, with `"wearing": "hotdog"`.

Any name can land on any look, so lines shouldn't call a kid he or she. Any face, haircut and outfit
can land on any skin color too, so look at a new part in all of them. Jokes are about clothes and silly choices, never about
skin, bodies or natural hair, and nobody's accent is a joke.

Every scenario has its own clothes, in `src/cast/wardrobe.ts`, under the scenario's id. The same seed gives the same names, faces
and hair everywhere, and only the clothes change. A scenario without a wardrobe borrows the Drive-In's.

To add a part, add an entry to a list in `src/cast`. Parts paint with ink letters on a 24 by 52 sheet; `painter.ts`
explains them. Each outfit also picks a way of walking from `gaits.ts`, such as `march` or `waddle`: how far the arms
swing, how bent the elbows are, how high the knees come up. `body.ts` draws the walk from those numbers. Adding a part changes which cast each old seed gives.

## Sound

A tune is a few lines of notes, written as text, that a small built-in synthesizer plays in a loop. A room
names its `tune`, and the game's `finale` plays over the ending. Rooms that share a tune don't restart it.

```json
{
  "id": "sneak", "step": 8,
  "parts": [
    { "wave": "pulse", "volume": 0.5, "notes": "A3 . C4 - | D#4 . D4 ." },
    { "wave": "noise", "volume": 0.3, "notes": "hat . kick . | snare . hat hat" }
  ]
}
```

Each word is one step, and `step` is how long that lasts in sixtieths of a second. `C4` or `F#3` plays a note,
`-` holds it and `.` is silence. `A3m` is a chord: `M` major, `m` minor, `7` seventh, `d` diminished. The drums are `kick`,
`snare`, `hat`, `dum` and `tek`. A tune has one to four parts, all the same length.

A character's `voice` is the babble they make while talking: a kind of wave, a middle `pitch` (60 is middle C), how
far it strays (`spread`) and how hoarse it is (`rasp`). Characters without one, and the narrator, are silent.
Lines get one syllable for every three letters, and a breath at punctuation.

### Speaking out loud

The same `voice` also speaks, the way a home computer did through its built-in speaker. How that sounds follows from the babble, unless the voice has a `speech` of its own:

```json
{ "wave": "pulse", "pitch": 60, "spread": 3, "speech": { "hz": 130, "size": 1.05, "pace": 1, "swing": 1, "breath": 0 } }
```

`hz` is the pitch, `size` raises or lowers the whole throat (smaller people have higher numbers), `pace` stretches the words, `swing` is how much the
tune of a sentence moves and `breath` turns voice into whisper.

The narrator is only read, never heard. When a narrator line quotes something nobody can see, such as a voice down a well, add `"aloud": true`
to the step (or write `voiceOver(...)` instead of `narrator(...)`). The words in quotes are then whispered.

Pronunciations come from `src/content/words.json`. After writing new lines, run `npm run build:words`. It looks up every word people say and lists
the ones the dictionary doesn't know. Spell those by hand in `src/content/lexicon.ts`. A word in neither is read by simple letter rules, so it always comes out as something.

## What gets checked

The scripts come first: `npm run check:scripts` lists what is wrong with them by file and line, and no build starts until that's nothing.

The build stops if a picture is the wrong size or uses a color that doesn't exist, a rule names something that doesn't exist, a blank was never filled in, a talk
could leave somebody with nothing to say, or text won't fit. A solver then tries every command from every situation. The build also stops if the
game can't be won, if the player could get stuck in a way no doom describes, if a doom goes off while the game can still be won,
if a ruined game doesn't reach a bad ending, or if it can't be won once a kid is lost. In the browser, a night gets a quicker proof as it is dealt: everything but the bad endings, lost kids and extras.
`npm run build:data -- dredge K7Q2M` does the full one.

The solver treats situations as the same when kids could simply walk, trade items or shut a door to get
from one to the other. For that to be true, a rule for walking between rooms can't depend on what a kid
carries or on something kids can open and close, and any kid must be able to give any item to another.

## Current limits

- One rectangular floor per room, and nothing in a room can hide a character walking behind it.
- Two or more kids work, but "New kid" steps through them in order.
- All good endings share the `finale`. Bad ones bring their own music with `tune`, and tunes always loop.
- Tunes, babble and speech are the only sounds; rules can't play a sound effect yet. The browser player keeps one saved game for each scenario, and a new version of a game starts over, unless only its words are new.
