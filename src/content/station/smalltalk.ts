import type { Move } from '../../core/solver.ts';
import { moves } from '../demos.ts';

/**
 * A walk around the station on any night, only to hear people talk: the same things seen by different kids, news passed on, friends
 * falling out, and answers that change when somebody asks again. It solves nothing.
 */
export const smallTalk: Move[] = moves(`
  whatis plates
  read chart
  whatis cookie
  read cookie
  whatis cookie
  next kid
  whatis cookie
  whatis stove
  read freezer
  next kid
  whatis messTable
  read crossword
  whatis compactor
  walk messOut
  whatis admiral
  read admiral
  push admiral
  read photo
  whatis vending
  next kid
  walk messOut
  whatis admiral
  whatis vent
  walk radioDoor
  whatis sparks
  whatis sparks
  read worldMap
  whatis clocks
  read mike
  walk radioOut
  walk labDoor
  whatis vesper
  read vesper
  whatis samples
  read calendar
  read oldAir
  whatis microscope
  walk labOut
  walk bootDoor
  whatis bly
  read bly
  whatis bly
  whatis lockers
  whatis parka
  read cageSign
  walk airlock
  whatis gasket
  read gasket
  whatis snowman
  read pole
  whatis sky
  whatis crevasse
`);
