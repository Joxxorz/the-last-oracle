import { expect, test } from 'vitest';
import { Dialogue, nearbyTarget, workshopInteractions } from './interaction';

test('interaction chooses the nearest reachable target and dialogue closes on the last advance', () => {
  expect(nearbyTarget({ x: 0, y: 0 }, workshopInteractions)).toBeUndefined();
  const [father] = workshopInteractions;
  expect(nearbyTarget(father, workshopInteractions)).toBe(father);
  const dialogue = new Dialogue();
  dialogue.open(father);
  expect(dialogue.line).toBe(father.lines[0]);
  dialogue.advance();
  expect(dialogue.line).toBe(father.lines[1]);
  dialogue.advance();
  expect(dialogue.target).toBeUndefined();
});
