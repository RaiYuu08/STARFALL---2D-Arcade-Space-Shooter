import Phaser from '../phaser.js';
import {
  BULLET_COOLDOWN,
  GAME_HEIGHT,
  GAME_WIDTH,
  INVULNERABILITY_TIME,
  PLAYER_LIVES,
  PLAYER_SPEED
} from '../config.js';

export class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.sprite = scene.add.image(x, y, 'player-ship').setDepth(50);
    scene.physics.add.existing(this.sprite);
    this.sprite.body.setSize(34, 46).setOffset(15, 9);
    this.sprite.body.setAllowGravity(false);
    this.sprite.body.setMaxVelocity(1200);

    this.engine = scene.add.image(x, y + 30, 'engine-flame').setDepth(49);

    this.lives = PLAYER_LIVES;
    this.speed = PLAYER_SPEED;
    this.fireCooldown = 0;
    this.invulnerableUntil = 0;
  }

  isInvulnerable(time) {
    return time < this.invulnerableUntil;
  }

  update(delta, time) {
    const keys = this.scene.keys;
    this.fireCooldown = Math.max(0, this.fireCooldown - delta / 1000);

    const left = keys.a.isDown || keys.left.isDown;
    const right = keys.d.isDown || keys.right.isDown;
    const up = keys.w.isDown || keys.up.isDown;
    const down = keys.s.isDown || keys.down.isDown;

    const targetX = (right ? 1 : 0) - (left ? 1 : 0);
    const targetY = (down ? 1 : 0) - (up ? 1 : 0);
    const magnitude = targetX !== 0 && targetY !== 0 ? 0.7071 : 1;
    const smoothing = 1 - Math.exp(-delta / 55);

    const vx = Phaser.Math.Linear(this.sprite.body.velocity.x, targetX * this.speed * magnitude, smoothing);
    const vy = Phaser.Math.Linear(this.sprite.body.velocity.y, targetY * this.speed * magnitude, smoothing);

    let safeVx = vx;
    let safeVy = vy;

    if (this.sprite.x < 64 && vx < 0) safeVx = 0;
    if (this.sprite.x > GAME_WIDTH - 64 && vx > 0) safeVx = 0;
    if (this.sprite.y < 140 && vy < 0) safeVy = 0;
    if (this.sprite.y > GAME_HEIGHT - 104 && vy > 0) safeVy = 0;

    this.sprite.body.setVelocity(safeVx, safeVy);

    if (keys.space.isDown) this.tryFire();

    const blinking = time < this.invulnerableUntil;
    this.sprite.setAlpha(blinking && Math.floor(time / 100) % 2 === 0 ? 0.3 : 1);
    this.engine.setAlpha(blinking ? 0.25 : 1);
    this.engine.setPosition(this.sprite.x, this.sprite.y + 30);
    this.engine.setScale(0.78 + Math.abs(Math.sin(time / 80)) * 0.3);
  }

  tryFire() {
    if (this.fireCooldown > 0) return false;
    this.fireCooldown = BULLET_COOLDOWN;
    this.scene.spawnPlayerBullet(this.sprite.x, this.sprite.y - 34);
    this.engine.setScale(1.4);
    if (typeof this.scene.registerPlayerShot === 'function') {
      this.scene.registerPlayerShot();
    }
    return true;
  }

  applyHit(time) {
    if (time < this.invulnerableUntil) return false;
    this.lives -= 1;
    this.invulnerableUntil = time + INVULNERABILITY_TIME;
    return true;
  }

  reset(lives = PLAYER_LIVES) {
    this.lives = lives;
    this.invulnerableUntil = 0;
    this.fireCooldown = 0;
    this.sprite.setAlpha(1);
    this.engine.setAlpha(1);
  }
}