import Phaser from 'phaser';
import { workshop } from './game/workshop';
import { WorkshopScene } from './scenes/workshop-scene';
import './style.css';

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game',
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#1d2026',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: workshop.width,
    height: workshop.height,
  },
  scene: WorkshopScene,
  audio: { noAudio: true },
});
