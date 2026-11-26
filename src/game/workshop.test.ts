import { expect, test } from 'vitest';
import { workshop } from './workshop';

test('the workshop starts the player on the floor clear of the bench', () => {
  const { floor, workbench, playerSpawn } = workshop;

  expect(playerSpawn.x).toBeGreaterThan(floor.x);
  expect(playerSpawn.x).toBeLessThan(floor.x + floor.width);
  expect(playerSpawn.y).toBeGreaterThan(workbench.y + workbench.height);
  expect(playerSpawn.y).toBeLessThan(floor.y + floor.height);
});
