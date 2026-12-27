/**
 * Movement, sound and drawing for the Gulbahaar page.
 *
 * React owns the words and the markup. This file only touches what React does
 * not: state classes, transforms, canvases and sound. `mountGulbahaar` works in
 * whichever window holds the page, so it also runs inside the preview frame.
 */

const ART = '/templates/gulbahaar';

/** Petals: picture name and size range in pixels. Small and light on purpose. */
const PETALS = { p1: [13, 21], p2: [13, 22], p3: [12, 20], bp2: [13, 20], b1: [15, 22], jas: [13, 20] };
const PETAL_MIX = ['p1', 'p1', 'p2', 'p2', 'p3', 'bp2', 'b1', 'jas'];

/** Where the water is, as fractions of each picture. */
const WATER = {
  palaceTall: [[0.4, 0.601], [0.6, 0.601], [1, 0.752], [1, 1], [0, 1], [0, 0.752]],
  palaceWide: [[0.425, 0.683], [0.57, 0.683], [0.985, 0.94], [0.93, 0.962], [0.06, 0.962], [0.012, 0.94]],
  lake: [[0, 0.8], [0.4, 0.7], [0.62, 0.86], [1, 0.86], [1, 1], [0, 1]],
};

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const between = (a, b) => a + Math.random() * (b - a);
const anyOf = (list) => list[Math.floor(Math.random() * list.length)];

/** Water streams falling from the fountain's bowls, as fractions of the picture. */
function fountainJets() {
  const jets = [];
  for (let i = 0; i < 26; i++) {
    const u = (i / 25) * 2 - 1;
    const q = 1 - u * u;
    jets.push([0.499 + u * 0.067, 0.497 + q * 0.013, 0.499 + u * 0.082, 0.6 + q * 0.026, between(0.5, 1)]);
  }
  for (let i = 0; i < 40; i++) {
    const u = (i / 39) * 2 - 1;
    const q = 1 - u * u;
    jets.push([0.499 + u * 0.121, 0.62 + q * 0.032, 0.499 + u * 0.14, 0.755 + q * 0.055, between(0.5, 1.15)]);
  }
  for (let i = 0; i < 10; i++) {
    const u = (i / 9) * 2 - 1;
    jets.push([0.499, 0.455, 0.499 + u * 0.05, 0.492 + (1 - u * u) * 0.012, 0.7, 1]);
  }
  return jets;
}

function streamPoint(jet, k) {
  const x = jet[0] + (jet[2] - jet[0]) * k;
  const y = jet[5]
    ? jet[1] + (jet[3] - jet[1]) * k * k - 0.075 * 4 * k * (1 - k) * 0.55
    : jet[1] + (jet[3] - jet[1]) * k ** 1.7;
  return [x, y];
}

/**
 * @param {HTMLElement} root
 * @param {{ onOpen?: () => void, onWish?: () => void, onCeremony?: (index: number) => void, onMusic?: (on: boolean) => void }} handlers
 */
export function mountGulbahaar(root, handlers = {}) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => Array.from(root.querySelectorAll(s));
  const calm = win.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wide = win.matchMedia('(min-aspect-ratio:4/5)');
  const cleanups = [];
  const timers = new Set();
  const on = (target, type, fn, options) => {
    if (!target) return;
    target.addEventListener(type, fn, options);
    cleanups.push(() => target.removeEventListener(type, fn, options));
  };
  const later = (fn, ms) => {
    const id = win.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  let W = 0;
  let H = 0;
  let D = 1;

  /* ---------- sound: bells are made here, music starts only after a tap ---------- */
  let audio = null;
  const speaker = () => {
    audio = audio || new (win.AudioContext || win.webkitAudioContext)();
    return audio;
  };
  const bell = (frequency = 1180, loudness = 0.1, delay = 0) => {
    try {
      const ac = speaker();
      const t = ac.currentTime + delay;
      [1, 2.76, 5.4].forEach((partial, i) => {
        const tone = ac.createOscillator();
        const volume = ac.createGain();
        tone.frequency.value = frequency * partial;
        volume.gain.setValueAtTime(loudness / (i * 2 + 1), t);
        volume.gain.exponentialRampToValueAtTime(0.0001, t + 1.3 / (i + 1));
        tone.connect(volume).connect(ac.destination);
        tone.start(t);
        tone.stop(t + 1.4);
      });
    } catch {
      // Sound is a bonus; the page works without it.
    }
  };
  const chime = (notes, loudness, step, start = 0) => notes.forEach((f, i) => bell(f, loudness, start + i * step));
  const creak = () => {
    try {
      const ac = speaker();
      const t = ac.currentTime;
      const tone = ac.createOscillator();
      const volume = ac.createGain();
      const filter = ac.createBiquadFilter();
      tone.type = 'sawtooth';
      tone.frequency.setValueAtTime(70, t);
      tone.frequency.linearRampToValueAtTime(118, t + 0.5);
      tone.frequency.linearRampToValueAtTime(62, t + 1.3);
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      filter.Q.value = 5;
      volume.gain.setValueAtTime(0, t);
      volume.gain.linearRampToValueAtTime(0.05, t + 0.2);
      volume.gain.linearRampToValueAtTime(0, t + 1.3);
      tone.connect(filter).connect(volume).connect(ac.destination);
      tone.start(t);
      tone.stop(t + 1.4);
    } catch {
      // As above.
    }
  };

  const track = $('audio');
  if (track) track.volume = 0.5;
  const music = (play) => {
    if (!track) return;
    if (play) track.play().catch(() => handlers.onMusic?.(false));
    else track.pause();
  };
  on(track, 'play', () => handlers.onMusic?.(true));
  on(track, 'pause', () => handlers.onMusic?.(false));

  /* ---------- petals ---------- */
  const rainCanvas = $('#gb-rain');
  const rainPen = rainCanvas.getContext('2d');
  const sprites = {};
  Object.keys(PETALS).forEach((name) => {
    const image = new win.Image();
    image.onload = () => {
      const c = doc.createElement('canvas');
      c.height = 66;
      c.width = Math.ceil((66 * image.width) / image.height);
      c.getContext('2d').drawImage(image, 0, 0, c.width, 66);
      sprites[name] = c;
    };
    image.src = `${ART}/${name}.webp`;
  });
  let petals = [];
  let pour = 0;
  let due = 0;
  let painted = false;
  const drop = (x, y, vx = 0, vy = between(30, 110)) => {
    const kind = anyOf(PETAL_MIX);
    petals.push({
      kind,
      x,
      y,
      vx,
      vy,
      size: between(...PETALS[kind]),
      fall: between(62, 108),
      turn: between(-3, 3),
      spin: between(-1.4, 1.4),
      wave: between(1.1, 2.2),
      phase: between(0, 6.28),
    });
  };
  const rain = (seconds = 2.6) => {
    if (!calm) pour = seconds;
  };
  const burst = (x, y, count) => {
    if (calm) return;
    for (let i = 0; i < count; i++) {
      const angle = between(-Math.PI, 0);
      const speed = between(200, 720);
      drop(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed);
    }
  };
  function shower(dt, t) {
    if (pour > 0) {
      pour -= dt;
      due += dt * clamp(W / 36, 10, 28);
      while (due > 1) {
        due--;
        drop(between(-20, W + 20), between(-120, -30));
      }
    }
    if (root.classList.contains('gb-shut') && petals.length < 9 && Math.random() < dt * 1.6) drop(between(0, W), -30);
    if (!petals.length) {
      if (painted) {
        rainPen.setTransform(1, 0, 0, 1, 0, 0);
        rainPen.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
        painted = false;
      }
      return;
    }
    painted = true;
    rainPen.setTransform(D, 0, 0, D, 0, 0);
    rainPen.clearRect(0, 0, W, H);
    petals.forEach((p) => {
      p.vy += (p.fall - p.vy) * Math.min(1, dt * 1.9);
      p.vx *= 1 - Math.min(1, dt * 1.5);
      p.x += (p.vx + Math.sin(t * p.wave + p.phase) * 28) * dt;
      p.y += p.vy * dt;
      p.turn += p.spin * dt;
      const sprite = sprites[p.kind];
      if (!sprite) return;
      const w = (p.size * sprite.width) / 66;
      rainPen.save();
      rainPen.translate(p.x, p.y);
      rainPen.rotate(p.turn);
      rainPen.scale(0.35 + 0.65 * Math.abs(Math.cos(t * 1.5 * p.wave + p.phase)), 1);
      rainPen.drawImage(sprite, -w / 2, -p.size / 2, w, p.size);
      rainPen.restore();
    });
    petals = petals.filter((p) => p.y < H + 40);
  }

  /* ---------- opening ---------- */
  const cover = $('#gb-cover');
  const behind = ['#gb-main', '#gb-snd', '#gb-shw'].map($).filter(Boolean);
  let doorsReady = Promise.resolve();
  // Load only the doors this screen needs, and show them once all the pictures are ready.
  const loadDoors = () => {
    const pictures = Array.from(cover.querySelectorAll(`${wide.matches ? '.gb-l' : '.gb-p'} img[data-src]`));
    pictures.forEach((img) => {
      if (!img.getAttribute('src')) img.src = img.dataset.src;
    });
    doorsReady = Promise.all(pictures.map((img) => img.decode().catch(() => {}))).then(() => cover.classList.add('gb-rdy'));
  };
  const pageLock = (locked) => {
    doc.documentElement.style.overflow = locked ? 'hidden' : '';
  };
  const isOpen = () => root.classList.contains('gb-open');
  const setClosed = () => {
    behind.forEach((el) => (el.inert = true));
    pageLock(true);
    loadDoors();
    on(wide, 'change', loadDoors);
  };
  function open(withSound, instantly = calm) {
    if (isOpen()) return;
    root.classList.add('gb-open');
    behind.forEach((el) => (el.inert = false));
    win.scrollTo({ top: 0, behavior: 'instant' });
    if (withSound) {
      creak();
      chime([980, 1320, 1560, 1960], 0.07, 0.16, 1);
    }
    later(
      () => {
        rain(2.4);
        root.classList.remove('gb-shut');
        pageLock(false);
        handlers.onOpen?.();
      },
      instantly ? 0 : 2300,
    );
    later(() => (cover.style.display = 'none'), instantly ? 0 : 3400);
  }
  on(cover, 'click', () => {
    music(true);
    doorsReady.then(() => open(true));
  });
  if (isOpen()) cover.style.display = 'none';
  else setClosed();

  /* ---------- the date ---------- */
  const hop = (button) => {
    button.classList.remove('gb-hop');
    void button.offsetWidth;
    button.classList.add('gb-hop');
    later(() => button.classList.remove('gb-hop'), 1850);
  };
  const elephants = $$('#gb-ele button');
  elephants.forEach((button) =>
    on(button, 'click', () => {
      hop(button);
      bell(520, 0.09);
      bell(660, 0.07, 0.12);
      const r = button.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.3, 8);
    }),
  );
  function spin(onDone) {
    $$('.gb-rl i').forEach((reel) => {
      const n = Number(reel.dataset.n);
      reel.style.transform = `translateY(-${(n / (n + 1)) * 100}%)`;
    });
    if (!calm) for (let i = 0; i < 16; i++) bell(700 + (i % 4) * 90, 0.025, i * 0.19);
    later(
      () => {
        onDone();
        chime([990, 1320, 1560, 1980], 0.09, 0.12);
        elephants.forEach(hop);
        const r = $('#gb-plq').getBoundingClientRect();
        burst(W * 0.25, r.bottom, 14);
        burst(W * 0.75, r.bottom, 14);
      },
      calm ? 50 : 3900,
    );
  }

  /* ---------- living water: the photograph's own rows sway, more so nearer the viewer ---------- */
  const poolCanvas = $('#gb-glint');
  const lakeCanvas = $('#gb-lk');
  const jetCanvas = $('#gb-jet');
  function sway(canvas, image, shape, strength, t) {
    if (!image || !image.complete || !image.naturalWidth) return;
    const pen = canvas.getContext('2d');
    const { width: w, height: h } = canvas;
    const { naturalWidth: iw, naturalHeight: ih } = image;
    const top = Math.min(...shape.map((p) => p[1]));
    const bottom = Math.max(...shape.map((p) => p[1]));
    pen.clearRect(0, 0, w, h);
    pen.save();
    pen.beginPath();
    shape.forEach((p, i) => pen[i ? 'lineTo' : 'moveTo'](p[0] * w, p[1] * h));
    pen.clip();
    const rows = Math.min(170, Math.floor(((bottom - top) * h) / 2));
    const step = (bottom - top) / rows;
    for (let i = 0; i < rows; i++) {
      const v = i / rows;
      const y = top + i * step;
      const edge = Math.min(1, v * 9);
      const f = 9 / (0.12 + v);
      const reach = strength * w * (0.12 + v) * edge;
      const dx = reach * (Math.sin(t * 1.5 + v * f * 7) + 0.5 * Math.sin(t * 2.3 - v * f * 13));
      const dy = step * (0.3 + v * 1.6) * Math.sin(t * 1.1 + v * f * 9) * edge;
      pen.drawImage(
        image,
        0,
        clamp(y + dy, 0, 1 - step) * ih,
        iw,
        step * ih + 1,
        dx - reach * 1.6,
        y * h,
        w + reach * 3.2,
        step * h + 1,
      );
    }
    pen.restore();
  }

  /* ---------- fountain: water, ripples and coins ---------- */
  const jetPen = jetCanvas.getContext('2d');
  const jets = fountainJets();
  let drops = [];
  let ripples = [];
  let coins = [];
  function water(t, dt) {
    const { width: w, height: h } = jetCanvas;
    const s = w / 2200;
    const pen = jetPen;
    pen.clearRect(0, 0, w, h);
    pen.lineCap = 'round';
    jets.forEach((jet, n) => {
      pen.beginPath();
      for (let k = 0; k <= 10; k++) {
        const [x, y] = streamPoint(jet, k / 10);
        pen[k ? 'lineTo' : 'moveTo'](x * w, y * h);
      }
      pen.strokeStyle = 'rgba(255,246,240,.13)';
      pen.lineWidth = 9 * jet[4] * s;
      pen.setLineDash([]);
      pen.stroke();
      pen.strokeStyle = 'rgba(255,250,246,.62)';
      pen.lineWidth = 1.5 * jet[4] * s;
      pen.setLineDash([34 * s, 9 * s, 14 * s, 22 * s]);
      pen.lineDashOffset = -(t * 330 + n * 37) * s;
      pen.stroke();
    });
    pen.setLineDash([]);
    if (Math.random() < dt * 26) {
      const jet = anyOf(jets);
      if (ripples.length < 40 && jet[1] > 0.6) ripples.push([jet[2], jet[3], 0, 0.02]);
      for (let i = 0; i < 2; i++) drops.push([jet[2], jet[3], between(-0.05, 0.05), between(-0.16, -0.05), 1]);
    }
    pen.fillStyle = '#fff8f2';
    drops = drops.filter((d) => {
      d[3] += 0.62 * dt;
      d[0] += d[2] * dt;
      d[1] += d[3] * dt;
      d[4] -= dt * 1.8;
      pen.globalAlpha = clamp(d[4]) * 0.7;
      pen.beginPath();
      pen.arc(d[0] * w, d[1] * h, 2.2 * s, 0, 7);
      pen.fill();
      return d[4] > 0;
    });
    ripples = ripples.filter((r) => {
      r[2] += dt * (r[3] > 0.05 ? 0.5 : 0.8);
      if (r[2] < 0) return true;
      pen.globalAlpha = clamp(1 - r[2]) * 0.4;
      pen.strokeStyle = '#fff';
      pen.lineWidth = 2.4 * s;
      pen.beginPath();
      pen.ellipse(r[0] * w, r[1] * h, r[3] * w * (0.3 + r[2] * 1.7), r[3] * w * 0.24 * (0.3 + r[2] * 1.7), 0, 0, 7);
      pen.stroke();
      return r[2] < 1;
    });
    pen.globalAlpha = 1;
    coins = coins.filter((c) => {
      c.k += dt / 1.05;
      const k = Math.min(1, c.k);
      const x = c.x + (c.tx - c.x) * k;
      const y = c.y + (c.ty - c.y) * k - 0.42 * 4 * k * (1 - k) * 0.8;
      pen.save();
      pen.translate(x * w, y * h);
      pen.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(c.k * 17)));
      const disc = (fill, radius, dy) => {
        pen.fillStyle = fill;
        pen.beginPath();
        pen.arc(0, dy, radius, 0, 7);
        pen.fill();
      };
      disc('#a86f12', 21 * s, 3 * s);
      disc('#ffd766', 20 * s, 0);
      pen.strokeStyle = '#c08a2e';
      pen.lineWidth = 3 * s;
      pen.beginPath();
      pen.arc(0, 0, 13 * s, 0, 7);
      pen.stroke();
      pen.restore();
      if (c.k < 1) return true;
      for (let i = 0; i < 26; i++) drops.push([c.tx, c.ty, between(-0.07, 0.07), between(-0.42, -0.12), 1.2]);
      ripples.push([c.tx, c.ty, 0, 0.07], [c.tx, c.ty, -0.25, 0.07]);
      bell(1760, 0.09);
      bell(2340, 0.06, 0.09);
      handlers.onWish?.();
      return false;
    });
  }
  on($('#gb-fount'), 'click', () => {
    if (calm) {
      bell(1760, 0.09);
      handlers.onWish?.();
      return;
    }
    if (coins.length > 2) return;
    const shown = clamp(W / jetCanvas.getBoundingClientRect().width, 0.1, 1);
    coins.push({
      k: 0,
      x: 0.5,
      y: 0.98,
      tx: 0.5 + anyOf([-1, 1]) * between(0.165, Math.min(0.22, Math.max(0.166, shown * 0.42))),
      ty: between(0.77, 0.81),
    });
  });

  /* ---------- photos and windows ---------- */
  const pics = $('#gb-pics');
  const frames = $$('.gb-fr');
  const windows = $('#gb-win');
  const ceremonies = $$('.gb-jh');
  const middle = (box, el) => el.offsetLeft - box.offsetLeft + el.offsetWidth / 2;
  const nearest = (box, list) => {
    const centre = box.scrollLeft + box.clientWidth / 2;
    return list.reduce(
      (best, el, i) => (Math.abs(middle(box, el) - centre) < Math.abs(middle(box, list[best]) - centre) ? i : best),
      0,
    );
  };
  const slide = (box, list, by) => {
    const next = list[(nearest(box, list) + by + list.length) % list.length];
    box.scrollTo({ left: middle(box, next) - box.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' });
  };
  if (pics) {
    on($('#gb-pv'), 'click', () => slide(pics, frames, -1));
    on($('#gb-nx'), 'click', () => slide(pics, frames, 1));
    on(pics, 'keydown', (e) => {
      const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!by) return;
      e.preventDefault();
      slide(pics, frames, by);
    });
  }
  const observers = [];
  const watch = (targets, options, fn) => {
    const observer = new win.IntersectionObserver((entries) => entries.forEach((e) => fn(e, observer)), options);
    targets.forEach((el) => observer.observe(el));
    observers.push(observer);
  };
  if (windows) {
    on($('#gb-cp'), 'click', () => slide(windows, ceremonies, -1));
    on($('#gb-cx'), 'click', () => slide(windows, ceremonies, 1));
    on(windows, 'scroll', () => handlers.onCeremony?.(nearest(windows, ceremonies)), { passive: true });
    $$('.gb-sill').forEach((button, i) =>
      on(button, 'click', () => {
        ceremonies[i].classList.toggle('gb-see');
        bell(620 + i * 70, 0.06);
      }),
    );
    watch(ceremonies, { threshold: 0.55 }, (entry, observer) => {
      if (!entry.isIntersecting) return;
      const wait = win.innerWidth > 959 ? (ceremonies.indexOf(entry.target) % 3) * 260 : 180;
      later(() => entry.target.classList.add('gb-see'), wait);
      observer.unobserve(entry.target);
    });
  }

  /* ---------- swing ---------- */
  const swing = $('#gb-jh');
  let angle = 0.05;
  let speed = 0;
  let held = null;
  on(swing, 'pointerdown', (e) => {
    held = { x: e.clientX, from: angle };
  });
  on(win, 'pointermove', (e) => {
    if (!held) return;
    const next = clamp(held.from - (e.clientX - held.x) / 700, -0.2, 0.2);
    speed = clamp((next - angle) * 24, -0.8, 0.8);
    angle = next;
  });
  const letGo = () => {
    held = null;
  };
  on(win, 'pointerup', letGo);
  on(win, 'pointercancel', letGo);
  on(swing, 'click', () => {
    if (Math.abs(speed) < 0.15) speed += (angle > 0 ? -1 : 1) * 0.36;
    bell(880, 0.05);
    bell(1100, 0.04, 0.1);
  });

  /* ---------- frame ---------- */
  const date = $('#gb-date');
  if (date) watch([date], { threshold: 0.25 }, (e) => e.isIntersecting && date.classList.add('gb-in'));
  const visible = new Set();
  watch($$('section'), undefined, (e) => visible[e.isIntersecting ? 'add' : 'delete'](e.target.id));
  const size = () => {
    D = Math.min(win.devicePixelRatio || 1, 2);
    W = win.innerWidth;
    H = win.innerHeight;
    rainCanvas.width = W * D;
    rainCanvas.height = H * D;
    [poolCanvas, jetCanvas, lakeCanvas].filter(Boolean).forEach((c) => {
      const box = c.parentElement;
      if (!box.offsetWidth) return;
      const w = Math.min(1700, box.offsetWidth * Math.min(D, 1.5));
      c.width = w;
      c.height = (w * box.offsetHeight) / box.offsetWidth;
    });
    if (calm) water(0, 0.016);
  };
  size();
  on(win, 'resize', size);
  let lastY = win.scrollY;
  on(
    win,
    'scroll',
    () => {
      const y = win.scrollY;
      if (Math.abs(y - lastY) <= 8) return;
      root.classList.toggle('gb-away', y > lastY && y > 80);
      lastY = y;
    },
    { passive: true },
  );

  const silk = $('#gb-silk');
  const palace = $('#gb-pal');
  const palaceImage = $('#gb-pal img');
  const lakeImage = $('#gb-venue img');
  const vines = $$('.gb-vine');
  const tilt = frames.map(() => 0);
  const tiltSpeed = frames.map(() => 0);
  let unrolled = 0;
  let lastScroll = 0;
  let last = 0;
  let request = 0;
  function frame(ms) {
    const t = ms / 1000;
    const dt = Math.min(0.05, t - last || 0.016);
    last = t;
    if (visible.has('gb-home')) {
      palace.style.transform = `scale(${1 + clamp(win.scrollY / H) * 0.42})`;
      sway(poolCanvas, palaceImage, wide.matches ? WATER.palaceWide : WATER.palaceTall, 0.0022, t);
    }
    if (visible.has('gb-venue')) sway(lakeCanvas, lakeImage, WATER.lake, 0.0016, t);
    if (visible.has('gb-fount')) water(t, dt);
    if (visible.has('gb-scroll') && silk) {
      const r = silk.getBoundingClientRect();
      unrolled = Math.max(unrolled, clamp((H * 0.86 - r.top) / Math.max(1, r.height), 0.05));
      silk.style.setProperty('--p', unrolled.toFixed(4));
    }
    if (visible.has('gb-wall')) {
      const moved = clamp((pics.scrollLeft - lastScroll) / dt, -2200, 2200);
      lastScroll = pics.scrollLeft;
      frames.forEach((el, i) => {
        tiltSpeed[i] += (-tilt[i] * 24 - tiltSpeed[i] * 1.9 + moved * 0.02) * dt + Math.sin(t * 1.2 + i * 2) * 0.012;
        tilt[i] += tiltSpeed[i] * dt * 2;
        el.style.transform = `rotate(${clamp(tilt[i], -9, 9).toFixed(2)}deg)`;
      });
      vines.forEach((el, i) => (el.style.rotate = `${(Math.sin(t * 0.9 + i) * 1.6).toFixed(2)}deg`));
    }
    if (visible.has('gb-seat')) {
      if (!held) {
        speed += (-angle * 4.6 - speed * 0.2 + Math.sin(t * 2.1) * 0.05) * dt;
        angle += speed * dt;
      }
      swing.style.transform = `rotate(${(angle * 57.3).toFixed(2)}deg)`;
    }
    shower(dt, t);
    request = win.requestAnimationFrame(frame);
  }
  if (!calm) request = win.requestAnimationFrame(frame);

  return {
    calm,
    open,
    bell,
    chime,
    rain,
    spin,
    skipIntro: () => open(false, true),
    toggleMusic: () => track && music(track.paused),
    goTo(id) {
      open(false, true);
      later(() => $(`#${id}`)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), 60);
    },
    destroy() {
      win.cancelAnimationFrame(request);
      timers.forEach((id) => win.clearTimeout(id));
      cleanups.forEach((undo) => undo());
      observers.forEach((o) => o.disconnect());
      track?.pause();
      audio?.close().catch(() => {});
      pageLock(false);
    },
  };
}
