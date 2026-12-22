/**
 * Motion for the Mor Pankh page: lighting the palace, walking inside, the
 * scratch-off date, the photo ring, the celebration scenes and the lanterns.
 *
 * React renders all content. This file only animates what is already there, and
 * looks elements up inside `root`, so it also works inside the preview iframe.
 */
import { createScene, loadSceneArt } from './ceremonies';
import { any, bead, clamp, diya, ease, glowSprite, lanternSprite, petal, pic, rnd, sparks, spr, string, swag } from './drawing';
import { createWater } from './water';
import { ART } from './content';

/** Falling feathers and petals per kind of celebration are kept small on purpose. */
const PETAL_COLOURS = { p: ['#6d1440', '#c2507f'], q: ['#8c1f4d', '#e08bab'] };

/**
 * @param {HTMLElement} root the element with class "mpp"
 * @param {{ startOpen?: boolean, onOpen?: (byTap: boolean) => void, onReveal?: () => void, onScene?: (index: number) => void, onPhoto?: (index: number) => void }} options
 */
export function mountPalace(root, { startOpen = false, onOpen, onReveal, onScene, onPhoto } = {}) {
  const win = root.ownerDocument.defaultView;
  const html = root.ownerDocument.documentElement;
  const $ = (selector) => root.querySelector(selector);
  const $$ = (selector) => [...root.querySelectorAll(selector)];
  const calm = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abort = new AbortController();
  const on = (target, type, handler, options = {}) =>
    target?.addEventListener(type, handler, { ...options, signal: abort.signal });
  const timers = [];
  const wait = (fn, ms) => timers.push(setTimeout(fn, ms));

  let W = 0;
  let H = 0;
  let ratio = 1;
  let now = 0;

  root.classList.add('mp-js');
  loadSceneArt();

  /* ---------- sound: bells and drum are synthesised, and only after a tap ---------- */
  let audio;
  const sound = () => (audio = audio || new (win.AudioContext || win.webkitAudioContext)());
  const bell = (pitch = 1180, volume = 0.12, delay = 0) => {
    try {
      const ctx = sound();
      const start = ctx.currentTime + delay;
      [1, 2.76, 5.4].forEach((partial, i) => {
        const tone = ctx.createOscillator();
        const gain = ctx.createGain();
        tone.frequency.value = pitch * partial;
        gain.gain.setValueAtTime(volume / (i * 2 + 1), start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.3 / (i + 1));
        tone.connect(gain).connect(ctx.destination);
        tone.start(start);
        tone.stop(start + 1.4);
      });
    } catch {
      // No Web Audio: the page stays silent.
    }
  };
  const drum = (pitch, delay) => {
    try {
      const ctx = sound();
      const start = ctx.currentTime + delay;
      const tone = ctx.createOscillator();
      const gain = ctx.createGain();
      tone.frequency.setValueAtTime(pitch * 1.9, start);
      tone.frequency.exponentialRampToValueAtTime(pitch, start + 0.07);
      gain.gain.setValueAtTime(0.34, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);
      tone.connect(gain).connect(ctx.destination);
      tone.start(start);
      tone.stop(start + 0.3);
    } catch {
      // No Web Audio: the page stays silent.
    }
  };

  /* ---------- scrolling ---------- */
  const topOf = (el) => el.getBoundingClientRect().top + win.scrollY;
  const jump = (top) => win.scrollTo({ top, behavior: 'instant' });
  const glide = (top) => win.scrollTo({ top, behavior: calm ? 'instant' : 'smooth' });

  /* ---------- lanterns ---------- */
  const lanterns = (canvas, horizon, dimHigh) => {
    const x = canvas.getContext('2d');
    let all = [];
    let w;
    let h;
    return {
      fit() {
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = w * ratio;
        canvas.height = h * ratio;
      },
      add(count, name, alreadyUp) {
        for (let i = 0; i < count && all.length < 70; i++) {
          const z = name ? 1.5 : rnd(0.18, 0.62);
          all.push({
            x: name ? 0.5 : rnd(0.04, 0.96),
            y: alreadyUp ? rnd(0.02, horizon) : horizon + rnd(0, 0.04),
            z,
            speed: (name ? 0.045 : rnd(0.018, 0.04)) * (0.6 + z),
            phase: rnd(0, 6.28),
            delay: alreadyUp || name ? 0 : rnd(0, 5),
            alpha: alreadyUp ? 1 : 0,
            name,
          });
        }
        all.sort((a, b) => a.z - b.z);
      },
      draw(dt, t, opacity = 1, camera = 1, fireworks) {
        x.setTransform(ratio, 0, 0, ratio, 0, 0);
        x.clearRect(0, 0, w, h);
        fireworks?.draw(x, dt, opacity);
        for (const l of all) {
          if ((l.delay -= dt) > 0) continue;
          l.alpha = Math.min(1, l.alpha + dt * 0.7);
          l.y -= l.speed * dt * (l.name && l.y < 0.5 ? 0.12 : 1);
          if (l.y < -0.12 && !l.name) {
            l.y = horizon + 0.02;
            l.alpha = 0;
            l.x = rnd(0.04, 0.96);
          }
          const s = l.z * Math.min(1, 0.55 + h / 1500) * camera;
          const px = w / 2 + (l.x * w + Math.sin(t * 0.5 + l.phase) * 16 * l.z - w / 2) * camera;
          const py = horizon * h + (l.y - horizon) * h * camera;
          const dim = dimHigh && !l.name ? 0.3 + 0.7 * ease(l.y, 0.24, 0.42) : 1;
          x.globalAlpha = opacity * l.alpha * clamp((l.y + 0.1) * 8) * dim * (0.86 + 0.14 * Math.sin(t * 5 + l.phase * 9));
          x.save();
          x.translate(px, py);
          x.rotate(Math.sin(t * 0.7 + l.phase) * 0.06);
          x.drawImage(lanternSprite(), -60 * s, -85 * s, 120 * s, 170 * s);
          if (l.name) {
            x.globalAlpha = opacity * l.alpha;
            x.fillStyle = '#5a1d08';
            x.textAlign = 'center';
            x.font = `600 ${(26.6 * s) / 1.5}px ${win.getComputedStyle(root).getPropertyValue('--d')}`;
            const squeeze = Math.min(1, (61 * s) / x.measureText(l.name).width);
            x.scale(squeeze, squeeze);
            x.fillText(l.name, 0, (4 * s) / squeeze);
          }
          x.restore();
        }
        x.globalAlpha = 1;
      },
    };
  };
  const coverLanterns = lanterns($('#mp-lan'), 0.63);
  const endLanterns = lanterns($('#mp-lan2'), win.innerWidth < 821 ? 0.66 : 0.7, true);

  /* ---------- water ---------- */
  const coverWater = createWater($('#mp-water'), $('#mp-world img'), () => ratio);
  const endWater = createWater($('#mp-water2'), $('#mp-end .mp-pal'), () => ratio);
  const rippleOn = (canvas, water) => {
    const section = canvas.closest('section');
    let last = { t: 0, x: 0, y: 0 };
    const point = (e) => {
      const box = canvas.getBoundingClientRect();
      const s = canvas.clientWidth / box.width;
      return [(e.clientX - box.left) * s, (e.clientY - box.top) * s];
    };
    on(
      section,
      'pointermove',
      (e) => {
        const [x, y] = point(e);
        if (calm || y < 4 || now - last.t < 0.16 || Math.hypot(x - last.x, y - last.y) < 24) return;
        last = { t: now, x, y };
        water.drop(x, y, now);
      },
      { passive: true },
    );
    on(section, 'pointerdown', (e) => {
      const [x, y] = point(e);
      if (y > 0) water.drop(x, y, now);
    });
  };
  rippleOn($('#mp-water'), coverWater);
  rippleOn($('#mp-water2'), endWater);

  /* ---------- small feathers and petals ---------- */
  const rain = $('#mp-rain');
  const rainCtx = rain.getContext('2d');
  const petalSprites = { p: petal(...PETAL_COLOURS.p), q: petal(...PETAL_COLOURS.q) };
  const feather = new Image();
  feather.onload = () => {
    petalSprites.f = spr(96, 160, (g) => {
      g.imageSmoothingQuality = 'high';
      g.drawImage(feather, 4, 4, 88, 150);
      g.drawImage(feather, 4, 4, 88, 150);
    });
  };
  feather.src = `${ART}/feather.webp`;
  let falling = [];
  let rainDrawn = false;
  const burst = (x, y, count, power = 1) => {
    if (calm) return;
    for (let i = 0; i < count; i++) {
      const angle = rnd(-Math.PI, 0);
      const speed = rnd(250, 850) * power;
      const kind = any(['f', 'p', 'q', 'f', 'p']);
      falling.push({
        kind,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: kind === 'f' ? rnd(26, 44) : rnd(13, 22),
        fall: rnd(62, 104),
        turn: rnd(-3, 3),
        sway: rnd(1.2, 2.1),
        phase: rnd(0, 6.28),
        lean: rnd(0.6, 2.2) * any([-1, 1]),
        spin: rnd(-1.2, 1.2),
      });
    }
  };
  const drawRain = (dt, t) => {
    if (!falling.length && !rainDrawn) return;
    rainCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
    rainCtx.clearRect(0, 0, W, H);
    rainDrawn = falling.length > 0;
    for (const p of falling) {
      const sway = Math.sin(t * p.sway + p.phase);
      const isFeather = p.kind === 'f';
      p.vy += (p.fall - p.vy) * Math.min(1, dt * 1.9);
      p.vx *= 1 - Math.min(1, dt * 1.5);
      p.x += (p.vx + sway * 32) * dt;
      p.y += p.vy * dt;
      p.turn += isFeather ? (p.lean + sway * 0.55 - p.turn) * Math.min(1, dt * 2) : p.spin * dt;
      const image = petalSprites[p.kind];
      if (!image) continue;
      const width = (p.size * image.width) / image.height;
      rainCtx.save();
      rainCtx.translate(p.x, p.y);
      rainCtx.rotate(p.turn);
      if (!isFeather) rainCtx.scale(0.3 + 0.7 * Math.abs(Math.cos(t * 1.7 * p.sway + p.phase)), 1);
      rainCtx.drawImage(image, -width / 2, -p.size / 2, width, p.size);
      rainCtx.restore();
    }
    falling = falling.filter((p) => p.y < H + 90);
  };

  /* ---------- opening: the guest lights the first lamp ---------- */
  const cover = $('#mp-cover');
  const stage = $('#mp-stage');
  const night = $('#mp-night');
  const flame = $('#mp-flame');
  const ask = $('#mp-ask');
  const rest = $$('[data-after-opening]');
  const fireworks = sparks(calm);
  let nextFirework = 1.6;
  let lit = 0;
  let litAt = 0;
  const pointer = { x: null, y: 0 };
  const flameAt = { x: win.innerWidth * 0.5, y: win.innerHeight * 0.7 };
  const track = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  };
  on(stage, 'pointermove', track, { passive: true });
  on(stage, 'pointerdown', track);

  const lock = (locked) => {
    root.classList.toggle('mp-shut', locked);
    html.style.overflow = locked ? 'hidden' : '';
    if (locked) {
      root.setAttribute('data-lenis-prevent', '');
      html.setAttribute('data-invite-stage', 'closed');
    } else {
      root.removeAttribute('data-lenis-prevent');
      html.removeAttribute('data-invite-stage');
    }
  };

  const open = (byTap) => {
    if (litAt) return;
    litAt = now || 0.01;
    const quick = calm || !byTap;
    stage.classList.add('mp-lit');
    ask.inert = true;
    rest.forEach((el) => (el.inert = false));
    wait(() => night.style.setProperty('--mp-r', `${Math.hypot(W, H) * 1.5}px`), quick ? 0 : 700);
    if (quick) coverLanterns.add(14, null, true);
    else coverLanterns.add(W < 700 ? 18 : 36);
    if (byTap) [440, 554, 660, 880, 1108, 1320].forEach((pitch, i) => bell(pitch, 0.08, i * 0.22));
    wait(
      () => {
        lock(false);
        fit();
      },
      quick ? 0 : 3300,
    );
    wait(() => (night.style.display = 'none'), quick ? 0 : 4400);
    onOpen?.(Boolean(byTap));
  };
  on($('#mp-inv'), 'click', () => open(true));

  let walking = 0;
  on($('#mp-down'), 'click', () => {
    const from = win.scrollY;
    const to = topOf($('#mp-invite'));
    const started = performance.now();
    const length = calm ? 1 : 5200;
    const walk = ++walking;
    const stop = () => walking++;
    ['wheel', 'touchstart', 'keydown'].forEach((type) => on(win, type, stop, { once: true, passive: true }));
    const step = (time) => {
      if (walk !== walking || abort.signal.aborted) return;
      const p = clamp((time - started) / length);
      jump(from + (to - from) * (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p)));
      if (p < 1) win.requestAnimationFrame(step);
    };
    win.requestAnimationFrame(step);
  });

  /* ---------- cover: the aisle, the couple and the marigolds ---------- */
  const aisleCanvas = $('#mp-aisle');
  const garlandCanvas = $('#mp-tor');
  const couple = $('#mp-duo');
  const layers = $$('.mp-z').map((el) => [el, Number(el.dataset.z)]);
  const tilt = { x: 0, y: 0, toX: 0, toY: 0 };
  let horizon = 0;
  let palaceWidth = 0;
  const petalsOnAisle = Array.from({ length: 120 }, () => ({
    across: rnd(-1, 1),
    depth: rnd(0, 18),
    turn: rnd(0, 6.28),
    colour: Math.random() < 0.6 ? 'm' : 'r',
  }));

  on(
    win,
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      tilt.toX = e.clientX / W - 0.5;
      tilt.toY = e.clientY / H - 0.5;
    },
    { passive: true },
  );
  on(win, 'deviceorientation', (e) => {
    if (e.gamma === null) return;
    tilt.toX = clamp(e.gamma / 50, -0.5, 0.5);
    tilt.toY = clamp((e.beta - 45) / 70, -0.5, 0.5);
  });

  /** Ground-plane perspective: `d` is the distance from the guest, and the palace door is at `far`. */
  const drawAisle = (progress, camera, t) => {
    const w = aisleCanvas.clientWidth;
    const h = aisleCanvas.clientHeight;
    const x = aisleCanvas.getContext('2d');
    const wide = W / H >= 1;
    const K = h * 0.21;
    const far = 10 - camera;
    const half = palaceWidth * 0.115;
    const cx = w / 2 - tilt.x * 8;
    const alpha = 1 - ease(progress, 0.86, 1);
    x.setTransform(ratio, 0, 0, ratio, 0, 0);
    x.clearRect(0, 0, w, h);
    if (alpha <= 0) {
      couple.style.opacity = 0;
      return;
    }
    const yAt = (d) => horizon + K / d - K / far - 3;
    const near = 1 / ((h - horizon + 40) / K + 1 / far);
    const strip = (k, from, to) => {
      const fill = x.createLinearGradient(0, horizon, 0, h);
      fill.addColorStop(0, from);
      fill.addColorStop(1, to);
      x.fillStyle = fill;
      x.beginPath();
      x.moveTo(cx - (half * k) / far, yAt(far));
      x.lineTo(cx + (half * k) / far, yAt(far));
      x.lineTo(cx + (half * k) / near, yAt(near));
      x.lineTo(cx - (half * k) / near, yAt(near));
      x.fill();
    };
    x.globalAlpha = alpha;
    strip(1.62, '#3c5e5a', '#0a2c33'); // edge
    strip(1.54, '#e8cf96', '#8d7a55'); // stone
    strip(1.12, '#e9bd62', '#c2903a'); // gold border
    strip(1.04, '#a81f3a', '#5c0b22'); // carpet

    x.strokeStyle = '#e4b85c';
    x.globalAlpha = alpha * 0.75;
    for (let i = 0; i < 42; i++) {
      const d = i * 0.45 + 0.45 - (camera % 0.45);
      if (d < near || d > far) continue;
      const y = yAt(d);
      const q = half / d;
      x.lineWidth = Math.max(0.5, 1.6 / d);
      x.beginPath();
      for (const side of [-1, 1]) {
        x.moveTo(cx + side * q * 1.12, y);
        x.lineTo(cx + side * q * 1.54, y);
      }
      x.stroke();
    }
    x.globalAlpha = alpha * 0.8;
    x.lineWidth = 1;
    for (const k of [-0.9, -0.84, 0.84, 0.9]) {
      x.beginPath();
      x.moveTo(cx + (half * k) / far, yAt(far));
      x.lineTo(cx + (half * k) / near, yAt(near));
      x.stroke();
    }
    for (const p of petalsOnAisle) {
      const d = p.depth - camera;
      if (d < near || d > far) continue;
      x.globalAlpha = alpha * 0.95;
      x.save();
      x.translate(cx + (p.across * half * 1.45) / d, yAt(d));
      x.scale(1, 0.5);
      bead(x, p.colour, 0, 0, clamp(15 / d, 2, 30), p.turn);
      x.restore();
    }
    const sinceLit = litAt ? t - litAt : 0;
    for (let i = 16; i >= 0; i--) {
      const d = 0.62 + i * 0.6 - camera;
      if (d < near * 1.02 || d > far) continue;
      const flameOn = calm && litAt ? 1 : clamp((sinceLit - i * 0.075) * 3);
      const size = clamp((27 * (w < 700 ? 0.72 : 1)) / d, 3, 64);
      const y = yAt(d);
      for (const side of [-1, 1]) {
        const px = cx + (side * half * 1.36) / d;
        if (flameOn > 0) {
          x.save();
          x.globalCompositeOperation = 'lighter';
          x.globalAlpha = alpha * flameOn * 0.32;
          x.drawImage(glowSprite(), px - size * 1.1, y, size * 2.2, size * 4.5);
          x.restore();
        }
        x.globalAlpha = alpha;
        diya(x, px, y, size, flameOn, t, i + side);
      }
    }

    const feet = (wide ? 0.875 : 0.785) * h;
    const start = 1 / ((feet - horizon + 3) / K + 1 / 10);
    const distance = Math.min(far * 0.98, start + ease(progress, 0, 0.35) * 0.45);
    const scale = start / distance;
    const stride = calm || progress <= 0 ? 0 : progress * 95;
    const y = yAt(distance) - couple.offsetHeight - Math.abs(Math.sin(stride)) * 3 * scale;
    couple.style.opacity = litAt ? 1 : 0.9;
    couple.style.filter = litAt ? '' : 'brightness(.5)';
    couple.style.transform =
      `translate(calc(-50% - ${(tilt.x * 8).toFixed(1)}px), ${(y + (calm ? 0 : Math.sin(t * 1.1) * 0.8)).toFixed(1)}px) ` +
      `scale(${scale.toFixed(4)}) rotate(${(Math.sin(stride) * 0.7).toFixed(2)}deg)`;
  };

  const drawGarlands = (progress, t) => {
    const w = garlandCanvas.clientWidth;
    const h = garlandCanvas.clientHeight;
    const x = garlandCanvas.getContext('2d');
    const big = w > 700;
    const s = big ? clamp(w / 58, 19, 34) : 17;
    const alpha = 1 - ease(progress, 0.04, 0.24);
    x.setTransform(ratio, 0, 0, ratio, 0, 0);
    x.clearRect(0, 0, w, h);
    if (alpha <= 0) return;
    x.globalAlpha = alpha * (litAt ? 1 : 0.5);
    x.translate(0, -progress * h * 0.9);
    const time = calm ? 0 : t;
    const loops = big ? 3 : 1;
    const gap = w * (big ? 0.09 : 0.17); // room for Ganesha in the middle
    const span = (w / 2 + s - gap) / loops;
    for (const side of [-1, 1]) {
      const at = (u) => w / 2 + side * u;
      for (let i = 0; i < loops; i++) {
        const sag = h * (big ? 0.07 + 0.018 * i : 0.055);
        swag(x, at(gap + span * i), -s * 0.3, at(gap + span * (i + 1)), -s * 0.3, sag, s, time, i % 2 ? 'mmyr' : 'mmmy');
      }
      for (let i = big ? 0 : 1; i <= loops; i++) {
        const flowers = big ? [5, 8, 11, 14][i] : 8;
        string(
          x,
          at(Math.min(gap + span * i, w / 2 - s * 0.4)),
          -s * 0.2,
          big ? flowers : 8,
          s * 0.92,
          time,
          i * 1.3 + side,
          'mmyw',
        );
      }
    }
  };

  const when = $('#mp-when');
  const down = $('#mp-down');
  const ganesha = $('#mp-gan');
  const come = $('#mp-come');
  const door = $('#mp-door');
  let stillFrames = 0;
  const drawCover = (dt, t, y) => {
    const length = cover.offsetHeight - H;
    if (y >= length + H) return;
    if (litAt && t - litAt > 0.7) lit = clamp(lit + dt * 0.5);
    const p = calm ? 0 : clamp(y / Math.max(1, length));
    const camera = 9.05 * Math.pow(ease(p, 0, 1), 0.8) * (0.35 + 0.65 * p);
    for (const [el, z] of layers) {
      const scale = camera < z - 0.05 ? z / (z - camera) : 60;
      const opacity = z > 9 ? 1 : clamp((6.5 - scale) / 2.6);
      el.style.visibility = opacity <= 0 ? 'hidden' : 'visible';
      if (opacity <= 0) continue;
      const shift = calm ? 0 : 14 / z;
      el.style.opacity = (el.id === 'mp-names' ? 1 - ease(p, 0.18, 0.42) : opacity).toFixed(3);
      el.style.transform =
        `translate(${(-tilt.x * shift * 6).toFixed(1)}px, ${(-tilt.y * shift * 2.4).toFixed(1)}px) ` +
        `scale(${(z > 50 ? 1 : scale).toFixed(4)})`;
    }
    when.style.transition = p > 0.004 ? 'none' : '';
    when.style.opacity = p > 0.004 ? 1 - ease(p, 0.02, 0.1) : '';
    down.style.cssText = p > 0.02 ? 'opacity:0;pointer-events:none;transition-delay:0s' : '';
    ganesha.style.opacity = 1 - ease(p, 0.05, 0.2);
    come.style.opacity = ease(p, 0.32, 0.44) * (1 - ease(p, 0.62, 0.72));
    come.style.scale = 0.86 + p * 0.3;
    const light = ease(p, 0.6, 0.97);
    door.style.opacity = clamp(light * 3);
    door.style.setProperty('--q', light * light);

    if (!litAt) {
      if (pointer.x === null) {
        flameAt.x = W * (0.5 + 0.34 * Math.sin(t * 0.55));
        flameAt.y = H * (0.66 + 0.13 * Math.sin(t * 1.1));
      } else {
        flameAt.x += (pointer.x - flameAt.x) * Math.min(1, dt * 9);
        flameAt.y += (pointer.y - flameAt.y) * Math.min(1, dt * 9);
      }
      night.style.setProperty('--mp-lx', `${flameAt.x}px`);
      night.style.setProperty('--mp-ly', `${flameAt.y}px`);
      flame.style.transform = `translate(${flameAt.x}px, ${flameAt.y}px)`;
    }
    if (!calm || lit < 1 || stillFrames < 40) {
      stillFrames++;
      coverWater.draw(t, lit);
    }
    if (litAt && !calm && p < 0.5 && (nextFirework -= dt) < 0) {
      const phone = W < 700;
      nextFirework = t - litAt < 8 ? rnd(0.35, 0.8) : rnd(2.4, 4.5);
      const left = Math.random() < 0.5;
      const across = phone ? (left ? rnd(0.1, 0.24) : rnd(0.76, 0.9)) : left ? rnd(0.1, 0.36) : rnd(0.64, 0.9);
      fireworks.add(W * across, H * (phone ? rnd(0.15, 0.3) : rnd(0.12, 0.34)), phone ? 0.6 : 1);
    }
    coverLanterns.draw(calm ? 0 : dt, t, 1 - ease(p, 0.5, 0.75), 10 / (10 - Math.min(camera, 8)), fireworks);
    drawAisle(p, camera, t);
    drawGarlands(p, t);
  };

  /* ---------- scratch the gold foil ---------- */
  const cells = $$('.mp-foils > div');
  let won = false;
  const reveal = () => {
    if (won) return;
    won = true;
    cells.forEach((cell) => cell.classList.add('mp-go'));
    [900, 1130, 1350, 1800].forEach((pitch, i) => bell(pitch, 0.1, i * 0.13));
    const box = $('.mp-foils').getBoundingClientRect();
    burst(box.left + box.width / 2, box.top + box.height / 2, W < 760 ? 20 : 34, 0.9);
    onReveal?.();
  };
  cells.forEach((cell, index) => {
    const canvas = cell.querySelector('canvas');
    const S = (canvas.width = canvas.height = 300);
    const g = canvas.getContext('2d', { willReadFrequently: true });
    const gold = g.createLinearGradient(0, 0, S, S);
    ['#e9cd87', '#fdf2c8', '#c99a42', '#f6e0a0', '#b98632'].forEach((c, i) => gold.addColorStop(i / 4, c));
    g.fillStyle = gold;
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 1100; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,250,215' : '120,80,20'},${rnd(0.05, 0.22)})`;
      g.fillRect(rnd(0, S), rnd(0, S), rnd(1, 3), rnd(1, 2));
    }
    g.translate(S / 2, S * 0.63);
    g.scale(1.15, 1.15);
    g.strokeStyle = 'rgba(110,70,15,.75)';
    g.lineWidth = 4;
    g.lineJoin = 'round';
    for (const angle of [-62, -33, 0, 33, 62]) {
      g.save();
      g.rotate((angle * Math.PI) / 180);
      g.beginPath();
      g.moveTo(0, 8);
      g.bezierCurveTo(-28, -26, -14, -62, 0, -84);
      g.bezierCurveTo(14, -62, 28, -26, 0, 8);
      g.stroke();
      g.restore();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    g.lineWidth = 62;
    g.lineCap = 'round';

    let from = null;
    let strokes = 0;
    const at = (e) => {
      const box = canvas.getBoundingClientRect();
      return [((e.clientX - box.left) / box.width) * S, ((e.clientY - box.top) / box.height) * S];
    };
    const check = () => {
      if (cell.classList.contains('mp-go')) return;
      const { data } = g.getImageData(0, 0, S, S);
      let clear = 0;
      let total = 0;
      for (let y = 8; y < S; y += 16) {
        for (let x = 8; x < S; x += 16) {
          if (Math.hypot(x - S / 2, y - S / 2) >= S / 2) continue;
          total++;
          if (data[(y * S + x) * 4 + 3] < 90) clear++;
        }
      }
      if (clear / total <= 0.5) return;
      cell.classList.add('mp-go');
      bell(1000 + index * 180, 0.08);
      if (cells.every((c) => c.classList.contains('mp-go'))) reveal();
    };
    const rub = (e) => {
      if (!from) return;
      const to = at(e);
      g.beginPath();
      g.moveTo(...from);
      g.lineTo(to[0] + 0.1, to[1]);
      g.stroke();
      from = to;
      if (++strokes % 6 === 0) check();
    };
    const finish = () => {
      if (from) check();
      from = null;
    };
    on(canvas, 'pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      from = at(e);
      rub(e);
    });
    on(canvas, 'pointermove', rub);
    on(canvas, 'pointerup', finish);
    on(canvas, 'pointercancel', finish);
  });
  on($('#mp-rev'), 'click', reveal);

  /* ---------- photo ring ---------- */
  const ring = $('#mp-ring3');
  const frames = $$('.mp-fm');
  const count = frames.length;
  const mod = (a, n) => ((a % n) + n) % n;
  let position = count > 1 ? -0.9 : 0;
  let goal = 0;
  let grab = null;
  let dragged = false;
  let shown = -1;
  const layRing = () => {
    const width = Math.min(W * 0.5, ring.clientHeight * 1.02);
    frames.forEach((el, i) => {
      const offset = mod(i - position + count / 2, count) - count / 2;
      const away = Math.abs(offset);
      const x = Math.sin((clamp(offset, -1.6, 1.6) * Math.PI) / 3.2) * width * (away > 1.6 ? Math.max(0, 2 - away) / 0.4 : 1);
      el.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${(-Math.pow(away, 1.2) * 330).toFixed(1)}px) rotateY(${(-clamp(offset, -1, 1) * 38).toFixed(1)}deg)`;
      el.style.zIndex = Math.max(0, 20 - Math.round(away * 8));
      el.style.filter = `brightness(${(1 - Math.min(away, 2) * 0.28).toFixed(2)})`;
      el.style.opacity = clamp((2 - away) * 2.4);
      el.style.visibility = away >= 2 ? 'hidden' : 'visible';
      el.tabIndex = away < 0.5 ? 0 : -1;
    });
    const current = mod(Math.round(position), count);
    if (current !== shown) {
      shown = current;
      onPhoto?.(current);
    }
  };
  if (ring && count > 1) {
    on(ring, 'pointerdown', (e) => {
      grab = { x: e.clientX, goal };
      dragged = false;
    });
    on(win, 'pointermove', (e) => {
      if (!grab) return;
      const moved = e.clientX - grab.x;
      if (Math.abs(moved) > 6) dragged = true;
      goal = grab.goal - moved / (W < 760 ? 230 : 380);
    });
    const release = () => {
      if (!grab) return;
      const moved = goal - grab.goal;
      goal = Math.round(Math.abs(moved) > 0.12 && Math.abs(moved) < 0.5 ? grab.goal + Math.sign(moved) : goal);
      grab = null;
    };
    on(win, 'pointerup', release);
    on(win, 'pointercancel', release);
    on($('#mp-cn'), 'click', () => goal++);
    on($('#mp-cp'), 'click', () => goal--);
  }
  const dialog = $('#mp-big');
  frames.forEach((el, i) =>
    on(el, 'click', () => {
      if (dragged) return;
      const steps = Math.round(mod(i - goal + count / 2, count) - count / 2);
      if (steps !== 0) {
        goal += steps;
        return;
      }
      dialog?.showModal();
      bell(1240, 0.05);
    }),
  );
  on($('#mp-shut'), 'click', () => dialog.close());
  on(dialog, 'click', (e) => e.target === dialog && dialog.close());

  /* ---------- celebrations: one scene floods in over the last ---------- */
  const ceremonies = $('#mp-cers');
  const cards = $$('.mp-cer');
  const lastCard = cards.length - 1;
  const tabs = $$('#mp-tabs button');
  const scenes = cards.map((card) =>
    createScene(card.querySelector('.mp-sc'), card.dataset.kind, { calm, ratio: () => ratio, bell, drum }),
  );
  let activeCard = -1;
  const cardTop = (i) => topOf(ceremonies) + (lastCard ? ((ceremonies.offsetHeight - H) * 0.94 * i) / lastCard : 0) + 2;
  tabs.forEach((tab, i) => on(tab, 'click', () => glide(cardTop(i))));
  cards.forEach((card, i) => {
    on(card.querySelector('.mp-act'), 'click', () => scenes[i].act());
    on(card.querySelector('.mp-sc'), 'click', (e) => scenes[i].act(e.offsetX, e.offsetY));
  });
  const drawCeremonies = (dt, t, y) => {
    if (!ceremonies) return;
    const top = topOf(ceremonies);
    const length = ceremonies.offsetHeight - H;
    const inside = y > top - H * 0.5 && y < top + length + H * 0.5;
    if (!html.hasAttribute('data-invite-stage') || html.getAttribute('data-invite-stage') === 'tabs') {
      if (inside && tabs.length) html.setAttribute('data-invite-stage', 'tabs');
      else html.removeAttribute('data-invite-stage');
    }
    if (y < top - H || y > top + length + H) return;
    const p = lastCard ? clamp((y - top) / Math.max(1, length) / 0.94) * lastCard : 0;
    const enter = ease(y, top - H * 0.75, top - H * 0.05);
    cards.forEach((card, i) => {
      const flood = i ? ease(p, i - 0.62, i - 0.12) : 1;
      const arrive = i ? ease(p, i - 0.42, i - 0.02) : enter;
      const visible = flood > 0 && !(i < lastCard && p > i + 0.93);
      card.style.setProperty('--cl', `${flood * 150}%`);
      card.style.visibility = visible ? 'visible' : 'hidden';
      if (visible) scenes[i].draw(calm ? 0 : dt, calm ? 9 : t, calm ? 1 : arrive);
    });
    const nearest = Math.round(clamp(p, 0, lastCard) - 0.079);
    const current = clamp(p >= nearest - 0.12 ? nearest : nearest - 1, 0, lastCard);
    if (current === activeCard) return;
    activeCard = current;
    cards.forEach((card, i) => (card.inert = i !== current));
    onScene?.(current);
    const strip = tabs[current]?.parentElement;
    if (strip) strip.scrollLeft = tabs[current].offsetLeft - (strip.clientWidth - tabs[current].offsetWidth) / 2;
    if (y >= top - H * 0.3 && y <= top + length) scenes[current].enter();
  };

  /* ---------- last page ---------- */
  const lastPage = $('#mp-end');
  const sendLantern = (name) => {
    const label = (name || '').trim();
    bell(1180);
    bell(1560, 0.1, 0.16);
    wait(
      () => {
        glide(topOf(lastPage));
        wait(() => endLanterns.add(1, label || undefined), calm ? 0 : 900);
      },
      calm ? 0 : 1400,
    );
  };
  on($('#mp-rel'), 'click', () => {
    endLanterns.add(3);
    bell(990, 0.08);
    bell(1320, 0.07, 0.15);
  });

  /* ---------- pages fade in as they arrive ---------- */
  const watcher = new win.IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('mp-in');
        watcher.unobserve(entry.target);
      }),
    { rootMargin: '0px 0px -18% 0px' },
  );
  $$('.mp-pg').forEach((el) => watcher.observe(el));

  /* ---------- sizes ---------- */
  const thread = $('#mp-thr');
  const knot = $('.mp-knot');
  function fit() {
    W = html.clientWidth;
    H = win.innerHeight;
    ratio = Math.min(win.devicePixelRatio || 1, 2);
    // When a host page puts the invitation in a narrow column, use the full window width anyway.
    root.classList.remove('mp-bleed');
    if (root.clientWidth < W - 2) {
      root.style.setProperty('--bleed', `${W}px`);
      root.classList.add('mp-bleed');
    }
    rain.width = W * ratio;
    rain.height = H * ratio;
    for (const canvas of [aisleCanvas, garlandCanvas]) {
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
    }
    horizon = stage.clientHeight * (W / H >= 1 ? 0.66 : 0.61);
    palaceWidth = $('#mp-world img').offsetWidth;
    [coverLanterns, endLanterns, coverWater, endWater, ...scenes].forEach((part) => part.fit());
    const portrait = $('.mp-ph');
    if (W > 820 && portrait) {
      const middle = portrait.offsetHeight * 0.36;
      thread.style.top = `${middle - thread.getBoundingClientRect().height / 2}px`;
      knot.style.top = `${middle - knot.offsetHeight / 2}px`;
    } else if (knot) {
      knot.style.top = '';
    }
    stillFrames = 0;
  }

  /* ---------- frame loop ---------- */
  let last = 0;
  let request = 0;
  let paused = false;
  const say = $('#mp-say');
  const frame = (ms) => {
    request = win.requestAnimationFrame(frame);
    const t = (now = ms / 1000);
    const dt = Math.min(0.05, t - last || 0.016);
    const y = win.scrollY;
    last = t;
    tilt.x += (tilt.toX - tilt.x) * dt * 4;
    tilt.y += (tilt.toY - tilt.y) * dt * 4;
    drawCover(dt, t, y - topOf(cover));
    if (lastPage.getBoundingClientRect().top < H * 1.1) {
      endWater.draw(calm ? 1 : t, 1);
      endLanterns.draw(calm ? 0.001 : dt, t);
    }
    const line = say.getBoundingClientRect();
    if (line.top < H && line.bottom > -H) {
      const read = clamp((H * 0.86 - line.top) / (H * 0.42 + line.height * 0.55));
      const words = say.children;
      for (let i = 0; i < words.length; i++) words[i].classList.toggle('mp-on', calm || i < read * words.length * 1.02);
    }
    if (ring) {
      const box = ring.getBoundingClientRect();
      if (box.top < H && box.bottom > 0) {
        position += (goal - position) * (calm ? 1 : Math.min(1, dt * 5));
        layRing();
      }
    }
    drawCeremonies(dt, t, y);
    drawRain(dt, t);
  };

  on(win, 'resize', fit);
  on(win, 'load', fit);
  const resized = new win.ResizeObserver(() => {
    if (html.clientWidth !== W) fit();
  });
  resized.observe(html);

  rest.forEach((el) => (el.inert = true));
  lock(true);
  if (startOpen) open(false);
  else if (win.scrollY > 0) jump(0);
  fit();
  endLanterns.add(16, null, true);
  request = win.requestAnimationFrame(frame);
  // Garland and couple artwork is cached by the browser from here on.
  pic('mari');

  return {
    open: () => open(true),
    sendLantern,
    /** Scrolls to a section id, opening the invitation first if needed. */
    goTo(id) {
      open(false);
      wait(() => {
        const target = root.ownerDocument.getElementById(id);
        // Not scrollIntoView: from inside the preview frame that would move the outer page as well.
        if (target) glide(topOf(target) - (parseFloat(win.getComputedStyle(target).scrollMarginTop) || 0));
      }, 60);
    },
    /** Stops drawing while the page is out of sight. */
    setPaused(next) {
      if (next === paused) return;
      paused = next;
      win.cancelAnimationFrame(request);
      if (!paused) request = win.requestAnimationFrame(frame);
    },
    destroy() {
      abort.abort();
      timers.forEach(clearTimeout);
      scenes.forEach((scene) => scene.destroy());
      watcher.disconnect();
      resized.disconnect();
      win.cancelAnimationFrame(request);
      audio?.close().catch(() => {});
      lock(false);
      rest.forEach((el) => (el.inert = false));
      // Leave the markup as React rendered it, so that the page can be mounted again.
      stage.classList.remove('mp-lit');
      ask.inert = false;
      night.style.display = '';
      night.style.removeProperty('--mp-r');
    },
  };
}
