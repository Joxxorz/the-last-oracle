import Phaser from 'phaser';
import { Archive } from '../game/archive';
import { Dialogue, nearbyTarget, workshopInteractions } from '../game/interaction';
import { movePlayer } from '../game/movement';
import { getExit, outdoorZones, type ZoneId } from '../game/zones';
import type { Point } from '../game/movement';
import { drawOutdoor } from './outdoor-art';
import { workshop } from '../game/workshop';
import { createPerson, drawWorkshop, preloadWorkshopArt } from './workshop-art';

export class WorkshopScene extends Phaser.Scene {
  private zone: ZoneId = 'workshop';
  private player!: Phaser.GameObjects.Sprite;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private readonly dialogue = new Dialogue();
  private readonly archive = new Archive();
  private archiveOpen = false;
  private archiveSelection = 0;
  private archiveText!: Phaser.GameObjects.Text;
  private prompt!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private movementSuspended = false;

  preload(): void {
    preloadWorkshopArt(this);
  }

  create(data: { zone?: ZoneId; spawn?: Point }): void {
    this.zone = data.zone ?? 'workshop';
    const layout = this.zone === 'workshop' ? workshop : outdoorZones[this.zone];
    const spawn = data.spawn ?? workshop.playerSpawn;
    if (this.zone === 'workshop') {
      drawWorkshop(this);
      for (const npc of workshopInteractions.slice(0, 2)) {
        createPerson(this, npc.x, npc.y, npc.id === 'father' ? 'father' : 'rival');
      }
      this.add.rectangle(318, 171, 11, 7, 0xdcc49a).setDepth(171);
    } else {
      drawOutdoor(this, this.zone);
      this.add.text(16, 12, outdoorZones[this.zone].title, {
        fontFamily: 'monospace', fontSize: '16px', color: '#fff0ce',
      }).setScrollFactor(0).setDepth(1000);
    }
    this.player = createPerson(this, spawn.x, spawn.y);
    this.prompt = this.add.text(0, 0, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#fff0ce',
      backgroundColor: '#261e19', padding: { x: 4, y: 2 },
    }).setOrigin(0.5, 1).setDepth(1000).setVisible(false);
    this.dialogueText = this.add.text(16, 344, '', {
      fontFamily: 'monospace', fontSize: '14px', color: '#fff0ce',
      backgroundColor: '#261e19', padding: { x: 12, y: 8 },
      wordWrap: { width: 580 },
    }).setOrigin(0, 1).setDepth(1010).setScrollFactor(0).setVisible(false);
    this.archiveText = this.add.text(320, 180, '', {
      fontFamily: 'monospace', fontSize: '14px', color: '#fff0ce',
      backgroundColor: '#261e19', padding: { x: 20, y: 14 },
      wordWrap: { width: 420 },
    }).setOrigin(0.5).setDepth(1020).setScrollFactor(0).setVisible(false);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,ENTER,ESC,TAB') as typeof this.keys;
    this.cameras.main.setBounds(0, 0, layout.width, layout.height);
    this.cameras.main.startFollow(this.player, true);
  }

  setMovementSuspended(suspended: boolean): void {
    this.movementSuspended = suspended;
  }

  update(_time: number, delta: number): void {
    const { W, A, S, D, UP, LEFT, DOWN, RIGHT, E, ENTER, ESC, TAB } = this.keys;
    const interact = Phaser.Input.Keyboard.JustDown(E);
    const confirm = Phaser.Input.Keyboard.JustDown(ENTER);
    const cancel = Phaser.Input.Keyboard.JustDown(ESC);
    const archiveAction = Phaser.Input.Keyboard.JustDown(TAB);
    if (this.archiveOpen) {
      if (cancel || archiveAction) this.archiveOpen = false;
      else if ([W, UP].some(key => Phaser.Input.Keyboard.JustDown(key))) this.archiveSelection = (this.archiveSelection + 2) % 3;
      else if ([S, DOWN].some(key => Phaser.Input.Keyboard.JustDown(key))) this.archiveSelection = (this.archiveSelection + 1) % 3;
      this.refreshArchive();
      return;
    }
    if (archiveAction && !this.dialogue.target) {
      this.archiveOpen = true;
      this.refreshArchive();
      return;
    }
    const target = this.zone === 'workshop' ? nearbyTarget(this.player, workshopInteractions) : undefined;
    if (this.dialogue.target) {
      if (cancel) this.dialogue.close();
      else if (interact || confirm) this.dialogue.advance();
      this.refreshDialogue();
      return;
    }
    if (target && interact) {
      this.dialogue.open(target);
      if (target.id === 'repair-notes') this.archive.discover('inspect-repair-notes');
      this.refreshDialogue();
      return;
    }
    this.prompt.setVisible(Boolean(target));
    if (target) this.prompt.setPosition(target.x, target.y - 25).setText(`E  ${target.name}`);
    const direction = {
      x: Number(D.isDown || RIGHT.isDown) - Number(A.isDown || LEFT.isDown),
      y: Number(S.isDown || DOWN.isDown) - Number(W.isDown || UP.isDown),
    };
    const outdoor = this.zone === 'workshop' ? undefined : outdoorZones[this.zone];
    const position = movePlayer(
      this.player, direction, 116 * delta / 1000,
      outdoor?.floor ?? workshop.floor, outdoor?.obstacles ?? [workshop.workbench, workshop.shelves, workshop.crates], this.movementSuspended,
    );
    this.player.setPosition(position.x, position.y).setDepth(position.y);
    const exit = getExit(this.zone, position);
    if (exit) {
      this.scene.restart({ zone: exit.to, spawn: exit.arrival });
      return;
    }
    if (direction.x !== 0 && !this.movementSuspended) this.player.setFlipX(direction.x < 0);
  }

  private refreshArchive(): void {
    this.prompt.setVisible(false);
    this.archiveText.setVisible(this.archiveOpen);
    if (!this.archiveOpen) return;
    const entries = this.archive.entries;
    const items = entries.map((entry, index) => {
      const focus = index === this.archiveSelection ? '▶' : ' ';
      return `${focus} ${entry.title} — ${entry.discovered ? 'discovered' : 'undiscovered'}`;
    });
    const selected = entries[this.archiveSelection];
    this.archiveText.setText([
      `Archive  ${this.archive.progress}/${entries.length}`, '', ...items, '',
      selected.discovered ? selected.description : 'This record has yet to be discovered.',
      '', '[↑ / ↓] Select     [Tab / Esc] Close',
    ]);
  }

  private refreshDialogue(): void {
    const { target, line } = this.dialogue;
    this.prompt.setVisible(false);
    this.dialogueText.setVisible(Boolean(target));
    if (target) this.dialogueText.setText(`${target.name}\n\n${line}\n\n[E / Enter] Continue     [Esc] Close`);
  }
}
