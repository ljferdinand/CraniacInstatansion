/** Every place in the Drive-In, by the id of its room. */
import type { Art } from './art.ts';
import { behind } from './behind.ts';
import { boothArt } from './booth.ts';
import { bedroom, dark, eyes, glare, highway, kitchen, ride, white } from './endings.ts';
import { gate } from './gate.ts';
import { lot } from './lot.ts';
import { playground } from './playground.ts';
import { restroom } from './restroom.ts';
import { snackBar } from './snackbar.ts';
import { title } from './title.ts';
import { tomb } from './tomb.ts';

export const arts: Record<string, Art> = {
  lot, gate, snackBar, restroom, booth: boothArt, playground, behind, tomb, title,
  dark, white, eyes, ride, bedroom, highway, kitchen, glare1: glare(0.12), glare2: glare(0.35), glare3: glare(0.6), glare4: glare(0.85),
};
