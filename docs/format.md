# The game format

A game is one JSON file holding only data, never code. `src/format/types.ts` is the full
definition; this page explains the ideas. `npm run build:data` checks a game and writes the file.

## Pictures

Pictures are rows of text. Each character is one double-wide pixel: a C64 color from `0` to `f`,
or `.` for see-through in characters.

- **Rooms** are 136 rows high and 160 to 640 characters wide (320 to 1,280 pixels).
- **Room colors:** a room names three colors any 8 by 8 tile may use. Each tile can add one more, from colors 0 to 7.
- **Characters** are 12 wide, drawn facing front, back and right. Left is a mirror image. The head,
  body and legs may each use three colors.

## Objects

Positions and sizes are multiples of 8 pixels. State 0 shows the room behind the object; states 1, 2
and so on show its pictures. Objects are listed front to back. An object can be `within` another
object's state, such as a jar inside an open trunk.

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
everybody or one per kid: `{ "roxy": "...", "gus": "..." }`.

## What gets checked

The build stops if a picture breaks the color rules, a rule names something that doesn't exist, or
text won't fit. A solver then tries every command from every situation. The build also stops if the
game can't be won, or if the player could ever get stuck.

## Current limits

- One rectangular floor per room, and nothing in a room can hide a character walking behind it.
- Four items in the whole game, so the inventory never scrolls.
- Two or more kids work, but "New kid" steps through them in order.
- No sound, and the browser player has no saved games.
