/** Writes sounds the way SCUMM stores them: Sound Blaster samples inside a SOUN block. */
import { TICKS_PER_FRAME } from '../format/screen.ts';

/**
 * Seconds per game frame in ScummVM. It copies the clock of the original Day of the Tentacle, which runs a
 * little under 60 ticks a second (setTimerAndShakeFrequency in ScummVM's scumm.cpp).
 */
export const SCUMMVM_FRAME = (TICKS_PER_FRAME * 4) / ((1193182 / 4096) * (3433 / 4237));
/** Means 22,050 samples per second. */
const VOC_RATE = 0xd3;

function block(tag: string, ...data: Uint8Array[]): Buffer {
  const head = Buffer.alloc(8);
  head.write(tag, 'latin1');
  const body = Buffer.concat(data);
  head.writeUInt32BE(body.length, 4);
  return Buffer.concat([head, body]);
}

export function soundFile(samples: Uint8Array): Buffer {
  const size = samples.length + 2;
  const voc = Buffer.from([1, size & 0xff, (size >> 8) & 0xff, size >> 16, VOC_RATE, 0]);
  const sbl = block('SBL ', block('AUhd', Buffer.from([0, 0, 0x80])), block('AUdt', voc, samples, Buffer.from([0])));
  const file = block('SOUN', block('SOU ', sbl));
  // SCUMM counts the outer block's own header in its size.
  file.writeUInt32BE(file.length, 4);
  return file;
}

/** Samples a second in a recording of speech. Half of what everything else gets, since the PC speaker has nothing up there and there is a lot of it. */
export const VOICE_RATE = 11025;
const VOICE_VOC_RATE = 0xa5;
/** A Creative Voice File, which ScummC gathers into the game's file of recordings. */
export function voiceFile(samples: Uint8Array): Buffer {
  const size = samples.length + 2;
  const head = Buffer.alloc(26);
  head.write('Creative Voice File\x1a', 'latin1');
  head.writeUInt16LE(26, 20);
  head.writeUInt16LE(0x010a, 22);
  head.writeUInt16LE(0x1129, 24);
  return Buffer.concat([head, Buffer.from([1, size & 0xff, (size >> 8) & 0xff, size >> 16, VOICE_VOC_RATE, 0]), samples, Buffer.from([0])]);
}
