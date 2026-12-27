# Craniac Instansion

A point-and-click adventure in the style of the Commodore 64's Maniac Mansion. The goal is a
game that builds a new, solvable story each time you play, in the browser or in ScummVM.

So far there is one handmade night of **Drive-In of the Damned**: three kids, nine places and one
unraveling mummy. The puzzles are the same every time for now, but each new game casts
three different kids from 16 heads, 5 skin colors, 16 haircuts, 16 outfits and 16 names.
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

## Export it to ScummVM

This needs git, gcc, make, bison and xsltproc.

```sh
npm run scummc        # once: fetches and builds the ScummC compiler into vendor/
npm run build:scumm   # writes build/scummvm
```

The game exports with its original kids. To export the cast you played with, use the number shown under
the game: `npm run build:data -- K7Q2M` first, then `npm run build:scumm`.

In ScummVM, choose Add Game and pick `build/scummvm`. ScummVM lists it as "Day of the Tentacle",
because it only recognizes version 6 games by filename. You can rename it there.

## Check it

```sh
npm run check     # types
npm test          # rules, solver, and full playthroughs by mouse
npm run compare   # same clicks in both players, comparing speech and every pixel
```

`compare` needs `scummvm`, `Xvfb`, `xdotool` and ImageMagick, and leaves its screenshots in `build/compare`.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/format` | The game format, its checks, and the screen layout. See [docs/format.md](docs/format.md) |
| `src/content` | Drive-In of the Damned: `rooms/` for art, `sprites.ts` for characters, `game.ts` for what is where, `rules.ts` for the story and jokes, `tunes.ts` and `voices.ts` for sound |
| `src/cast` | The mix-and-match kids: `heads.ts`, `hair.ts`, `outfits.ts`, `names.ts`, and `cast.ts`, which rolls and draws them |
| `src/core` | Rules, solver, movement, drawing and the synthesizer, with no browser code |
| `src/web` | The browser page |
| `src/scumm` | The ScummVM exporter |

## Credits

- Font: [font8x8](https://github.com/dhepper/font8x8) by Daniel Hepper, public domain.
- ScummVM games are compiled with [ScummC](https://github.com/AlbanBedel/scummc) by Alban Bedel (GPL). It is
  downloaded as a separate tool and is not part of this repository.
