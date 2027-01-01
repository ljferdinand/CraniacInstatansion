/**
 * The one way out for everything the page plays. Phones are strict about sound: it has to start in a tap, it stops for calls and for other
 * apps, and an iPhone with its silent switch on mutes it altogether unless the page says that it plays for real.
 */
let context: AudioContext | null = null;

/** Where to play. The first call has to come from a tap or a key. Every way a night can sound shares it, so switching never needs another tap. */
export function speaker(): AudioContext | null {
  if (context || typeof AudioContext === 'undefined') return context;
  aloud();
  context = new AudioContext();
  wake();
  // A finger counts once it lifts, and a page that was put aside may only make sound again after a tap.
  for (const tap of ['touchend', 'pointerup', 'click', 'keydown']) document.addEventListener(tap, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) void context!.suspend().catch(() => {});
    else wake();
  });
  return context;
}

/** Seconds before sound that says it's running but stands still gets a push. */
const PATIENCE = 0.4;
let watching = false;

/** Carries on after whatever stopped it. */
function wake(): void {
  const c = context!;
  if (quiet?.paused) void quiet.play().catch(() => {});
  // Besides "suspended" there's "interrupted", after a phone call for one.
  if (c.state !== 'running') void c.resume().catch(() => {});
  else if (!watching) {
    // Safari can come back from another app with a clock that no longer moves.
    watching = true;
    const was = c.currentTime;
    setTimeout(() => {
      watching = false;
      if (c.state === 'running' && c.currentTime === was && !document.hidden) void c.suspend().then(() => c.resume()).catch(() => {});
    }, PATIENCE * 1000);
  }
}

/** On iPhones that are too old to be asked: a player with nothing in it, which has the same effect. */
let quiet: HTMLAudioElement | null = null;

/** Has the silent switch leave the game alone, as it does a video. */
function aloud(): void {
  const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
  if (audioSession) {
    try {
      audioSession.type = 'playback';
      return;
    } catch {
      // Then the old way.
    }
  }
  if (!/Apple/.test(navigator.vendor) || !navigator.maxTouchPoints) return;
  quiet = new Audio(URL.createObjectURL(new Blob([nothing()], { type: 'audio/wav' })));
  quiet.loop = true;
  document.addEventListener('visibilitychange', () => { if (document.hidden) quiet!.pause(); });
}

/** Half a second of silence, as a WAV file. */
function nothing(): ArrayBuffer {
  const size = 4000;
  const file = new DataView(new ArrayBuffer(44 + size));
  const text = (at: number, s: string) => [...s].forEach((c, i) => file.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); file.setUint32(4, 36 + size, true); text(8, 'WAVEfmt ');
  file.setUint32(16, 16, true); file.setUint16(20, 1, true); file.setUint16(22, 1, true);
  file.setUint32(24, 8000, true); file.setUint32(28, 8000, true); file.setUint16(32, 1, true); file.setUint16(34, 8, true);
  text(36, 'data'); file.setUint32(40, size, true);
  for (let i = 0; i < size; i++) file.setUint8(44 + i, 128);
  return file.buffer as ArrayBuffer;
}
