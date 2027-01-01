// What the wind does on the table: leaf shadows, the corner of the page, a petal, and the moth at the lamp.
// t is the time in seconds (0 when nothing should move), dt the seconds since the last frame,
// u the size of the table, and dusk goes from 0 (day) to 1 (night).

// How strong the wind is at one place and moment. It is calmer at night.
export const windAt = (dusk) => (x, t) => (t ? (Math.sin(t * 0.9 - x * 0.0042) * 0.5 + Math.sin(t * 1.7 - x * 0.007 + 1.3) * 0.26 + Math.sin(t * 0.37 + 0.6) * 0.5) * (1 - 0.45 * dusk) : 0);

export class Breeze {
  constructor() {
    let seed = 311; const r = () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; };
    const branch = (x, y, dir, long, big) => ({ x, y, dir, long, turn: r() * 6.28, bend: (r() - 0.5) * 0.5, leaves: Array.from({ length: Math.round(long / 27) }, (_, i) => ({ side: i % 2 ? 1 : -1, open: 0.6 + r() * 0.5, size: big * (0.72 + r() * 0.5), turn: r() * 6.28 })) });
    // measured from the window's corner; the leaves themselves are never seen, only their shadows
    this.branches = [branch(60, -50, 2.8, 820, 74), branch(80, 170, 2.96, 600, 66), branch(-330, -100, 2.32, 480, 60), branch(-800, -90, 2.1, 300, 54), branch(80, 430, 3.12, 360, 62)];
    this.corner = 0; this.petal = null; this.wait = 7; this.moth = { x: -200, y: 40, vx: 0, vy: 0, seen: 0 };
  }
  // drawn very small and stretched, which makes the soft edge of a real shadow for free
  shade(c, w, h, u, t, gust, dusk, light) {
    const q = 0.25, W = Math.round(w * q), H = Math.round(h * q);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    const grow = (night, a) => {
      if (a < 0.01) return;
      // the sun looks in from the top right; the moon from the bottom right
      g.setTransform(q * u, 0, 0, (night ? -1 : 1) * q * u, W, night ? H : 0); g.globalAlpha = 1; g.fillStyle = g.strokeStyle = night ? 'rgba(5,10,34,' + a + ')' : 'rgba(72,42,18,' + a + ')'; g.lineCap = 'round';
      g.beginPath();
      this.branches.forEach((b, n) => {
        const N = b.leaves.length, step = b.long / N, wind = gust(n * 140, t) * 0.13 * (night ? 0.7 : 1);
        let x = b.x, y = b.y, a2 = b.dir;
        for (let i = 0; i < N; i++) {
          const k = (i + 1) / N; a2 = b.dir + b.bend * k + wind * Math.pow(k, 1.2) + (t ? Math.sin(t * 1.2 - k * 3 + b.turn) * 0.035 * k : 0);
          const x2 = x + Math.cos(a2) * step, y2 = y + Math.sin(a2) * step, th = 4.5 * (1 - 0.7 * k), nx = -Math.sin(a2) * th, ny = Math.cos(a2) * th;
          g.moveTo(x + nx, y + ny); g.lineTo(x2 + nx * 0.9, y2 + ny * 0.9); g.lineTo(x2 - nx * 0.9, y2 - ny * 0.9); g.lineTo(x - nx, y - ny); g.closePath();
          const l = b.leaves[i], d = a2 + l.side * l.open + (t ? Math.sin(t * 1.9 + l.turn) * 0.09 : 0) + wind * 0.8, L = l.size * (1 - 0.35 * k), cx = Math.cos(d), cy = Math.sin(d), wd = L * 0.3 * (0.75 + 0.25 * (t ? Math.sin(t * 1.3 + l.turn * 2) : 1));
          const mx = x2 + cx * L * 0.42, my = y2 + cy * L * 0.42;
          g.moveTo(x2, y2); g.quadraticCurveTo(mx - cy * wd * 1.6, my + cx * wd * 1.6, x2 + cx * L, y2 + cy * L); g.quadraticCurveTo(mx + cy * wd * 1.6, my - cx * wd * 1.6, x2, y2);
          x = x2; y = y2;
        }
      });
      g.fill('nonzero');
    };
    grow(false, 0.3 * (1 - dusk) * Math.min(1, light.sun)); grow(true, 0.5 * dusk * light.moon);
    // the open book is for reading, so its shadows are much fainter
    g.setTransform(q, 0, 0, q, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.52)'; g.fillRect(w / 2 - 440 * u, h / 2 - 252 * u, 880 * u, 504 * u);
  }
  curl(el, t, dt, gust, busy) {
    if (!el) return;
    const g = gust(520, t), want = t && !busy ? Math.max(0, Math.min(1, (g - 0.3) / 0.75)) : 0;
    this.corner += (want - this.corner) * (1 - Math.exp(-dt * 2.6));
    el.style.transform = 'scale(' + (this.corner < 0.02 ? 0 : this.corner * (0.94 + 0.06 * Math.sin(t * 7))).toFixed(3) + ')';
  }
  // one petal crosses the table now and then
  drift(g, w, h, u, t, dt, busy, dusk) {
    if (!this.petal) { this.wait -= dt; if (this.wait > 0 || busy || !dt) return; const up = Math.random() < 0.5; this.petal = { k: 0, time: 9 + Math.random() * 3, y0: up ? 0.02 + Math.random() * 0.16 : 0.4 + Math.random() * 0.2, y1: up ? 0.42 + Math.random() * 0.3 : 0.86 + Math.random() * 0.1, turn: Math.random() * 6.28 }; }
    const p = this.petal; p.k += dt / p.time;
    if (p.k >= 1) { this.petal = null; this.wait = 17 + Math.random() * 9; return; }
    const k = p.k, x = w * (1.06 - 1.14 * (k + 0.035 * Math.sin(k * 14 + p.turn))), y = h * (p.y0 + (p.y1 - p.y0) * k) + Math.sin(k * 11 + p.turn) * 26 * u, high = 0.35 + 0.65 * Math.abs(Math.cos(k * 5 + p.turn)), size = (0.85 + 0.45 * high) * u, a = p.turn + Math.sin(k * 9) * 1.5 + k * 3, tilt = 0.55 + 0.45 * Math.cos(k * 16 + p.turn);
    const shape = () => { g.beginPath(); g.moveTo(0, 16); g.bezierCurveTo(-9, 9, -15, -4, -10, -13); g.bezierCurveTo(-6, -20, 6, -20, 10, -13); g.bezierCurveTo(14, -4, 8, 8, 0, 16); };
    g.save(); g.translate(x - (dusk > 0.5 ? -1 : 1) * 14 * high * u, y + 20 * high * u); g.rotate(a); g.scale(size * tilt, size); shape(); g.globalAlpha = 0.2 * (1.2 - high); g.fillStyle = '#2C1C10'; g.fill(); g.restore();
    g.save(); g.translate(x, y); g.rotate(a); g.scale(size * tilt, size); shape(); g.globalAlpha = 0.96; g.fillStyle = dusk > 0.5 ? '#C3D0F0' : '#FFFDF9'; g.fill(); g.lineWidth = 0.9; g.strokeStyle = dusk > 0.5 ? '#8D9FD0' : '#DDCDBB'; g.stroke(); g.beginPath(); g.moveTo(0, 13); g.lineTo(0, -10); g.stroke(); g.restore();
    g.globalAlpha = 1;
  }
  // it comes when the lamp is on at night, circles it, sits down for a while, and leaves when the light goes out
  fly(g, w, h, u, t, dt, on) {
    const m = this.moth, lx = 35, ly = h / 2 / u - 135, turn = t % 26, sits = on && turn > 17 && turn < 24, sx = lx + 78, sy = ly + 34;
    const goal = sits ? [sx, sy] : on ? [lx + 26 + Math.cos(t * 1.25) * (118 + 26 * Math.sin(t * 0.7)), ly + Math.sin(t * 1.25) * (112 + 30 * Math.sin(t * 0.9 + 1)) + Math.sin(t * 5.1) * 9] : [-240, ly - 260];
    if (dt) { const pull = sits ? 9 : 5.5, drag = sits ? 5.4 : 3.1; m.vx += ((goal[0] - m.x) * pull - m.vx * drag) * dt; m.vy += ((goal[1] - m.y) * pull - m.vy * drag) * dt; m.x += m.vx * dt; m.y += m.vy * dt; }
    if (!on && m.x < -120) return;
    const speed = Math.hypot(m.vx, m.vy), still = sits && speed < 14; if (!still && dt) m.a = Math.atan2(m.vy, m.vx) + Math.PI / 2; m.quiet = (m.quiet || 0) + ((still ? 1 : 0) - (m.quiet || 0)) * (1 - Math.exp(-dt * 4));
    const flap = (1 - m.quiet) * (0.35 + 0.65 * Math.abs(Math.sin(t * 17))) + m.quiet * (0.82 + 0.16 * Math.sin(t * 1.5)), up = 1 - m.quiet;
    const wings = () => { [-1, 1].forEach((s) => { g.save(); g.scale(s * flap, 1); g.beginPath(); g.moveTo(1, -3); g.bezierCurveTo(8, -15, 19, -15, 20, -9); g.bezierCurveTo(19, -1, 9, 4, 1, 3); g.closePath(); g.fill(); g.beginPath(); g.moveTo(1, 1); g.bezierCurveTo(10, 2, 15, 8, 11, 14); g.bezierCurveTo(6, 16, 2, 9, 1, 5); g.closePath(); g.fill(); g.restore(); }); };
    const at = (dx, dy) => { g.save(); g.translate((m.x + dx) * u, (m.y + dy) * u); g.rotate(m.a || 0); g.scale(0.95 * u, 0.95 * u); };
    at((m.x - lx) * 0.1 * up + 2, (m.y - ly) * 0.1 * up + 4 + 6 * up); g.globalAlpha = 0.34; g.fillStyle = '#1B1410'; wings(); g.restore();
    at(0, 0); g.globalAlpha = 1; g.fillStyle = '#E3CDA8'; wings(); g.fillStyle = 'rgba(122,86,50,.75)'; [-1, 1].forEach((s) => { g.beginPath(); g.arc(s * 12 * flap, -8, 1.9, 0, 6.3); g.fill(); g.beginPath(); g.arc(s * 8 * flap, 8, 1.4, 0, 6.3); g.fill(); });
    g.fillStyle = '#7A5B3C'; g.beginPath(); g.ellipse(0, 1, 2, 8, 0, 0, 6.3); g.fill(); g.strokeStyle = '#7A5B3C'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-0.6, -6); g.quadraticCurveTo(-3, -11, -6, -12); g.moveTo(0.6, -6); g.quadraticCurveTo(3, -11, 6, -12); g.stroke(); g.restore();
  }
}
