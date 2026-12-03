// Sunset Oval GP — sounds made in code with WebAudio. No audio files, no
// network: every sound is an oscillator shaped here. The engine only starts
// after the player's first key or click, because browsers block audio
// before a gesture.
let ctx = null;
let engineOsc = null;
let engineOsc2 = null;
let engineGain = null;
let engineFilter = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return true;
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return false;
  ctx = new AudioContext();
  engineOsc = ctx.createOscillator();
  engineOsc.type = 'sawtooth';
  engineOsc2 = ctx.createOscillator();
  engineOsc2.type = 'square';
  engineFilter = ctx.createBiquadFilter();
  engineFilter.type = 'lowpass';
  engineFilter.frequency.value = 900;
  engineGain = ctx.createGain();
  engineGain.gain.value = 0;
  engineOsc.connect(engineFilter);
  engineOsc2.connect(engineFilter);
  engineFilter.connect(engineGain);
  engineGain.connect(ctx.destination);
  engineOsc.start();
  engineOsc2.start();
  return true;
}

// The engine hum follows the car's speed; call every frame while racing.
export function engineSound(speed, throttle) {
  if (!ctx || !engineOsc || !engineGain) return;
  const s = Math.abs(speed);
  const freq = 55 + s * 13;
  engineOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.05);
  engineOsc2.frequency.setTargetAtTime(freq * 1.5, ctx.currentTime, 0.05);
  engineFilter.frequency.setTargetAtTime(500 + s * 120, ctx.currentTime, 0.05);
  engineGain.gain.setTargetAtTime(throttle ? 0.045 + s * 0.003 : 0.012, ctx.currentTime, 0.08);
}

export function engineOff() {
  if (ctx && engineGain) engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
}

function beep(freq, seconds, type, volume, when) {
  if (!ctx) return;
  const t = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'square';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume || 0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

export function countBeep(last) {
  beep(last ? 880 : 440, 0.16, 'square', 0.07, 0);
}

export function lapBeep() {
  beep(660, 0.12, 'square', 0.08, 0);
  beep(990, 0.18, 'square', 0.08, 0.12);
}

export function finishFanfare() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => beep(freq, 0.28, 'triangle', 0.1, i * 0.16));
}
