import Phaser from '../phaser.js';

export class Projectile extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, texture) {
    super(scene, x, y, texture);
    this.setDepth(30);
    this.kind = 'player';
    this.damage = 1;
  }

  reset(kind, x, y, vx, vy, damage = 1) {
    this.kind = kind;
    this.damage = damage;
    this.setTexture(kind === 'player' ? 'player-bullet' : 'enemy-bullet');
    this.setPosition(x, y);
    this.setActive(true).setVisible(true);
    this.body.enable = true;
    this.body.setVelocity(vx, vy);

    if (kind === 'player') {
      this.body.setSize(10, 36).setOffset(1, 2);
      this.setTint(0xa9f7ff);
    } else {
      this.body.setCircle(12, 10, 10);
      this.setTint(0xff6b9d);
    }

    this.setBlendMode(Phaser.BlendModes.ADD);
    return this;
  }

  release() {
    this.body.enable = false;
    this.setActive(false).setVisible(false);
  }
}