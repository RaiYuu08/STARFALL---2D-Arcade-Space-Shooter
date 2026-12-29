import Phaser from '../phaser.js';
import { GAME_HEIGHT, GAME_WIDTH } from '../config.js';

const LAYERS = [
  { count: 110, speed: 24, size: 0.65, alpha: 0.5, tint: 0x8fbaff, depth: 1 },
  { count: 65, speed: 62, size: 0.95, alpha: 0.8, tint: 0xdcefff, depth: 2 },
  { count: 32, speed: 125, size: 1.45, alpha: 1, tint: 0xd8b8ff, depth: 3 }
];

export class Starfield {
  constructor(scene, { speedScale = 1, countScale = 1 } = {}) {
    this.scene = scene;
    this.speedScale = speedScale;
    this.stars = [];

    for (const layer of LAYERS) {
      const count = Math.max(6, Math.round(layer.count * countScale));
      for (let index = 0; index < count; index += 1) {
        const star = scene.add
          .image(Phaser.Math.Between(0, GAME_WIDTH), Phaser.Math.Between(0, GAME_HEIGHT), 'star')
          .setDepth(layer.depth)
          .setScale(layer.size * (0.75 + Math.random() * 0.6))
          .setAlpha(layer.alpha * (0.7 + Math.random() * 0.5))
          .setTint(layer.tint);
        this.stars.push({
          sprite: star,
          speed: layer.speed * speedScale * (0.8 + Math.random() * 0.5)
        });
      }
    }
  }

  update(delta) {
    const dt = Math.min(delta, 100) / 1000;
    for (const star of this.stars) {
      star.sprite.y += star.speed * dt;
      if (star.sprite.y > GAME_HEIGHT + 12) {
        star.sprite.y = -10 - Math.random() * 120;
        star.sprite.x = Phaser.Math.Between(0, GAME_WIDTH);
      }
    }
  }
}