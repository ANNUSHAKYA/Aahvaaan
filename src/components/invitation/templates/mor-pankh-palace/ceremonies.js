/**
 * One living scene per celebration, drawn on a canvas inside a gold arch.
 *
 * Every kind of ceremony shares the arch, steps and lighting. The `is(...)`
 * checks add what belongs to that kind: haldi powder, a mehendi mandala, a dhol,
 * the wedding fire, fireworks and so on.
 */
import { arch, bead, clamp, diya, flameSprite, glow, pic, puffSprite, put, ready, rnd, sparks, string, swag } from './drawing';

/** Page colours behind each scene, dark then light. */
export const PAGE_COLOURS = {
  haldi: ['#8f4a06', '#d98a16'],
  mehendi: ['#123f2b', '#2f7d4c'],
  sangeet: ['#35124a', '#7a2c8f'],
  baraat: ['#1d1646', '#7a2f66'],
  vivaah: ['#5d0a24', '#a81f3c'],
  reception: ['#04303c', '#0f7480'],
  puja: ['#6e240a', '#c9601c'],
  other: ['#3a1230', '#8a3560'],
};

/** Light inside the arch, centre to edge. */
const WALLS = {
  haldi: ['#ffdf7a', '#f3a01f', '#b75d08'],
  mehendi: ['#a9cf7c', '#2f7a45', '#0f3a26'],
  sangeet: ['#9a3fb8', '#4b1768', '#230a38'],
  baraat: ['#f08a3c', '#7a2a5e', '#1c1440'],
  vivaah: ['#e8792f', '#a5203a', '#4a0820'],
  reception: ['#1f8f98', '#0a4a58', '#032631'],
  puja: ['#ffd98a', '#e07a26', '#7d2a0c'],
  other: ['#c2648c', '#6a2450', '#2a0d22'],
};

const ARTWORK = ['mari', 'jas', 'ml', 'mr', 'haldi', 'dhol', 'lamp', 'lotus', 'll', 'lr', 'scene', 'gan'];

/** Starts loading the scene artwork, so that it is ready before the guest arrives. */
export const loadSceneArt = () => ARTWORK.forEach(pic);

/** A henna mandala that draws itself outwards as `g` goes from 0 to 1. */
function mandala(x, cx, cy, R, g, t) {
  x.save();
  x.translate(cx, cy);
  x.rotate(t * 0.03);
  const d = x.createRadialGradient(0, 0, 0, 0, 0, R);
  d.addColorStop(0, '#fff6df');
  d.addColorStop(1, '#f0dcae');
  x.fillStyle = d;
  x.shadowColor = 'rgba(0,0,0,.35)';
  x.shadowBlur = 24;
  x.beginPath();
  x.arc(0, 0, R, 0, 6.3);
  x.fill();
  x.shadowBlur = 0;
  x.strokeStyle = '#7a2e12';
  x.fillStyle = '#7a2e12';
  x.lineCap = 'round';
  x.lineWidth = Math.max(1.2, R * 0.014);
  const petals = (n, r0, r1, w, from, fill) => {
    const k = clamp((g - from) * 4);
    for (let i = 0; i < n; i++) {
      const p = clamp(k * n - i);
      if (p <= 0) continue;
      const r = r0 + (r1 - r0) * p,
        b = w * p;
      x.save();
      x.rotate((i / n) * 6.2832);
      x.beginPath();
      x.moveTo(0, -R * r0);
      x.bezierCurveTo(-R * b, -R * (r0 + (r - r0) * 0.45), -R * b * 0.7, -R * (r0 + (r - r0) * 0.8), 0, -R * r);
      x.bezierCurveTo(R * b * 0.7, -R * (r0 + (r - r0) * 0.8), R * b, -R * (r0 + (r - r0) * 0.45), 0, -R * r0);
      if (fill) {
        x.globalAlpha = 0.85;
        x.fill();
      } else x.stroke();
      x.restore();
    }
  };
  const ringOf = (r, from) => {
    const k = clamp((g - from) * 5);
    if (k <= 0) return;
    x.beginPath();
    x.arc(0, 0, R * r, -1.57, -1.57 + 6.2832 * k);
    x.stroke();
  };
  const dots = (n, r, s, from) => {
    const k = clamp((g - from) * 4);
    for (let i = 0; i < n * k; i++) {
      const a = ((i + 0.5) / n) * 6.2832;
      x.beginPath();
      x.arc(Math.sin(a) * R * r, -Math.cos(a) * R * r, R * s, 0, 6.3);
      x.fill();
    }
  };
  dots(1, 0, 0.05, 0);
  ringOf(0.1, 0);
  petals(8, 0.12, 0.34, 0.07, 0.03, true);
  ringOf(0.36, 0.16);
  dots(24, 0.41, 0.014, 0.2);
  ringOf(0.46, 0.24);
  petals(16, 0.47, 0.7, 0.07, 0.3);
  petals(16, 0.5, 0.62, 0.028, 0.42, true);
  ringOf(0.72, 0.5);
  petals(24, 0.73, 0.88, 0.05, 0.55, true);
  dots(48, 0.915, 0.011, 0.68);
  ringOf(0.95, 0.74);
  x.restore();
}

/**
 * @param c canvas to draw on
 * @param kind a SceneKind from ./content
 */
export function createScene(c, kind, { calm, ratio, bell, drum }) {
  const is = (...kinds) => kinds.includes(kind);
  const later = [];
  const wait = (fn, ms) => later.push(setTimeout(fn, ms));
  const x = c.getContext('2d');
  let w = 1,
    h = 1,
    cx,
    by,
    aw,
    ah,
    P = [],
    t0 = -9,
    hit = 0,
    lamps = calm ? 7 : 0,
    grow = calm ? 1 : 0,
    due = 0,
    tn = 0,
    ph = 0;
  const F = sparks(calm);
  const B = WALLS[kind];
  const o = {
    fit() {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * Math.min(ratio(), 1.5);
      c.height = h * Math.min(ratio(), 1.5);
      if (w > 820) {
        aw = Math.min(w * 0.36, h * 0.64, 560);
        ah = Math.min(h * 0.74, aw * 1.32);
        const L = Math.min(1240, w - 2 * Math.min(72, w * 0.05));
        cx = w / 2 + L / 2 - aw * 0.66;
        by = h * 0.5 + ah * 0.5 + 4;
      } else {
        ah = h * (h < 740 ? 0.36 : w > 600 ? 0.47 : 0.385);
        aw = Math.min(w * 0.7, ah * 0.86);
        cx = w / 2;
        by = ah + h * 0.055;
      }
    },
    enter() {
      if (tn - t0 < 2) return;
      t0 = tn;
      if (is('vivaah', 'puja')) lamps = 0;
      if (!calm) wait(() => o.act(null, null, 1), 450);
    },
    act(px, py, quiet) {
      hit = calm ? 0 : 1;
      if (is('mehendi')) {
        grow = calm ? 1 : 0;
        if (!quiet) [523, 659, 784, 988].forEach((f, i) => bell(f, 0.06, i * 0.18));
      }
      if (is('puja') && !quiet) [880, 880, 880].forEach((f, i) => bell(f, 0.12, i * 0.55));
      if (is('haldi')) {
        const n = calm ? 0 : 90;
        for (let i = 0; i < n; i++) {
          const a = rnd(-2.6, -0.55),
            v = rnd(120, 620) * (ah / 560);
          P.push({
            x: cx + rnd(-0.2, 0.2) * aw,
            y: by - ah * 0.26,
            u: Math.cos(a) * v,
            v: Math.sin(a) * v,
            l: rnd(1.2, 2.8),
            m: 0,
            s: rnd(18, 70) * (ah / 560),
            q: i % 4 === 0,
          });
        }
        if (!quiet) bell(1180, 0.06);
      }
      if (is('sangeet', 'baraat')) {
        if (!calm) P.push({ r: 0 });
        if (!quiet) [0, 0.18, 0.3, 0.5, 0.68, 0.8].forEach((d, i) => drum(i % 3 ? 150 : 78, d));
        if (!quiet && !calm)
          [180, 300, 500, 680, 800].forEach((d) =>
            wait(() => {
              hit = 1;
              P.push({ r: 0 });
            }, d),
          );
      }
      if (is('vivaah', 'puja')) {
        if (!quiet) {
          lamps = lamps >= 7 && !calm ? 0 : lamps;
          for (let i = 0; i < 7; i++)
            wait(() => {
              lamps = Math.max(lamps, i + 1);
              bell(660 + i * 90, 0.06);
            }, i * 190);
        } else for (let i = 0; i < 7; i++) wait(() => (lamps = Math.max(lamps, i + 1)), 600 + i * 420);
        if (calm) lamps = 7;
      }
      if (is('reception', 'other', 'baraat')) {
        if (calm && !quiet) bell(1180, 0.06);
        if (!calm)
          for (let i = 0; i < 4; i++)
            wait(() => {
              F.add(
                i === 0 && px != null ? px : cx + rnd(-0.55, 0.6) * aw,
                i === 0 && py != null ? py : by - ah * rnd(0.55, 1.02),
                (rnd(0.55, 0.95) * ah) / 560,
              );
              if (!quiet) bell(rnd(700, 1500), 0.04);
            }, i * 330);
      }
    },
    draw(dt, t, op) {
      tn = t;
      const f = Math.min(ratio(), 1.5);
      x.setTransform(f, 0, 0, f, 0, 0);
      x.clearRect(0, 0, w, h);
      hit = Math.max(0, hit - dt * 3.2);
      const e = op,
        S = ah / 560,
        top = by - ah,
        big = w > 820;
      /* light on the wall */
      glow(x, cx, by - ah * 0.5, ah * 1.15, 0.34 * e);
      if (is('haldi', 'puja')) {
        x.save();
        x.translate(cx, by - ah * 0.42);
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 18; i++) {
          x.rotate(6.283 / 18);
          x.save();
          x.rotate(t * 0.05);
          const g = x.createLinearGradient(0, 0, 0, -ah * 1.5);
          g.addColorStop(0, 'rgba(255,220,120,.20)');
          g.addColorStop(1, 'rgba(255,200,90,0)');
          x.fillStyle = g;
          x.beginPath();
          x.moveTo(0, 0);
          x.lineTo(-ah * 0.1, -ah * 1.5);
          x.lineTo(ah * 0.1, -ah * 1.5);
          x.fill();
          x.restore();
        }
        x.restore();
      }
      if (is('sangeet')) {
        x.save();
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) {
          const a = Math.sin(t * 0.55 + i * 1.3) * 0.34 + (i - 2) * 0.16,
            X = cx + (i - 2) * aw * 0.5;
          x.save();
          x.translate(X, -20);
          x.rotate(-a);
          const g = x.createLinearGradient(0, 0, 0, h * 1.1);
          const q = ['255,120,210', '255,205,110', '150,120,255'][i % 3];
          g.addColorStop(0, `rgba(${q},${0.34 + 0.2 * hit})`);
          g.addColorStop(1, `rgba(${q},0)`);
          x.fillStyle = g;
          x.beginPath();
          x.moveTo(-6, 0);
          x.lineTo(-h * 0.12, h * 1.1);
          x.lineTo(h * 0.12, h * 1.1);
          x.lineTo(6, 0);
          x.fill();
          x.restore();
        }
        x.restore();
      }
      /* arch */
      const out = arch(cx, by, aw, ah, 24 * S),
        inn = arch(cx, by, aw, ah);
      x.save();
      x.shadowColor = 'rgba(0,0,0,.45)';
      x.shadowBlur = 36;
      x.shadowOffsetY = 14;
      const g = x.createLinearGradient(cx - aw * 0.6, top, cx + aw * 0.6, by);
      ['#8a5a1c', '#f6dd98', '#b98434', '#fff0bd', '#a06d24', '#f0cd7c', '#8a5a1c'].forEach((q, i) => g.addColorStop(i / 6, q));
      x.fillStyle = g;
      x.fill(out);
      x.restore();
      x.fillStyle = B[2];
      x.fill(arch(cx, by, aw, ah, 17 * S));
      x.save();
      x.strokeStyle = 'rgba(246,221,152,.75)';
      x.lineWidth = 1.2;
      x.stroke(arch(cx, by, aw, ah, 11 * S));
      x.restore();
      x.fillStyle = g;
      x.fill(arch(cx, by, aw, ah, 5 * S));
      x.save();
      x.clip(inn);
      const sky = x.createRadialGradient(cx, by - ah * 0.38, 10, cx, by - ah * 0.45, ah * 0.72);
      B.forEach((q, i) => sky.addColorStop([0, 0.5, 1][i], q));
      x.fillStyle = sky;
      x.fillRect(cx - aw, top - 60, aw * 2, ah + 120);
      if (is('haldi')) {
        const n = 9;
        for (let i = 0; i < n; i++) {
          const u = (i / (n - 1)) * 2 - 1;
          string(
            x,
            cx + u * aw * 0.47,
            top - ah * 0.02 + ah * 0.5 * u * u * 0.28,
            Math.round((6 + Math.abs(u) * 13) * e + 2),
            23 * S + 4,
            t,
            i,
            'mmyw',
          );
        }
      }
      if (is('sangeet', 'baraat')) {
        for (let i = 0; i < 15; i++) {
          const u = (i - 7) / 7,
            b = 0.18 + 0.3 * Math.abs(Math.sin(t * 2.6 + i * 1.7)) + 0.42 * hit * Math.abs(Math.sin(i * 2.3 + 1)),
            H1 = ah * b * (1 - 0.35 * Math.abs(u));
          const g2 = x.createLinearGradient(0, by, 0, by - ah * 0.7);
          g2.addColorStop(0, 'rgba(255,190,90,.95)');
          g2.addColorStop(1, 'rgba(240,90,190,.55)');
          x.fillStyle = g2;
          const bw = aw * 0.045,
            X = cx + u * aw * 0.45;
          x.beginPath();
          x.moveTo(X - bw / 2, by);
          x.lineTo(X - bw / 2, by - H1);
          x.quadraticCurveTo(X, by - H1 - bw * 1.6, X + bw / 2, by - H1);
          x.lineTo(X + bw / 2, by);
          x.fill();
        }
        for (let r = 0; r < 3; r++) {
          const y0 = top + ah * (0.2 + 0.13 * r),
            sg = ah * 0.1;
          x.strokeStyle = 'rgba(255,220,160,.5)';
          x.lineWidth = 1;
          x.beginPath();
          for (let i = 0; i <= 24; i++) {
            const u = i / 24,
              X = cx + (u * 2 - 1) * aw * 0.52,
              Y1 = y0 + Math.sin(u * Math.PI * 2 + r * 2) * 8 + 4 * sg * u * (1 - u);
            i ? x.lineTo(X, Y1) : x.moveTo(X, Y1);
          }
          x.stroke();
          for (let i = 1; i < 24; i += 2) {
            const u = i / 24;
            glow(
              x,
              cx + (u * 2 - 1) * aw * 0.52,
              y0 + Math.sin(u * Math.PI * 2 + r * 2) * 8 + 4 * sg * u * (1 - u) + 4,
              11 * S + 4,
              0.6 + 0.4 * Math.sin(t * 3 + i + r * 2),
            );
          }
        }
      }
      if (is('vivaah')) {
        /* mandap drapes */ for (const q of [-1, 1]) {
          for (let i = 0; i < 5; i++) {
            const a = i / 5,
              X = (u) => cx + q * aw * u;
            x.fillStyle = ['#7d0f2b', '#b02643', '#8f1732', '#c63a54', '#7d0f2b'][i];
            x.beginPath();
            x.moveTo(X(0.52), top - 30);
            x.lineTo(X(0.02 + a * 0.1), top - 30);
            x.bezierCurveTo(
              X(0.12 + a * 0.09),
              by - ah * (0.72 - a * 0.05),
              X(0.42),
              by - ah * (0.62 - a * 0.03),
              X(0.4 + a * 0.03),
              by - ah * 0.44,
            );
            x.bezierCurveTo(X(0.38 + a * 0.03), by - ah * 0.28, X(0.42 + a * 0.02), by - ah * 0.1, X(0.36 + a * 0.05), by + 10);
            x.lineTo(X(0.6), by + 10);
            x.fill();
            x.strokeStyle = 'rgba(246,205,120,.65)';
            x.lineWidth = 1.6 * S;
            x.stroke();
          }
          bead(x, 'm', cx + q * aw * 0.415, by - ah * 0.44, 40 * S, 0);
          bead(x, 'r', cx + q * aw * 0.415, by - ah * 0.44, 20 * S, 0);
        }
        glow(x, cx, by - ah * 0.26, ah * 0.42 * (1 + 0.04 * Math.sin(t * 9)), 0.5);
      }
      if (is('reception', 'other')) {
        const im = pic('scene');
        if (ready(im)) {
          const hh = ah * 0.98,
            ww = (hh * im.naturalWidth) / im.naturalHeight;
          x.drawImage(im, cx - ww / 2, by - hh * 0.93, ww, hh);
          const g3 = x.createLinearGradient(0, top, 0, top + ah * 0.3);
          g3.addColorStop(0, '#04323e');
          g3.addColorStop(1, 'rgba(4,60,72,0)');
          x.fillStyle = g3;
          x.fillRect(cx - aw, top - 60, aw * 2, ah * 0.45);
        }
        F.draw(x, dt);
      }
      if (is('baraat')) F.draw(x, dt);
      if (is('mehendi')) {
        grow = Math.min(1, grow + dt * 0.32);
        for (let i = 0; i < 9; i++) {
          const u = (i / 8) * 2 - 1;
          string(
            x,
            cx + u * aw * 0.47,
            top - ah * 0.02 + ah * 0.14 * u * u,
            Math.round((3 + Math.abs(u) * 15) * op + 2),
            21 * S + 4,
            t,
            i,
            'wwyw',
          );
        }
        mandala(x, cx, by - ah * 0.42, aw * 0.37, grow, t);
      }
      if (is('puja')) {
        for (let i = 0; i < 9; i++) {
          const u = (i / 8) * 2 - 1;
          if (Math.abs(u) > 0.3)
            string(
              x,
              cx + u * aw * 0.47,
              top - ah * 0.02 + ah * 0.14 * u * u,
              Math.round((4 + Math.abs(u) * 15) * op + 2),
              22 * S + 4,
              t,
              i,
              'mmyw',
            );
        }
        glow(x, cx, by - ah * 0.4, ah * 0.5, 0.75 + 0.08 * Math.sin(t * 2) + 0.2 * hit);
        put(x, 'gan', cx, by - ah * 0.1, aw * 0.6, { s: 1 + hit * 0.02 });
      }
      x.restore();
      /* the front of each scene */
      const step = (y, r, a, b) => {
        const g4 = x.createLinearGradient(cx - aw * r, 0, cx + aw * r, 0);
        g4.addColorStop(0, a);
        g4.addColorStop(0.5, b);
        g4.addColorStop(1, a);
        x.fillStyle = g4;
        x.beginPath();
        x.roundRect(cx - aw * r, y, aw * r * 2, 14 * S + 2, 3);
        x.fill();
      };
      x.save();
      x.shadowColor = 'rgba(0,0,0,.4)';
      x.shadowBlur = 18;
      step(by, 0.62, '#8a5a1c', '#f6dd98');
      x.restore();
      step(by + 15 * S + 2, 0.68, B[2], B[1]);
      step(by + 30 * S + 4, 0.74, '#7a4d16', '#dcb463');
      if (is('haldi')) {
        put(x, 'mr', cx + aw * 0.6, by + 10 * S, aw * 0.52, { a: e, r: Math.sin(t * 0.8) * 0.008 });
        const s = 1 + hit * 0.03;
        put(x, 'haldi', cx - aw * 0.06, by + 26 * S, aw * 0.92, { s });
        const n = big ? Math.ceil(w / 86) : 7;
        for (let i = 0; i <= n; i++) {
          const X = (i * w) / n,
            d = Math.abs(X - cx) / w,
            L = big ? (X < w * 0.5 ? 2 + ((i * 5) % 4) : 3 + Math.round(d * 9)) : 2 + ((i * 3) % 4);
          string(x, X, -10, L, big ? 30 : 19, t, i * 0.9, i % 2 ? 'mmmy' : 'yymw');
        }
        if (!calm) {
          due += dt;
          if (due > 0.12) {
            due = 0;
            P.push({
              x: cx + rnd(-0.5, 0.5) * aw,
              y: by - ah * 0.2,
              u: rnd(-14, 14),
              v: rnd(-50, -18),
              l: rnd(2, 4),
              m: 0,
              s: rnd(10, 36) * S,
              q: 0,
            });
          }
        }
        for (const p of P) {
          p.m += dt;
          p.u *= 1 - dt * 2.1;
          p.v = p.v * (1 - dt * 2.1) + dt * (p.q ? 90 : 14);
          p.x += p.u * dt;
          p.y += p.v * dt;
          const a = Math.max(0, 1 - p.m / p.l);
          if (p.q) {
            x.globalAlpha = a;
            bead(x, 'y', p.x, p.y, 16 * S + 4, p.m * 3);
          } else {
            x.globalAlpha = a * 0.42;
            x.drawImage(puffSprite(), p.x - p.s * (1 + p.m), p.y - p.s * (1 + p.m), p.s * 2 * (1 + p.m), p.s * 2 * (1 + p.m));
          }
          x.globalAlpha = 1;
        }
        P = P.filter((p) => p.m < p.l);
      }
      if (is('sangeet', 'baraat')) {
        for (const p of P) {
          p.r += dt * 1.5;
          const a = 1 - p.r;
          if (a > 0) {
            x.strokeStyle = `rgba(255,214,130,${a * 0.8})`;
            x.lineWidth = 5 * a + 1;
            x.beginPath();
            x.ellipse(cx, by - ah * 0.2, aw * (0.3 + p.r * 0.75), aw * (0.22 + p.r * 0.6), 0, 0, 6.3);
            x.stroke();
          }
        }
        P = P.filter((p) => p.r < 1);
        const bt = Math.pow(Math.abs(Math.sin(t * 2.6)), 12) * 0.5 + hit;
        put(x, 'ml', cx - aw * 0.58, by + 14 * S, aw * 0.56, { r: Math.sin(t * 2.6) * 0.03, a: e });
        put(x, 'mr', cx + aw * 0.58, by + 14 * S, aw * 0.56, { r: -Math.sin(t * 2.6) * 0.03, a: e });
        put(x, 'dhol', cx, by + 34 * S, aw * 0.8, { s: 1 + bt * 0.045, r: Math.sin(t * 2.6) * 0.012 });
      }
      if (is('vivaah')) {
        const y = by + 4 * S,
          K1 = aw * 0.3;
        /* kund */ for (let i = 0; i < 3; i++) {
          const ww = K1 * (1 - 0.0 * i) * (0.72 + 0.14 * (2 - i)),
            yy = y - i * 26 * S;
          const g5 = x.createLinearGradient(cx - ww, 0, cx + ww, 0);
          g5.addColorStop(0, '#6f3d10');
          g5.addColorStop(0.35, '#f7d98c');
          g5.addColorStop(0.6, '#c98f36');
          g5.addColorStop(1, '#6a370d');
          x.fillStyle = g5;
          x.beginPath();
          x.moveTo(cx - ww, yy);
          x.lineTo(cx + ww, yy);
          x.lineTo(cx + ww * 0.94, yy - 25 * S);
          x.lineTo(cx - ww * 0.94, yy - 25 * S);
          x.fill();
          x.strokeStyle = '#8c1f33';
          x.lineWidth = 3 * S;
          x.beginPath();
          x.moveTo(cx - ww * 0.95, yy - 12 * S);
          x.lineTo(cx + ww * 0.95, yy - 12 * S);
          x.stroke();
          for (let j = -3; j <= 3; j++) bead(x, j % 2 ? 'y' : 'r', cx + j * ww * 0.27, yy - 12 * S, 12 * S + 2, j);
        }
        const fy = y - 76 * S;
        x.strokeStyle = '#4a200b';
        x.lineCap = 'round';
        x.lineWidth = 11 * S;
        for (const q of [-1, 1]) {
          x.beginPath();
          x.moveTo(cx - q * K1 * 0.55, fy + 3 * S);
          x.lineTo(cx + q * K1 * 0.38, fy - 20 * S);
          x.stroke();
        }
        x.save();
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 34; i++) {
          const q = (t * (0.55 + (0.25 * ((i * 7) % 5)) / 5) + i * 0.137) % 1,
            u = Math.sin(i * 12.9) * (1 - q * 0.85),
            r = (38 - 30 * q) * S,
            X = cx + u * K1 * 0.5 + Math.sin(t * 3 + i) * 7 * S * q,
            Y1 = fy - q * (150 + 50 * hit) * S * (1 - 0.45 * Math.abs(Math.sin(i * 12.9)));
          x.globalAlpha = 0.44 * (1 - q) * Math.min(1, q * 8);
          x.drawImage(flameSprite(), X - r, Y1 - r * 1.5, r * 2, r * 3);
        }
        for (let i = 0; i < 14; i++) {
          const q = (t * 0.3 + i * 0.071) % 1;
          x.globalAlpha = (1 - q) * 0.9;
          x.fillStyle = '#ffd27a';
          x.beginPath();
          x.arc(cx + Math.sin(i * 7 + t * 0.8) * aw * 0.2 * (0.3 + q), fy - 60 * S - q * ah * 0.5, 1.8 * S + 0.5, 0, 6.3);
          x.fill();
        }
        x.restore();
        put(x, 'ml', cx - aw * 0.56, by + 14 * S, aw * 0.6, { a: e });
        put(x, 'mr', cx + aw * 0.56, by + 14 * S, aw * 0.6, { a: e });
        const ds = big ? 38 * S : 24 * S + 5;
        for (let i = 0; i < 7; i++) {
          const u = (i - 3) / 3;
          diya(x, cx + u * aw * (big ? 0.66 : 0.6), by + (big ? 62 : 50) * S + (1 - u * u) * 12 * S, ds, clamp(lamps - i), t, i);
        }
        const y0 = top + ah * 0.3;
        swag(x, cx - aw * 0.56, y0, cx, top - 6 * S, ah * 0.05, 22 * S + 3, t, 'mmrm');
        swag(x, cx, top - 6 * S, cx + aw * 0.56, y0, ah * 0.05, 22 * S + 3, t, 'mmrm');
        for (const q of [-1, 1]) string(x, cx + q * aw * 0.565, y0, Math.round(big ? 13 : 10), 22 * S + 3, t, q, 'mrmy');
      }
      if (is('mehendi')) {
        put(x, 'll', cx - aw * 0.5, by + 24 * S, aw * 0.52, { a: op });
        put(x, 'lr', cx + aw * 0.5, by + 24 * S, aw * 0.52, { a: op });
        put(x, 'lotus', cx, by + 30 * S, aw * 0.44);
      }
      if (is('puja')) {
        put(x, 'lotus', cx, by + 26 * S, aw * 0.5);
        const ds = big ? 38 * S : 24 * S + 5;
        for (let i = 0; i < 7; i++) {
          const u = (i - 3) / 3;
          diya(x, cx + u * aw * (big ? 0.66 : 0.6), by + (big ? 62 : 50) * S + (1 - u * u) * 12 * S, ds, clamp(lamps - i), t, i);
        }
      }
      if (is('baraat', 'puja')) {
        const y0 = top + ah * 0.3;
        swag(x, cx - aw * 0.56, y0, cx, top - 6 * S, ah * 0.05, 22 * S + 3, t, 'mmrm');
        swag(x, cx, top - 6 * S, cx + aw * 0.56, y0, ah * 0.05, 22 * S + 3, t, 'mmrm');
        for (const q of [-1, 1]) string(x, cx + q * aw * 0.565, y0, Math.round(big ? 13 : 10), 22 * S + 3, t, q, 'mrmy');
      }
      if (is('reception', 'other')) {
        const sw = Math.sin(t * 0.7) * 0.025;
        x.save();
        x.translate(cx, top - ah * 0.02);
        x.rotate(sw);
        glow(x, 0, ah * 0.24, ah * 0.34, 0.5 + 0.1 * Math.sin(t * 3));
        put(x, 'lamp', 0, 0, aw * 0.62, { top: 1 });
        for (let i = 0; i < 9; i++) {
          const a = Math.pow(Math.max(0, Math.sin(t * 2.2 + i * 2.1)), 6),
            X = Math.sin(i * 4.3) * aw * 0.27,
            Y1 = ah * (0.08 + 0.3 * Math.abs(Math.sin(i * 2.7))),
            r = 13 * S * a;
          x.strokeStyle = '#fff8d8';
          x.lineWidth = 1.5;
          x.globalAlpha = a;
          x.beginPath();
          x.moveTo(X - r, Y1);
          x.lineTo(X + r, Y1);
          x.moveTo(X, Y1 - r);
          x.lineTo(X, Y1 + r);
          x.stroke();
        }
        x.restore();
        x.globalAlpha = 1;
        put(x, 'll', cx - aw * 0.5, by + 24 * S, aw * 0.5, { a: e });
        put(x, 'lr', cx + aw * 0.5, by + 24 * S, aw * 0.5, { a: e });
        put(x, 'lotus', cx, by + 30 * S, aw * 0.52, { s: 1 + hit * 0.03 });
        for (let i = 0; i < 26; i++) {
          const q = (t * 0.07 + i * 0.0385) % 1,
            X = cx + Math.sin(i * 5.1) * aw * 1.0 + Math.sin(t * 0.6 + i) * 12;
          x.globalAlpha = 0.75 * Math.sin(q * 3.14);
          x.fillStyle = i % 3 ? '#f6d98d' : '#fff';
          x.save();
          x.translate(X, -10 + q * h);
          x.rotate(t + i);
          x.scale(1, Math.cos(t * 2 + i));
          x.fillRect(-3 * S - 1, -2 * S - 1, 6 * S + 2, 4 * S + 2);
          x.restore();
        }
        x.globalAlpha = 1;
      }
    },
  };
  o.destroy = () => later.forEach(clearTimeout);
  return o;
}
