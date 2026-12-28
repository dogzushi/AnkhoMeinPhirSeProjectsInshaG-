// The room around the books: morning and night, the flower, the bird, and dust in the air.
const $ = (id) => document.getElementById(id);
const flower = $('flower'), air = $('air');
const stem = flower.querySelector('[data-stem]'), head = flower.querySelector('[data-head]'), heart = flower.querySelector('[data-heart]');
const leaves = [...flower.querySelectorAll('[data-leaf]')], petals = [...flower.querySelectorAll('[data-petal]')];

export let night = document.documentElement.classList.contains('night');
let dusk = night ? 1 : 0; // 0 = full morning, 1 = full night, and it moves slowly between them
$('nest').className = night ? 'in' : '';
nameButton();

export function setNight(value) {
  if (value === night) return;
  night = value;
  document.documentElement.classList.toggle('night', night);
  $('nest').className = night ? 'in' : 'out'; // the bird comes home, or flies away
  nameButton();
}
function nameButton() { $('mode-text').textContent = night ? 'Light mode' : 'Dark mode'; }

// Runs on every frame.
export function moveScene(now, seconds, calm) {
  const target = night ? 1 : 0;
  dusk = calm ? target : dusk + (target - dusk) * (1 - Math.exp(-seconds * 1.3));
  drawFlower(calm ? 0 : now / 1000);
  drawAir(calm ? 0 : now / 1000, calm ? 0 : seconds);
}

// The stem is 20 short pieces. Each one leans a bit more than the one below it.
function drawFlower(t) {
  const wind = t ? (Math.sin(t * 1.1) * 0.5 + Math.sin(t * 1.9 + 1.3) * 0.28 + Math.sin(t * 0.43 + 0.6) * 0.45) * (1 - 0.6 * dusk) : 0;
  const pieces = 20, length = 214 / pieces;
  let x = 120, y = 296, lean = 0;
  const points = [{ x, y, lean }];
  for (let i = 1; i <= pieces; i++) {
    const up = i / pieces;
    lean = 0.06 * up + wind * 0.3 * Math.pow(up, 1.3) + dusk * 2.75 * Math.pow(up, 3.4);
    x += Math.sin(lean) * length;
    y -= Math.cos(lean) * length;
    points.push({ x, y, lean });
  }
  stem.setAttribute('d', 'M' + points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L'));
  const put = (part, p, turn) => part.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.lean * 180 / Math.PI + turn).toFixed(1)})`);
  leaves.forEach((leaf, i) => put(leaf, points[Math.round(leaf.dataset.leaf * pieces)], wind * 9 + (i ? 1 : -1) * dusk * 24));
  put(head, points[pieces], wind * 6);
  // At night the petals fold together.
  const shut = dusk * dusk * (3 - 2 * dusk);
  petals.forEach((petal) => petal.setAttribute('transform', `rotate(${(petal.dataset.petal * (1 - 0.86 * shut)).toFixed(1)})`));
  heart.setAttribute('r', (12 - 5 * shut).toFixed(1));
}

// Specks floating in the air: gold near the sun, pale blue near the moon.
const specks = Array.from({ length: 84 }, () => ({
  x: Math.random(), y: Math.random(),
  size: 2 + Math.pow(Math.random(), 2.2) * 4.4,
  fall: 4 + Math.random() * 9,
  sway: 0.25 + Math.random() * 0.5,
  turn: Math.random() * 6.28,
  shine: 0.35 + Math.random() * 0.65
}));
const gold = softDot('255,246,214'), blue = softDot('214,229,255');

function softDot(rgb) {
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const pen = dot.getContext('2d'), fade = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
  fade.addColorStop(0, `rgba(${rgb},1)`);
  fade.addColorStop(0.35, `rgba(${rgb},.55)`);
  fade.addColorStop(1, `rgba(${rgb},0)`);
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 32, 32);
  return dot;
}

function drawAir(t, seconds) {
  const w = air.clientWidth, h = air.clientHeight, sharp = Math.min(1.5, window.devicePixelRatio || 1);
  if (!w || !h) return;
  if (air.width !== Math.round(w * sharp) || air.height !== Math.round(h * sharp)) {
    air.width = Math.round(w * sharp);
    air.height = Math.round(h * sharp);
  }
  const pen = air.getContext('2d');
  pen.setTransform(sharp, 0, 0, sharp, 0, 0);
  pen.clearRect(0, 0, w, h);
  for (const s of specks) {
    s.y += s.fall * seconds / h;
    s.x += (Math.sin(t * s.sway + s.turn) * 9 - 4) * seconds / w;
    if (s.y > 1.03) { s.y = -0.03; s.x = Math.random(); }
    if (s.x < -0.03) s.x = 1.03;
    const shine = s.shine * (0.7 + 0.3 * Math.sin(t * 0.9 + s.turn * 3)), size = s.size * 2;
    pen.globalAlpha = (1 - dusk) * shine * (0.45 + 0.55 * Math.min(1, Math.max(0, s.x)));
    pen.drawImage(gold, s.x * w - size / 2, s.y * h - size / 2, size, size);
    pen.globalAlpha = dusk * shine * (0.8 - 0.55 * Math.min(1, Math.max(0, s.x)));
    pen.drawImage(blue, s.x * w - size / 2, s.y * h - size / 2, size, size);
  }
}
