// Everything that moves above the table: leaf shadows, dust in the light, a petal and the moth.
import { useRef } from 'react';
import { Breeze, windAt } from '../../lib/breeze.js';
import { useFrame } from '../../lib/motion.js';
import { lightAt } from '../../lib/light.js';
import { softDot } from '../../lib/soft-dot.js';

const sunDust = softDot('255,246,214'), moonDust = softDot('214,229,255'), lampDust = softDot('255,220,160');
const newSpecks = () => Array.from({ length: 84 }, () => ({
  x: Math.random(), y: Math.random(),
  size: 2 + Math.pow(Math.random(), 2.2) * 5,
  sway: 0.2 + Math.random() * 0.4,
  turn: Math.random() * 6.28,
  shine: 0.3 + Math.random() * 0.6
}));

// here: the table is on the screen. corner: the corner of the page, which the wind lifts.
export default function TableAir({ here, hour, night, lampOn, busy, corner }) {
  const shade = useRef(null), air = useRef(null);
  const own = useRef(null); // what only this part remembers between two frames
  if (!own.current) own.current = { breeze: new Breeze(), specks: newSpecks(), dusk: night ? 1 : 0 };

  useFrame((now, passed, calm) => {
    const w = air.current.clientWidth, h = air.current.clientHeight;
    if (!here || !w) return;
    const me = own.current, t = calm ? 0 : now / 1000, seconds = calm ? 0 : passed;
    me.dusk += ((night ? 1 : 0) - me.dusk) * (calm ? 1 : 1 - Math.exp(-seconds * 1.6));
    const size = Math.max(0.86, Math.min(w / 1366, h / 720, 1.9)), wind = windAt(me.dusk), light = lightAt(hour);

    const pen = clean(air.current, w, h);
    drawDust(pen, me.specks, w, h, t, seconds, me.dusk, lampOn);
    me.breeze.shade(shade.current, w, h, size, t, wind, me.dusk, { sun: Number(light['--sun']), moon: Number(light['--moon']) });
    me.breeze.curl(corner.current, t, seconds, wind, busy);
    me.breeze.drift(pen, w, h, size, t, seconds, busy, me.dusk);
    me.breeze.fly(pen, w, h, size, t, seconds, night && lampOn);
  });

  return (
    <>
      <canvas ref={shade} className="leaf-shadows" aria-hidden="true" />
      <canvas ref={air} className="table-air" aria-hidden="true" />
    </>
  );
}

function clean(canvas, w, h) {
  const sharp = Math.min(1.5, window.devicePixelRatio || 1), width = Math.round(w * sharp), height = Math.round(h * sharp);
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  const pen = canvas.getContext('2d');
  pen.setTransform(sharp, 0, 0, sharp, 0, 0);
  pen.clearRect(0, 0, w, h);
  return pen;
}

// Seen from above, the dust drifts sideways instead of falling.
function drawDust(pen, specks, w, h, t, seconds, dusk, lampOn) {
  for (const s of specks) {
    s.x += (Math.sin(t * s.sway + s.turn) * 8 - 5) * seconds / w;
    s.y += (Math.cos(t * s.sway * 0.8 + s.turn) * 7 + 2) * seconds / h;
    if (s.x < -0.03) s.x = 1.03;
    if (s.y > 1.03) s.y = -0.03;
    if (s.y < -0.03) s.y = 1.03;
    const shine = s.shine * (0.65 + 0.35 * Math.sin(t * 0.8 + s.turn * 3)), size = s.size * 2;
    const put = (dot, strength) => {
      if (strength < 0.01) return;
      pen.globalAlpha = Math.min(1, strength);
      pen.drawImage(dot, s.x * w - size / 2, s.y * h - size / 2, size, size);
    };
    put(sunDust, (1 - dusk) * shine * (0.4 + 0.5 * s.x));
    put(lampOn ? lampDust : moonDust, dusk * shine * (0.75 - 0.6 * s.x));
  }
  pen.globalAlpha = 1;
}
