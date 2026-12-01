// Sunglow Garden — tiny WebAudio sounds, generated in code, no audio files.
let ctx = null;
let muted = false;

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** Play one short tone. */
export function playTone(freq, duration, type, volume) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || 0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + duration);
  } catch (e) {
    // Audio is decoration; never break the game.
  }
}

export function soundPlant() { playTone(520, 0.12, 'triangle', 0.14); playTone(780, 0.1, 'triangle', 0.08); }
export function soundWater() { playTone(300, 0.18, 'sine', 0.12); playTone(240, 0.22, 'sine', 0.08); }
export function soundHarvest() { playTone(660, 0.1, 'triangle', 0.14); playTone(880, 0.14, 'triangle', 0.14); playTone(1100, 0.16, 'triangle', 0.1); }
export function soundCoin() { playTone(990, 0.08, 'square', 0.06); playTone(1320, 0.14, 'square', 0.06); }
export function soundPest() { playTone(180, 0.25, 'sawtooth', 0.08); }
export function soundDay() { playTone(440, 0.15, 'triangle', 0.1); playTone(554, 0.15, 'triangle', 0.1); playTone(659, 0.25, 'triangle', 0.1); }
export function soundError() { playTone(160, 0.15, 'square', 0.07); }
