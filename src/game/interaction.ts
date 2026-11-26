import type { Point } from './movement';

export interface Interaction extends Point {
  id: string;
  name: string;
  lines: readonly [string, ...string[]];
}

export const workshopInteractions: readonly Interaction[] = [
  { id: 'father', x: 180, y: 192, name: 'Father', lines: [
    'Mind the loose bits on the bench. That Relic came in with half its casing missing.',
    'Leave the small screws in the tray. We can sort them together later.',
  ] },
  { id: 'rival', x: 482, y: 212, name: 'Rival', lines: [
    'Still working? I thought we were going to see how far the old path goes.',
    'I’ll wait. Just don’t ask me to sweep again.',
  ] },
  { id: 'repair-notes', x: 318, y: 171, name: 'Repair notes', lines: [
    'Seat the ceramic ring before tightening the outer screws. Test the Relic with the casing open.',
  ] },
];

export function nearbyTarget<T extends Point>(player: Point, targets: readonly T[], range = 38): T | undefined {
  let closest: T | undefined;
  let nearest = range;
  for (const target of targets) {
    const distance = Math.hypot(target.x - player.x, target.y - player.y);
    if (distance <= range && (closest === undefined || distance < nearest)) {
      closest = target;
      nearest = distance;
    }
  }
  return closest;
}

export class Dialogue {
  target: Interaction | undefined;
  private index = 0;

  get line(): string | undefined {
    return this.target?.lines[this.index];
  }

  open(target: Interaction): void {
    this.target = target;
    this.index = 0;
  }

  advance(): void {
    if (!this.target) return;
    this.index++;
    if (this.index >= this.target.lines.length) this.close();
  }

  close(): void {
    this.target = undefined;
  }
}
