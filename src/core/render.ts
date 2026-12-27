/** Draws a world into a 320 by 200 buffer of C64 color numbers. */
import type { Image } from '../format/types.ts';
import {
  ACTOR_W, COLOR, INV_ARROW_X, INV_COLS, INV_COL_W, INV_SLOTS, INV_Y, ROOM_H, ROOM_TOP, SCREEN_H, SCREEN_W, SENTENCE_Y, VERB_COLS, VERB_COL_W, VERB_Y, colorOf,
} from '../format/screen.ts';
import { ARROW_DOWN, ARROW_UP, glyphPixel } from '../format/font.ts';
import { actorRoom, inPlace, inventory } from './logic.ts';
import { type Body, type World, actorLeft } from './world.ts';

/** SCUMM v6's built-in crosshair: 1 is white, 0 is black, blank is see-through. */
const CURSOR = [...Array(5).fill('      010       '), '000000010000000 ', '111111111111111 ', '000000010000000 ', ...Array(5).fill('      010       ')];
const CURSOR_HOT = { x: 7, y: 6 };

export function drawText(out: Uint8Array, s: string, x: number, y: number, color: number): void {
  let cx = x;
  for (const ch of s) {
    if (ch === '\n') {
      cx = x;
      y += 8;
      continue;
    }
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < 8; i++) if (cx + i < SCREEN_W && glyphPixel(ch.charCodeAt(0), i, j)) out[(y + j) * SCREEN_W + cx + i] = color;
    }
    cx += 8;
  }
}

export function render(world: World, out = new Uint8Array(SCREEN_W * SCREEN_H)): Uint8Array {
  out.fill(0);
  const put = (x: number, y: number, c: number) => {
    if (x >= 0 && x < SCREEN_W && y >= 0 && y < SCREEN_H) out[y * SCREEN_W + x] = c;
  };
  /** Pictures only ever land inside the room area. */
  const picture = (img: Image, x: number, y: number, mirror = false) => {
    img.forEach((row, j) => {
      if (y + j < 0 || y + j >= ROOM_H) return;
      // Skip what's off screen: rooms can be three screens wide.
      for (let i = Math.max(0, -x); i < Math.min(row.length, SCREEN_W - x); i++) {
        const c = row[mirror ? row.length - 1 - i : i];
        if (c !== '.') put(x + i, ROOM_TOP + y + j, colorOf(c));
      }
    });
  };
  const text = (s: string, x: number, y: number, color: number) => drawText(out, s, x, y, color);

  const { ix, state, room, scroll } = world;
  picture(room.image, -scroll, 0);
  for (const o of room.objects.toReversed()) {
    const img = o.images?.[state.objects[o.id] - 1];
    if (img && inPlace(ix, state, o.id)) picture(img, o.x - scroll, o.y);
  }
  const present = [...world.bodies.values()].filter((b) => actorRoom(ix, state, b.id) === room.id);
  // SCUMM's own sort, which decides who is in front when two stand level.
  for (let j = 0; j < present.length; j++) {
    for (let i = 0; i < present.length; i++) if (present[j].y < present[i].y) [present[i], present[j]] = [present[j], present[i]];
  }
  for (const b of present) {
    const img = pose(world, b);
    let left = actorLeft(b) - scroll;
    // SCUMM loses that extra pixel again when a mirrored picture runs off the right of the screen.
    if (b.face === 'W' && left + ACTOR_W - 1 > SCREEN_W) left--;
    picture(img, left, b.y - img.length, b.face === 'W');
  }

  if (world.speech) text(world.speech.text, 0, 0, world.speech.color);
  text(world.sentence(), 0, SENTENCE_Y, COLOR.sentence);
  const hot = world.locked ? null : world.verbAt(world.mouse.x, world.mouse.y);
  ix.game.verbs.forEach((v, i) => {
    if (state.dropped.includes(v.id)) return;
    text(v.name, (i % VERB_COLS) * VERB_COL_W, VERB_Y + Math.floor(i / VERB_COLS) * 8, v.id === hot ? COLOR.hot : COLOR.verb);
  });
  inventory(state, state.ego).slice(world.invTop, world.invTop + INV_SLOTS).forEach((id, i) => {
    text(ix.object(id).name, (i % INV_COLS) * INV_COL_W, INV_Y + Math.floor(i / INV_COLS) * 8, COLOR.inventory);
  });

  if (world.canScroll(-1)) text(ARROW_UP, INV_ARROW_X, INV_Y, COLOR.verb);
  if (world.canScroll(1)) text(ARROW_DOWN, INV_ARROW_X, INV_Y + 8, COLOR.verb);

  if (!world.locked) {
    CURSOR.forEach((row, j) => [...row].forEach((c, i) => {
      if (c !== ' ') put(world.mouse.x - CURSOR_HOT.x + i, world.mouse.y - CURSOR_HOT.y + j, c === '1' ? 1 : 0);
    }));
  }
  return out;
}

function pose(world: World, b: Body): Image {
  const { costume } = world.ix.actor(b.id);
  const set = (b.face === 'N' ? costume.N : b.face === 'S' ? costume.S : costume.E) ?? costume.S;
  if (b.leg) return set.walk[(b.steps >> 1) % set.walk.length];
  if (world.speech?.who === b.id && (world.frame >> 1) % 2) return set.talk;
  return set.stand;
}
