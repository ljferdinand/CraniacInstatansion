/** Every place in Slack Harbor, by the id of its room. */
import type { Art } from '../art.ts';
import { arcade } from './arcade.ts';
import { chowder } from './chowder.ts';
import { deep } from './deep.ts';
import * as endings from './endings.ts';
import { harborFloor } from './floor.ts';
import { lightRoom } from './light.ts';
import { office } from './office.ts';
import { pier } from './pier.ts';
import { shop } from './shop.ts';
import { street } from './street.ts';
import { title } from './title.ts';

export const rooms: Record<string, Art> = { pier, street, chowder, shop, office, arcade, lightRoom, harborFloor, deep, title, ...endings };
