# Craniac Instansion

A point-and-click adventure in the style of the Commodore 64's Maniac Mansion. The goal is a
game that builds a new, solvable story each time you play, in the browser or in ScummVM.

So far there is one scenario, **Drive-In of the Damned**: three kids, nine places and one unraveling
mummy. Every new game deals a new night from a catalog of pieces: who has what, what they want for it, what
can ruin the night, where a kid could be lost, and which bad endings are waiting. It also casts three different kids from 16 heads, 5 skin
colors, 16 haircuts, 16 outfits and 16 names. A solver proves each night can be won before it starts, and
that only the planted choices can ruin it. The game can tell you when you've ruined a night, and let you take it back.
The browser player and the ScummVM export both read the same game file.

## Play it

You need Node 22.18 or newer.

```sh
npm install
npm run build
```

Then open `build/web/index.html` in a browser. It is one file, needs no server, and saves the game as you play.
`build/web/cast.html` shows every part a kid can be made of, and lets you mix them.

| Do this | With |
| --- | --- |
| Pick a verb, then a thing | Left click or tap, or the keys `QWERT` / `ASDFG` / `ZXCVB`, laid out like the verbs |
| What is (look) | Right click |
| Switch kids | The verb New kid |
| Turn music or voices off | The buttons under the game (browser only) |
| Skip speech | Click (browser only) or `.` |

Look at another kid (What is) to hear what they've seen, and heckle one to find out how they take it. Friends remember.

**Watch a demo** makes the game play itself, at double speed: a full win, a win with a kid missing, then every way to lose a kid, every way to ruin a night, and every
bad ending. Pick any of them from the list. Your own game waits, and nothing in a demo is saved or counts. After changing the
catalog, run `npm run build:demos` to work the demos out again. Demos are for the browser only.

## Export it to ScummVM

This needs git, gcc, make, bison and xsltproc.

```sh
npm run scummc        # once: fetches and builds the ScummC compiler into vendor/
npm run build:scumm   # writes build/scummvm
```

That exports the first handmade night. To export a night you played, use the number shown under
the game: `npm run build:data -- K7Q2M` first, then `npm run build:scumm`. In ScummVM the game always tells you when
you've ruined the night. Save it yourself if you want to take things back.

In ScummVM, choose Add Game and pick `build/scummvm`. ScummVM lists it as "Day of the Tentacle",
because it only recognizes version 6 games by filename. You can rename it there.

## Check it

```sh
npm run check     # types
npm test          # rules, solver, and full playthroughs by mouse
npm run compare   # same clicks in both players, comparing speech and every pixel, to the good ending
npm run compare -- smallTalk   # the same for a stroll that only talks to people
npm run compare -- reelSeven   # the same for a bad ending, or a way to ruin the night
```

`compare` needs `scummvm`, `Xvfb`, `xdotool` and ImageMagick, and leaves its screenshots in `build/compare`.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/format` | The game format, its checks, and the screen layout. See [docs/format.md](docs/format.md) |
| `src/content` | Drive-In of the Damned: `rooms/` for art, `sprites.ts` for characters, `game.ts` for what is always there, `rules.ts` for the story and jokes that are in every night, `catalog/` for the pieces nights are dealt from, `night.ts` for the first handmade night, `tunes.ts` and `voices.ts` for sound. What people say that depends on the night is in `catalog/dialog.ts` |
| `src/generator` | Deals a night from a catalog, and proves it. It knows nothing about any one scenario |
| `src/cast` | The mix-and-match kids: `heads.ts`, `hair.ts`, `outfits.ts`, `names.ts`, and `cast.ts`, which rolls and draws them |
| `src/core` | Rules, solver, movement, drawing and the synthesizer, with no browser code |
| `src/web` | The browser page |
| `src/scumm` | The ScummVM exporter |

## Credits

- Font: [font8x8](https://github.com/dhepper/font8x8) by Daniel Hepper, public domain.
- ScummVM games are compiled with [ScummC](https://github.com/AlbanBedel/scummc) by Alban Bedel (GPL). It is
  downloaded as a separate tool and is not part of this repository.
