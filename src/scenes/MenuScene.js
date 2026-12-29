import Phaser from '../phaser.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../config.js';
import { ensureTextures } from '../utils/Textures.js';
import { AudioManager } from '../utils/AudioManager.js';
import { Starfield } from '../utils/Starfield.js';
import { getHighScore } from '../utils/Storage.js';
import { createButton, createSoundToggle, formatScore, glowText, panel } from '../utils/UI.js';

const ARCADE = '"Arial Black", "Arial Bold", Gadget, sans-serif';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  preload() {
    this.audio = new AudioManager(this);
    this.audio.preload();
  }

  create() {
    ensureTextures(this);
    this.helpOpen = false;

    this.add.image(0, 0, 'space-bg').setOrigin(0).setDepth(-10);

    this.add.circle(1060, 240, 150, 0x0a1030, 0.72).setDepth(-6);
    this.add.circle(1060, 240, 176, 0x000000, 0).setStrokeStyle(1.5, 0x6a4bd8, 0.4).setDepth(-6);
    this.add.ellipse(1060, 240, 440, 130, 0x7a55e0, 0.16).setRotation(-0.28).setDepth(-6);

    this.starfield = new Starfield(this, { speedScale: 0.16, countScale: 0.9 });
    this.cometTimer = Phaser.Math.Between(2000, 5000);

    this.add
      .text(28, 690, 'PHASER 3.90  /  WEBGL', {
        fontFamily: '"Courier New", monospace',
        fontSize: '11px',
        color: '#43607f'
      })
      .setDepth(20);

    const title = glowText(this, 640, 180, 'STARFALL', {
      fontSize: '92px',
      color: 0xeafcff,
      glowColor: 0x3ad8ff,
      glowAlpha: 0.32,
      strokeColor: 0x02060d,
      strokeThickness: 8,
      depth: 20
    });
    this.tweens.add({
      targets: title,
      y: 186,
      duration: 1900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    glowText(this, 640, 244, 'A  NEON  ARCADE  SURVIVOR', {
      fontSize: '15px',
      color: 0x9fdcff,
      glowColor: 0x2b6cff,
      glowAlpha: 0.55,
      depth: 20
    });

    const line = this.add.graphics().setDepth(20);
    line.lineStyle(1, 0x2a6ea8, 0.7);
    line.lineBetween(480, 278, 800, 278);
    line.fillStyle(0x6fe8ff, 1);
    line.fillCircle(640, 278, 3);

    panel(this, 640, 340, 430, 92, {
      fill: 0x04101f,
      fillAlpha: 0.78,
      borderColor: 0x2a4b7a,
      borderAlpha: 0.8,
      radius: 14,
      depth: 15
    });

    this.add
      .text(640, 303, 'HIGH SCORE', {
        fontFamily: ARCADE,
        fontSize: '12px',
        color: '#6fb8ff',
        align: 'center'
      })
      .setOrigin(0.5)
      .setDepth(16);

    this.add
      .text(640, 326, formatScore(getHighScore()), {
        fontFamily: '"Courier New", monospace',
        fontSize: '34px',
        color: '#ffe28a',
        align: 'center'
      })
      .setOrigin(0.5)
      .setShadow(0, 2, '#001018', 6, true, true)
      .setDepth(16);

    this.startButton = createButton(this, 640, 452, 360, 68, 'START GAME', {
      primary: true,
      depth: 20,
      fontSize: '28px',
      onClick: () => this.startGame()
    });

    this.add
      .text(640, 392, 'DEFEND THE CORRIDOR. SURVIVE THE WAVES.', {
        fontFamily: '"Courier New", monospace',
        fontSize: '12px',
        color: '#6f9dc4'
      })
      .setOrigin(0.5)
      .setDepth(16);

    createButton(this, 640, 540, 300, 52, 'HOW TO PLAY', {
      depth: 20,
      fontSize: '18px',
      onClick: () => this.openHelp()
    });

    this.add
      .text(640, 628, 'PRESS ENTER OR SPACE TO START', {
        fontFamily: '"Courier New", monospace',
        fontSize: '13px',
        color: '#5f809f'
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.soundToggle = createSoundToggle(this, 1150, 40, { width: 156, depth: 30 });

    this.buildHelpOverlay();

    this.keys = this.input.keyboard.addKeys({
      enter: 'ENTER',
      space: 'SPACE',
      h: 'H',
      m: 'M',
      esc: 'ESC'
    });
    this.input.keyboard.addCapture('SPACE,ENTER');

    this.cameras.main.fadeIn(350, 2, 4, 12);
  }

  buildHelpOverlay() {
    const elements = [];

    const dim = this.add.rectangle(640, 360, 1280, 720, 0x01040c, 0.8).setDepth(200);
    const panelGraphics = panel(this, 640, 365, 880, 590, {
      fill: 0x061122,
      fillAlpha: 0.98,
      borderColor: 0x35d6ff,
      borderAlpha: 0.95,
      radius: 18,
      depth: 201
    });
    elements.push(dim, panelGraphics);

    const textLayer = this.add.container(0, 0).setDepth(202);
    const add = (object) => {
      textLayer.add(object);
      elements.push(object);
      return object;
    };

    const title = glowText(this, 640, 142, 'HOW TO PLAY', {
      fontSize: '42px',
      color: 0xeafcff,
      glowColor: 0x3ad8ff,
      glowAlpha: 0.4,
      depth: 202
    });
    add(title);

    const subtitle = this.add
      .text(640, 186, 'Survive the waves. Score big. Stay alive.', {
        fontFamily: '"Courier New", monospace',
        fontSize: '14px',
        color: '#8fb8d8'
      })
      .setOrigin(0.5);
    add(subtitle);

    const line = this.add.graphics();
    line.lineStyle(1, 0x2a6ea8, 0.6);
    line.lineBetween(330, 212, 950, 212);
    add(line);

    const headingStyle = {
      fontFamily: ARCADE,
      fontSize: '15px',
      color: '#6fe8ff'
    };

    add(this.add.text(410, 244, 'CONTROLS', headingStyle));
    add(this.add.text(880, 244, 'OBJECTIVE', headingStyle));

    const ruleLeft = this.add.graphics();
    ruleLeft.lineStyle(1, 0x2a6ea8, 0.4);
    ruleLeft.lineBetween(300, 268, 620, 268);
    add(ruleLeft);

    const ruleRight = this.add.graphics();
    ruleRight.lineStyle(1, 0x2a6ea8, 0.4);
    ruleRight.lineBetween(710, 268, 1060, 268);
    add(ruleRight);

    const controls = [
      ['MOVE', 'W A S D or Arrow Keys'],
      ['FIRE', 'Hold Space to fire lasers'],
      ['PAUSE', 'P or Escape']
    ];

    controls.forEach(([key, description], index) => {
      const y = 300 + index * 54;
      add(
        this.add.text(320, y, key, {
          fontFamily: ARCADE,
          fontSize: '13px',
          color: '#ffe28a'
        })
      );
      add(
        this.add.text(440, y, description, {
          fontFamily: '"Courier New", monospace',
          fontSize: '14px',
          color: '#cfe8ff'
        })
      );
    });

    const objectives = [
      'Destroy every enemy to earn points.',
      'Heavy ships need several hits to destroy.',
      'You are briefly invulnerable after a hit.',
      'Survive as long as possible and chase a high score.'
    ];

    objectives.forEach((text, index) => {
      add(
        this.add.text(710, 298 + index * 62, text, {
          fontFamily: '"Courier New", monospace',
          fontSize: '14px',
          color: '#cfe8ff',
          wordWrap: { width: 350 },
          lineSpacing: 3
        })
      );
    });

    add(
      this.add.text(640, 574, 'Press ESC or click Close to return', {
        fontFamily: '"Courier New", monospace',
        fontSize: '12px',
        color: '#6f9dc4'
      }).setOrigin(0.5)
    );

    const closeButton = createButton(this, 640, 620, 220, 48, 'CLOSE', {
      depth: 210,
      fontSize: '18px',
      onClick: () => this.closeHelp()
    });
    elements.push(closeButton);

    const panelBlocker = this.add
      .zone(640, 365, 880, 590)
      .setDepth(205)
      .setInteractive();
    elements.push(panelBlocker);

    this.helpElements = elements;
    this.helpElements.forEach((element) => element.setVisible(false));
  }

  openHelp() {
    if (this.helpOpen) return;
    this.helpOpen = true;
    this.helpElements.forEach((element) => element.setVisible(true));
    this.audio.play('ui', 0.25);
  }

  closeHelp() {
    if (!this.helpOpen) return;
    this.helpOpen = false;
    this.helpElements.forEach((element) => element.setVisible(false));
    this.audio.play('ui', 0.2);
  }

  toggleHelp() {
    if (this.helpOpen) this.closeHelp();
    else this.openHelp();
  }

  startGame() {
    if (this.helpOpen) this.closeHelp();
    this.audio.play('ui', 0.3);
    this.cameras.main.fadeOut(220, 1, 3, 8);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Game');
    });
  }

  spawnMeteor() {
    const startX = Phaser.Math.Between(950, 1450);
    const startY = Phaser.Math.Between(-60, 180);
    const endX = startX - Phaser.Math.Between(420, 760);
    const endY = startY + Phaser.Math.Between(340, 620);
    const angle = Math.atan2(endY - startY, endX - startX);

    const meteor = this.add.container(startX, startY).setDepth(5);
    const trail = this.add
      .rectangle(0, 0, 170, 3, 0x9aebff, 0.45)
      .setOrigin(0.5)
      .setRotation(angle);
    trail.x = -Math.cos(angle) * 82;
    trail.y = -Math.sin(angle) * 82;

    const head = this.add.image(0, 0, 'star').setScale(1.7).setTint(0xffffff).setDepth(1);
    meteor.add([trail, head]);

    this.tweens.add({
      targets: meteor,
      x: endX,
      y: endY,
      duration: 780,
      ease: 'Quad.easeIn',
      onComplete: () => meteor.destroy()
    });
  }

  update(delta) {
    this.starfield.update(delta);

    this.cometTimer -= delta;
    if (this.cometTimer <= 0) {
      this.spawnMeteor();
      this.cometTimer = Phaser.Math.Between(3500, 8500);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.enter) || Phaser.Input.Keyboard.JustDown(this.keys.space)) {
      if (!this.helpOpen) this.startGame();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.h)) this.toggleHelp();
    if (Phaser.Input.Keyboard.JustDown(this.keys.esc) && this.helpOpen) this.closeHelp();
    if (Phaser.Input.Keyboard.JustDown(this.keys.m)) {
      this.audio.toggleSound();
      this.soundToggle.refresh();
    }
  }
}