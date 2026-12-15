// Self-generated WebAudio sounds: every effect is oscillators, no audio files.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sound = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  unlock() { ensure(); },
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  found(streak = 1) {
    const base = 523 * Math.pow(1.059, Math.min(streak - 1, 7));
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.22, 'sine', 0.18);
    tone(base * 2, 0.14, 0.3, 'triangle', 0.1);
  },
  wrong() { tone(180, 0, 0.22, 'sawtooth', 0.07, 110); },
  hint() { tone(1180, 0, 0.14, 'sine', 0.1); tone(1560, 0.1, 0.2, 'sine', 0.1); },
  tick() { tone(980, 0, 0.05, 'square', 0.04); },
  win() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.16));
  },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.3, 'triangle', 0.12)); },
};
