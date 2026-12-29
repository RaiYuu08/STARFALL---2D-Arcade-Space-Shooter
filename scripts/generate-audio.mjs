import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'assets', 'audio');
const sampleRate = 22050;

fs.mkdirSync(outDir, { recursive: true });

function mulberry32(seed) {
  return function random() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(0x51a7e);

function writeWav(fileName, samples) {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(samples.length * 2, 40);

  let offset = 44;
  for (const sample of samples) {
    const clamped = Math.max(-1, Math.min(1, sample));
    buffer.writeInt16LE(Math.round(clamped * 32767), offset);
    offset += 2;
  }

  fs.writeFileSync(path.join(outDir, fileName), buffer);
}

function normalize(samples, ceiling = 0.9) {
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  if (peak === 0) return samples;
  const gain = ceiling / peak;
  return samples.map((sample) => sample * gain);
}

function envelope(t, duration, attack = 0.004, decay = 4) {
  if (t < attack) return t / attack;
  return Math.exp(-(t - attack) * decay) * Math.max(0, 1 - t / duration);
}

function saw(phase) {
  const normalized = ((phase / (Math.PI * 2)) % 1 + 1) % 1;
  return normalized * 2 - 1;
}

function renderVoice(durationSeconds, sampleCallback) {
  const length = Math.ceil(durationSeconds * sampleRate);
  const samples = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    const t = index / sampleRate;
    samples[index] = sampleCallback(t, durationSeconds);
  }
  return samples;
}

function makeShoot() {
  const samples = renderVoice(0.11, (t, duration) => {
    const progress = t / duration;
    const frequency = 1350 * Math.pow(240 / 1350, progress);
    const phase = t * frequency * Math.PI * 2;
    const tone = saw(phase) * 0.32 + Math.sin(phase) * 0.24;
    const click = (random() * 2 - 1) * Math.exp(-t * 180) * 0.25;
    return (tone + click) * envelope(t, duration, 0.002, 34);
  });
  return normalize(samples);
}

function makeEnemyShoot() {
  const samples = renderVoice(0.14, (t, duration) => {
    const progress = t / duration;
    const frequency = 680 * Math.pow(190 / 680, progress);
    const phase = t * frequency * Math.PI * 2;
    return saw(phase) * 0.3 * envelope(t, duration, 0.003, 22);
  });
  return normalize(samples, 0.55);
}

function makeExplosion() {
  const samples = renderVoice(0.7, (t, duration) => {
    const noise = random() * 2 - 1;
    const lowSine = Math.sin(t * Math.PI * 2 * 74) * Math.exp(-t * 6) * 0.7;
    const crackle = (random() * 2 - 1) * Math.exp(-t * 14) * 0.5;
    return (noise * 0.55 + lowSine + crackle) * envelope(t, duration, 0.002, 7.5);
  });
  return normalize(samples);
}

function makePlayerHit() {
  const samples = renderVoice(0.52, (t, duration) => {
    const progress = t / duration;
    const frequency = 320 * Math.pow(70 / 320, progress);
    const phase = t * frequency * Math.PI * 2;
    const tone = saw(phase) * 0.35;
    const noise = (random() * 2 - 1) * Math.exp(-t * 12) * 0.45;
    return (tone + noise) * envelope(t, duration, 0.004, 9);
  });
  return normalize(samples);
}

function makeGameOver() {
  const notes = [
    { frequency: 523.25, start: 0, duration: 0.34 },
    { frequency: 392.0, start: 0.3, duration: 0.34 },
    { frequency: 329.63, start: 0.6, duration: 0.36 },
    { frequency: 261.63, start: 0.9, duration: 0.85 }
  ];
  const samples = new Float32Array(Math.ceil(1.85 * sampleRate));

  for (const note of notes) {
    const length = Math.ceil(note.duration * sampleRate);
    for (let index = 0; index < length; index += 1) {
      const t = index / sampleRate;
      if (t > note.duration) continue;
      const indexInBuffer = Math.floor(note.start * sampleRate) + index;
      if (indexInBuffer >= samples.length) continue;
      const phase = t * note.frequency * Math.PI * 2;
      const tone = saw(phase) * 0.22 + Math.sin(phase) * 0.18;
      const env = Math.exp(-t * 2.4) * Math.min(1, t / 0.01);
      samples[indexInBuffer] += tone * env;
    }
  }

  for (let index = 0; index < samples.length; index += 1) {
    const t = index / sampleRate;
    if (t > 1.15) {
      samples[index] += (random() * 2 - 1) * Math.exp(-(t - 1.15) * 5) * 0.18;
    }
  }

  return normalize(samples);
}

function makeUiBlip() {
  const samples = renderVoice(0.11, (t, duration) => {
    const note = t < duration / 2 ? 740 : 1180;
    const phase = t * note * Math.PI * 2;
    return Math.sin(phase) * Math.exp(-t * 34) * 0.5;
  });
  return normalize(samples);
}

const sounds = {
  'shoot.wav': makeShoot(),
  'enemy-shoot.wav': makeEnemyShoot(),
  'explosion.wav': makeExplosion(),
  'player-hit.wav': makePlayerHit(),
  'game-over.wav': makeGameOver(),
  'ui-blip.wav': makeUiBlip()
};

for (const [fileName, samples] of Object.entries(sounds)) {
  writeWav(fileName, samples);
  const stats = fs.statSync(path.join(outDir, fileName));
  console.log(`Created assets/audio/${fileName} (${(stats.size / 1024).toFixed(1)} KB)`);
}