/**
 * What a scenario is made of, as plain data. The generator knows nothing about any particular scenario, so new pieces, or a
 * whole new scenario, can be added by handing it a bigger catalog.
 *
 * Rules in a catalog can leave blanks, which are filled in once a run has been dealt:
 *   `$gift`, `$food`   the id of whatever ended up in that slot
 *   `{gift.a}`         a word about it, from the item's `words`
 * `$gift` is what a giver hands over. Any other slot is named after a need, such as `light` or `food`.
 */
import type { Actor, Clock, Doom, Ending, Fact, Game, Loss, Talk, Piece, Image, Room, RoomObject, Rule, Step } from '../format/types.ts';

type Words = Record<string, string>;

/** How the night starts out differently because of something. */
export interface Setup {
  states?: Record<string, number>;
  flags?: string[];
}

/** Something a kid can carry. */
export interface Item {
  id: string;
  name: string;
  /** Needs this meets. */
  serves: string[];
  words: Words;
  rules: Rule[];
  /** Things that must be found first, for an item that is made instead of given. Such an item has no giver. */
  madeFrom?: string[];
}

/** Somebody or something that hands over one item, usually at a price. */
export interface Giver {
  id: string;
  /** Only one giver per place, e.g. two ways to get into the same ticket booth. */
  place?: string;
  needs: string[];
  /** What it can hold, with a line for handing over each. The rules use it as `{gift.line}`. */
  holds: Record<string, string>;
  /** Items it can only hold when one of its needs is met by a certain item, e.g. an empty jar only comes from a full one. */
  only?: Record<string, { need: string; item: string }>;
  /** Shown lying there, instead of only turning up in a pocket. */
  shows?: { room: string; box: [x: number, y: number, w: number, h: number]; stand: RoomObject['stand']; within: string; pictures: Record<string, Image> };
  setup?: Setup;
  rules: Rule[];
  /** Extra rules for when it holds a certain item. */
  holding?: Record<string, Rule[]>;
  /** What there is to know about it, and what people say about that. */
  facts?: Fact[];
  pieces?: Piece[];
}

/** Something a run can need. */
export interface Need {
  id: string;
  /** Rules for meeting it. */
  rules?: Rule[];
  setup?: Setup;
  /** How often it's no trouble at all tonight, and how that looks. */
  spare?: { chance: number; setup: Setup; words: Words };
}

/** The name is for lists of what can go wrong. It isn't part of the game that gets built. */
export interface NamedDoom extends Doom {
  name: string;
}

/** A way to make a run impossible by wasting something it needs. */
export interface Ruin extends NamedDoom {
  /** Items this can waste. `$item` in the rules. */
  items: string[];
  /** Only for the item that this giver wants. */
  wantedBy?: string;
  /** Only when this giver is, or isn't, in the run. */
  withGiver?: string;
  withoutGiver?: string;
  rules: Rule[];
}

/** A way for a night to take one of the kids. It has to leave the others able to win, and give up on winning once only one is left. */
export interface KidLoss extends Loss {
  /** For lists of what can go wrong. */
  name: string;
  withoutGiver?: string;
  rules: Rule[];
  dooms: NamedDoom[];
}

/**
 * Something about a run that isn't a thing to find, such as who is behind it all, or what sort of night it is. A run has one twist of each `kind`, and any line can mention it:
 * for the kind `boss`, `{boss.name}` is one of its words and `$boss` is its id, which is also its character's. Its words can have blanks about the other kinds in them.
 */
export interface Twist {
  id: string;
  kind: string;
  words: Words;
  /** Needs that a run with this twist has to meet, on top of the scenario's own. */
  goals: string[];
  actor?: Actor;
  /** Its rules, for when no other piece has a better idea. */
  rules: Rule[];
  facts?: Fact[];
  pieces?: Piece[];
  /** What happens at the end of the opening. */
  opening?: Step[];
}

/** A bad ending, with everything it needs brought along. */
export interface BadEnding extends Ending {
  /** `always` is in every run. `drift` is where a ruined run ends up, and a run has one. The rest are dealt. */
  kind: 'always' | 'drift' | 'dealt';
  withGiver?: string;
  /** Only when this twist, or one of these, is in the run. */
  withTwist?: string | string[];
  rules: Rule[];
  flags?: string[];
  rooms?: Room[];
  objects?: { room: string; object: RoomObject }[];
  clock?: Clock;
  dooms?: NamedDoom[];
}

/**
 * Something that isn't in every run, dealt on top of a run that can already be won without it. Nothing it brings is ever needed, so it can't leave
 * anybody stuck, and it can't be the reason that a run is ruined.
 */
export interface Extra {
  id: string;
  /**
   * `alternate` is another way to win. A run has one of them. `lucky` comes up whenever the right givers are in the same run. `wild` is rare, and a run
   * has one at most.
   */
  kind: 'alternate' | 'lucky' | 'wild';
  /** Where a player can find out about it. */
  sign: { verb: string; a: string };
  /** What the good ending it leads to is called. Without one, it's only something odd that can happen. */
  name?: string;
  /** A need to be met by one more item, which the rules call `$bonus`. The item comes from a giver who asks for nothing, and none of the ruins waste it. */
  bonus?: string;
  /** The goal that nobody has to meet this way. If that one is no trouble tonight anyway, this isn't dealt. */
  instead?: string;
  withGivers?: string[];
  /** Its rules. The ones that reach its ending stop working once a run is ruined. */
  rules: Rule[];
}

/** Dialog for any night. Givers can add to it. Pieces about things that aren't in a run are left out of it. */
export interface Dialog {
  talks: Talk[];
  facts: Fact[];
  pieces: Piece[];
  /** Said by a friend who has just seen something happen. */
  aside: string;
}

export interface Scenario {
  /** Everything that is there every time, with rules for when nothing special applies. */
  base: Game;
  /** Needs that every run has to meet. */
  goals: string[];
  needs: Need[];
  items: Item[];
  givers: Giver[];
  twists?: Twist[];
  ruins: Ruin[];
  losses: KidLoss[];
  endings: BadEnding[];
  extras?: Extra[];
  dialog: Dialog;
  /** How much there is in a run. */
  size: { givers: [least: number, most: number]; ruins: [least: number, most: number]; losses: number; dealt: number };
}

/** Everything that was decided for one run. */
export interface Plan {
  /** One of each kind, if the scenario has any. */
  twists?: string[];
  /** Which needs are no trouble tonight. */
  spared: string[];
  /** The item meeting each need: goals by name, and what a giver wants or an item is made from as `giver.need`. */
  meets: Record<string, string>;
  /** Who has each item. Items that are made aren't listed. */
  has: Record<string, string>;
  /** Ruins, with the item each one wastes. */
  ruins: { id: string; item: string }[];
  losses: string[];
  endings: string[];
  /** What was dealt on top. The items of those are in `meets` as `extra.need`, and in `has`. */
  extras: string[];
  /** Decides which of the lines that fit equally well come up first. */
  voice: string;
}
