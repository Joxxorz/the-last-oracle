import type Phaser from 'phaser';
import { outdoorZones, zoneExits, type ZoneId } from '../game/zones';

type Paint = (x: number, y: number, width: number, height: number, color: number) => void;

function drawTree(box: Paint, x: number, y: number, variant: number): void {
  const size = 20 + variant * 3;
  box(x - 4, y + 9, size + 10, 5, 0x26332e);
  box(x, y + 13, size + 13, 3, 0x283831);
  box(x + 8, y - 5, 6, 17, 0x5b4739);
  box(x + 8, y - 5, 2, 13, 0x80624b);
  box(x - 3, y - 20, size, 19, 0x31463a);
  box(x + 1, y - 26, size - 5, 18, 0x435947);
  box(x + 5, y - 29, size - 12, 8, 0x526953);
  box(x - 6, y - 16, 10, 10, 0x3e5442);
  box(x + size - 10, y - 20, 11, 15, 0x3d5343);
  box(x + 4, y - 22, 5, 2, 0x647554);
  box(x + 10, y - 17, 7, 2, 0x586f52);
  box(x + size - 7, y - 12, 4, 2, 0x566950);
}

function drawWater(box: Paint, width: number): void {
  box(0, 34, width, 66, 0x263d46);
  box(0, 42, width, 49, 0x31515b);
  box(0, 44, width, 2, 0x496c72);
  for (let x = 0; x < width; x += 19) {
    const y = 50 + (x * 13) % 32;
    box(x, y, 8 + x % 9, 1, 0x4d7176);
    box(x + 3, y + 2, 5, 1, 0x3d616b);
    box(x + 8, 87 - x % 14, 11, 1, 0x294651);
  }
  for (let x = 16; x < width; x += 47) {
    box(x + 3, 87, 30, 27, 0x263139);
    box(x, 85, 26, 22, 0x474e52);
    box(x - 2, 82, 30, 5, 0x737778);
    box(x - 1, 82, 28, 1, 0x92928d);
    box(x + 5, 92, 19, 2, 0x353f47);
    box(x + 1, 99, 18, 1, 0x62696b);
  }
}

export function drawOutdoor(scene: Phaser.Scene, id: Exclude<ZoneId, 'workshop'>): void {
  const { width, height, floor, obstacles } = outdoorZones[id];
  const village = id === 'village-path';
  const g = scene.add.graphics();
  const box: Paint = (x, y, w, h, color) => {
    g.fillStyle(color).fillRect(x, y, w, h);
  };

  box(0, 0, width, height, village ? 0x35453a : 0x252f37);
  for (let row = 0; row < height; row += 11) {
    for (let column = 0; column < width; column += 14) {
      const seed = (column * 17 + row * 31) % 37;
      const x = column + seed % 10;
      const y = row + seed % 7;
      box(x, y, 2 + seed % 7, 1, village ? 0x435141 : 0x33414a);
      if (seed % 3 === 0) box(x + 1, y - 2, 1, 3, village ? 0x586049 : 0x3c4b53);
    }
  }
  if (!village) drawWater(box, width);

  box(floor.x - 5, floor.y + 5, floor.width + 10, floor.height + 7, 0x242c2b);
  box(floor.x, floor.y, floor.width, floor.height, village ? 0x7d6a55 : 0x52595c);
  box(floor.x, floor.y, floor.width, 3, village ? 0xa18a68 : 0x788085);
  box(floor.x, floor.y + floor.height - 3, floor.width, 3, village ? 0x5b5344 : 0x40494f);
  for (let row = 5; row < floor.height - 5; row += village ? 9 : 13) {
    for (let column = 4; column < floor.width - 23; column += village ? 15 : 26) {
      const seed = (column * 19 + row * 13) % 31;
      const x = floor.x + column + (row % 19);
      const y = floor.y + row;
      if (village) {
        box(x, y + seed % 5, seed % 5 + 2, 1, seed % 2 ? 0x917b61 : 0x72604d);
        if (seed % 7 === 0) box(x + 2, y + 3, 3, 2, 0xab936f);
      } else {
        box(x, y, 22, 10, seed % 3 ? 0x596063 : 0x60686a);
        box(x + 2, y, 17, 1, 0x707678);
        box(x + 1, y + 10, 21, 1, 0x434d52);
      }
    }
  }

  if (village) {
    for (let x = 21; x < width - 18; x += 49) {
      const variant = (x * 3) % 4;
      drawTree(box, x + variant * 2, 77 + x % 11, variant);
      drawTree(box, x + 10, 309 + x % 14, 3 - variant);
      if (variant % 2 === 0) {
        box(x + 28, 287, 3, 2, 0xb28b62);
        box(x + 33, 291, 2, 2, 0xcaa37b);
      }
    }
  }

  for (const { x, y, width: w, height: h } of obstacles) {
    box(x - 3, y + 6, w + 9, h, 0x353a37);
    box(x, y, w, h, village ? 0x55483c : 0x414a50);
    box(x, y, w, 5, village ? 0xa38a62 : 0x768286);
    for (let offset = 5; offset < h - 4; offset += 7) {
      box(x + 3, y + offset, w - 6, 1, village ? 0x7d684f : 0x59656a);
    }
    box(x + 2, y + 5, 2, h - 7, village ? 0x8f7756 : 0x657276);
    box(x + w - 4, y + 5, 2, h - 7, village ? 0x443b33 : 0x354248);
  }

  for (const exit of zoneExits[id]) {
    const direction = exit.x < width / 2 ? -1 : 1;
    g.fillStyle(0x403a34).fillCircle(exit.x, exit.y + 1, 9);
    g.fillStyle(0xe1c48e).fillTriangle(
      exit.x + 6 * direction, exit.y,
      exit.x - 4 * direction, exit.y - 5,
      exit.x - 4 * direction, exit.y + 5,
    );
  }
}
