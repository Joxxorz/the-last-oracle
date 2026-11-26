import Phaser from 'phaser';
import { workshop } from '../game/workshop';
import { createPerson, drawWorkshop, preloadWorkshopArt } from './workshop-art';

export class WorkshopScene extends Phaser.Scene {
  preload(): void {
    preloadWorkshopArt(this);
  }

  create(): void {
    drawWorkshop(this);
    const { x, y } = workshop.playerSpawn;
    createPerson(this, x, y);
  }
}
