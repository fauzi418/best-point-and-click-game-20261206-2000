// Sound for Pippa and the Sunken Observatory.
//
// Everything the player hears is synthesised in the browser with WebAudio:
// a harbour wash made from filtered noise, a slow music-box waltz, and a
// small set of one-shot effects. No audio files are fetched, ever, which
// keeps the game playable offline and light on weak hardware.

let audioCtx = null;      // created lazily on the first user gesture
let masterGain = null;    // single volume knob for the whole mix
let muted = false;
let musicTimer = null;    // interval that walks the melody
let melodyStep = 0;
let sharedNoise = null;   // one-second noise buffer reused by every effect

export function setMuted(value) {
  muted = Boolean(value);
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.9;
}

export function isMuted() {
  return muted;
}

// A single pitched note with a soft attack and a long exponential tail.
function playTone(freq, when, seconds, wave, level, slideTo) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, when);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, when + seconds);
  }
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(level, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + seconds);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(when);
  osc.stop(when + seconds + 0.05);
}

// Filtered noise burst: footsteps, splashes, rust being scrubbed away.
function playNoise(when, seconds, level, cutoffHz) {
  if (!sharedNoise) {
    const length = audioCtx.sampleRate;
    sharedNoise = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = sharedNoise.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      // Fade the buffer itself so loop points never click.
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
  }
  const source = audioCtx.createBufferSource();
  source.buffer = sharedNoise;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoffHz;
  const gain = audioCtx.createGain();
  gain.gain.value = level;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start(when);
  source.stop(when + seconds + 0.05);
}

// Music-box waltz in D major. Zero means "let the previous note ring".
const MELODY = [
  587, 0, 740, 880, 0, 740, 659, 0, 587, 494, 0, 587,
  440, 0, 494, 587, 0, 0, 587, 0, 740, 880, 0, 988,
  880, 0, 740, 659, 0, 587, 494, 0, 440, 0, 0, 0,
];
const BASS_LINE = [147, 220, 196, 147, 175, 220, 147, 0];

// The harbour wash: brown-ish noise through a low filter, breathing
// slowly so the pier feels alive without demanding attention.
function startHarbourWash() {
  const seconds = 3;
  const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * seconds, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  let smoothed = 0;
  for (let i = 0; i < data.length; i += 1) {
    const white = Math.random() * 2 - 1;
    smoothed = (smoothed + 0.03 * white) / 1.03;
    data[i] = smoothed * 3.2;
  }
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = audioCtx.createGain();
  gain.gain.value = 0.16;
  const lfo = audioCtx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = audioCtx.createGain();
  lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start();
  lfo.start();
}

function startMusicBox() {
  musicTimer = setInterval(() => {
    if (!audioCtx || muted || document.hidden) return;
    const when = audioCtx.currentTime + 0.05;
    const note = MELODY[melodyStep % MELODY.length];
    if (note) {
      playTone(note, when, 1.1, 'sine', 0.055);
      playTone(note * 2, when, 0.4, 'sine', 0.012);
    }
    if (melodyStep % 6 === 0) {
      const bass = BASS_LINE[Math.floor(melodyStep / 6) % BASS_LINE.length];
      if (bass) playTone(bass, when, 2.4, 'triangle', 0.05);
    }
    melodyStep += 1;
  }, 420);
}

export function startAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  try {
    audioCtx = new Ctor();
  } catch (err) {
    audioCtx = null;
    return;
  }
  masterGain = audioCtx.createGain();
  masterGain.gain.value = muted ? 0 : 0.9;
  masterGain.connect(audioCtx.destination);
  startHarbourWash();
  startMusicBox();
}

// One-shot effects, named by what happens in the story rather than by
// how they are synthesised, so story.js stays readable.
export function sfx(name) {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime + 0.02;
  switch (name) {
    case 'take':
      playTone(660, t, 0.18, 'sine', 0.08);
      playTone(990, t + 0.09, 0.25, 'sine', 0.07);
      break;
    case 'unlock':
      playTone(220, t, 0.1, 'square', 0.04);
      playTone(440, t + 0.12, 0.3, 'sine', 0.08);
      playNoise(t, 0.08, 0.05, 2000);
      break;
    case 'thunk':
      playTone(110, t, 0.22, 'sine', 0.14, 60);
      playNoise(t, 0.1, 0.05, 500);
      break;
    case 'clunk':
      playTone(180, t, 0.3, 'triangle', 0.14, 90);
      playTone(520, t + 0.05, 0.4, 'sine', 0.05);
      break;
    case 'squelch':
      playNoise(t, 0.35, 0.09, 700);
      playTone(300, t, 0.3, 'sine', 0.04, 140);
      break;
    case 'splash':
      playNoise(t, 1.1, 0.16, 900);
      playTone(392, t + 0.5, 0.6, 'sine', 0.05);
      playTone(587, t + 0.75, 0.8, 'sine', 0.05);
      break;
    case 'purr':
      for (let i = 0; i < 7; i += 1) playTone(62, t + i * 0.13, 0.1, 'sawtooth', 0.035);
      playTone(880, t + 0.7, 0.3, 'sine', 0.05);
      break;
    case 'ping':
      playTone(1175, t, 0.7, 'sine', 0.07);
      break;
    case 'chime':
      [587, 740, 880, 1175].forEach((f, i) => playTone(f, t + i * 0.14, 1.0, 'sine', 0.07));
      break;
    case 'beam':
      playNoise(t, 0.6, 0.06, 3000);
      [294, 440, 587, 880].forEach((f, i) => playTone(f, t + i * 0.22, 2.2, 'sine', 0.08));
      break;
    case 'step':
      playNoise(t, 0.05, 0.018, 600);
      break;
    case 'click':
      playTone(740, t, 0.07, 'sine', 0.04);
      break;
    default:
      break;
  }
}
