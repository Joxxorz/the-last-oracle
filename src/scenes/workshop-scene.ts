import Phaser from 'phaser';
import { Dialogue, nearbyTarget, workshopInteractions } from '../game/interaction';
import { movePlayer } from '../game/movement';
import { workshop } from '../game/workshop';
import { createPerson, drawWorkshop, preloadWorkshopArt } from './workshop-art';

export class WorkshopScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private readonly dialogue = new Dialogue();
  private prompt!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private movementSuspended = false;

  preload(): void {
    preloadWorkshopArt(this);
  }

  create(): void {
    drawWorkshop(this);
    this.player = createPerson(this, workshop.playerSpawn.x, workshop.playerSpawn.y);
    for (const npc of workshopInteractions.slice(0, 2)) {
      createPerson(this, npc.x, npc.y, npc.id === 'father' ? 'father' : 'rival');
    }
    this.add.rectangle(318, 171, 11, 7, 0xdcc49a).setDepth(171);
    this.prompt = this.add.text(0, 0, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#fff0ce',
      backgroundColor: '#261e19', padding: { x: 4, y: 2 },
    }).setOrigin(0.5, 1).setDepth(1000).setVisible(false);
    this.dialogueText = this.add.text(16, 344, '', {
      fontFamily: 'monospace', fontSize: '14px', color: '#fff0ce',
      backgroundColor: '#261e19', padding: { x: 12, y: 8 },
      wordWrap: { width: 580 },
    }).setOrigin(0, 1).setDepth(1010).setScrollFactor(0).setVisible(false);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,ENTER,ESC') as typeof this.keys;
    this.cameras.main.setBounds(0, 0, workshop.width, workshop.height);
    this.cameras.main.startFollow(this.player, true);
  }

  setMovementSuspended(suspended: boolean): void {
    this.movementSuspended = suspended;
  }

  update(_time: number, delta: number): void {
    const { W, A, S, D, UP, LEFT, DOWN, RIGHT, E, ENTER, ESC } = this.keys;
    const interact = Phaser.Input.Keyboard.JustDown(E);
    const confirm = Phaser.Input.Keyboard.JustDown(ENTER);
    const cancel = Phaser.Input.Keyboard.JustDown(ESC);
    const target = nearbyTarget(this.player, workshopInteractions);
    if (this.dialogue.target) {
      if (cancel) this.dialogue.close();
      else if (interact || confirm) this.dialogue.advance();
      this.refreshDialogue();
      return;
    }
    if (target && interact) {
      this.dialogue.open(target);
      this.refreshDialogue();
      return;
    }
    this.prompt.setVisible(Boolean(target));
    if (target) this.prompt.setPosition(target.x, target.y - 25).setText(`E  ${target.name}`);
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

  private refreshDialogue(): void {
    const { target, line } = this.dialogue;
    this.prompt.setVisible(false);
    this.dialogueText.setVisible(Boolean(target));
    if (target) this.dialogueText.setText(`${target.name}\n\n${line}\n\n[E / Enter] Continue     [Esc] Close`);
  }
}
