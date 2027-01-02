/**
 * The game format. A game is plain JSON: the browser player and the ScummVM
 * exporter both read it, and neither knows anything about a particular game.
 */

/** Rows of pixels. Each character is a color code from the palette, or "." for transparent. */
export type Image = string[];

export type Facing = 'N' | 'E' | 'S' | 'W';
export type Point = { x: number; y: number };
export type Spot = Point & { face: Facing };

export interface Verb {
  id: string;
  name: string;
  /** Word between the two objects, e.g. "with". Verbs without one never take a second object. */
  prep?: string;
  /** Ask for a second object when the first has one of these traits. */
  promptOn?: string[];
  /** The kid does this from where they stand instead of walking over. */
  far?: boolean;
  /** Keyboard shortcut. */
  key: string;
}

export interface FrameSet {
  stand: Image;
  walk: Image[];
  talk: Image;
}

/** How a tune's part or a character's voice makes its sound. */
export type Wave = 'pulse' | 'saw' | 'triangle' | 'noise';

export interface Instrument {
  wave: Wave;
  /** Loudness next to the tune's other parts. */
  volume: number;
  /** How lopsided a pulse wave is, 0.5 being square, and how far it drifts from that. */
  width?: number;
  sweep?: number;
  /** Seconds to reach full loudness, to fall to the held level, and to fade once let go. */
  attack?: number;
  decay?: number;
  release?: number;
  /** Held level, from 0 to 1. */
  sustain?: number;
  /** Semitones of wobble. */
  vibrato?: number;
  /** Muffle everything above this many hertz. */
  cutoff?: number;
}

/**
 * Notes are words, one per step: "C4", "F#3" or "Bb2" plays, "-" holds, "." is silence. A letter after the
 * octave makes a chord: M major, m minor, 7 seventh, d diminished. Drums are kick, snare, hat, dum and tek.
 * Bars ("|") are only for reading.
 */
export interface Tune {
  id: string;
  /** Sixtieths of a second per step. */
  step: number;
  /** Loudness next to other tunes, 1 being normal. */
  volume?: number;
  parts: (Instrument & { notes: string })[];
}

/** The noise a character makes while talking. */
export interface Voice {
  wave: Wave;
  /** Middle pitch, where 60 is middle C, and how many semitones it strays. */
  pitch: number;
  spread: number;
  /** How hoarse, from 0. */
  rasp?: number;
  cutoff?: number;
  volume?: number;
  /** How they sound when they speak instead of babble. What isn't given is worked out from the rest. See `Speaker` in core/phonetics.ts. */
  speech?: { hz?: number; size?: number; pace?: number; swing?: number; breath?: number };
}

export interface Actor {
  id: string;
  name: string;
  /** Text color when speaking. */
  color: number;
  /** Without one, this character talks in silence. */
  voice?: Voice;
  traits: string[];
  kid?: boolean;
  at: Spot & { room: string };
  /** Where a kid stands to deal with this character. Kids don't need one. */
  stand?: Spot;
  /** West is the mirror image of east. Characters that never turn only need S. */
  costume: { S: FrameSet; N?: FrameSet; E?: FrameSet };
  /**
   * Somebody other than a kid who is cast like one. Characters with the same role are the same person, and lines can mention them by it.
   * With `rows`, only that much of them shows, from the top down, for somebody behind a counter. Only matters until the game is cast.
   * With `later`, it's that same person many years on: gray, and in the uniform with that id. They keep the name they go by now, and lines still know them by the role.
   */
  castAs?: { role: string; rows?: number; later?: string };
  /** A kid who is always played by themselves, and what lines can say about how they look. Only matters until the game is cast. */
  asIs?: { wearing: string; garment: string; remark: string };
}

export interface RoomObject {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  traits: string[];
  stand: Spot;
  /** Picture for state 1, 2, ... State 0 shows the room behind it. */
  images?: Image[];
  state?: number;
  /** Only present while another object is in the given state, e.g. inside an open trunk. */
  within?: { object: string; state: number };
  /** Never clickable in the room. It can still be handed to a kid by a rule. */
  offstage?: boolean;
  /** Drawn like any other object, but the pointer passes through it. */
  scenery?: boolean;
}

export interface Room {
  id: string;
  name: string;
  image: Image;
  /** The floor. Kids can stand anywhere inside it. */
  walk: { x1: number; y1: number; x2: number; y2: number };
  objects: RoomObject[];
  /** Plays while this room is on screen. Rooms that share a tune don't restart it. */
  tune?: string;
}

/** One line for everybody, or a line per kid. */
export type Line = string | Record<string, string>;

export type Cond =
  | { flag: string; is: boolean }
  | { state: string; is: number }
  | { has: string; is: boolean }
  /** Which kid the player is controlling, for things only one of them can do. */
  | { kid: string; is: boolean }
  /** Whether a character is in a room. */
  | { actor: string; in: string; is: boolean };

/** What a piece of dialog can ask on top of that. Only talk may depend on these, so nothing anybody says can change whether a game can be won. */
export type TalkCond =
  | Cond
  /** Whether the kid talking, or the one being talked to, knows a fact. */
  | { knows: string; is: boolean }
  | { youKnow: string; is: boolean }
  /** The fact somebody just witnessed, for an `aside`. */
  | { news: string }
  /** Who is being talked to. */
  | { you: string; is: boolean }
  /** Whether the kid being played is in a room. */
  | { here: string; is: boolean }
  /** Whether a kid is in the same room as the one being played. */
  | { with: string; is: boolean }
  /** How the two kids talking are getting along. */
  | { bond: 'warm' | 'cool'; is: boolean };

/**
 * A block of dialog: one of the lines that could fill one part of a talk. Pieces are listed best first. The first that fits and
 * hasn't been said is used.
 */
export interface Piece {
  talk: string;
  part: string;
  /** Who can say it. Without one, anybody can. */
  by?: string;
  when?: TalkCond[];
  /** An outfit the listener has to be in. Only until the game is cast, as are `{you}`, `{you.wearing}` and `{you.garment}` in the line. */
  wearing?: string;
  line: string;
  /** Passes a fact on to whoever is listening. */
  tells?: string;
  /** Nothing follows: the talk's later parts are skipped. */
  last?: boolean;
}

/** Something said in up to a few blocks, picked as it's said. */
export interface Talk {
  id: string;
  /** In order. Used pieces rest for good, unless a part starts `again` once it has run out. A part with nothing to say is skipped. */
  parts: { id: string; again?: boolean }[];
}

/** Something that can happen, and that kids know about once they've seen it or been told. */
export interface Fact {
  id: string;
  /** Can't ask about the kid being played. */
  when: Cond[];
  /**
   * Where it can be seen, for as long as it's true. `here` is only seen at the moment it happens, by whoever is in the room with the
   * kid being played. Without this, everybody finds out at once.
   */
  in?: string;
}

export type Step =
  /** `ego` is whichever kid the player is controlling; `narrator` has no body. */
  /** With `aloud`, for the narrator only, whatever is between double quotes is heard, in the voice of something that isn't there. */
  | { say: string; line: Line; aloud?: boolean }
  /**
   * Says something put together from pieces. `who` can also be `friend`, whichever other kid is in the room, if there is one, or `it`, the first
   * thing of the command.
   */
  | { talk: string; who: string }
  /** How the kid being played gets along with another: up or down. `it` and `other` are the first and second thing of the command. */
  | { bond: number; to: string }
  | { set: string; to: boolean }
  | { state: string; to: number }
  | { take: string }
  | { lose: string }
  /** Hand the first object of the command to the second. */
  | { handOver: true }
  | { goto: string; at: Spot }
  | { walk: string; to: Point }
  | { face: string; to: Facing }
  | { hide: string }
  /** Put any character somewhere, in any room. */
  | { place: string; room: string; at: Spot }
  /** Look at another place for a while. The camera stays there until `back`. */
  | { cut: string; x: number }
  | { back: true }
  | { wait: number }
  | { if: Cond[]; then: Step[]; else?: Step[] }
  /** The game is over. `as` names one of the game's endings; without it, the player won. */
  | { end: string; as?: string }
  /** Stop the music for good, apart from anything `tune` asks for later. */
  | { hush: true }
  /** Play this tune wherever the kids are, until another step says otherwise. Null goes back to the music of the room. */
  | { tune: string | null }
  /**
   * The kid being played is gone for good, in the way named by `as`. Whatever they carried goes to the next kid, who is played from here on.
   * From then on, steps that would move or voice a lost kid are skipped.
   */
  | { lost: 'ego'; as: string }
  /** Take a verb off the screen for good. */
  | { drop: string }
  /** Set a clock back to its first beat, so that whatever it counted down to takes as long as it did the first time. */
  | { rewind: string };

/** The first rule that matches a command runs. "#trait" matches by trait, "*" matches anything. */
export interface Rule {
  verb: string;
  a: string;
  b?: string;
  when?: Cond[];
  do: Step[];
}

/** A way for the story to finish. */
export interface Ending {
  id: string;
  name: string;
  good: boolean;
  /** Where the player can find out beforehand that this is a bad idea. */
  sign?: { verb: string; a: string };
}

/** A way for a kid to be lost. The others play on. */
export interface Loss {
  id: string;
  /** Where the player can find out beforehand. */
  sign?: { verb: string; a: string };
}

/** A choice that leaves the game impossible to win, and how to tell it was made. */
export interface Doom {
  id: string;
  when: Cond[];
  sign?: { verb: string; a: string };
}

/**
 * Something that moves on by itself. After each of the player's commands, if `when` was true both before and after it, the
 * next beat runs. A clock that stops and starts again carries on where it was, unless a step has `rewind` it.
 */
export interface Clock {
  id: string;
  when: Cond[];
  beats: Step[][];
}

export interface Game {
  format: 1;
  id: string;
  title: string;
  flags: string[];
  verbs: Verb[];
  actors: Actor[];
  rooms: Room[];
  rules: Rule[];
  tunes?: Tune[];
  /** The tune for the ending. */
  finale?: string;
  endings?: Ending[];
  dooms?: Doom[];
  losses?: Loss[];
  clocks?: Clock[];
  talks?: Talk[];
  pieces?: Piece[];
  facts?: Fact[];
  /** The talk for a friend who has just seen something happen. */
  aside?: string;
  start: { kid: string; do: Step[] };
  /** What a kid does when whoever is playing hasn't done anything for a while, comes back to a saved game, or takes a choice back. Only the browser player has these. */
  moments?: Partial<Record<Moment, Step[]>>;
}
export type Moment = 'lull' | 'cameBack' | 'tookBack';
