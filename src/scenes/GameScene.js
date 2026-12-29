import Phaser from '../phaser.js';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  MAX_ENEMIES,
  PLAYER_BULLET_DAMAGE,
  PLAYER_BULLET_SPEED,
  PLAYER_START_Y,
  WAVE_DURATION
} from '../config.js';
import { ensureTextures } from '../utils/Textures.js';
import { AudioManager } from '../utils/AudioManager.js';
import { Starfield } from '../utils/Starfield.js';
import { getHighScore, setHighScore } from '../utils/Storage.js';
import { createButton, formatScore, glowText, panel, ARCADE_FONT } from '../utils/UI.js';
import { explosion, floatScore, hitSpark, spawnBurst, waveBanner } from '../utils/Effects.js';
import { Enemy, ENEMY_TYPES } from '../entities/Enemy.js';
import { Player } from '../entities/Player.js';
import { Projectile } from '../entities/Projectile.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  preload() {
    this.audio = new AudioManager(this);
    this.audio.preload();
  }

  create() {
    ensureTextures(this);
    this.physics.world.resume();

    this.score = 0;
    this.wave = 1;
    this.waveTimer = 0;
    this.spawnTimer = 900;
    this.shotsFired = 0;
    this.hits = 0;
    this.kills = 0;
    this.bestScore = getHighScore();
    this.speedMultiplier = 1;
    this.isPaused = false;
    this.isGameOver = false;
    this.transitioning = false;
    this.overTimer = 0;
    this.gameOverPayload = null;

    this.keys = this.input.keyboard.addKeys({
      up: 'UP',
      down: 'DOWN',
      left: 'LEFT',
      right: 'RIGHT',
      w: 'W',
      a: 'A',
      s: 'S',
      d: 'D',
      space: 'SPACE',
      pause: 'P',
      escape: 'ESC'
    });
    this.input.keyboard.addCapture('SPACE,P,ESC');

    this.add.image(0, 0, 'space-bg').setOrigin(0).setDepth(-10);
    this.starfield = new Starfield(this, { speedScale: 1, countScale: 0.9 });

    this.enemies = this.physics.add.group({
      classType: Enemy,
      defaultKey: 'enemy-basic'
    });
    this.playerBullets = this.physics.add.group({
      classType: Projectile,
      defaultKey: 'player-bullet'
    });
    this.enemyBullets = this.physics.add.group({
      classType: Projectile,
      defaultKey: 'enemy-bullet'
    });

    this.physics.world.setBoundsCollision(false, false, false, false);

    this.player = new Player(this, GAME_WIDTH / 2, PLAYER_START_Y);
    this.createHUD();
    this.createPauseOverlay();

    this.cameras.main.fadeIn(300, 2, 4, 12);
  }

  registerPlayerShot() {
    this.shotsFired += 1;
  }

  spawnPlayerBullet(x, y) {
    const bullet = this.playerBullets.get();
    if (!bullet) return;

    bullet.reset('player', x, y, 0, -PLAYER_BULLET_SPEED, PLAYER_BULLET_DAMAGE);
    this.audio.play('shoot', 0.13, 0.9 + Math.random() * 0.25);
    spawnBurst(this, x, y + 8, 0x9aebff, 4);
  }

  spawnEnemyBullet(x, y, angle, speed, damage = 1) {
    const bullet = this.enemyBullets.get();
    if (!bullet) return;

    bullet.reset(
      'enemy',
      x,
      y,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed,
      damage
    );
  }

  createHUD() {
    this.add.image(0, 0, 'hud-panel').setOrigin(0).setDepth(90);

    this.add
      .text(32, 8, 'SCORE', {
        fontFamily: '"Courier New", monospace',
        fontSize: '11px',
        color: '#6fb8ff'
      })
      .setDepth(91);

    this.scoreText = this.add
      .text(32, 26, formatScore(0), {
        fontFamily: '"Courier New", monospace',
        fontSize: '28px',
        color: '#eaffff'
      })
      .setShadow(0, 2, '#001018', 5, true, true)
      .setDepth(91);

    this.add
      .text(640, 8, 'WAVE', {
        fontFamily: ARCADE_FONT,
        fontSize: '11px',
        color: '#6fb8ff'
      })
      .setOrigin(0.5)
      .setDepth(91);

    this.waveText = this.add
      .text(640, 30, '01', {
        fontFamily: '"Courier New", monospace',
        fontSize: '24px',
        color: '#eafcff'
      })
      .setOrigin(0.5)
      .setDepth(91);

    this.add
      .text(820, 8, 'HIGH SCORE', {
        fontFamily: ARCADE_FONT,
        fontSize: '10px',
        color: '#6fb8ff'
      })
      .setDepth(91);

    this.bestText = this.add
      .text(820, 27, formatScore(this.bestScore), {
        fontFamily: '"Courier New", monospace',
        fontSize: '18px',
        color: '#ffe28a'
      })
      .setDepth(91);

    this.add
      .text(1000, 8, 'LIVES', {
        fontFamily: ARCADE_FONT,
        fontSize: '10px',
        color: '#6fb8ff'
      })
      .setDepth(91);

    this.lifeIcons = [];
    for (let index = 0; index < 3; index += 1) {
      const icon = this.add
        .image(1018 + index * 30, 34, 'player-ship')
        .setScale(0.28)
        .setTint(0x7ef0ff)
        .setDepth(91);
      this.lifeIcons.push(icon);
    }

    this.pauseButton = createButton(this, 1228, 42, 88, 36, 'PAUSE', {
      depth: 200,
      fontSize: '13px',
      onClick: () => this.togglePause()
    });
  }

  createPauseOverlay() {
    this.pauseElements = [];

    const dim = this.add.rectangle(640, 360, 1280, 720, 0x01040c, 0.76).setDepth(300).setVisible(false);
    const background = panel(this, 640, 360, 560, 460, {
      fill: 0x061122,
      fillAlpha: 0.98,
      borderColor: 0x35d6ff,
      borderAlpha: 0.95,
      radius: 18,
      depth: 301
    });
    const title = glowText(this, 640, 215, 'PAUSED', {
      fontSize: '48px',
      color: 0xeafcff,
      glowColor: 0x3ad8ff,
      glowAlpha: 0.4,
      depth: 302
    });
    const subtitle = this.add
      .text(640, 260, 'Take a breath. The stars are patient.', {
        fontFamily: '"Courier New", monospace',
        fontSize: '14px',
        color: '#8fb8d8'
      })
      .setOrigin(0.5)
      .setDepth(302);

    const resume = createButton(this, 640, 332, 320, 56, 'RESUME', {
      depth: 310,
      fontSize: '22px',
      primary: true,
      onClick: () => this.resumeGame()
    });
    const restart = createButton(this, 640, 406, 320, 52, 'RESTART', {
      depth: 310,
      fontSize: '20px',
      onClick: () => this.restartGame()
    });
    const menu = createButton(this, 640, 474, 320, 52, 'MAIN MENU', {
      depth: 310,
      fontSize: '20px',
      onClick: () => this.backToMenu()
    });
    const hint = this.add
      .text(640, 545, 'P OR ESC TO RESUME', {
        fontFamily: '"Courier New", monospace',
        fontSize: '12px',
        color: '#6f9dc4'
      })
      .setOrigin(0.5)
      .setDepth(302);

    this.pauseElements = [dim, background, title, subtitle, resume, restart, menu, hint];
    this.pauseElements.forEach((element) => element.setVisible(false));
  }

  update(time, delta) {
    if (this.isGameOver) {
      this.overTimer += Math.min(delta, 100);
      if (this.overTimer > 1700 && !this.transitioning) {
        this.beginGameOverTransition();
      }
      return;
    }

    const pausePressed =
      Phaser.Input.Keyboard.JustDown(this.keys.pause) ||
      Phaser.Input.Keyboard.JustDown(this.keys.escape);

    if (pausePressed) {
      if (this.isPaused) this.resumeGame();
      else this.pauseGame();
      return;
    }

    if (this.isPaused) return;

    const dt = Math.min(delta, 100);
    this.player.update(dt, time);
    this.updateSpawning(dt);
    this.updateEnemies(time, dt);
    this.updateBullets();
    this.handleCollisions();
    this.updateWave(dt);
    this.updateHUD();
  }

  updateSpawning(dt) {
    this.spawnTimer -= dt;

    if (this.spawnTimer <= 0) {
      this.spawnEnemy();
      const base = Phaser.Math.Clamp(1.35 - (this.wave - 1) * 0.085, 0.45, 1.35);
      this.spawnTimer = base * 1000 * (0.85 + Math.random() * 0.3);
    }
  }

  chooseEnemyType() {
    const roll = Math.random();

    if (this.wave >= 3 && roll < 0.18) return 'heavy';
    if (roll < (this.wave >= 4 ? 0.38 : 0.24)) return 'fast';
    return 'basic';
  }

  spawnEnemy() {
    const maxAlive = Math.min(MAX_ENEMIES, 10 + this.wave);
    if (this.activeEnemyCount() >= maxAlive) return;

    const typeKey = this.chooseEnemyType();
    const type = ENEMY_TYPES[typeKey];
    const x = Phaser.Math.Between(80, GAME_WIDTH - 80);
    const enemy = this.enemies.get(x, -70, type.texture);

    if (!enemy) return;

    enemy.reset(x, -70, typeKey, this.wave, this.speedMultiplier);
    spawnBurst(this, x, 12, type.color, 8);
  }

  activeEnemyCount() {
    let count = 0;
    for (const enemy of this.enemies.getChildren()) {
      if (enemy.active) count += 1;
    }
    return count;
  }

  updateEnemies(time, dt) {
    for (const enemy of this.enemies.getChildren()) {
      if (enemy.active) enemy.update(time, dt, this);
    }
  }

  updateBullets() {
    for (const bullet of this.playerBullets.getChildren()) {
      if (!bullet.active) continue;
      if (bullet.y < -80 || bullet.y > GAME_HEIGHT + 80 || bullet.x < -80 || bullet.x > GAME_WIDTH + 80) {
        bullet.release();
      }
    }

    for (const bullet of this.enemyBullets.getChildren()) {
      if (!bullet.active) continue;
      if (bullet.y > GAME_HEIGHT + 140 || bullet.y < -140 || bullet.x < -120 || bullet.x > GAME_WIDTH + 120) {
        bullet.release();
      }
    }
  }

  handleCollisions() {
    const enemies = this.enemies.getChildren().filter((enemy) => enemy.active);
    const playerBullets = this.playerBullets.getChildren().filter((bullet) => bullet.active);
    const enemyBullets = this.enemyBullets.getChildren().filter((bullet) => bullet.active);

    this.physics.overlap(playerBullets, enemies, (bulletHit, enemy) => {
      if (!bulletHit.active || !enemy.active || this.isGameOver) return;

      this.hits += 1;
      const destroyed = enemy.takeDamage(bulletHit.damage);
      bulletHit.release();

      if (destroyed) {
        this.destroyEnemy(enemy);
      } else {
        hitSpark(this, enemy.x, enemy.y, enemy.type === 'heavy' ? 0xc08cff : 0x9aebff);
      }
    });

    this.physics.overlap([this.player.sprite], enemies, (_player, enemyHit) => {
      if (!enemyHit.active || this.isGameOver) return;
      if (this.player.isInvulnerable(this.time.now)) return;

      const damaged = this.player.applyHit(this.time.now);
      enemyHit.release();

      if (damaged) {
        explosion(this, this.player.sprite.x, this.player.sprite.y, { size: 'large' });
        explosion(this, enemyHit.x, enemyHit.y, { size: 'small' });
        this.audio.play('player-hit', 0.65);
        this.cameras.main.shake(260, 0.01);
        this.cameras.main.flash(140, 255, 80, 90);

        if (this.player.lives <= 0) this.beginGameOver();
      }
    });

    this.physics.overlap(enemyBullets, [this.player.sprite], (bulletHit, playerHit) => {
      if (!bulletHit.active || !playerHit.active || this.isGameOver) return;
      if (this.player.isInvulnerable(this.time.now)) return;

      bulletHit.release();

      if (this.player.applyHit(this.time.now)) {
        explosion(this, this.player.sprite.x, this.player.sprite.y, { size: 'large' });
        this.audio.play('player-hit', 0.65);
        this.cameras.main.shake(260, 0.01);
        this.cameras.main.flash(140, 255, 80, 90);

        if (this.player.lives <= 0) this.beginGameOver();
      }
    });
  }

  destroyEnemy(enemy) {
    if (!enemy.active) return;

    this.score += enemy.score;
    this.kills += 1;
    if (this.score > this.bestScore) this.bestScore = this.score;

    const isHeavy = enemy.type === 'heavy';
    explosion(this, enemy.x, enemy.y, {
      size: isHeavy ? 'large' : 'small',
      tint: isHeavy ? 0xc08cff : 0xffb703
    });
    floatScore(this, enemy.x, enemy.y - 12, `+${enemy.score}`, isHeavy ? 0xc08cff : 0xffe28a);

    enemy.release();
  }

  updateWave(dt) {
    this.waveTimer += dt;

    if (this.waveTimer >= WAVE_DURATION) {
      this.waveTimer -= WAVE_DURATION;
      this.wave += 1;
      this.speedMultiplier = Math.min(1.9, 1 + (this.wave - 1) * 0.07);
      waveBanner(this, this.wave);
      this.cameras.main.shake(180, 0.004);
      this.audio.play('ui', 0.2, 0.9);
    }
  }

  updateHUD() {
    this.scoreText.setText(formatScore(this.score));
    if (this.score > this.bestScore) this.bestScore = this.score;
    this.bestText.setText(formatScore(this.bestScore));
    this.waveText.setText(String(this.wave).padStart(2, '0'));

    this.lifeIcons.forEach((icon, index) => {
      const alive = index < this.player.lives;
      icon.setAlpha(alive ? 1 : 0.16);
      icon.setTint(alive ? 0x7ef0ff : 0x2b3b4d);
    });
  }

  pauseGame() {
    if (this.isPaused || this.isGameOver) return;
    this.isPaused = true;
    this.physics.world.pause();
    this.pauseElements.forEach((element) => element.setVisible(true));
    this.pauseButton.setVisible(false);
    this.audio.play('ui', 0.25);
  }

  resumeGame() {
    if (!this.isPaused) return;
    this.isPaused = false;
    this.physics.world.resume();
    this.pauseElements.forEach((element) => element.setVisible(false));
    this.pauseButton.setVisible(true);
    this.audio.play('ui', 0.25);
  }

  togglePause() {
    if (this.isPaused) this.resumeGame();
    else this.pauseGame();
  }

  restartGame() {
    this.audio.play('ui', 0.25);
    this.physics.world.resume();
    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Game');
    });
  }

  backToMenu() {
    this.audio.play('ui', 0.25);
    this.physics.world.resume();
    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Menu');
    });
  }

  beginGameOver() {
    if (this.isGameOver) return;

    this.isGameOver = true;
    this.overTimer = 0;
    this.physics.world.pause();
    this.player.engine.setAlpha(0);

    explosion(this, this.player.sprite.x, this.player.sprite.y, { size: 'large' });
    this.audio.play('game-over', 0.7);
    this.cameras.main.shake(500, 0.012);
    this.cameras.main.flash(220, 255, 90, 90);

    const previousHigh = getHighScore();
    const newRecord = this.score > previousHigh;
    if (newRecord) setHighScore(this.score);

    this.gameOverPayload = {
      score: this.score,
      highScore: Math.max(previousHigh, this.score),
      wave: this.wave,
      shotsFired: this.shotsFired,
      hits: this.hits,
      enemiesDestroyed: this.kills,
      newRecord
    };
  }

  beginGameOverTransition() {
    if (this.transitioning) return;
    this.transitioning = true;
    this.cameras.main.fadeOut(320, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameOver', this.gameOverPayload);
    });
  }

  shutdown() {
    this.physics.world.resume();
  }
}