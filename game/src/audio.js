// BANNERWARD sound: tiny WebAudio synth — horn, clash, rout, banner, victory.
// No audio files; every sound is two or three oscillators shaped by hand.

let ctx = null;

function ensure() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.05, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  horn() { tone(196, 0.5, 'sawtooth', 0.05); tone(294, 0.5, 'sawtooth', 0.04, 0, 0.08); },
  banner() { tone(392, 0.3, 'triangle', 0.09); tone(523, 0.4, 'triangle', 0.09, 0, 0.12); tone(659, 0.6, 'triangle', 0.08, 0, 0.24); },
  clash() { noise(0.12, 0.09); tone(880, 0.15, 'square', 0.03, -400); },
  bow() { noise(0.08, 0.04); tone(1200, 0.2, 'sine', 0.03, -700); },
  rout() { tone(523, 0.2, 'triangle', 0.07, -200); tone(392, 0.3, 'triangle', 0.07, -150, 0.15); },
  heal() { tone(659, 0.25, 'sine', 0.06); tone(784, 0.35, 'sine', 0.06, 0, 0.12); },
  keg() { noise(0.5, 0.16); tone(70, 0.5, 'sine', 0.14, -30); },
  victory() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.5, 'triangle', 0.09, 0, i * 0.16)); },
  defeat() { [392, 330, 262].forEach((f, i) => tone(f, 0.5, 'triangle', 0.08, 0, i * 0.2)); },
  coin() { tone(1568, 0.12, 'square', 0.03); tone(2093, 0.2, 'square', 0.03, 0, 0.07); },
  select() { tone(740, 0.06, 'sine', 0.03); },
  move() { noise(0.06, 0.02); },
};
