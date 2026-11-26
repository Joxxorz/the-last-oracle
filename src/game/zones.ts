import type { Point, Rect } from './movement';
import { workshop } from './workshop';

export type ZoneId = 'workshop' | 'village-path' | 'old-aqueduct';
export interface Exit extends Point {
  to: ZoneId;
  arrival: Point;
}

export const zoneExits: Record<ZoneId, readonly Exit[]> = {
  workshop: [{ ...workshop.doorway, to: 'village-path', arrival: { x: 124, y: 217 } }],
  'village-path': [
    { x: 84, y: 217, to: 'workshop', arrival: { x: 528, y: 294 } },
    { x: 690, y: 175, to: 'old-aqueduct', arrival: { x: 125, y: 175 } },
  ],
  'old-aqueduct': [{ x: 84, y: 175, to: 'village-path', arrival: { x: 650, y: 175 } }],
};

export const outdoorZones: Record<Exclude<ZoneId, 'workshop'>, {
  title: string; width: number; height: number; floor: Rect; obstacles: readonly Rect[];
}> = {
  'village-path': {
    title: 'Village Path', width: 768, height: 360,
    floor: { x: 66, y: 102, width: 652, height: 174 },
    obstacles: [{ x: 306, y: 113, width: 54, height: 32 }, { x: 467, y: 229, width: 48, height: 31 }],
  },
  'old-aqueduct': {
    title: 'Old Aqueduct', width: 768, height: 360,
    floor: { x: 65, y: 112, width: 636, height: 151 },
    obstacles: [{ x: 297, y: 226, width: 24, height: 38 }, { x: 503, y: 112, width: 24, height: 35 }],
  },
};

export const exitRadius = 14;

export function getExit(zone: ZoneId, point: Point): Exit | undefined {
  return zoneExits[zone].find(exit => Math.hypot(exit.x - point.x, exit.y - point.y) <= exitRadius);
}
