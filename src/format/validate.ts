/** Finds mistakes in a game before either player sees it. Returns readable messages. */
import type { Cond, FrameSet, Game, Image, Line, Point, Room, Step } from './types.ts';
import { ACTOR_W, ACTOR_W_MAX, INV_NAME_MAX, PALETTE, ROOM_H, TICKS_PER_FRAME, colorOf, VERB_COLS, VERB_NAME_MAX, VERB_ROWS } from './screen.ts';
import { FONT_FIRST, FONT_LAST } from './font.ts';
import { paginate } from './text.ts';
import { Index, arrival } from '../core/logic.ts';
import { factIn, isPlain } from '../core/talk.ts';
import { readNotes } from '../core/synth.ts';

/** ScummVM characters have room for this many colors, not counting see-through. */
const ACTOR_COLORS = 31;

export function validate(game: Game): string[] {
  const errors: string[] = [];
  const err = (msg: string) => void errors.push(msg);

  const verbs = new Set(game.verbs.map((v) => v.id));
  const actors = new Map(game.actors.map((a) => [a.id, a]));
  const rooms = new Map(game.rooms.map((r) => [r.id, r]));
  const objects = new Map(game.rooms.flatMap((r) => r.objects.map((o) => [o.id, o] as const)));
  const flags = new Set(game.flags);
  const ix = new Index(game);
  const kids = game.actors.filter((a) => a.kid);

  const tunes = new Set((game.tunes ?? []).map((t) => t.id));

  const later = [game.clocks, game.dooms, game.endings, game.losses].flatMap((list) => (list ?? []).map((x) => x.id));
  const ids = [...tunes, ...verbs, ...actors.keys(), ...rooms.keys(), ...objects.keys(), ...flags, ...later];
  const count = (game.tunes ?? []).length + game.verbs.length + game.actors.length + game.rooms.length + game.flags.length + later.length +
    game.rooms.reduce((n, r) => n + r.objects.length, 0);
  if (new Set(ids).size !== count) err('Every id must be unique');
  for (const id of ids) if (!/^[a-z][a-zA-Z0-9]*$/.test(id)) err(`Bad id "${id}": use letters and digits`);

  if (game.verbs.length > VERB_COLS * VERB_ROWS) err('Too many verbs for the screen');
  for (const v of game.verbs) if (v.name.length > VERB_NAME_MAX) err(`Verb name "${v.name}" is longer than ${VERB_NAME_MAX} letters`);
  for (const id of ['walk', 'newkid']) if (!verbs.has(id)) err(`Missing the built-in verb "${id}"`);
  if (!kids.some((k) => k.id === game.start.kid)) err('start.kid must be a kid');
  if (game.actors.length > 12) err('At most 12 characters');

  for (const t of game.tunes ?? []) {
    if (!t.parts.length || t.parts.length > 4) err(`${t.id}: a tune has one to four parts`);
    const lengths = new Set<number>();
    for (const [i, p] of t.parts.entries()) {
      try {
        lengths.add(readNotes(p.notes).steps);
      } catch (e) {
        err(`${t.id}, part ${i + 1}: ${(e as Error).message}`);
      }
    }
    if (lengths.size > 1) err(`${t.id}: its parts are ${[...lengths].join(', ')} steps long, and should match`);
    if ([...lengths].some((n) => !n || (n * t.step) % (TICKS_PER_FRAME * 2) || n % 2)) err(`${t.id}: each half must last a whole number of game frames`);
  }
  for (const [where, id] of [['finale', game.finale], ...game.rooms.map((r) => [r.id, r.tune])]) {
    if (id !== undefined && !tunes.has(id)) err(`${where}: unknown tune ${id}`);
  }

  const inside = (r: Room, p: Point) =>
    p.x >= r.walk.x1 && p.x <= r.walk.x2 && p.y >= r.walk.y1 && p.y <= r.walk.y2;
  const text = (where: string, s: string) => {
    const blank = /\{[\w.]+\}|\$\w+/.exec(s);
    if (blank) err(`${where}: ${blank[0]} was never filled in`);
    if ([...s].some((c) => c.charCodeAt(0) < FONT_FIRST || c.charCodeAt(0) > FONT_LAST)) err(`${where}: "${s}" has a character the font lacks`);
    try {
      paginate(s);
    } catch (e) {
      err(`${where}: ${(e as Error).message}`);
    }
  };

  for (const r of game.rooms) {
    const width = r.image[0]?.length ?? 0;
    if (r.image.length !== ROOM_H) err(`${r.id}: rooms are ${ROOM_H} pixels high`);
    if (width < 320 || width > 1280 || width % 8) err(`${r.id}: rooms are 320 to 1280 pixels wide, in whole tiles`);
    if (r.walk.x1 < 0 || r.walk.x2 >= width || r.walk.y1 < 0 || r.walk.y2 >= ROOM_H) err(`${r.id}: the floor leaves the room`);
    checkColors(r.id, r.image, false, err);
    for (const o of r.objects) {
      if ([o.x, o.y, o.w, o.h].some((n) => n % 8)) err(`${o.id}: position and size must be multiples of 8`);
      if (o.x < 0 || o.y < 0 || o.x + o.w > width || o.y + o.h > ROOM_H) err(`${o.id}: outside its room`);
      if (!inside(r, o.stand)) err(`${o.id}: kids can't reach where they should stand`);
      if (o.traits.includes('item') && o.name.length > INV_NAME_MAX) err(`${o.id}: name is too long for the inventory`);
      if ((o.state ?? 0) > (o.images?.length ?? 0)) err(`${o.id}: no picture for its first state`);
      if (o.within && !r.objects.some((p) => p.id === o.within!.object)) err(`${o.id}: must be within an object in the same room`);
      for (const img of o.images ?? []) {
        if (img.length !== o.h || img[0].length !== o.w) err(`${o.id}: picture must be exactly ${o.w} by ${o.h}`);
        checkColors(o.id, img, false, err);
      }
    }
  }

  for (const a of game.actors) {
    const room = rooms.get(a.at.room);
    if (!room) err(`${a.id}: unknown room ${a.at.room}`);
    else {
      if (a.kid && !inside(room, a.at)) err(`${a.id}: starts off the floor`);
      if (!a.kid && !a.stand) err(`${a.id}: needs a place for kids to stand`);
      if (a.stand && !inside(room, a.stand)) err(`${a.id}: kids can't reach where they should stand`);
    }
    const sets = Object.values(a.costume) as FrameSet[];
    const height = a.costume.S.stand.length;
    for (const img of sets.flatMap((f) => [f.stand, f.talk, ...f.walk])) {
      const width = img[0].length;
      if (img.length !== height || img.some((row) => row.length !== width)) err(`${a.id}: pictures must all be ${height} high with even rows`);
      if (width % 2 || width < ACTOR_W || width > ACTOR_W_MAX) err(`${a.id}: pictures must be an even width from ${ACTOR_W} to ${ACTOR_W_MAX}`);
      checkColors(a.id, img, true, err);
    }
    if (new Set(sets.flatMap((f) => [f.stand, f.talk, ...f.walk]).flat().join('').replaceAll('.', '')).size > ACTOR_COLORS) err(`${a.id}: more than ${ACTOR_COLORS} colors`);
  }

  const conds = (where: string, list: Cond[] = []) => {
    for (const c of list) {
      const known = 'flag' in c ? flags.has(c.flag)
        : 'kid' in c ? kids.some((k) => k.id === c.kid)
        : 'actor' in c ? actors.has(c.actor) && rooms.has(c.in)
        : objects.has('state' in c ? c.state : c.has);
      if (!known) err(`${where}: condition on something unknown`);
    }
  };
  const line = (where: string, l: Line) => {
    if (typeof l === 'string') return text(where, l);
    for (const k of kids) {
      if (l[k.id] === undefined) err(`${where}: no line for ${k.id}`);
      else text(where, l[k.id]);
    }
  };
  /** Somebody has to have a line left whatever happens, in every part that never runs out. */
  const speaker = (where: string, { talk, who }: { talk: string; who: string }) => {
    const found = game.talks?.find((t) => t.id === talk);
    if (!found) return err(`${where}: unknown talk ${talk}`);
    if (!['ego', 'friend', 'it'].includes(who) && !actors.has(who)) return err(`${where}: unknown speaker ${who}`);
    for (const part of found.parts) {
      for (const by of !part.again ? [] : actors.has(who) ? [who] : kids.map((k) => k.id)) {
        if (!game.pieces?.some((p) => p.talk === talk && p.part === part.id && !p.when?.length && (p.by ?? by) === by)) err(`${where}: ${by} could run out of things to say for ${talk}, ${part.id}`);
      }
    }
  };
  const steps = (where: string, list: Step[]) => {
    for (const s of list) {
      if ('say' in s) {
        if (!['ego', 'narrator'].includes(s.say) && !actors.has(s.say)) err(`${where}: unknown speaker ${s.say}`);
        line(where, s.line);
      } else if ('talk' in s) speaker(where, s);
      else if ('set' in s && !flags.has(s.set)) err(`${where}: unknown flag ${s.set}`);
      else if ('state' in s && (!objects.has(s.state) || s.to > (objects.get(s.state)!.images?.length ?? 0))) err(`${where}: bad state for ${s.state}`);
      else if ('take' in s && !objects.get(s.take)?.traits.includes('item')) err(`${where}: ${s.take} isn't an item`);
      else if ('lose' in s && !objects.has(s.lose)) err(`${where}: unknown object ${s.lose}`);
      else if ('goto' in s && !(rooms.has(s.goto) && kids.every((k) => inside(rooms.get(s.goto)!, arrival(ix, k.id, s.at))))) err(`${where}: bad destination ${s.goto}`);
      else if ('rewind' in s && !game.clocks?.some((c) => c.id === s.rewind)) err(`${where}: unknown clock ${s.rewind}`);
      else if ('drop' in s && !verbs.has(s.drop)) err(`${where}: unknown verb ${s.drop}`);
      else if ('end' in s) {
        text(where, s.end);
        if (s.as && !game.endings?.some((e) => e.id === s.as)) err(`${where}: unknown ending ${s.as}`);
      } else if ('tune' in s) {
        if (s.tune !== null && !tunes.has(s.tune)) err(`${where}: unknown tune ${s.tune}`);
      } else if ('lost' in s) {
        if (!game.losses?.some((l) => l.id === s.as)) err(`${where}: unknown loss ${s.as}`);
      } else if (('walk' in s && !actors.has(s.walk) && s.walk !== 'ego') || ('hide' in s && !actors.has(s.hide))) err(`${where}: unknown character`);
      else if ('place' in s) {
        const room = rooms.get(s.room);
        if (!actors.has(s.place) || !room) err(`${where}: can't place ${s.place} in ${s.room}`);
        else if (actors.get(s.place)!.kid && !inside(room, s.at)) err(`${where}: puts ${s.place} off the floor`);
      } else if ('cut' in s && !(rooms.has(s.cut) && s.x >= 0 && s.x < rooms.get(s.cut)!.image[0].length)) err(`${where}: can't look at ${s.cut}`);
      else if ('if' in s) {
        conds(where, s.if);
        steps(where, s.then);
        steps(where, s.else ?? []);
      }
    }
  };
  const traits = new Set([...actors.values(), ...objects.values()].flatMap((t) => t.traits));
  for (const r of game.rules) {
    const where = `${r.verb} ${r.a}${r.b ? ` + ${r.b}` : ''}`;
    if (!verbs.has(r.verb)) err(`${where}: unknown verb`);
    for (const p of [r.a, r.b ?? '*']) {
      if (p !== '*' && !(p.startsWith('#') ? traits.has(p.slice(1)) : actors.has(p) || objects.has(p))) err(`${where}: nothing matches ${p}`);
    }
    conds(where, r.when);
    steps(where, r.do);
  }
  const facts = new Set((game.facts ?? []).map((x) => x.id));
  for (const x of game.facts ?? []) {
    conds(x.id, x.when);
    if (x.when.some((c) => 'has' in c || 'kid' in c)) err(`${x.id}: a fact can't depend on who is being played`);
    if (x.in && x.in !== 'here' && !rooms.has(x.in)) err(`${x.id}: unknown room ${x.in}`);
  }
  for (const p of game.pieces ?? []) {
    const where = `${p.talk}, ${p.part}: "${p.line}"`;
    text(where, p.line);
    if (!game.talks?.some((t) => t.id === p.talk && t.parts.some((x) => x.id === p.part))) err(`${where}: no such part`);
    if (p.by && !actors.has(p.by)) err(`${where}: unknown speaker ${p.by}`);
    if (p.tells && !facts.has(p.tells)) err(`${where}: unknown fact ${p.tells}`);
    if (p.wearing) err(`${where}: the game hasn't been cast`);
    for (const c of p.when ?? []) {
      const fact = factIn(c);
      if (fact !== null) {
        if (!facts.has(fact)) err(`${where}: unknown fact ${fact}`);
      } else if ('you' in c || 'with' in c) {
        if (!kids.some((k) => k.id === ('you' in c ? c.you : c.with))) err(`${where}: condition on something unknown`);
      } else if ('here' in c) {
        if (!rooms.has(c.here)) err(`${where}: unknown room ${c.here}`);
      } else if (isPlain(c)) conds(where, [c]);
    }
  }
  if (game.aside && !game.talks?.some((t) => t.id === game.aside)) err(`Unknown talk ${game.aside}`);
  steps('start', game.start.do);
  for (const [id, does] of Object.entries(game.moments ?? {})) steps(id, does);
  for (const c of game.clocks ?? []) {
    conds(c.id, c.when);
    for (const b of c.beats) steps(c.id, b);
  }
  const wants = (id: string, sign?: { verb: string; a: string }) => {
    if (sign && !(verbs.has(sign.verb) && (actors.has(sign.a) || objects.has(sign.a)))) err(`${id}: its warning can't be found`);
  };
  for (const d of game.dooms ?? []) {
    conds(d.id, d.when);
    wants(d.id, d.sign);
  }
  for (const l of game.losses ?? []) wants(l.id, l.sign);
  for (const e of game.endings ?? []) {
    text(e.id, e.name);
    wants(e.id, e.sign);
  }
  return errors;
}

/** Every pixel has to be in the palette. Only characters can have see-through ones. */
function checkColors(id: string, img: Image, seeThrough: boolean, err: (m: string) => void): void {
  for (const code of new Set(img.flatMap((row) => [...row]))) {
    if (code === '.' ? !seeThrough : !(colorOf(code) < PALETTE.length)) err(`${id}: "${code}" is not a color`);
  }
}
