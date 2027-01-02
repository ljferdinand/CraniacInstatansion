# Craniac Instansion

A point-and-click adventure in the style of the Commodore 64's Maniac Mansion. The goal is a
game that builds a new, solvable story each time you play, in the browser or in ScummVM.

There are five scenarios to choose from:

- **The House on Dredge Hill**: a friend went up to the old house to use the phone, and is still there. Ten rooms, a
  family with alarming house rules, and something in the cellar that gives the orders.
- **Drive-In of the Damned**: nine places and one unraveling mummy, who has climbed out of his movie.
- **Low Tide**: the sea left Slack Harbor on Sunday, and the town says it's fine. Nine places, a harbor bell that must be rung
  last, somebody who has the sea, and whatever was under it.
- **Chiaroscuro: The Living Light**: twilight has forgotten how to end above the Abbey of Seven Panes. Six places, a broken
  light to mend, and something tall and quiet in the mirror beside it. Gentler than the others, in the spirit of Loom.
- **Station Zero**: eleven people work at the bottom of the world, and tonight the cook laid twelve plates. Eight places and a
  whodunit: three clues say who the extra one is, a fourth says whether it's a nice one, and then somebody has to say so.

The computer that lists them says `READY.` underneath. It's polite to say something back.

Every new game deals a new night from a catalog of pieces: who has what, what they want for it, what
can ruin the night, where a kid could be lost, and which bad endings are waiting. Nearly every night also has
another way to win, and now and then something stranger. It also casts three different kids from 16 heads, 5 skin
colors, 16 haircuts, 16 names and a wardrobe of outfits for each scenario. A solver proves each night can be won before it starts, and
that only the planted choices can ruin it. The game can tell you when you've ruined a night, and let you take it back.
The browser player and the ScummVM export both read the same game file.

## Play it

You need Node 22.18 or newer.

```sh
npm install
npm run build
```

Then open `build/web/index.html` in a browser. It is one file, needs no server, and saves the game as you play, one game for each scenario.
**Other scenarios** goes back to choosing. A link can end in `?show=drivein&night=K7Q2M` to open a certain night.
`build/web/cast.html` shows every part a kid can be made of, and lets you mix them.

| Do this | With |
| --- | --- |
| Pick a verb, then a thing | Left click or tap, or the keys `QWERT` / `ASDFG` / `ZXCVB`, laid out like the verbs |
| What is (look) | Right click |
| Switch kids | The verb New kid |
| Turn music off, or make people speak, babble or keep quiet | The buttons under the game, or **Settings** (browser only) |
| Switch the Drive-In, Dredge Hill or Low Tide between Original and Remastered | **Settings**: the gear, or `Esc` (browser only) |
| Skip speech | Click (browser only) or `.` |

**With fingers** (browser only), the verbs and what you're carrying become large buttons next to the picture, in the original look and in the remasters.
It happens by itself on a touch screen. On a Mac with one, where touches pass for clicks, turn on **Settings > Large buttons**.

| Do this | With |
| --- | --- |
| Pick a verb, then a thing | Tap them. A tap close to something counts |
| See what's under your finger | Press and slide. It happens when you let go, and sliding off calls it off |
| Name everything you can touch | Hold still |
| Open or shut something, or else look at it | Tap it twice. That never does anything that could ruin a night |
| Use something you carry, or give it | Drag it up onto a thing, or onto a person. Pick another verb first to do that instead |

**With a controller** (browser only), the left stick moves the pointer and the D-pad jumps from thing to thing. These are the names on an Xbox one. The game shows
the ones on yours, and **Settings > Controller** changes what they do, the speed, and which stick is which.

| Do this | With |
| --- | --- |
| Do it, or skip speech | `A` |
| Cancel, What is, New kid | `B`, `X`, `Y` |
| Pick a verb | Hold `RT`, choose, and let go. Or step through them with `LB` and `RB` |
| Use something you carry | Hold `LT`, choose, and let go. `X` looks at it |
| Name everything | Hold `View` |
| Settings | `Menu` |

Look at another kid (What is) to hear what they've seen, and heckle one to find out how they take it. Friends remember.

**Watch a demo** makes the game play itself, at double speed: a full win, a win with a kid missing, then every way to lose a kid, every way to ruin a night, and every
bad ending. Pick any of them from the list. Your own game waits, and nothing in a demo is saved or counts. After changing the
catalog, run `npm run build:demos` to work the demos out again, or `npm run build:demos -- dredge` for one scenario. Demos are for the browser only.

## The remasters

Drive-In of the Damned, The House on Dredge Hill and Low Tide can also be played as high resolution pixel art: four dots for every one the original has, every place and person redrawn, people who move
like the real people they were traced from, word balloons, a band instead of a sound chip, voices with a modeled throat, footsteps and weather. It is the
same game underneath, so the nights, puzzles, lines, endings and saves are the same too. Pick it on the cover, or switch in **Settings** at any moment: the
night carries on from exactly where it was. It is for the browser only.

It lives in `src/web/remaster`:

- `pixel/` has the painter, which knows color ramps, textures and lamps but no smooth edges, and everything painted with it: `rooms/` (the house is in `rooms/dredge/`, Slack Harbor in `rooms/lowtide/`), `things.ts`,
  `creatures.ts` for whoever isn't a person, the panel and the balloons. A place is painted once, on a thread of its own, and lamps, flies and flames are drawn over it for every picture.
- `roto/` has the people: `motion.ts` is the recorded motion, and `figure.ts` draws anybody in any frame of it. [Its README](src/web/remaster/roto/README.md)
  says where the recordings come from.
- `sound/` has the band, the voices and the feet.

### Recorded voices

The remasters can play recordings of the lines, from an actor or from anything else that talks. Lines without one are still spoken by the modeled throat.

1. `npm run voices -- sheet drivein` writes a sheet for each character to `build/sheets/drivein`: every line, and what to call its recording.
2. Put recordings in `recordings/drivein/<character>/`, as `.wav`, `.mp3`, `.flac` or another usual kind.
3. After `npm run build`, `npm run voices -- pack drivein` compresses them, evens out how loud they are, and puts them next to the page. It needs ffmpeg and
   [Velvet](https://github.com/marcoarment/velvet-mp3), a public domain MP3 encoder (`brew install marcoarment/tap/velvetmp3` or `cargo install velvetmp3`). `KBPS=64` before
   the command makes larger files that sound better; it's 48 otherwise. Recordings of lines that were rewritten since are left out.

The page only fetches the lines that can be said on the night being played.

Until there are actors, `tools/voices/record.py` records the lines with [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) (Apache License 2.0). It copies the voices in
`tools/voices/cast`, three moods for each character, and `tools/voices/casting.json` says who has which. It needs Python with `pip install qwen-tts sherpa-onnx`, and the
speech recognizer from `sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2` (sherpa-onnx's `asr-models` release on GitHub) unpacked in `vendor/parakeet`:

```sh
npm run voices -- sheet drivein
python tools/voices/record.py drivein           # every line without a name in it
python tools/voices/record.py drivein --named   # and then those with names
```

It can be stopped at any time and carries on where it was. To recast somebody, replace their three clips and the words in `cast/lines.json`, and delete their recordings.

A recording belongs to the exact words of a line. Change the line, and it goes back to the modeled voice until somebody records it again. Run `sheet` again to
see how many are done. Browsers only let a page fetch its recordings from a server, so a page opened from disk plays without them.

The lettering was turned into dots by `tools/build-letters.ts` from Jersey 10, Jersey 15, Tiny5, Creepster, Oleo Script, New Rocker, Piedra, Black Ops One and Cinzel Decorative, all under the SIL Open Font
License, from [Fontsource](https://fontsource.org).

## The title screens

Each scenario's title is a painting in code, `rooms/title.ts`, made with `src/content/brush.ts`: it works in light rather than in colors, and only turns the finished picture into the
game's 36 colors, dithered, at the end. The page brings the finished pictures along instead of painting them when it opens. The names were traced by `tools/build-signs.ts` from Oleo Script,
Creepster, New Rocker, Piedra, Uncial Antiqua, Cinzel Decorative and Black Ops One, all under the SIL Open Font License. Run it again after changing a name.

## Rewrite what they say

Every line in every scenario is in plain text files, laid out like a screenplay. Press **Edit the script** under the game to change them and carry on
playing with your own words, or edit the `script` folder of a scenario in `src/content` for good. Rewording a line can't break a puzzle, and a mistake is
pointed out by file and line. [docs/scripts.md](docs/scripts.md) explains how the files work.

## Export it to ScummVM

This needs git, gcc, make, bison and xsltproc.

```sh
npm run scummc        # once: fetches and builds the ScummC compiler into vendor/
npm run build:scumm   # writes build/scummvm
```

That exports the Drive-In's first handmade night. To export a night you played, use its scenario and the number shown under
the game: `npm run build:data -- dredge K7Q2M` first, then `npm run build:scumm -- dredge`. The scenarios are `dredge` and `drivein`. In ScummVM the game always tells you when
you've ruined the night. Save it yourself if you want to take things back.

In ScummVM, choose Add Game and pick `build/scummvm`. ScummVM lists it as "Day of the Tentacle",
because it only recognizes version 6 games by filename. You can rename it there.

People speak out loud there too, which makes the export about 60 MB. ScummVM hides words that are spoken unless you ask for them: press Ctrl+T
in the game until it says "Speech and Subtitles". For babble instead, and a tenth of the size, run `npm run build:scumm -- dredge babble`.

## Check it

```sh
npm run check     # types
npm run check:scripts   # what's wrong with the scripts, by file and line
npm test          # rules, solver, and full playthroughs by mouse
npm run compare   # same clicks in both players, comparing speech and every pixel, to the good ending
npm run compare -- smallTalk   # the same for a stroll that only talks to people
npm run compare -- reelSeven   # the same for a bad ending, or a way to ruin the night
```

Put `COMPARE_GAME=dredge` in front to compare the house instead of the Drive-In, once it has been exported.

`compare` needs `scummvm`, `Xvfb`, `xdotool` and ImageMagick, and leaves its screenshots in `build/compare`.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/format` | The game format, its checks, and the screen layout. See [docs/format.md](docs/format.md) |
| `src/content` | `shows.ts` lists the scenarios, and `dredge/` and `drivein/` hold one each: `script/` for every word that is said or read, `rooms/` for art, `sprites.ts` for characters, `game.ts` for what is always there, `rules.ts` for what happens in every night, `catalog/` for the pieces nights are dealt from, `demos.json` for the demos, `tunes.ts` and `voices.ts` for sound. `drivein/night.ts` is the first handmade night. `chiaroscuro/easel.ts` paints that scenario from materials and lamps. Files next to them are shared by all scenarios |
| `src/web/input` | Fingers and controllers, for every look: `layout.ts` decides where the buttons go, `glass.ts` is what lies over the picture and takes gestures, `deck.ts` has the buttons, and `pad.ts` the controller. What a fingertip means is in `src/core/reach.ts`. A view draws its own buttons with a `deck`, see `src/web/view.ts` |
| `src/script` | Reads the scripts, hands them to the rules, and finds mistakes in them. See [docs/scripts.md](docs/scripts.md) |
| `src/generator` | Deals a night from a catalog, and proves it. It knows nothing about any one scenario |
| `src/cast` | The mix-and-match kids: `heads.ts`, `hair.ts`, `outfits.ts`, `wardrobe.ts` (who wears what where), `names.ts`, and `cast.ts`, which rolls and draws them |
| `src/web` | The page. `view.ts` says what another way of showing a night has to do, `views.ts` lists them, and `remaster/` is the remastered Drive-In, Dredge Hill and Low Tide: `pixel/`, `roto/` and `sound/` |
| `src/core` | Rules, solver, movement, drawing, the synthesizer and the talking (`phonetics.ts`, `speech.ts`), with no browser code |
| `src/scumm` | The ScummVM exporter |

## Credits

- Font: [font8x8](https://github.com/dhepper/font8x8) by Daniel Hepper, public domain.
- Pronunciations: the [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict), Carnegie Mellon University. Its license is in `src/content/lexicon.ts`.
- Motion in the remasters: the data used in this project was obtained from [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu). The database was created with funding from NSF EIA-0196217.
- 3D drawing in the browser: [three.js](https://threejs.org) (MIT). Fonts: Creepster by Font Diner (SIL Open Font License) and Special Elite by Astigmatic (Apache License 2.0).
- ScummVM games are compiled with [ScummC](https://github.com/AlbanBedel/scummc) by Alban Bedel (GPL). It is
  downloaded as a separate tool and is not part of this repository.
