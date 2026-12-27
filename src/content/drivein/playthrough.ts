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

/**
 * A stroll around the lot on any night, only to hear people talk: the same things seen by different kids, news passed on, friends
 * falling out, and answers that change when somebody asks again. It solves nothing.
 */
export const smallTalk: Move[] = moves(`
  whatis mummy
  next kid
  whatis mummy
  next kid
  whatis mummy
  next kid
  heckle mummy
  heckle pell
  walk snackDoor
  heckle clerk
  heckle clerk
  pickup menu
  pickup menu
  next kid
  walk snackDoor
  whatis roxy
  heckle roxy
  heckle roxy
  whatis roxy
  walk lotDoor
  walk gateRoad
  heckle crumb
  heckle crumb
  pickup marquee
  walk lotRoad
  whatis dee
  next kid
  walk swingsPath
  open swings
  walk backPath
  heckle hole
  walk playPath
  walk lotPath
  whatis gus
  whatis gus
  walk snackDoor
  whatis roxy
  heckle clerk
`);
