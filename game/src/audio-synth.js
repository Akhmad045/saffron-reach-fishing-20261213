// Every sound is synthesized with WebAudio: no audio files, no
// network. A cast whooshes, the bobber plips, a bite dings, the reel
// clicks under strain, and a landed fish gets a small pentatonic lift.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, filterFreq = 900, delay = 0) {
  if (muted) return;
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const amp = ac.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.35, 0.06, 1600); tone(520, 0.3, 'sine', 0.03, 980); },
  plip() { tone(740, 0.14, 'sine', 0.1, 320); noiseBurst(0.12, 0.05, 700); },
  nibble() { tone(980, 0.07, 'triangle', 0.05, 760); },
  bite() { tone(1318, 0.22, 'triangle', 0.14); tone(1760, 0.3, 'triangle', 0.12, null, 0.09); },
  hook() { noiseBurst(0.18, 0.12, 1100); tone(300, 0.2, 'sawtooth', 0.04, 620); },
  reelClick(strain = 0.5) { tone(1500 + strain * 900, 0.03, 'square', 0.025); },
  surge() { noiseBurst(0.4, 0.1, 600); tone(180, 0.35, 'sawtooth', 0.05, 110); },
  splash(big = false) { noiseBurst(big ? 0.55 : 0.3, big ? 0.16 : 0.09, 800); },
  snap() { tone(2200, 0.08, 'square', 0.1, 300); noiseBurst(0.15, 0.08, 2400); },
  coin() { tone(1568, 0.12, 'triangle', 0.1); tone(2093, 0.2, 'triangle', 0.1, null, 0.08); },
  buy() { tone(880, 0.12, 'triangle', 0.1); tone(1175, 0.16, 'triangle', 0.1, null, 0.09); tone(1568, 0.24, 'triangle', 0.1, null, 0.18); },
  catchJingle(stars = 1) {
    const scale = [523, 587, 659, 784, 880, 1047];
    const notes = 3 + Math.min(3, stars);
    for (let i = 0; i < notes; i++) tone(scale[i], 0.32, 'triangle', 0.11, null, i * 0.11);
    noiseBurst(0.4, 0.08, 900);
  },
  dayEnd() { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.5, 'sine', 0.09, null, i * 0.16)); },
};
