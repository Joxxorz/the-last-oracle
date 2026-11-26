import Phaser from 'phaser';
import backWall from '../art/workshop/back-wall.png';
import bench from '../art/workshop/bench.png';
import crates from '../art/workshop/crates.png';
import father from '../art/workshop/father.png';
import floor from '../art/workshop/floor.png';
import light from '../art/workshop/light.png';
import player from '../art/workshop/player.png';
import rival from '../art/workshop/rival.png';
import rug from '../art/workshop/rug.png';
import shelves from '../art/workshop/shelves.png';
import threshold from '../art/workshop/threshold.png';

const art = { backWall, bench, crates, father, floor, light, player, rival, rug, shelves, threshold };
const pixelScale = 2;

export type PersonVariant = 'player' | 'father' | 'rival';

export function preloadWorkshopArt(scene: Phaser.Scene): void {
  for (const [name, url] of Object.entries(art)) {
    scene.load.image(`workshop-${name}`, url);
  }
}

export function drawWorkshop(scene: Phaser.Scene): void {
  const layers = [
    { texture: 'floor', x: 0, y: 0, depth: -5 },
    { texture: 'backWall', x: 0, y: 0, depth: -4 },
    { texture: 'rug', x: 235, y: 176, depth: -3 },
    { texture: 'light', x: 0, y: 0, depth: -2 },
    { texture: 'threshold', x: 484, y: 302, depth: -1 },
    { texture: 'shelves', x: 42, y: 74, depth: 140 },
    { texture: 'crates', x: 480, y: 88, depth: 144 },
    { texture: 'bench', x: 188, y: 100, depth: 160 },
  ] as const;

  for (const { texture, x, y, depth } of layers) {
    scene.add.image(x, y, `workshop-${texture}`)
      .setOrigin(0)
      .setScale(pixelScale)
      .setDepth(depth);
  }
}

export function createPerson(
  scene: Phaser.Scene,
  x: number,
  y: number,
  variant: PersonVariant = 'player',
): Phaser.GameObjects.Sprite {
  return scene.add.sprite(x, y, `workshop-${variant}`)
    .setOrigin(0.5, 26 / 31)
    .setScale(pixelScale)
    .setDepth(y);
}
