/** Every place in the Abbey of Seven Panes, by the id of its room. */
import type { Art } from '../art.ts';
import { belfry } from './belfry.ts';
import { cloister } from './cloister.ts';
import { stages } from './endings.ts';
import { garden } from './garden.ts';
import { nave } from './nave.ts';
import { sanctum } from './sanctum.ts';
import { scriptorium } from './scriptorium.ts';
import { title } from './title.ts';

export const rooms: Record<string, Art> = { cloister, nave, garden, belfry, scriptorium, sanctum, title, ...stages };
