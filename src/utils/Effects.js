import Phaser from '../phaser.js';
import { glowText } from './UI.js';

export function explosion(scene, x, y, options = {}) {
  const {
    size = 'small',
    tint = 0xffb703,
    sound = true
  } = options;

  const count = size === 'large' ? 38 : 18;
  const startScale = size === 'large' ? 1.4 : 1;
  const ringRadius = size === 'large' ? 34 : 18;
  const ringDuration = size === 'large' ? 620 : 430;

  const particles = scene.add.particles(x, y, 'spark', {
    speed: { min: 120, max: size === 'large' ? 520 : 340 },
    lifespan: { min: 350, max: size === 'large' ? 1000 : 650 },
    scale: { start: startScale, end: 0 },
    alpha: { start: 1, end: 0 },
    blendMode: Phaser.BlendModes.ADD,
    tint,
    frequency: 0,
    quantity: 1
  });
  particles.explode(count);

  const ring = scene.add
    .circle(x, y, ringRadius, 0xffffff, 0)
    .setStrokeStyle(size === 'large' ? 4 : 3, tint, 0.95)
    .setDepth(40);

  scene.tweens.add({
    targets: ring,
    scale: size === 'large' ? 3.4 : 2.4,
    alpha: 0,
    duration: ringDuration,
    ease: 'Quad.easeOut',
    onComplete: () => ring.destroy()
  });

  const flash = scene.add.rectangle(x, y, 24, 24, 0xfff3c4, 0.8).setDepth(41);
  scene.tweens.add({
    targets: flash,
    scale: size === 'large' ? 4 : 2.6,
    alpha: 0,
    duration: 220,
    ease: 'Quad.easeOut',
    onComplete: () => flash.destroy()
  });

  scene.time.delayedCall(1200, () => {
    if (particles.active) particles.destroy();
  });

  if (sound) scene.audio.play('explosion', size === 'large' ? 0.5 : 0.28, size === 'large' ? 0.85 : 1.1);
}

export function hitSpark(scene, x, y, color = 0x9aebff) {
  const particles = scene.add.particles(x, y, 'spark', {
    speed: { min: 60, max: 240 },
    lifespan: { min: 180, max: 420 },
    scale: { start: 0.55, end: 0 },
    alpha: { start: 1, end: 0 },
    blendMode: Phaser.BlendModes.ADD,
    tint: color,
    frequency: 0,
    quantity: 1
  });
  particles.explode(8);
  scene.time.delayedCall(700, () => {
    if (particles.active) particles.destroy();
  });
}

export function floatScore(scene, x, y, text, color = 0xffe28a) {
  const popup = scene.add
    .text(x, y, text, {
      fontFamily: '"Courier New", monospace',
      fontSize: '20px',
      color: `#${color.toString(16).padStart(6, '0')}`
    })
    .setOrigin(0.5)
    .setShadow(0, 2, '#001018', 5, true, true)
    .setDepth(60);

  scene.tweens.add({
    targets: popup,
    y: y - 46,
    alpha: 0,
    duration: 850,
    ease: 'Cubic.easeOut',
    onComplete: () => popup.destroy()
  });
}

export function spawnBurst(scene, x, y, color = 0x66e0ff, count = 10) {
  const particles = scene.add.particles(x, y, 'spark', {
    speed: { min: 40, max: 180 },
    lifespan: { min: 220, max: 500 },
    scale: { start: 0.6, end: 0 },
    alpha: { start: 0.9, end: 0 },
    blendMode: Phaser.BlendModes.ADD,
    tint: color,
    frequency: 0,
    quantity: 1
  });
  particles.explode(count);
  scene.time.delayedCall(700, () => {
    if (particles.active) particles.destroy();
  });
}

export function waveBanner(scene, wave) {
  const banner = glowText(scene, 640, 250, `WAVE ${String(wave).padStart(2, '0')}`, {
    fontSize: '54px',
    color: 0xffffff,
    glowColor: 0x3ad8ff,
    glowAlpha: 0.4,
    depth: 80
  });

  scene.tweens.add({
    targets: banner,
    y: 215,
    alpha: 0,
    duration: 1700,
    delay: 450,
    ease: 'Cubic.easeIn',
    onComplete: () => banner.destroy()
  });
}