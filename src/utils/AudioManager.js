import { isSoundEnabled, setSoundEnabled } from './Storage.js';

const SOUND_KEYS = ['shoot', 'enemy-shoot', 'explosion', 'player-hit', 'game-over', 'ui'];
const SOUND_FILES = {
  shoot: 'assets/audio/shoot.wav',
  'enemy-shoot': 'assets/audio/enemy-shoot.wav',
  explosion: 'assets/audio/explosion.wav',
  'player-hit': 'assets/audio/player-hit.wav',
  'game-over': 'assets/audio/game-over.wav',
  ui: 'assets/audio/ui-blip.wav'
};

export class AudioManager {
  constructor(scene) {
    this.scene = scene;
  }

  preload() {
    for (const [key, file] of Object.entries(SOUND_FILES)) {
      if (!this.scene.cache.audio.exists(key)) {
        this.scene.load.audio(key, file);
      }
    }
  }

  isReady() {
    return SOUND_KEYS.every((key) => this.scene.cache.audio.exists(key));
  }

  play(name, volume = 0.4, rate = 1) {
    if (!isSoundEnabled() || !this.isReady()) return;
    this.scene.sound.play(name, { volume, rate });
  }

  toggleSound() {
    const enabled = !isSoundEnabled();
    setSoundEnabled(enabled);
    if (enabled) this.play('ui', 0.35);
    return enabled;
  }
}