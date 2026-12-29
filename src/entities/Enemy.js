import Phaser from '../phaser.js';
import { GAME_HEIGHT, GAME_WIDTH } from '../config.js';

export const ENEMY_TYPES = {
  basic: {
    texture: 'enemy-basic',
    score: 100,
    hp: 1,
    speed: 112,
    fireRate: 3.0,
    fireChance: 1,
    width: 56,
    height: 56,
    color: 0xff6b8a
  },
  fast: {
    texture: 'enemy-fast',
    score: 150,
    hp: 1,
    speed: 238,
    fireRate: 2.5,
    fireChance: 0.85,
    width: 44,
    height: 44,
    color: 0xff7bd9
  },
  heavy: {
    texture: 'enemy-heavy',
    score: 300,
    hp: 5,
    speed: 68,
    fireRate: 2.1,
    fireChance: 1,
    width: 96,
    height: 96,
    color: 0xc08cff
  }
};

const HP_BAR_WIDTH = 84;

export class Enemy extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, texture) {
    super(scene, x, y, texture);
    this.setDepth(20);

    this.type = 'basic';
    this.hp = 1;
    this.maxHp = 1;
    this.score = 0;
    this.speed = 100;
    this.speedMultiplier = 1;
    this.fireRate = 2;
    this.fireTimer = 1;
    this.phase = Math.random() * Math.PI * 2;
    this.dead = false;
    this.hpBarBg = null;
    this.hpBarFill = null;
  }

  configure(typeKey, wave, speedMultiplier) {
    const type = ENEMY_TYPES[typeKey];
    this.type = typeKey;
    this.setTexture(type.texture);

    const bodyWidth = type.width ?? 56;
    const bodyHeight = type.height ?? 56;
    const bodyW = bodyWidth * 0.6;
    const bodyH = bodyHeight * 0.6;
    this.body.setSize(bodyW, bodyH).setOffset(
      (bodyWidth - bodyW) / 2,
      (bodyHeight - bodyH) / 2
    );

    const maxHp = type.hp + Math.floor(wave / 2);
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.score = type.score;
    this.speed = type.speed * speedMultiplier * (0.9 + Math.random() * 0.2);
    this.fireRate = type.fireRate;
    this.phase = Math.random() * Math.PI * 2;
    this.fireTimer = Phaser.Math.Between(900, 1900);
    this.dead = false;

    if (!this.hpBarBg) {
      this.hpBarBg = this.scene.add.rectangle(0, 0, HP_BAR_WIDTH, 6, 0x02060d, 0.82).setDepth(21);
      this.hpBarFill = this.scene.add.rectangle(0, 0, HP_BAR_WIDTH, 4, 0x63e6ff).setDepth(22);
    }

    this.updateHealthBar();
  }

  reset(x, y, typeKey, wave, speedMultiplier) {
    this.body.enable = true;
    this.body.reset(x, y);
    this.setPosition(x, y);
    this.configure(typeKey, wave, speedMultiplier);
    this.body.setVelocity(0, 0);
    this.setActive(true).setVisible(true);
    this.dead = false;
  }

  update(time, delta, scene) {
    if (this.dead) return;

    const dt = delta / 1000;
    let vx = 0;

    if (this.type === 'fast') {
      vx = Math.sin(time * 0.004 + this.phase) * 150;
    } else if (this.type === 'basic') {
      vx = Math.sin(time * 0.0013 + this.phase) * 34;
    } else {
      vx = Math.sin(time * 0.0009 + this.phase) * 22;
    }

    if (this.x < 64 && vx < 0) vx = Math.abs(vx);
    if (this.x > GAME_WIDTH - 64 && vx > 0) vx = -Math.abs(vx);

    const vy = this.type === 'heavy' ? this.speed * 0.8 : this.speed;
    this.body.setVelocity(vx, vy);

    this.fireTimer -= dt;
    const canFire =
      this.fireTimer <= 0 &&
      this.y > 100 &&
      this.fireChance() > 0 &&
      scene.player &&
      scene.player.sprite.active;

    if (canFire) {
      this.fire(scene);
      this.fireTimer = this.fireRate * (0.8 + Math.random() * 0.5);
    } else if (this.fireTimer <= 0) {
      this.fireTimer = 250;
    }

    if (this.y > GAME_HEIGHT + 120) {
      this.release();
      return;
    }

    if (this.hp < this.maxHp) {
      this.updateHealthBar();
    }
  }

  fireChance() {
    if (this.type === 'fast' && Math.random() > ENEMY_TYPES.fast.fireChance) return 0;
    return 1;
  }

  fire(scene) {
    const player = scene.player;
    if (!player) return;

    const targetX = player.sprite.x;
    const targetY = player.sprite.y - 20;
    const baseAngle = Math.atan2(targetY - (this.y + 24), targetX - this.x);
    const speed = this.type === 'heavy' ? 235 : 285;

    if (this.type === 'heavy') {
      scene.spawnEnemyBullet(this.x, this.y + 28, baseAngle - 0.16, speed, 1);
      scene.spawnEnemyBullet(this.x, this.y + 28, baseAngle, speed, 1);
      scene.spawnEnemyBullet(this.x, this.y + 28, baseAngle + 0.16, speed, 1);
      scene.audio.play('enemy-shoot', 0.12, 0.9);
    } else {
      const spread = this.type === 'fast' ? 0.05 : 0.11;
      scene.spawnEnemyBullet(
        this.x,
        this.y + 22,
        baseAngle + (Math.random() - 0.5) * spread * 2,
        speed,
        1
      );
      scene.audio.play('enemy-shoot', this.type === 'fast' ? 0.07 : 0.1, 1);
    }
  }

  takeDamage(amount) {
    if (this.dead) return false;

    this.hp -= amount;
    if (this.hp <= 0) {
      this.dead = true;
      this.hpBarBg.setVisible(false);
      this.hpBarFill.setVisible(false);
      return true;
    }

    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(70, () => {
      if (!this.dead) this.clearTint();
    });
    this.scene.tweens.add({
      targets: this,
      scale: 1.12,
      duration: 60,
      yoyo: true,
      onComplete: () => this.setScale(1)
    });
    this.updateHealthBar();
    return false;
  }

  updateHealthBar() {
    const show = this.maxHp > 1;
    this.hpBarBg.setVisible(show);
    this.hpBarFill.setVisible(show);
    if (!show) return;

    const ratio = Phaser.Math.Clamp(this.hp / this.maxHp, 0, 1);
    const barY = this.y - this.displayHeight / 2 - 18;
    this.hpBarBg.setPosition(this.x, barY);
    this.hpBarFill.setPosition(this.x, barY);
    this.hpBarFill.setSize(HP_BAR_WIDTH * ratio, 4);
    this.hpBarFill.setFillStyle(ratio > 0.5 ? 0x63e6ff : 0xff5b7a, 1);
  }

  release() {
    this.body.enable = false;
    this.setActive(false).setVisible(false);
    this.dead = true;
    if (this.hpBarBg) this.hpBarBg.setVisible(false);
    if (this.hpBarFill) this.hpBarFill.setVisible(false);
  }
}