// Soft sounds, made by the browser itself, so there are no audio files.
// Morning: birds and a light breeze. Night: crickets and a lower wind.
// Opening a book: pages. Putting it back: a soft knock on the wood.
//
// Browsers stay silent until you click or press a key once. So the sounds
// are on from the start, but you hear them from your first click.

const VOLUME = 0.7; // 0 = silent, 1 = louder
const SAVED = 'next-projects-sound';

const button = document.getElementById('sound');
let on = wasOn();
let night = document.documentElement.classList.contains('night');

let ctx = null;          // the browser's sound maker
let master, morningSide, nightSide, noise;

function wasOn() {
  try { return localStorage.getItem(SAVED) !== 'off'; } catch (e) { return true; }
}
const between = (low, high) => low + Math.random() * (high - low);
const audible = () => ctx !== null && on && ctx.state === 'running' && !document.hidden;

/* ---------- The button ---------- */

function nameButton() {
  button.classList.toggle('off', !on);
  button.setAttribute('aria-label', on ? 'Turn sounds off' : 'Turn sounds on');
  button.title = on ? 'Sounds are on' : 'Sounds are off';
}
nameButton();

button.addEventListener('click', () => {
  on = !on;
  try { localStorage.setItem(SAVED, on ? 'on' : 'off'); } catch (e) { /* it will just start on next time */ }
  nameButton();
  if (on) wake();
  fade(master, on ? VOLUME : 0, on ? 0.8 : 0.3);
  // Once it has faded out, stop the sound maker completely, so it uses no power.
  setTimeout(() => { if (ctx && !on) ctx.suspend().catch(() => {}); }, 400);
});

/* ---------- Waking up on the first click ---------- */

function wake() {
  if (!on) return;
  if (!ctx) {
    const Maker = window.AudioContext || window.webkitAudioContext;
    if (!Maker) return;
    ctx = new Maker();
    build();
  }
  if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
}
window.addEventListener('pointerdown', wake);
window.addEventListener('keydown', wake);

// Silent while you are in another tab.
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend().catch(() => {});
  else if (on) ctx.resume().catch(() => {});
});

/* ---------- Building the room's sound ---------- */

function build() {
  master = gain(0, ctx.destination);
  morningSide = gain(night ? 0 : 1, master);
  nightSide = gain(night ? 1 : 0, master);
  noise = makeNoise(6);
  wind(morningSide, 500, 0.018);
  wind(nightSide, 480, 0.02);
  fade(master, VOLUME, 2.5);
  setTimeout(birds, 900);
  cricket({ pitch: 4150, pan: -0.55, loud: 0.017, rest: [0.55, 0.8] });
  cricket({ pitch: 4620, pan: 0.6, loud: 0.009, rest: [0.8, 1.5] });
}

function gain(value, to) {
  const g = ctx.createGain();
  g.gain.value = value;
  g.connect(to);
  return g;
}
function fade(g, value, seconds) {
  if (!ctx || !g) return;
  const now = ctx.currentTime;
  g.gain.cancelScheduledValues(now);
  g.gain.setValueAtTime(g.gain.value, now);
  g.gain.linearRampToValueAtTime(value, now + seconds);
}
function side(pan, to) {
  const p = ctx.createStereoPanner();
  p.pan.value = pan;
  p.connect(to);
  return p;
}

// Soft hiss, blended at the ends so it repeats without a click.
function makeNoise(seconds) {
  const rate = ctx.sampleRate, length = seconds * rate, blend = rate / 2;
  const raw = new Float32Array(length + blend);
  let last = 0;
  for (let i = 0; i < raw.length; i++) {
    last = 0.96 * last + 0.04 * (Math.random() * 2 - 1);
    raw[i] = last * 5;
  }
  const buffer = ctx.createBuffer(1, length, rate), data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const t = Math.min(1, i / blend);
    data[i] = i < blend ? raw[i] * Math.sqrt(t) + raw[length + i] * Math.sqrt(1 - t) : raw[i];
  }
  return buffer;
}

function wind(to, tone, loud) {
  const air = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), rumble = ctx.createBiquadFilter(), level = gain(loud, to);
  air.buffer = noise;
  air.loop = true;
  filter.type = 'lowpass';
  filter.frequency.value = tone;
  rumble.type = 'highpass'; // no deep humming on bigger speakers
  rumble.frequency.value = 140;
  air.connect(filter).connect(rumble).connect(level);
  air.start();
  // Slow gusts
  const gust = ctx.createOscillator(), depth = gain(loud * 0.5, level.gain);
  gust.frequency.value = 0.07;
  gust.connect(depth);
  gust.start();
}

/* ---------- Birds ---------- */

// One whistled note that slides from one pitch to another.
function note(at, from, to, length, loud, out) {
  const tone = ctx.createOscillator(), level = gain(0, out);
  tone.frequency.setValueAtTime(from, at);
  tone.frequency.exponentialRampToValueAtTime(to, at + length);
  level.gain.setValueAtTime(0, at);
  level.gain.linearRampToValueAtTime(loud, at + length * 0.3);
  level.gain.linearRampToValueAtTime(0, at + length);
  tone.connect(level);
  tone.start(at);
  tone.stop(at + length + 0.02);
}

const songs = [
  (t, p, v, out) => { // two slow notes, high then low
    note(t, p, p * 0.98, 0.24, v, out);
    note(t + 0.32, p * 0.8, p * 0.78, 0.32, v, out);
  },
  (t, p, v, out) => { // a few quick chirps
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) note(t + i * 0.15, p * 1.05, p * 0.82, 0.09, v * (1 - i * 0.12), out);
  },
  (t, p, v, out) => { // up, down, up
    note(t, p * 0.85, p * 1.05, 0.12, v, out);
    note(t + 0.16, p * 1.1, p * 0.9, 0.12, v, out);
    note(t + 0.34, p * 0.9, p * 1.15, 0.18, v * 0.8, out);
  }
];

function birds() {
  if (audible() && !night) {
    const loud = between(0.012, 0.035); // some are close, some far away
    const out = side(between(-0.8, 0.8), morningSide);
    const song = songs[Math.floor(Math.random() * songs.length)], pitch = between(2300, 3700), start = ctx.currentTime + 0.05;
    song(start, pitch, loud, out);
    song(start + 0.23, pitch, loud * 0.18, out); // a faint echo
  }
  setTimeout(birds, between(1800, 6000));
}

/* ---------- Crickets ---------- */

function cricket({ pitch, pan, loud, rest }) {
  // One "cri-cri-cri" is made once, then played again and again.
  const rate = ctx.sampleRate, pulses = 3, pulse = 0.026, gap = 0.014;
  const buffer = ctx.createBuffer(1, Math.ceil(pulses * (pulse + gap) * rate), rate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / rate, inside = t % (pulse + gap);
    if (inside < pulse) data[i] = Math.sin(2 * Math.PI * pitch * t) * Math.pow(Math.sin(Math.PI * inside / pulse), 2);
  }
  const out = side(pan, nightSide);
  const chirp = () => {
    if (audible() && night) {
      const play = ctx.createBufferSource();
      play.buffer = buffer;
      play.connect(gain(loud * between(0.7, 1), out));
      play.start();
    }
    // Now and then it stops to listen.
    setTimeout(chirp, 1000 * (Math.random() < 0.06 ? between(2, 5) : between(...rest)));
  };
  setTimeout(chirp, between(300, 1500));
}

/* ---------- Used by app.js ---------- */

// The birds fade into crickets while the light changes.
export function setSoundNight(value) {
  if (value === night) return;
  night = value;
  fade(morningSide, night ? 0 : 1, 2.4);
  fade(nightSide, night ? 1 : 0, 2.4);
}

// Two pages turning, in time with the two pages that unfold.
export function pageSound() {
  if (!audible()) return;
  for (const [delay, loud] of [[0.08, 0.24], [0.38, 0.18]]) {
    const at = ctx.currentTime + delay, length = 0.34;
    const paper = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), level = gain(0, master);
    paper.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = 0.7;
    filter.frequency.setValueAtTime(1400, at);
    filter.frequency.exponentialRampToValueAtTime(3800, at + length);
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(loud, at + 0.12);
    level.gain.linearRampToValueAtTime(0, at + length);
    paper.connect(filter).connect(level);
    paper.start(at, Math.random() * 4, length + 0.05);
  }
}

// A book touching the shelf.
export function shelfSound(milliseconds) {
  setTimeout(() => {
    if (!audible()) return;
    const at = ctx.currentTime + 0.01;
    const wood = ctx.createOscillator(), level = gain(0, master);
    wood.frequency.setValueAtTime(150, at);
    wood.frequency.exponentialRampToValueAtTime(75, at + 0.12);
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(0.09, at + 0.008);
    level.gain.exponentialRampToValueAtTime(0.0005, at + 0.2);
    wood.connect(level);
    wood.start(at);
    wood.stop(at + 0.22);
  }, milliseconds);
}
