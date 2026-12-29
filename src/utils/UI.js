import { isSoundEnabled, setSoundEnabled } from './Storage.js';

export const ARCADE_FONT = '"Arial Black", "Arial Bold", Gadget, sans-serif';
const MONO_FONT = '"Courier New", Courier, monospace';

export function formatScore(value) {
  return String(Math.max(0, Math.floor(value))).padStart(6, '0');
}

function hex(color) {
  return `#${color.toString(16).padStart(6, '0')}`;
}

export function glowText(scene, x, y, text, options = {}) {
  const {
    fontSize = '32px',
    color = 0xeafcff,
    glowColor = 0x3ad8ff,
    glowAlpha = 0.28,
    fontFamily = ARCADE_FONT,
    align = 'center',
    depth = 10,
    strokeColor = 0x02060d,
    strokeThickness = 0
  } = options;

  const container = scene.add.container(0, 0).setDepth(depth);
  const baseStyle = { fontFamily, fontSize, align };

  for (const offset of [
    [-3, 0],
    [3, 0],
    [0, -3],
    [0, 3]
  ]) {
    const glow = scene.add.text(offset[0], offset[1], text, {
      ...baseStyle,
      color: hex(glowColor)
    })
      .setOrigin(0.5)
      .setAlpha(glowAlpha);
    container.add(glow);
  }

  const main = scene.add
    .text(0, 0, text, {
      ...baseStyle,
      color: hex(color)
    })
    .setOrigin(0.5);

  if (strokeThickness > 0) main.setStroke(hex(strokeColor), strokeThickness);
  main.setShadow(0, 2, '#001018', 6, true, true);
  container.add(main);
  container.setPosition(x, y);
  return container;
}

export function panel(scene, x, y, width, height, options = {}) {
  const {
    fill = 0x061122,
    fillAlpha = 0.96,
    borderColor = 0x35d6ff,
    borderAlpha = 0.9,
    lineWidth = 2,
    radius = 16,
    depth = 100
  } = options;

  const graphics = scene.add.graphics().setDepth(depth);
  graphics.fillStyle(fill, fillAlpha);
  graphics.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
  graphics.lineStyle(lineWidth, borderColor, borderAlpha);
  graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
  return graphics.setPosition(x, y);
}

export function createButton(scene, x, y, width, height, label, options = {}) {
  const {
    primary = false,
    depth = 100,
    fontSize = '22px',
    onClick = () => {},
    accent = 0x3fd8ff,
    textColor = '#eafcff',
    backgroundColor = primary ? 0x08243a : 0x071122,
    borderColor = primary ? 0x6fe8ff : 0x33507a
  } = options;

  const bg = scene.add.graphics().setDepth(depth).setPosition(x, y);
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: ARCADE_FONT,
      fontSize,
      color: textColor,
      align: 'center'
    })
    .setOrigin(0.5)
    .setShadow(0, 2, '#001018', 4, true, true)
    .setDepth(depth + 1)
    .setPosition(x, y);
  const zone = scene.add.zone(x, y, width, height).setDepth(depth + 2).setInteractive({ useHandCursor: true });

  const draw = (fill, border) => {
    bg.clear();
    bg.fillStyle(fill, 0.97);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);
    bg.lineStyle(2, border, 1);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, 10);
    if (primary) {
      bg.fillStyle(accent, 0.9);
      bg.fillRect(-width / 2 + 1, -height / 2 + 8, 6, height - 16);
    }
  };

  draw(backgroundColor, borderColor);

  zone.on('pointerover', () => {
    draw(primary ? 0x0d3b58 : 0x0b1b30, 0x9aebff);
    text.setColor('#ffffff');
  });

  zone.on('pointerout', () => {
    draw(backgroundColor, borderColor);
    text.setColor(textColor);
  });

  zone.on('pointerdown', () => {
    onClick();
  });

  return {
    zone,
    bg,
    text,
    setVisible(value) {
      bg.setVisible(value);
      text.setVisible(value);
      zone.setVisible(value);
    },
    destroy() {
      zone.destroy();
      bg.destroy();
      text.destroy();
    }
  };
}

export function createSoundToggle(scene, x, y, options = {}) {
  const button = createButton(scene, x, y, options.width ?? 156, 38, '', {
    depth: options.depth ?? 100,
    fontSize: '13px',
    primary: false
  });

  const update = () => {
    const enabled = isSoundEnabled();
    button.text.setText(enabled ? 'SOUND: ON' : 'SOUND: OFF');
    button.text.setColor(enabled ? '#eafcff' : '#7f8fa6');
  };

  button.zone.on('pointerdown', () => {
    const enabled = !isSoundEnabled();
    setSoundEnabled(enabled);
    update();
    if (enabled && scene.cache.audio.exists('ui')) {
      scene.sound.play('ui', { volume: 0.35 });
    }
  });

  update();
  return { ...button, refresh: update };
}