import type Phaser from 'phaser';
import { outdoorZones, zoneExits, type ZoneId } from '../game/zones';

export function drawOutdoor(scene: Phaser.Scene, id: Exclude<ZoneId, 'workshop'>): void {
  const { width, height, floor, obstacles } = outdoorZones[id];
  const village = id === 'village-path';
  const g = scene.add.graphics();
  const box = (x: number, y: number, w: number, h: number, color: number) => {
    g.fillStyle(color).fillRect(x, y, w, h);
  };

  box(0, 0, width, height, village ? 0x303d38 : 0x222b33);
  for (let x = 16; x < width; x += 24) {
    for (let y = 20; y < height; y += 16) {
      const offset = (x * 19 + y * 11) % 13;
      box(x + offset, y, 3 + offset, 2, village ? 0x485047 : 0x34454b);
    }
  }

  if (!village) {
    box(0, 38, width, 61, 0x29454e);
    box(0, 53, width, 24, 0x34606a);
    for (let x = 4; x < width; x += 25) {
      box(x, 57 + x % 17, 13, 2, 0x52868a);
    }
  }

  box(floor.x - 5, floor.y + 5, floor.width + 10, floor.height + 6, 0x21272a);
  box(floor.x, floor.y, floor.width, floor.height, village ? 0x776957 : 0x52585b);
  box(floor.x, floor.y, floor.width, 5, village ? 0xa18c68 : 0x748184);
  for (let y = floor.y + 16; y < floor.y + floor.height - 4; y += 16) {
    for (let x = floor.x + 8 + (y % 32); x < floor.x + floor.width - 16; x += 33) {
      box(x, y, village ? 7 : 20, 2, village ? 0x8b7a61 : 0x656d70);
    }
  }

  for (let x = 24; x < width; x += 51) {
    if (village) {
      for (const y of [77, 305]) {
        box(x, y + 13, 30, 5, 0x27352f);
        box(x + 12, y, 7, 15, 0x615244);
        box(x + 3, y - 15, 25, 20, 0x394f43);
        box(x + 8, y - 20, 17, 12, 0x4d6450);
      }
    } else {
      box(x, 84, 35, 25, 0x36454c);
      box(x, 84, 35, 4, 0x657175);
      box(x + 4, 92, 24, 3, 0x28343a);
    }
  }

  for (const { x, y, width: w, height: h } of obstacles) {
    box(x - 3, y + 6, w + 9, h, 0x383c3a);
    box(x, y, w, h, village ? 0x55493e : 0x414a50);
    box(x, y, w, 5, village ? 0xa08361 : 0x758686);
    box(x + 4, y + 9, w - 9, 3, 0x8d8270);
  }

  for (const exit of zoneExits[id]) {
    const direction = exit.x < width / 2 ? -1 : 1;
    g.fillStyle(0xd8b986).fillTriangle(
      exit.x + 6 * direction, exit.y,
      exit.x - 4 * direction, exit.y - 5,
      exit.x - 4 * direction, exit.y + 5,
    );
  }
}
