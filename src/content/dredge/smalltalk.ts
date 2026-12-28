import type { Move } from '../../core/solver.ts';
import { moves } from '../demos.ts';

/**
 * A stroll around the house on any night, only to hear people talk: the same things seen by different kids, news passed on, friends
 * falling out, and answers that change when somebody asks again. It solves nothing.
 */
export const smallTalk: Move[] = moves(`
  whatis house
  next kid
  whatis house
  next kid
  whatis house
  push moon
  whatis tape
  push tape
  push tape
  whatis tape
  walk frontDoor
  read rulesPoster
  whatis phone
  pickup rulesPoster
  fix hallLamp
  fix hallLamp
  walk kitchenDoor
  whatis aunt
  whatis aunt
  push aunt
  pickup stove
  pickup stove
  walk yardDoor
  whatis washing
  whatis sly
  whatis sly
  push sly
  whatis sandbox
  walk yardPath
  whatis badge
  whatis badge
  next kid
  walk frontDoor
  walk stairs
  whatis portrait
  whatis portrait
  open landingLamp
  walk wickDoor
  whatis wick
  whatis wick
  push bellBoard
  next kid
  walk frontDoor
  walk stairs
  walk studyDoor
  whatis uncle
  read blackboard
  walk studyOut
  walk wickDoor
  whatis badge
  whatis badge
  walk wickOut
  walk atticLadder
  whatis dollhouse
`);
