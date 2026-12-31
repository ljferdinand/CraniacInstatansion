import type { Move } from '../../core/solver.ts';
import { moves } from '../demos.ts';

/**
 * A stroll around the harbor on any night, only to hear people talk: the same things seen by different kids, news passed on, friends
 * falling out, and answers that change when somebody asks again. It solves nothing.
 */
export const smallTalk: Move[] = moves(`
  whatis plaque
  read bell
  whatis captain
  whatis captain
  next kid
  whatis captain
  whatis moon
  pickup moon
  whatis gull
  whatis gull
  push gull
  next kid
  whatis flats
  whatis townSign
  read complaints
  whatis shell
  push shell
  push shell
  whatis shell
  walk toTown
  read noticeBoard
  whatis newsBox
  fix mailbox
  fix mailbox
  walk chowderDoor
  whatis dot
  whatis dot
  read menuBoard
  open porthole
  pickup pot
  pickup pot
  walk chowderOut
  walk officeDoor
  whatis pym
  whatis pym
  read tideTable
  next kid
  walk toLight
  whatis fern
  whatis fern
  use telescope
  read logBook
  walk lightOut
  whatis doubt
  whatis doubt
  walk toTown
  walk shopDoor
  read seaJars
  read salesSign
  walk shopOut
  walk arcadeDoor
  read owl
  read claw
  whatis photoBooth
`);
