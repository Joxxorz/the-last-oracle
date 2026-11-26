export interface Point { x: number; y: number }
export interface Rect extends Point { width: number; height: number }

export function movePlayer(
  position: Point,
  direction: Point,
  distance: number,
  floor: Rect,
  obstacles: readonly Rect[],
  suspended: boolean,
): Point {
  const magnitude = Math.hypot(direction.x, direction.y);
  if (suspended || magnitude === 0 || distance <= 0) return position;

  const scale = distance / Math.max(1, magnitude);
  const count = Math.ceil(Math.max(Math.abs(direction.x), Math.abs(direction.y)) * scale / 4);
  const dx = direction.x * scale / count;
  const dy = direction.y * scale / count;
  const radius = 7;
  const blocked = (x: number, y: number) =>
    x < floor.x + radius || y < floor.y + radius ||
    x > floor.x + floor.width - radius || y > floor.y + floor.height - radius ||
    obstacles.some(rect =>
      x + radius > rect.x && x - radius < rect.x + rect.width &&
      y + radius > rect.y && y - radius < rect.y + rect.height,
    );

  let { x, y } = position;
  for (let step = 0; step < count; step++) {
    if (!blocked(x + dx, y)) x += dx;
    if (!blocked(x, y + dy)) y += dy;
  }
  return { x, y };
}
