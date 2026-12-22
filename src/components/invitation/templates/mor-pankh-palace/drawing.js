/**
 * Canvas helpers for the Mor Pankh page: flowers, lamps, arches and fireworks.
 * Sprites and images are created on first use, so importing this file is safe on
 * the server.
 *
 * In all of these, `x` is a 2D context and `t` is the time in seconds.
 */
import { ART } from './content';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const rnd = (a, b) => a + Math.random() * (b - a);
export const any = (a) => a[(Math.random() * a.length) | 0];
/** Smooth 0 to 1 as p moves from a to b. */
export const ease = (p, a, b) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Draws once into an offscreen canvas and returns it. */
export const spr = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'));
  return c;
};
const once = (make) => {
  let made;
  return () => made || (made = make());
};

const IMG = {};
/** Loads an artwork file once and keeps it. */
export const pic = (n) => IMG[n] || (IMG[n] = Object.assign(new Image(), { src: `${ART}/${n}.webp` }));
/** Size is known before the pixels arrive, so wait for both. Sprites made too early stay blank. */
export const ready = (m) => m.complete && m.naturalWidth > 0;
export const put = (x, n, cx, by, w, o = {}) => {
  const m = pic(n);
  if (!ready(m)) return;
  const h = (w * m.naturalHeight) / m.naturalWidth;
  x.save();
  x.translate(cx, by);
  if (o.r) x.rotate(o.r);
  if (o.s) x.scale(o.s, o.s);
  if (o.a != null) x.globalAlpha *= o.a;
  x.drawImage(m, -w / 2, o.top ? 0 : -h, w, h);
  x.restore();
};
const MG = {};
const mg = (c, s) => {
  const k = c + s;
  if (MG[k]) return MG[k];
  const m = pic(c === 'w' ? 'jas' : 'mari');
  if (!ready(m)) return null;
  return (MG[k] = spr(s * 2, s * 2, (g) => {
    g.imageSmoothingQuality = 'high';
    if (c === 'r') g.filter = 'hue-rotate(-32deg) saturate(1.25) brightness(.72)';
    if (c === 'y') g.filter = 'hue-rotate(12deg) brightness(1.12)';
    const k2 = c === 'w' ? [0, 0, 340, 322] : [8, 28, 237, 237];
    g.drawImage(m, ...k2, 1, 1, s * 2 - 2, s * 2 - 2);
  }));
};
export const bead = (x, c, px, py, s, r) => {
  const m = mg(c, s < 14 ? 16 : s < 24 ? 26 : 44);
  if (!m) return;
  x.save();
  x.translate(px, py);
  x.rotate(r);
  x.drawImage(m, -s / 2, -s / 2, s, s);
  x.restore();
};
/* one hanging string of flowers */
export const string = (x, px, py, n, s, t, ph, pat = 'mmmy', end = 1) => {
  for (let i = 0; i < n; i++) {
    const k = i / n,
      sw = Math.sin(t * 0.9 + ph - k * 0.8) * k * k * s * 0.9;
    bead(x, pat[i % pat.length], px + sw, py + i * s * 0.78, s * (i === n - 1 && end ? 1.35 : 1), i * 1.7 + ph);
  }
  if (end) {
    const k = 1,
      sw = Math.sin(t * 0.9 + ph - 0.8) * s * 0.9,
      y = py + n * s * 0.78 + s * 0.1;
    x.strokeStyle = '#f3d083';
    x.lineWidth = 1.4;
    for (const d of [-3, 0, 3]) {
      x.beginPath();
      x.moveTo(px + sw + d * 0.4, y);
      x.lineTo(px + sw + d, y + s * 0.8);
      x.stroke();
    }
  }
};
/* a garland that hangs between two points */
export const swag = (x, x0, y0, x1, y1, sag, s, t, pat = 'mmmy') => {
  const L = Math.hypot(x1 - x0, y1 - y0) + sag * 1.15,
    n = Math.max(4, Math.round(L / (s * 0.78)));
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    bead(
      x,
      pat[i % pat.length],
      x0 + (x1 - x0) * k,
      y0 + (y1 - y0) * k + 4 * sag * k * (1 - k) * (1 + 0.02 * Math.sin(t + x0)),
      s,
      i * 1.7,
    );
  }
};
export const glowSprite = once(() =>
  spr(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,236,170,1)');
    r.addColorStop(0.25, 'rgba(255,190,90,.55)');
    r.addColorStop(1, 'rgba(255,150,40,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  }),
);
export const glow = (x, px, py, r, a) => {
  x.save();
  x.globalCompositeOperation = 'lighter';
  x.globalAlpha = clamp(a);
  x.drawImage(glowSprite(), px - r, py - r, r * 2, r * 2);
  x.restore();
};
export const diya = (x, px, py, s, on, t, ph) => {
  x.fillStyle = '#5a2411';
  x.beginPath();
  x.ellipse(px, py, s * 0.62, s * 0.16, 0, 0, 6.3);
  x.fill();
  const g = x.createLinearGradient(px - s * 0.6, 0, px + s * 0.6, 0);
  g.addColorStop(0, '#8c3f16');
  g.addColorStop(0.4, '#f0b356');
  g.addColorStop(1, '#7a3210');
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(px - s * 0.62, py);
  x.bezierCurveTo(px - s * 0.5, py + s * 0.52, px + s * 0.5, py + s * 0.52, px + s * 0.62, py);
  x.bezierCurveTo(px + s * 0.3, py + s * 0.14, px - s * 0.3, py + s * 0.14, px - s * 0.62, py);
  x.fill();
  if (on > 0) {
    const f = on * (1 + 0.12 * Math.sin(t * 11 + ph * 7)),
      h = s * 0.95 * f;
    glow(x, px, py - s * 0.35, s * 2.1, 0.8 * on);
    x.fillStyle = '#ffc14a';
    x.beginPath();
    x.moveTo(px + Math.sin(t * 7 + ph) * s * 0.05, py - h);
    x.bezierCurveTo(px + s * 0.32, py - h * 0.35, px + s * 0.2, py + s * 0.04, px, py + s * 0.04);
    x.bezierCurveTo(px - s * 0.2, py + s * 0.04, px - s * 0.32, py - h * 0.35, px + Math.sin(t * 7 + ph) * s * 0.05, py - h);
    x.fill();
    x.fillStyle = '#fffbe0';
    x.beginPath();
    x.ellipse(px, py - h * 0.24, s * 0.09, h * 0.24, 0, 0, 6.3);
    x.fill();
  }
};
/* cusped palace arch */
export const arch = (cx, by, w, h, g = 0) => {
  const p = new Path2D(),
    W2 = w / 2 + g,
    spr0 = by - h * 0.5,
    ry = h * 0.5 + g;
  p.moveTo(cx - W2, by + g * 0.4);
  p.lineTo(cx - W2, spr0);
  const N = 4,
    pt = (a) => {
      const k = Math.pow(Math.sin(a), 1.0);
      return [cx - W2 * Math.cos(a) * (1 - 0.05 * Math.sin(2 * a)), spr0 - ry * k * (0.86 + 0.14 * Math.pow(a / 1.5708, 3))];
    };
  const seg = [];
  for (let i = 0; i <= N; i++) seg.push(pt(((i / N) * Math.PI) / 2));
  const mid = [];
  for (let i = 0; i < N; i++) {
    const q = pt((((i + 0.5) / N) * Math.PI) / 2),
      c = [cx, spr0 - ry * 0.1],
      d = [q[0] - c[0], q[1] - c[1]];
    mid.push([c[0] + d[0] * 1.17, c[1] + d[1] * 1.17]);
  }
  mid[N - 1] = [cx - W2 * 0.13, spr0 - ry * 0.93];
  for (let i = 0; i < N; i++) p.quadraticCurveTo(...mid[i], ...seg[i + 1]);
  for (let i = N - 1; i >= 0; i--) p.quadraticCurveTo(2 * cx - mid[i][0], mid[i][1], 2 * cx - seg[i][0], seg[i][1]);
  p.lineTo(cx + W2, by + g * 0.4);
  p.closePath();
  return p;
};
/* fireworks */
export const sparks = (calm) => {
  let P = [];
  const C = [
    ['#ffe9a8', '#ffb347'],
    ['#ffd0e0', '#e0457f'],
    ['#c9fff4', '#2fc4b2'],
    ['#fff6d8', '#f3c55a'],
  ];
  return {
    add(px, py, k = 1, c) {
      const q = c || any(C),
        n = calm ? 26 : Math.round(58 * Math.min(1, k + 0.2));
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < n / (r + 1); i++) {
          const a = (i / (n / (r + 1))) * 6.283 + rnd(-0.09, 0.09),
            v = (r ? rnd(35, 120) : rnd(120, 205)) * k;
          P.push({
            x: px,
            y: py,
            u: Math.cos(a) * v,
            v: Math.sin(a) * v,
            l: rnd(1.3, 2),
            m: 0,
            c: q[r ? 0 : 1],
            k,
          });
        }
      P.push({ x: px, y: py, f: 1, l: 0.45, m: 0, k });
    },
    draw(x, dt, al = 1) {
      if (!P.length) return;
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.lineCap = 'round';
      for (const p of P) {
        p.m += dt;
        const a = 1 - p.m / p.l;
        if (a <= 0) continue;
        if (p.f) {
          x.globalAlpha = al * a * 0.8;
          x.drawImage(glowSprite(), p.x - 150 * p.k, p.y - 150 * p.k, 300 * p.k, 300 * p.k);
          continue;
        }
        p.u *= 1 - dt * 1.5;
        p.v = p.v * (1 - dt * 1.5) + dt * 34;
        p.x += p.u * dt;
        p.y += p.v * dt;
        x.globalAlpha = al * Math.min(1, a * 1.5) * (a < 0.4 ? 0.5 + 0.5 * Math.random() : 1);
        x.strokeStyle = p.c;
        x.lineWidth = 2.1 * p.k * (0.5 + a * 0.6);
        x.beginPath();
        x.moveTo(p.x, p.y);
        x.lineTo(p.x - p.u * (0.12 + 0.22 * p.m), p.y - p.v * (0.12 + 0.22 * p.m) + p.m * 3);
        x.stroke();
      }
      x.restore();
      P = P.filter((p) => p.m < p.l);
    },
  };
};

export const puffSprite = once(() =>
  spr(96, 96, (g) => {
    const r = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    r.addColorStop(0, 'rgba(255,214,60,.9)');
    r.addColorStop(0.5, 'rgba(250,184,30,.4)');
    r.addColorStop(1, 'rgba(245,170,20,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 96, 96);
  }),
);
export const flameSprite = once(() =>
  spr(64, 96, (g) => {
    const r = g.createRadialGradient(32, 60, 0, 32, 54, 42);
    r.addColorStop(0, 'rgba(255,235,150,1)');
    r.addColorStop(0.35, 'rgba(255,150,40,.75)');
    r.addColorStop(0.7, 'rgba(230,60,20,.28)');
    r.addColorStop(1, 'rgba(180,20,10,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 96);
  }),
);
export const lanternSprite = once(() =>
  spr(120, 170, (g) => {
    const r = g.createRadialGradient(60, 85, 8, 60, 85, 60);
    r.addColorStop(0, 'rgba(255,190,90,.55)');
    r.addColorStop(1, 'rgba(255,160,60,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 120, 170);
    const b = () => {
      g.beginPath();
      g.moveTo(38, 122);
      g.bezierCurveTo(26, 90, 22, 62, 34, 46);
      g.quadraticCurveTo(60, 30, 86, 46);
      g.bezierCurveTo(98, 62, 94, 90, 82, 122);
      g.closePath();
    };
    const l = g.createLinearGradient(0, 40, 0, 124);
    l.addColorStop(0, '#d9672a');
    l.addColorStop(0.5, '#ffb04a');
    l.addColorStop(1, '#fff0b8');
    b();
    g.fillStyle = l;
    g.fill();
    g.save();
    b();
    g.clip();
    g.strokeStyle = 'rgba(150,60,15,.35)';
    g.lineWidth = 1.5;
    for (const x of [48, 72]) {
      g.beginPath();
      g.moveTo(x, 36);
      g.quadraticCurveTo(x + (x - 60) * 0.5, 80, x + (x - 60) * -0.2, 124);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = '#f7dc93';
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(60, 122, 22, 5, 0, 0, 6.3);
    g.stroke();
  }),
);
export const petal = (a, b) =>
  spr(60, 90, (g) => {
    const l = g.createLinearGradient(0, 90, 20, 0);
    l.addColorStop(0, a);
    l.addColorStop(1, b);
    g.fillStyle = l;
    g.beginPath();
    g.moveTo(30, 86);
    g.bezierCurveTo(-8, 58, 6, 20, 30, 4);
    g.bezierCurveTo(54, 20, 68, 58, 30, 86);
    g.fill();
    g.globalAlpha = 0.5;
    g.strokeStyle = '#e2bd6a';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(30, 80);
    g.quadraticCurveTo(26, 44, 30, 14);
    g.stroke();
  });
