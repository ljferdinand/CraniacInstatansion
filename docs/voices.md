# The recorded voices

The remastered games play recordings of the lines. When you rewrite a line, its recording no longer fits, and one command makes a new one. Nothing here needs Claude, or a
connection once it's set up: the voices are made on your own computer.

## The short version

1. Change what you like in `src/content/<game>/script/*.txt`. [scripts.md](scripts.md) explains those files.
2. Double-click **update-voices.command** in Finder, or run `npm run voices -- update` in Terminal.
3. Listen to the new recordings on the page that opens, and send back any that sound wrong. Run the update again to record those again.
4. Play the game from the link at the top of that page.
5. Keep it, with git: `git add -A`, `git commit -m "New lines"` and `git push`. Recordings are too large for that, so they stay on this computer.

## Setting up, once

You need a Mac with Apple silicon, [Homebrew](https://brew.sh), Node 22.18 or newer, and about 15 GB of room.

```sh
git clone https://github.com/ljferdinand/CraniacInstatansion ~/Craniac
cd ~/Craniac
bash tools/voices/setup.sh
```

That installs ffmpeg, Velvet and a Python of its own in `vendor/voices`, downloads the voice model (4.2 GB) and the speech recognizer (480 MB), and copies the recordings
there are already, so that only changed lines need recording. It looks for those in `~/Claude/craniac-voices`. If they are somewhere else, name the folder: `bash tools/voices/setup.sh ~/elsewhere/recordings`.
It's safe to run again. It only adds what is missing, such as recordings that were finished since.

## What an update does

1. **Checks the scripts.** A mistake is listed by file and line, and nothing else happens until it's fixed.
2. **Finds the lines without a recording.** A recording is named after the exact words, so a changed line is simply a new one. It shows what it found and how long that takes.
   More than 500 lines and it asks first.
3. **Records them** with the voice of whoever says them. A speech recognizer listens to every take, and a bad one is tried again, up to three times.
4. **Packs them** as small MP3 files. Everything packed before is kept, so this takes seconds.
5. **Builds the game** in `build/web`, and opens the page to listen on.

Ctrl+C stops it at any time. What's finished is kept, and the next update goes on from there.

An M4 Pro records about 55 lines a minute, and the checks and the model take a minute or two each time. A line with a kid's name or outfit in it is recorded once for everybody it could be
about, so one such line can turn into dozens.

If you put old words back, their old recording is used again. None are ever deleted.

## Commands

| Command | What it does |
| --- | --- |
| `npm run voices -- update` | All of the above, for every remastered game |
| `npm run voices -- update dredge lowtide` | Only for these games |
| `npm run voices -- status` | Says what would be recorded, and changes nothing |
| `npm run voices -- listen` | Opens the listening page and the game, without updating |

After `update`, `--yes` records any amount without asking, and `--no-listen` ends without opening the page.

In front of the command, `KBPS=64` makes larger files that sound better, instead of 48. `PART_KB=1500` puts them in fewer files, for a place that only takes so many. A claude.ai page takes 512.

## When a voice gets it wrong

On the listening page, find the line. Searching works for words, characters and games.

- **Again** records it once more, and it comes out a little different every time.
- **Again, calmer**, **bigger** or **hushed** also picks the mood. Otherwise the words do: capitals and exclamation marks are big, and "..." or "shh" is hushed.
- **Keep the old one after all** undoes that, until the next update.

If a name or an odd word is always said wrong, spell it the way it sounds in `tools/voices/sounds.txt`, then send the line back.

**Only what was hard to make out** shows the lines that the recognizer didn't understand. Often the recording is fine, and it only spelled something differently.

A line that is shown in two parts is recorded in one go and cut in between. If another line shares one of the parts, that part keeps the recording it has. If the two don't fit together, send
the line back, and both are recorded again.

## The original games

They don't use recordings. Their home computer voice makes up every line as it goes, so new lines work there at once. When it doesn't know how to pronounce a new word, the update says so at the end,
and the word has to be spelled out in `src/content/lexicon.ts`. Chiaroscuro, Station Zero and Be Not Afraid have no remaster yet, so an update only checks their scripts and puts them in the game.

## Using an actor

`npm run voices -- sheet drivein` writes a sheet for each character to `build/sheets/drivein`: every line, and what to call its recording. Put the recordings in
`recordings/drivein/<character>/`, as `.wav`, `.mp3`, `.flac` or another usual kind, and remove the ones they replace. Then run an update.

## How it fits together

| File | What it does |
| --- | --- |
| `tools/voices.ts` | The commands |
| `tools/voices/lines.ts` | Deals 300 nights of a game and collects everything anybody can say, and finds what has no recording |
| `tools/voices/update.ts` | An update, step by step |
| `tools/voices/record.py` | Records with [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) (Apache License 2.0), and cuts lines into the parts they're shown in |
| `tools/voices/pack.ts` | Evens out how loud they are, and packs them with ffmpeg and [Velvet](https://github.com/marcoarment/velvet-mp3), a public domain MP3 encoder |
| `tools/voices/listen.ts`, `listen.html` | The listening page. Only this computer can open it |
| `tools/voices/cast/`, `casting.json` | The voices, three moods for each character, and who has which. To recast somebody, replace their three clips and the words in `cast/lines.json`, and move their recordings away |
| `recordings/<game>/` | Every recording. `recordings/replaced` has the last one of each that was sent back, and `moods.json` the moods you picked |

Recordings are the one thing that can't be made again exactly, since every take is different. They're worth a backup.
