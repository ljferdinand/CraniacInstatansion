import { Sound } from '../sound.ts';
import type { Talking } from './people/walker.ts';

export class Score extends Sound {
  mouth(): Talking | null { return null; }
  step(_air: string | undefined, _x: number): void {}
  room(_id: string, _air: string | undefined): void {}
  effect(_name: string, _x?: number): void {}
}
