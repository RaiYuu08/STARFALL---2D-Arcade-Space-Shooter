import Phaser from '../phaser.js';
import { ensureTextures } from '../utils/Textures.js';
import { AudioManager } from '../utils/AudioManager.js';
import { Starfield } from '../utils/Starfield.js';
import { getHighScore } from '../utils/Storage.js';
import { createButton, createSoundToggle, formatScore, glowText, panel } from '../utils/UI.js';

const ARCADE = '"Arial Black", "Arial Bold", Gadget, sans-serif';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  init(data) {
    this.payload = data ?? {};
  }

  preload() {
    this.audio = new AudioManager(this);
    this.audio.preload();
  }

  create() {
    ensureTextures(this);

    this.add.image(0, 0, 'space-bg').setOrigin(0).setDepth(-10);
    this.add.circle(640, 330, 430, 0x3a0a1e, 0.22).setDepth(-5);
    this.starfield = new Starfield(this, { speedScale: 0.7, countScale: 0.9 });

    const title = glowText(this, 640, 148, 'GAME OVER', {
      fontSize: '72px',
      color: 0xffdbe2,
      glowColor: 0xff3b5c,
      glowAlpha: 0.45,
      strokeColor: 0x1a0208,
      strokeThickness: 6,
      depth: 20
    });

    this.tweens.add({
      targets: title,
      y: 154,
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    if (this.payload.newRecord) {
      const badge = glowText(this, 640, 232, 'NEW HIGH SCORE!', {
        fontSize: '26px',
        color: 0xffe28a,
        glowColor: 0xffb703,
        glowAlpha: 0.6,
        depth: 20
      });
      this.tweens.add({
        targets: badge,
        scale: 1.06,
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    } else {
      this.add
        .text(640, 234, `HIGH SCORE  ${formatScore(this.payload.highScore ?? getHighScore())}`, {
          fontFamily: '"Courier New", monospace',
          fontSize: '20px',
          color: '#ffe28a'
        })
        .setOrigin(0.5)
        .setDepth(20);
    }

    panel(this, 640, 320, 620, 140, {
      fill: 0x061122,
      fillAlpha: 0.94,
      borderColor: 0x35d6ff,
      borderAlpha: 0.8,
      radius: 16,
      depth: 15
    });

    this.add
      .text(640, 278, 'FINAL SCORE', {
        fontFamily: ARCADE,
        fontSize: '13px',
        color: '#6fb8ff'
      })
      .setOrigin(0.5)
      .setDepth(16);

    this.add
      .text(640, 314, formatScore(this.payload.score ?? 0), {
        fontFamily: '"Courier New", monospace',
        fontSize: '52px',
        color: '#eaffff'
      })
      .setOrigin(0.5)
      .setShadow(0, 2, '#001018', 8, true, true)
      .setDepth(16);

    panel(this, 640, 470, 620, 140, {
      fill: 0x050e1c,
      fillAlpha: 0.92,
      borderColor: 0x2a4b7a,
      borderAlpha: 0.8,
      radius: 16,
      depth: 15
    });

    this.add
      .text(640, 424, 'RUN STATISTICS', {
        fontFamily: ARCADE,
        fontSize: '13px',
        color: '#6fb8ff'
      })
      .setOrigin(0.5)
      .setDepth(16);

    const accuracy = this.payload.shotsFired > 0
      ? Math.round((this.payload.hits / this.payload.shotsFired) * 100)
      : 0;

    const stats = [
      ['WAVE REACHED', String(this.payload.wave ?? 1).padStart(2, '0')],
      ['ENEMIES DOWN', String(this.payload.enemiesDestroyed ?? 0)],
      ['ACCURACY', `${accuracy}%`]
    ];

    stats.forEach(([label, value], index) => {
      const y = 458 + index * 30;
      this.add
        .text(500, y, label, {
          fontFamily: '"Courier New", monospace',
          fontSize: '14px',
          color: '#9fc4dc'
        })
        .setDepth(16);
      this.add
        .text(780, y, value, {
          fontFamily: '"Courier New", monospace',
          fontSize: '16px',
          color: '#ffe28a'
        })
        .setOrigin(1, 0.5)
        .setDepth(16);
    });

    createButton(this, 500, 625, 250, 56, 'PLAY AGAIN', {
      depth: 40,
      fontSize: '20px',
      primary: true,
      onClick: () => this.playAgain()
    });

    createButton(this, 780, 625, 250, 56, 'MAIN MENU', {
      depth: 40,
      fontSize: '20px',
      onClick: () => this.backToMenu()
    });

    this.add
      .text(640, 690, 'PRESS ENTER TO PLAY AGAIN', {
        fontFamily: '"Courier New", monospace',
        fontSize: '12px',
        color: '#5f809f'
      })
      .setOrigin(0.5)
      .setDepth(40);

    createSoundToggle(this, 1150, 40, { width: 156, depth: 50 });

    this.keys = this.input.keyboard.addKeys({
      enter: 'ENTER',
      space: 'SPACE',
      esc: 'ESC'
    });
    this.input.keyboard.addCapture('SPACE,ENTER');

    this.cameras.main.fadeIn(300, 10, 2, 6);
  }

  playAgain() {
    this.audio.play('ui', 0.3);
    this.cameras.main.fadeOut(220, 5, 1, 3);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Game');
    });
  }

  backToMenu() {
    this.audio.play('ui', 0.25);
    this.cameras.main.fadeOut(220, 1, 3, 8);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Menu');
    });
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.keys.enter) || Phaser.Input.Keyboard.JustDown(this.keys.space)) {
      this.playAgain();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.esc)) {
      this.backToMenu();
    }
  }
}