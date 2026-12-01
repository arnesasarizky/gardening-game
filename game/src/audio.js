// audio.js — tiny WebAudio bleeps for TUMBUH. No external sound files: every
// effect is a short oscillator phrase built in code, so the game stays fully
// offline. Audio starts only after the player's first click (browser policy).

let audioCtx = null;
let muted = false;

/** Create (or reuse) the audio context after a user gesture. */
export function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

/** Toggle mute. Returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

/** Play one short tone: frequency, duration in seconds, waveform, volume. */
function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** A soft plip when a seed goes into the soil. */
export function soundPlant() {
  tone(520, 0.09, 'triangle', 0.14);
  tone(780, 0.1, 'triangle', 0.1, 0.06);
}

/** A falling droplet sound for watering. */
export function soundWater() {
  tone(900, 0.07, 'sine', 0.1);
  tone(620, 0.08, 'sine', 0.1, 0.07);
  tone(440, 0.1, 'sine', 0.08, 0.14);
}

/** A bright two-note chime when a crop is harvested. */
export function soundHarvest() {
  tone(660, 0.1, 'triangle', 0.14);
  tone(990, 0.16, 'triangle', 0.14, 0.08);
}

/** Coin clink when a harvest is sold. */
export function soundCoin() {
  tone(1240, 0.07, 'square', 0.06);
  tone(1660, 0.12, 'square', 0.06, 0.06);
}

/** A page-turn sweep when the day ends. */
export function soundDayEnd() {
  tone(392, 0.12, 'sine', 0.1);
  tone(523, 0.12, 'sine', 0.1, 0.1);
  tone(659, 0.18, 'sine', 0.1, 0.2);
}

/** A short error buzz for an action that cannot happen. */
export function soundError() {
  tone(180, 0.14, 'sawtooth', 0.07);
}

/** A cheerful arpeggio when the season changes. */
export function soundSeason() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'triangle', 0.11, i * 0.09));
}

/** A click for buttons and the shop. */
export function soundClick() {
  tone(700, 0.05, 'triangle', 0.08);
}
