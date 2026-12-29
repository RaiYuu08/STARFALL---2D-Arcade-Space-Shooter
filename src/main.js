import Phaser from './phaser.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';

const game = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'game-container',
  width: 1280,
  height: 720,
  backgroundColor: '#030514',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  render: {
    antialias: true,
    powerPreference: 'high-performance'
  },
  scene: [MenuScene, GameScene, GameOverScene]
});

if (new URLSearchParams(window.location.search).has('debug')) {
  window.starfall = game;
}

game.events.once('ready', () => {
  document.getElementById('loading')?.classList.add('hidden');
});

export default game;