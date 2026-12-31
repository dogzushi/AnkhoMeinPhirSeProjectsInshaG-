// The room around the books: light, haze, the flower, and dust in the air.
import { useRef } from 'react';
import FlowerDrawing from './FlowerDrawing.jsx';
import { useFrame } from '../lib/motion.js';

export default function Scenery({ night, gone }) {
  const air = useRef(null), flower = useRef(null);
  const dusk = useRef(night ? 1 : 0); // 0 = full morning, 1 = full night, and it moves slowly between them

  useFrame((now, seconds, calm) => {
    const target = night ? 1 : 0;
    dusk.current = calm ? target : dusk.current + (target - dusk.current) * (1 - Math.exp(-seconds * 1.3));
    drawFlower(flower.current, calm ? 0 : now / 1000, dusk.current);
    drawAir(air.current, calm ? 0 : now / 1000, calm ? 0 : seconds, dusk.current);
  });

  return (
    <>
      <div aria-hidden="true">
        <div className="light sun shade" />
        <div className="light sun glow"><div className="beam" /></div>
        <div className="light sun"><div className="haze" /></div>
        <div className="light moon shade" />
        <div className="light moon glow"><div className="beam" /></div>
        <div className="light moon"><div className="haze" /></div>
        <div className="light dusk" />
        <div className="light tint" />
        <canvas id="air" ref={air} />
      </div>
      <svg id="flower" ref={flower} className={'page to-left' + (gone ? ' gone' : '')} aria-hidden="true" width="240" height="360" viewBox="0 0 240 360">
        <FlowerDrawing />
      </svg>
    </>
  );
}

// The stem is 20 short pieces. Each one leans a bit more than the one below it.
function drawFlower(flower, t, dusk) {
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
  flower.querySelector('[data-stem]').setAttribute('d', 'M' + points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L'));
  const put = (part, p, turn) => part.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.lean * 180 / Math.PI + turn).toFixed(1)})`);
  flower.querySelectorAll('[data-leaf]').forEach((leaf, i) => put(leaf, points[Math.round(leaf.dataset.leaf * pieces)], wind * 9 + (i ? 1 : -1) * dusk * 24));
  put(flower.querySelector('[data-head]'), points[pieces], wind * 6);
  // At night the petals fold together.
  const shut = dusk * dusk * (3 - 2 * dusk);
  flower.querySelectorAll('[data-petal]').forEach((petal) => petal.setAttribute('transform', `rotate(${(petal.dataset.petal * (1 - 0.86 * shut)).toFixed(1)})`));
  flower.querySelector('[data-heart]').setAttribute('r', (12 - 5 * shut).toFixed(1));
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

function drawAir(air, t, seconds, dusk) {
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
