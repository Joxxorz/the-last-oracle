import Phaser from 'phaser';
import { movePlayer } from '../game/movement';
import { workshop } from '../game/workshop';
import { createPerson, drawWorkshop, preloadWorkshopArt } from './workshop-art';

export class WorkshopScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private movementSuspended = false;

  preload(): void {
    preloadWorkshopArt(this);
  }

  create(): void {
    drawWorkshop(this);
    this.player = createPerson(this, workshop.playerSpawn.x, workshop.playerSpawn.y);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT') as typeof this.keys;
    this.cameras.main.setBounds(0, 0, workshop.width, workshop.height);
    this.cameras.main.startFollow(this.player, true);
  }

  setMovementSuspended(suspended: boolean): void {
    this.movementSuspended = suspended;
  }

  update(_time: number, delta: number): void {
    const { W, A, S, D, UP, LEFT, DOWN, RIGHT } = this.keys;
    const direction = {
      x: Number(D.isDown || RIGHT.isDown) - Number(A.isDown || LEFT.isDown),
      y: Number(S.isDown || DOWN.isDown) - Number(W.isDown || UP.isDown),
    };
    const position = movePlayer(
      this.player, direction, 116 * delta / 1000,
      workshop.floor, [workshop.workbench, workshop.shelves, workshop.crates], this.movementSuspended,
    );
    this.player.setPosition(position.x, position.y).setDepth(position.y);
    if (direction.x !== 0 && !this.movementSuspended) this.player.setFlipX(direction.x < 0);
  }
}
