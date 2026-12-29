const HIGH_SCORE_KEY = 'starfall.highScore';
const SOUND_KEY = 'starfall.soundEnabled';

export function getHighScore() {
  try {
    const stored = Number.parseInt(window.localStorage.getItem(HIGH_SCORE_KEY) ?? '0', 10);
    return Number.isFinite(stored) && stored > 0 ? stored : 0;
  } catch {
    return 0;
  }
}

export function setHighScore(score) {
  try {
    if (!Number.isFinite(score) || score <= 0) return getHighScore();
    const current = getHighScore();
    if (score <= current) return current;
    window.localStorage.setItem(HIGH_SCORE_KEY, String(score));
    return score;
  } catch {
    return score;
  }
}

export function isSoundEnabled() {
  try {
    return window.localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    window.localStorage.setItem(SOUND_KEY, enabled ? 'on' : 'off');
  } catch {
    return;
  }
}