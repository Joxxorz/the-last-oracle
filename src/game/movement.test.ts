import { expect, test } from 'vitest';
import { movePlayer } from './movement';

const floor = { x: 0, y: 0, width: 200, height: 200 };
const start = { x: 50, y: 50 };

test('diagonal movement has the same speed and can be suspended', () => {
  const direction = { x: 1, y: 1 };
  const result = movePlayer(start, direction, 20, floor, [], false);
  expect(Math.hypot(result.x - start.x, result.y - start.y)).toBeCloseTo(20);
  expect(movePlayer(start, direction, 20, floor, [], true)).toBe(start);
  const halfway = movePlayer(start, direction, 10, floor, [], false);
  expect(movePlayer(halfway, direction, 10, floor, [], false).x).toBeCloseTo(result.x);
});

test('long steps cannot tunnel through obstacles or leave the floor', () => {
  const wall = { x: 80, y: 0, width: 1, height: 200 };
  expect(movePlayer(start, { x: 1, y: 0 }, 300, floor, [wall], false).x).toBeLessThanOrEqual(73);
  expect(movePlayer(start, { x: 0, y: -1 }, 300, floor, [], false).y).toBeGreaterThanOrEqual(7);
});
