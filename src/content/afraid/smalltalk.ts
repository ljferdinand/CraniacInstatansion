import type { Move } from '../../core/solver.ts';
import { moves } from '../demos.ts';

/** A stroll around the lobby and the street on any night, only to hear people talk: things seen by different kids, friends falling out, and somebody being thanked. It solves nothing. */
export const smallTalk: Move[] = moves(`
  whatis notes
  whatis relic
  read guestBook
  thank pip
  whatis wallFaces
  next kid
  whatis countdown
  whatis figTree
  whatis hope
  push hope
  push hope
  whatis hope
  next kid
  whatis relic
  whatis wallFaces
  read tablet
  thank tablet
  thank fear
  walk toStreet
  whatis juniper
  whatis juniper
  thank juniper
  whatis cab
  thank cab
  whatis billboard
  next kid
  walk toStreet
  whatis cab
  whatis billboard
  read billboard
  whatis drone
  whatis pip
  whatis juniper
  pickup scooters
  open toLobby
  push billboard
  next kid
  walk toStreet
  whatis billboard
  whatis hope
  whatis hope
  whatis pip
  thank pip
  whatis juniper
  close cab
  close cab
`);
