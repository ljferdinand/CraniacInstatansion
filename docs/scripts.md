# The scripts

Everything that is said, read or picked from a menu in a scenario is in six text files, laid out like a screenplay. You can rewrite them in any
text editor, and you can't break a puzzle by doing it.

| File | What it holds |
| --- | --- |
| `story.txt` | The opening, the ending, and everything there is to look at and use on any night |
| `people.txt` | Whoever has something the kids need, and what it takes to get it |
| `things.txt` | What can be carried, and what the verbs are called |
| `trouble.txt` | Everything that can go wrong, and the bad endings |
| `extras.txt` | Other ways to win, odd things that can happen, and what sort of night it is |
| `talk.txt` | Small talk, gossip, and what everybody notices |

They are in `src/content/drivein/script`, `src/content/dredge/script`, `src/content/lowtide/script`, `src/content/chiaroscuro/script`, `src/content/station/script` and `src/content/afraid/script`. The names and outfits that kids are cast with are shared by all scenarios, and stay in `src/cast`.

What makes a good line is in [writing.md](writing.md).

## Words are free, brackets are rules

```
SCENE: Use / Turn on: horn
NARRATOR: *HOOOOOOOONK*
[we see the front gate]
CRUMB: Honking? HONKING? On MY lot?
[Mr. Crumb goes; ticket window: empty; a pause; back to the kids]
CRUMB OUT: WHO! HONKED! THAT! HORN!
[a moment later]
ROXY: Oh no. Oh, he's coming over here. He's RUNNING. I didn't know he could run.
GUS: He's coming! Act natural! What do I do with my hands?
DEE: He's out of his booth. Here he comes. Look sorry, everybody.
```

- **Change anything after a name.** Short, long, funny, sad: the game takes it as it is.
- **Add or take out whole lines** between two `[stage directions]`. Somebody has to say something there, but who, and how much, is up to you.
- **Leave titles as they are.** That's how the game finds a scene. The same goes for the `[stage directions]`: there have to be as many as there were.
  What they say is only there to tell you what happens in between. The game does that by its own rules, so changing the text in one changes nothing.
- A long line can go on underneath, if that starts with two spaces.
- A line that starts with `#` is a note to yourself.
- Curly quotes, long dashes and other things that a word processor puts in are turned back into plain ones.

## Try it out

**In the game:** press **Edit the script** under the picture. It opens at the last thing that was said. Press **Use it**, and your game carries on with the
new words. They are kept in your browser, only for you, until you put the original back. **Copy** or **Download** gets
the text out, so that it can replace the file in the project for everybody.

**In the project:** change the file, then run

```sh
npm run check:scripts   # lists everything that's wrong, by file and line
npm run build:words     # looks up how to pronounce new words
npm run build           # puts it in the game
```

Or do all three, and have the remastered games' voices record the new lines too: `npm run voices -- update`. [voices.md](voices.md) has more about that.

If something doesn't fit, both say where and why, and the game is never built with it:

```
people.txt, line 24: Each kid needs a version of this line, and there is none for GUS. Use KID: for a line that anybody can say.
things.txt, line 33: "enormous jar of pickles" is too long. There's room for 18 letters.
```

## Who is talking

| Name | Who that is |
| --- | --- |
| `KID:` | Whichever kid is being played |
| `ROXY:` `GUS:` `DEE:` in a row | One line each, of which only the kid being played says theirs. All three need one |
| `ROXY (only):` | That kid, whoever is being played. For scenes that all of them are in |
| `NARRATOR:` | The narrator, who is only read, never heard |
| `VOICE:` | The narrator, repeating what something unseen says. The words between "double quotes" are whispered out loud |
| `ENDING:` | The last card of an ending. It's the last line of its scene |
| Anybody else | A character, such as `CLERK:`, `PELL:` or `AUNT:` |

The kids go by their part, since three different kids are cast every night. In the Drive-In, `ROXY` has seen the movie eleven times, `GUS` is hungry and `DEE`
fixes cars. In the house, `BADGE` has a merit badge for everything, `TAPE` records everything and `DARE` never says no. In the harbor, `DOUBT` has a normal explanation for everything, `SHELL` makes friends with anything in a shell and `DEAL` has never paid full price. In the abbey, `PRISM` sees what hides in white light, `CHORD` hears the hum in stone and glass and `VEIL` reaches calmly into shadow.
In 2026, `HOPE` loves robots, `FEAR` has seen the movie, and `PIP` is a robot, and the same one every night.

Some characters are there twice, because they are drawn differently: `CRUMB` is in his booth and `CRUMB OUT` is out of it, `MUMMY` is in the parking lot and
`FILM MUMMY` is back in the movie, `PAL IN` is the friend behind the door and `PAL` is the friend once out. `BOSS` is whoever gives the orders in the cellar tonight. `THIEF` is whoever took the sea tonight, and `UNDER` is whatever was under it. `PAL` holds the door in 1987, and `GUARD` is the same friend in 2026. `CRADLE` is whatever is in the nursery tonight.

## Blanks

A word in curly brackets is filled in once the game knows it.

| Blank | Becomes |
| --- | --- |
| `{gus}` | The name of whoever plays that part tonight |
| `{gus.wearing}`, `{gus.garment}` | "a yellow shirt", "shirt" |
| `{you}` | In a reaction: the kid who is being talked to. `{you.wearing}` works too |
| `{them}` | The kid that a scene or a reaction is about, such as one who is gone |
| `{pal}` | In the house: the friend they came for |
| `{thief.name}`, `{under.wants}` and others like them | In the harbor: a word about whoever took the sea, or what was under it. Those lists are in `people.txt` |
| `{gift.a}` | What somebody has for the kids tonight, such as "a jar of fireflies" |
| `{occasion.end}` | What came of whatever is on tonight, such as a birthday or a fog. Those lists are in `extras.txt` |
| `{bonus.a}` | In `extras.txt`: the thing that makes another way to win work |
| `{food.kind}` and others like it | A word about whatever the night needs. Those words are in the lists in `things.txt` |

You can leave a blank out, or use one again anywhere else in the same part of the file. If one can't be filled in where you put it, the check tells you which ones can.

## Lists

`WORDS:` is a list of short texts that other lines, or the game, ask for by the word in front of the colon. Change what comes after it.

```
WORDS: Jar of pickles
a: a jar of pickles
kind: pickles
```

`Names of the verbs` have room for 8 letters, and `Names of things to carry` for 18.

## Reactions

`talk.txt` is different. Under a `REACTION:`, every line stands on its own, and the game picks one that fits the moment and hasn't been said yet. Add as
many as you like. The `[rules]` above the lines say when they fit, and here they do count.

```
REACTION: chat, point
[news: reelBack]
ROXY: We have reel three! I nearly kissed the can.
GUS: We got the movie wheel. Number three. It's the good one.
DEE: We have reel three. It goes on the projector.
```

The title says which talk it belongs to, and which part of it: an `opener` comes first, then a `point`, then sometimes a `kicker`. Any opener has to make sense before
any point. When several reactions fit, the game takes the one that asks for the most, so there's always room for a special case.

A name can have an outfit behind it, as in `CLERK (hotdog):`, for a line that's only said to a kid who wears that. It has to be one that the scenario deals: they're listed in `src/cast/wardrobe.ts`. `GUS, DEE:` is a line that either could say.

| Rule | The lines fit when |
| --- | --- |
| `news: reelBack` | The speaker knows this and the listener doesn't. After hearing it, they do |
| `just saw reelBack` | It has just happened in front of the speaker |
| `knows reelBack`, `does not know reelBack` | The speaker knows it, or doesn't |
| `listener knows reelBack`, `listener does not know reelBack` | The same for the listener |
| `friends`, `not speaking` | How the two are getting along |
| `talking to gus`, `not talking to gus` | Who is listening |
| `here: snackBar`, `not here: snackBar` | Where they are |
| `with gus`, `not with gus`, `with everybody` | Who else is there |
| `if ruined`, `if not ruined` | Something has happened, whether anybody knows or not |
| `if beam is 1` | A thing is in that state |
| `if crumbOut is in lot`, `if crumbOut is not in lot` | Somebody is in that room |
| `last` | Nothing is said after this one, not even a kicker |

Several rules go in the same brackets with `;` between them, and all of them have to fit. `Me` at the end of a name stands for the speaker, and `Them` for each of
the other kids in turn: `[knows missedThem; if lostThem]` is about a friend who is gone, and the line can call that friend `{them}`.

What can be known is listed under `facts` in each scenario's `catalog/dialog.ts` and `catalog/givers.ts`.

Everybody needs at least one line without any rules for whatever they can always be asked, so that they never run out of things to say. The check looks after that. A line that
mentions one of the kids by name is left out by itself once that kid is gone.

Nothing in `talk.txt` can change whether a night can be won. A clue that nobody can do without belongs in one of the other files, where it's said every time.

## For whoever writes the rules

A rule asks for its words by the title of the scene and the number of the part, counted between stage directions:

```ts
const { cue, words, word, reactions } = open('people');

on('whatis', 'coinReturn', ...cue('What is: coin return'))
```

`src/script/parse.ts` reads the files, `src/script/use.ts` hands them to the rules, and `src/script/check.ts` finds what's wrong with an edited one. A rule that asks for a scene that isn't
there, or a scene that no rule asks for, is a mistake like any other. `src/content/scripts.ts` lists the files a scenario has.
