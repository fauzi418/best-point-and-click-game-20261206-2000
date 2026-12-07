// Generative WebAudio: harbour ambience, a slow music-box waltz, and SFX.
// Everything is synthesised — no audio files, nothing fetched.

let ctx = null, master = null, muted = false, musicTimer = null, step = 0, noiseBuf = null;

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.9;
}
export function isMuted() { return muted; }

function tone(freq, t0, dur, type, gain, slideTo) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}

function noise(t0, dur, gain, freq) {
  // Buffer noise 1 detik dibuat sekali lalu dipakai ulang (dulu dibuat tiap efek).
  if (!noiseBuf) {
    const len = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }
  const src = ctx.createBufferSource(); src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(master); src.start(t0); src.stop(t0 + dur + 0.05);
}

// A gentle 3/4 music-box loop in D major, plus a soft harbour wash.
const MELODY = [587, 0, 740, 880, 0, 740, 659, 0, 587, 494, 0, 587, 440, 0, 494, 587, 0, 0,
  587, 0, 740, 880, 0, 988, 880, 0, 740, 659, 0, 587, 494, 0, 440, 0, 0, 0];
const BASS = [147, 220, 196, 147, 175, 220, 147, 0];

export function startAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
  // Harbour wash: looped filtered noise, breathing slowly.
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 3.2; }
  const wash = ctx.createBufferSource(); wash.buffer = buf; wash.loop = true;
  const wf = ctx.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 420;
  const wg = ctx.createGain(); wg.gain.value = 0.16;
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 0.09; lg.gain.value = 0.07;
  lfo.connect(lg).connect(wg.gain);
  wash.connect(wf).connect(wg).connect(master); wash.start(); lfo.start();
  musicTimer = setInterval(() => {
    if (!ctx || muted || document.hidden) return; // tab tersembunyi: jangan bangun
    const t = ctx.currentTime + 0.05, note = MELODY[step % MELODY.length];
    if (note) { tone(note, t, 1.1, 'sine', 0.055); tone(note * 2, t, 0.4, 'sine', 0.012); }
    if (step % 6 === 0) { const b = BASS[(step / 6 | 0) % BASS.length]; if (b) tone(b, t, 2.4, 'triangle', 0.05); }
    step++;
  }, 420);
}

export function sfx(name) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + 0.02;
  switch (name) {
    case 'take': tone(660, t, 0.18, 'sine', 0.08); tone(990, t + 0.09, 0.25, 'sine', 0.07); break;
    case 'unlock': tone(220, t, 0.1, 'square', 0.04); tone(440, t + 0.12, 0.3, 'sine', 0.08); noise(t, 0.08, 0.05, 2000); break;
    case 'thunk': tone(110, t, 0.22, 'sine', 0.14, 60); noise(t, 0.1, 0.05, 500); break;
    case 'clunk': tone(180, t, 0.3, 'triangle', 0.14, 90); tone(520, t + 0.05, 0.4, 'sine', 0.05); break;
    case 'squelch': noise(t, 0.35, 0.09, 700); tone(300, t, 0.3, 'sine', 0.04, 140); break;
    case 'splash': noise(t, 1.1, 0.16, 900); tone(392, t + 0.5, 0.6, 'sine', 0.05); tone(587, t + 0.75, 0.8, 'sine', 0.05); break;
    case 'purr': for (let i = 0; i < 7; i++) tone(62, t + i * 0.13, 0.1, 'sawtooth', 0.035); tone(880, t + 0.7, 0.3, 'sine', 0.05); break;
    case 'ping': tone(1175, t, 0.7, 'sine', 0.07); break;
    case 'chime': [587, 740, 880, 1175].forEach((f, i) => tone(f, t + i * 0.14, 1.0, 'sine', 0.07)); break;
    case 'beam': noise(t, 0.6, 0.06, 3000); [294, 440, 587, 880].forEach((f, i) => tone(f, t + i * 0.22, 2.2, 'sine', 0.08)); break;
    case 'step': noise(t, 0.05, 0.018, 600); break;
    case 'click': tone(740, t, 0.07, 'sine', 0.04); break;
  }
}
