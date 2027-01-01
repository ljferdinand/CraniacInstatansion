/** The way into the first-person Drive-In: looking at the windshield of the car, again and again, until something looks back. */
import type { World } from '../../core/world.ts';

const LOOKS = 5;
/** Enough for somebody who has been in before. */
const LOOKS_AGAIN = 2;
const FOUND_KEY = 'craniac:windshield';
/** Five looks at the windshield in a row. From the third on, there's a chance to notice something. */
export function summoned(world: Pick<World, 'did'>, hint = glimpse): boolean {
  let looks = 0;
  for (const c of world.did.toReversed()) {
    if (c.verb !== 'whatis' || c.a !== 'windshield') break;
    looks++;
  }
  let found = false;
  try { found = localStorage.getItem(FOUND_KEY) !== null; } catch { /* No storage, so always the long way. */ }
  if (looks < (found ? LOOKS_AGAIN : LOOKS)) {
    if (looks > 2) hint(looks);
    return false;
  }
  try { localStorage.setItem(FOUND_KEY, 'yes'); } catch { /* Not remembered, then. */ }
  return true;
}
/** The picture dims for a moment, and there are eyes in it. */
function glimpse(looks: number): void {
  const veil = document.createElement('div');
  const near = looks === 4 ? 5 : 1.4;
  veil.style.cssText = `position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at ${50 - near}% 45%,#fff6c8 0 ${near / 2.4}%,transparent ${near / 2}%),radial-gradient(circle at ${50 + near}% 45%,#fff6c8 0 ${near / 2.4}%,transparent ${near / 2}%),#000c`;
  document.querySelector('#stage')?.append(veil);
  veil.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: looks === 4 ? 1500 : 900, easing: 'ease-in-out' }).finished.finally(() => veil.remove());
}
