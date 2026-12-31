import type { Move } from '../../core/solver.ts';
import { moves } from '../demos.ts';

/** A quiet walk through the Abbey to hear the apprentices speak of light, shadow, and each other. */
export const smallTalk: Move[] = moves(`
  whatis fountain
  next kid
  whatis sundial
  next kid
  whatis bellPost
  whatis prism
  walk gardenGate
  whatis pool
  whatis gardener
  whatis willow
  walk gardenOut
  walk naveDoor
  whatis keeper
  whatis roseWindow
  whatis archivist
  walk scriptoriumDoor
  whatis weaver
  read cinderBowl
  walk scriptoriumOut
  walk cloisterOut
  walk belfryStair
  whatis ringer
  whatis windHarp
  whatis greatBell
`);
