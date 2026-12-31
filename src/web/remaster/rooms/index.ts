import type { Art } from './art.ts';
import { boothArt } from './booth.ts';
import { gate } from './gate.ts';
import { lot } from './lot.ts';
import { restroom } from './restroom.ts';
import { snackBar } from './snackbar.ts';
export const arts: Record<string, Art> = { lot, gate, snackBar, restroom, booth: boothArt };
