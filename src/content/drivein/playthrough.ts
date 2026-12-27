import type { Move } from '../../core/solver.ts';

/** "verb thing thing", or "next kid". */
const moves = (script: string): Move[] => script.trim().split('\n').map((line) => {
  const [verb, a, b] = line.trim().split(' ');
  return verb === 'next' ? null : { verb, a, ...(b ? { b } : {}) };
});

/** The whole night with some wrong turns: every kid, every room, every verb. */
export const playthrough: Move[] = moves(`
  whatis mummy
  heckle mummy
  turnon speaker
  turnoff speaker
  whatis tire
  open trunk
  pickup pickles
  rewind mummy pickles
  open hood
  pickup fuse
  open frontDoor
  whatis horn
  walk ladder
  whatis projector
  read note
  turnon projector
  walk hatch
  walk snackDoor
  read poster
  pickup cups
  give pickles clerk
  open cabinet
  close cabinet
  walk lotDoor
  heckle pell
  use cup deadSpeaker
  unlock restroomDoor token
  walk restroomDoor
  read graffiti
  turnon dryer
  heckle stall
  walk restroomOut
  next kid
  use horn
  walk gateRoad
  next kid
  pickup fuse
  walk gateRoad
  read honkSign
  read coinReturn
  use coinReturn
  pickup reel
  walk lotRoad
  next kid
  give jar dee
  bribe mummy paper
  next kid
  walk gateRoad
  use coinReturn
  use quarter phone
  walk lotRoad
  next kid
  walk swingsPath
  whatis floodlight
  walk backPath
  open breakers
  use fuse fuseSocket
  turnoff playSwitch
  heckle crate
  walk playPath
  use jar fireflies
  walk lotPath
  walk ladder
  use glowJar projector
  use reel projector
  turnon projector
  walk hatch
  next kid
  walk ladder
  next kid
  whatis screen
  walk screen
  read hieroglyphs
  walk audience
  give quarter filmMummy
  whatis sarcophagus
  next kid
  next kid
  rewind projector
`);
