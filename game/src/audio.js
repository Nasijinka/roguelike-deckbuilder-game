// audio.js — every sound is synthesised in code: bell tolls, lamp whooshes,
// coin clinks, and a slow drowned-bell music loop. No audio files, no network.

let ctx = null;
let musicOn = false;
let musicTimer = null;
let master = null;

function ensureCtx() {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null; // headless logic tests
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, gain = 0.15, filterFreq = 1200, delay = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

// A struck bell: inharmonic partials decaying together.
function bell(freq, dur = 1.4, gain = 0.22, delay = 0) {
  tone(freq, dur, 'sine', gain, null, delay);
  tone(freq * 2.02, dur * 0.7, 'sine', gain * 0.5, null, delay);
  tone(freq * 2.94, dur * 0.45, 'sine', gain * 0.3, null, delay);
  tone(freq * 4.2, dur * 0.25, 'sine', gain * 0.15, null, delay);
}

export const sfx = {
  card() { noiseBurst(0.16, 0.12, 2400); tone(520, 0.12, 'triangle', 0.06, 760); },
  draw() { noiseBurst(0.1, 0.07, 3200); },
  hit(big = false) {
    noiseBurst(big ? 0.3 : 0.16, big ? 0.3 : 0.18, big ? 500 : 900);
    tone(big ? 90 : 140, big ? 0.35 : 0.2, 'sine', big ? 0.35 : 0.22, 45);
  },
  block() { tone(880, 0.18, 'square', 0.05); tone(1320, 0.24, 'sine', 0.1); },
  burn() { noiseBurst(0.35, 0.1, 700); tone(220, 0.3, 'sawtooth', 0.04, 90); },
  silt() { noiseBurst(0.25, 0.1, 400); tone(160, 0.25, 'sine', 0.1, 70); },
  power() { bell(660, 1.1, 0.14); tone(990, 0.6, 'sine', 0.08, null, 0.08); },
  toll() { bell(196, 2.2, 0.3); },
  coin() { tone(1568, 0.12, 'square', 0.06); tone(2093, 0.22, 'square', 0.06, null, 0.07); },
  heal() { tone(523, 0.4, 'sine', 0.12); tone(659, 0.4, 'sine', 0.12, null, 0.12); tone(784, 0.6, 'sine', 0.12, null, 0.24); },
  hurt() { tone(200, 0.25, 'sawtooth', 0.14, 80); noiseBurst(0.2, 0.14, 600); },
  death() { bell(147, 2.6, 0.26); noiseBurst(0.7, 0.12, 350); },
  victory() { [392, 494, 587, 784].forEach((f, i) => bell(f, 1.6, 0.16, i * 0.22)); },
  click() { tone(700, 0.06, 'triangle', 0.07); },
  potion() { tone(440, 0.2, 'sine', 0.1, 880); noiseBurst(0.15, 0.06, 1800); },
};

// Slow bell arpeggio in D minor over a low drone — the tower humming.
const MUSIC_NOTES = [293.7, 349.2, 440, 587.3, 440, 349.2, 261.6, 329.6];
export function toggleMusic() {
  const ac = ensureCtx();
  if (!ac) return false;
  if (ac.state === 'suspended') ac.resume();
  musicOn = !musicOn;
  if (musicOn) {
    let step = 0;
    const playStep = () => {
      if (!musicOn) return;
      bell(MUSIC_NOTES[step % MUSIC_NOTES.length], 2.4, 0.07);
      if (step % 4 === 0) tone(73.4, 3.4, 'sine', 0.09);
      step += 1;
      musicTimer = setTimeout(playStep, 1450);
    };
    playStep();
  } else if (musicTimer) {
    clearTimeout(musicTimer);
    musicTimer = null;
  }
  return musicOn;
}

export function musicPlaying() { return musicOn; }

export function unlockAudio() {
  const ac = ensureCtx();
  if (ac && ac.state === 'suspended') ac.resume();
}
