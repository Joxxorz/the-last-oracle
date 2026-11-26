import Phaser from 'phaser';
import { workshop } from '../game/workshop';

export class WorkshopScene extends Phaser.Scene {
  create(): void {
    const { width, floor, workbench, playerSpawn } = workshop;

    this.add.text(width / 2, 28, 'Workshop', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '20px',
      color: '#f5eadb',
    }).setOrigin(0.5);

    this.add.rectangle(floor.x, floor.y, floor.width, floor.height, 0x33373e)
      .setOrigin(0)
      .setStrokeStyle(2, 0x656872);
    this.add.rectangle(
      workbench.x, workbench.y, workbench.width, workbench.height, 0xa67552,
    ).setOrigin(0).setStrokeStyle(2, 0xd4a57c);

    this.add.circle(playerSpawn.x, playerSpawn.y, 13, 0x7ee3cb)
      .setStrokeStyle(2, 0xd8fff5);
  }
}
