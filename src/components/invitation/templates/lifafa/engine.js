/**
 * Movement, sound and drawing for the Lifafa page.
 *
 * React owns the words and the markup. This file only touches what React does
 * not: state classes, transforms, canvases and sound. `mountLifafa` works in
 * whichever window holds the page, so it also runs inside the preview frame.
 */

import { envelopeArt, jaggedEdge, tornEdge } from './paper';
import { LAKE_SHADER, TORAN_SHADER, shaderCanvas } from './shaders';

const ART = '/templates/lifafa';
const TAU = Math.PI * 2;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const between = (a, b) => a + Math.random() * (b - a);

/**
 * The parts of the mandap painting that move: picture, box in the painting
 * (x0, y0, x1, y1), and whether it is a flower stand ('stand') or something that hangs.
 * Stands and their flowers are repeated, mirrored, at the far left and right.
 */
const MANDAP_PARTS = [
  ['pl', 15, 215, 292, 566, 'stand'],
  ['pr', 808, 215, 1084, 566, 'stand'],
  ['sl', 38, 456, 62, 745, 'hang'],
  ['sr', 1036, 456, 1062, 745, 'hang'],
  ['a1', 297, 362, 312, 582, 'hang'],
  ['a2', 328, 378, 345, 596, 'hang'],
  ['a3', 351, 378, 366, 532, 'hang'],
  ['b1', 733, 374, 748, 532, 'hang'],
  ['b2', 754, 378, 771, 612, 'hang'],
  ['b3', 787, 362, 803, 582, 'hang'],
];
/** Size of the painting, and where its top left corner sits in those boxes. */
const MANDAP = { width: 1552, height: 895, left: 226, top: 105 };

/** Height of the toran picture as a share of its width. */
const TORAN_RATIO = 0.4386;

/** Two soft round glows for the sacred fire. */
function glowDots(doc) {
  return [
    ['#fff', '#FFD98A', '#FF9B3400'],
    ['#fff', '#FFEFC2', '#FFC45E00'],
  ].map(([core, middle, edge]) => {
    const dot = doc.createElement('canvas');
    dot.width = 48;
    dot.height = 48;
    const c = dot.getContext('2d');
    const g = c.createRadialGradient(24, 24, 0, 24, 24, 24);
    g.addColorStop(0, core);
    g.addColorStop(0.18, middle);
    g.addColorStop(0.42, `${middle}44`);
    g.addColorStop(1, edge);
    c.fillStyle = g;
    c.fillRect(0, 0, 48, 48);
    return dot;
  });
}

/**
 * @param {HTMLElement} root
 * @param {{ opened?: boolean, onOpen?: () => void, onOutfit?: (index: number) => void, onMusic?: (on: boolean) => void }} options
 */
export function mountLifafa(root, options = {}) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const calm = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, from = root) => from.querySelector(selector);
  const $$ = (selector, from = root) => [...from.querySelectorAll(selector)];

  const cleanups = [];
  const observers = [];
  const timers = new Set();
  let request = 0;
  let gone = false;
  const listen = (target, type, fn, opts) => {
    if (!target) return;
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };
  const later = (fn, ms) => {
    const id = win.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };
  const watch = (fn, opts, ...targets) => {
    const observer = new win.IntersectionObserver(fn, opts);
    targets.filter(Boolean).forEach((target) => observer.observe(target));
    observers.push(observer);
    return observer;
  };
  const near = (el) => {
    const box = el.getBoundingClientRect();
    return box.bottom > -40 && box.top < win.innerHeight + 40 && box;
  };
  const sharpness = () => Math.min(2, win.devicePixelRatio || 1);

  $$('.lf-torn').forEach((el) => {
    el.innerHTML = tornEdge(Number(el.dataset.seed), el.classList.contains('lf-t'));
  });
  root.style.setProperty('--jag', jaggedEdge());

  let isOpen = false;
  let time = 0;
  /** Scrolling speed in pixels a second, smoothed. */
  let speed = 0;
  let lastScroll = win.scrollY;
  const pointer = { x: -1, y: 0 };

  /* ---------- music ---------- */
  const track = $('audio');
  let paused = false;
  const tellMusic = () => options.onMusic?.(!track.paused);
  const music = (on) => {
    if (on) track.play().catch(() => {});
    else track.pause();
  };
  listen(track, 'play', tellMusic);
  listen(track, 'pause', tellMusic);
  listen(doc, 'visibilitychange', () => {
    if (doc.hidden) {
      paused = !track.paused;
      music(false);
    } else if (paused) music(true);
  });

  /* ---------- petals thrown over a card ---------- */
  function burst(el) {
    if (calm || !el) return;
    const box = el.getBoundingClientRect();
    const canvas = doc.createElement('canvas');
    canvas.className = 'lf-burst';
    canvas.width = win.innerWidth;
    canvas.height = win.innerHeight;
    root.append(canvas);
    const c = canvas.getContext('2d');
    const petals = Array.from({ length: 70 }, () => ({
      x: box.left + box.width * Math.random(),
      y: box.top + box.height * between(0.12, 0.7),
      vx: between(-190, 190),
      vy: between(-430, -90),
      size: between(4, 9),
      angle: between(0, 6),
      turn: between(-7, 7),
      hue: between(16, 42),
    }));
    let age = 0;
    let last = 0;
    const draw = (now) => {
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0;
      last = now;
      age += dt;
      if (gone || age > 2.4) {
        canvas.remove();
        return;
      }
      c.clearRect(0, 0, canvas.width, canvas.height);
      petals.forEach((p) => {
        p.vy += 520 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.turn * dt;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.angle);
        c.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(p.angle * 2)));
        c.globalAlpha = clamp(2.4 - age);
        c.fillStyle = `hsl(${p.hue} 95% 55%)`;
        c.beginPath();
        c.ellipse(0, 0, p.size, p.size * 0.66, 0, 0, TAU);
        c.fill();
        c.restore();
      });
      win.requestAnimationFrame(draw);
    };
    win.requestAnimationFrame(draw);
  }

  /* ---------- mandap ---------- */
  const stage = $('#lf-stage');
  const flame = $('#lf-fire');
  const swaying = [];
  const addPart = ([name, x0, y0, x1, y1, kind], mirrorAt = null) => {
    const image = doc.createElement('img');
    const mirrored = mirrorAt !== null;
    const width = x1 - x0;
    image.src = `${ART}/s-${name}.webp`;
    image.alt = '';
    image.className = 'lf-part';
    image.style.left = `${((mirrored ? mirrorAt : x0) + MANDAP.left) / (MANDAP.width / 100)}%`;
    image.style.top = `${(y0 - MANDAP.top) / (MANDAP.height / 100)}%`;
    image.style.width = `${width / (MANDAP.width / 100)}%`;
    image.style.height = `${(y1 - y0) / (MANDAP.height / 100)}%`;
    if (kind === 'stand') {
      // A flower stand leans from its foot.
      const foot = ((x0 < 400 ? 160 : 937) - x0) / (width / 100);
      image.style.transformOrigin = `${mirrored ? 100 - foot : foot}% 100%`;
    }
    if (mirrored) image.style.transform = 'scaleX(-1)';
    stage.insertBefore(image, flame);
    swaying.push({ image, kind, mirrored, phase: Math.random() * 9 });
  };
  MANDAP_PARTS.forEach((part) => {
    addPart(part);
    if (part[0].startsWith('p') || part[0].startsWith('s')) addPart(part, (part[1] < 400 ? 0 : 2200) - part[3]);
  });

  let glow;
  const sparks = [];
  function drawFire(t, dt) {
    const c = flame.getContext('2d');
    const s = flame.width / 120;
    glow ||= glowDots(doc);
    c.clearRect(0, 0, flame.width, flame.height);
    c.globalCompositeOperation = 'lighter';
    if (Math.random() < 0.25) {
      sparks.push({ x: between(-10, 10), life: between(0.8, 1.6), age: 0, phase: between(0, 6) });
    }
    const strength = 0.2 + 0.07 * Math.sin(t * 9) + 0.05 * Math.sin(t * 23);
    const light = c.createRadialGradient(60 * s, 112 * s, 0, 60 * s, 112 * s, 56 * s);
    light.addColorStop(0, `rgba(255,170,60,${strength})`);
    light.addColorStop(1, 'rgba(255,140,40,0)');
    c.fillStyle = light;
    c.fillRect(0, 0, flame.width, flame.height);
    for (let i = 0; i < 7; i++) {
      const rise = (t * 1.3 + i / 7) % 1;
      const left = 1 - rise;
      const r = (4 + 9 * left) * s;
      c.globalAlpha = left * 0.5;
      c.drawImage(
        glow[0],
        (60 + Math.sin(t * 7 + i * 2) * 4 * rise) * s - r,
        (120 - rise * 44) * s - r * 1.7,
        2 * r,
        3.2 * r,
      );
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age > p.life) {
        sparks.splice(i, 1);
        continue;
      }
      const r = 2.6 * s;
      c.globalAlpha = 1 - p.age / p.life;
      c.drawImage(
        glow[1],
        (60 + p.x + Math.sin(p.phase + p.age * 5) * 6) * s - r,
        (112 - p.age * 66) * s - r,
        2 * r,
        2 * r,
      );
    }
    c.globalAlpha = 1;
  }

  /* ---------- falling petals ---------- */
  const air = $('#lf-petals');
  const petals = [];
  let petalScroll = win.scrollY;
  function sizePetals() {
    air.width = win.innerWidth * sharpness();
    air.height = win.innerHeight * sharpness();
    const count = win.innerWidth < 760 ? 8 : 16;
    while (petals.length < count) {
      petals.push({
        x: Math.random(),
        y: Math.random(),
        fall: between(0.035, 0.075),
        size: between(4, 7.5),
        angle: between(0, 6),
        wave: between(0.5, 1.4),
        turn: between(-2, 2),
        hue: between(18, 34),
      });
    }
    petals.length = count;
  }
  function drawPetals(t, dt) {
    const c = air.getContext('2d');
    const { width: w, height: h } = air;
    const moved = (win.scrollY - petalScroll) / win.innerHeight;
    petalScroll = win.scrollY;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    petals.forEach((p) => {
      p.y += p.fall * dt - moved * 0.55;
      p.angle += p.turn * dt;
      if (p.y > 1.04) {
        p.y = -0.04;
        p.x = Math.random();
      }
      if (p.y < -0.05) p.y = 1.03;
      const x = (p.x + Math.sin(t * p.wave + p.hue) * 0.035) * w;
      const s = p.size * sharpness();
      const face = 0.35 + 0.65 * Math.abs(Math.sin(t * p.wave * 1.3 + p.angle));
      const cos = Math.cos(p.angle);
      const sin = Math.sin(p.angle);
      c.setTransform(cos * face, sin * face, -sin, cos, x, p.y * h);
      const fill = c.createLinearGradient(0, -s, 0, s);
      fill.addColorStop(0, `hsl(${p.hue + 8} 98% 62%)`);
      fill.addColorStop(1, `hsl(${p.hue - 6} 92% 46%)`);
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(0, s);
      c.bezierCurveTo(-s * 1.05, s * 0.2, -s * 0.8, -s, -s * 0.12, -s * 0.82);
      c.quadraticCurveTo(0, -s * 0.62, s * 0.14, -s * 0.84);
      c.bezierCurveTo(s * 0.85, -s, s * 1.02, s * 0.2, 0, s);
      c.fill();
    });
  }

  /* ---------- the marigold toran: scrolling, a finger or a turned card sets it moving ---------- */
  const toran = $('#lf-toran');
  const toranArt = toran && shaderCanvas(toran, [`${ART}/toran.webp`], TORAN_SHADER);
  const hang = { angle: 0, speed: 0, touchAt: 0, touch: 0, lastX: null };
  function drawToran(t, dt) {
    const box = toranArt && near(toran);
    if (!box) return;
    const width = win.innerWidth < 760 ? clamp(box.width * 1.55, 560, 760) : 900;
    hang.speed += (-hang.angle * 22 - hang.speed * 2.3 + clamp(speed, -900, 900) * 0.0011) * dt;
    hang.angle += hang.speed * dt;
    const x = pointer.x - box.left;
    const y = pointer.y - box.top;
    if (pointer.x >= 0 && y > 0 && y < box.height) {
      hang.touch += clamp((x - (hang.lastX ?? x)) * 0.012, -0.09, 0.09);
      hang.touchAt = (x - box.width / 2) / width + 0.5;
    }
    hang.lastX = pointer.x >= 0 ? x : null;
    hang.touch = clamp(hang.touch * Math.exp(-dt * 2.4), -0.12, 0.12);
    toranArt.draw({
      t,
      W: box.width / width,
      A: box.height / (width * TORAN_RATIO),
      k: hang.angle,
      hx: hang.touchAt,
      ha: hang.touch,
    });
  }

  /* ---------- the lake at dusk ---------- */
  const lake = $('#lf-lake');
  const lakeCanvas = lake && $('canvas', lake);
  const lakeArt = lakeCanvas && shaderCanvas(lakeCanvas, [`${ART}/lake.webp`, `${ART}/lake-m.webp`], LAKE_SHADER);
  let dusk = calm ? 1 : 0;
  let duskTo = dusk;
  if (lakeArt) {
    lakeArt.ready.then(() => !gone && lakeArt.draw({ t: calm ? 2 : 0, d: dusk }));
    if (!calm) {
      const once = watch(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          once.disconnect();
          later(() => (duskTo = 1), 600);
        },
        { threshold: 0.6 },
        lake,
      );
    }
    listen(lake, 'click', () => {
      duskTo = duskTo ? 0 : 1;
      if (calm) lakeArt.draw({ t: 2, d: (dusk = duskTo) });
    });
  }
  function drawLake(t, dt) {
    if (!lakeArt || !near(lake)) return;
    dusk += clamp(duskTo - dusk, -dt * 0.34, dt * 0.34);
    lakeArt.draw({ t, d: dusk * dusk * (3 - 2 * dusk) });
  }

  /* ---------- the date: a gatefold card tied with a ribbon ---------- */
  const card = $('#lf-card');
  if (card) {
    const bow = $('#lf-bow');
    const untie = () => {
      if (card.classList.contains('lf-done')) return;
      card.classList.add('lf-done');
      bow.inert = true;
      later(() => burst(card), 700);
    };
    let from = 0;
    let wait = 0;
    listen(card, 'click', untie);
    listen(card, 'pointerdown', (e) => (from = e.clientY));
    listen(card, 'pointermove', (e) => e.buttons && Math.abs(e.clientY - from) > 24 && untie());
    // It opens by itself for a guest who only watches.
    watch(
      ([entry]) => {
        win.clearTimeout(wait);
        if (entry.isIntersecting && isOpen) wait = later(untie, 5000);
      },
      { threshold: 0.75 },
      card,
    );
  }

  /* ---------- celebrations: a stack of cards to swipe through ---------- */
  const list = $('#lf-list');
  const cards = list ? $$('.lf-ev', list) : [];
  const dayButtons = $$('#lf-days button');
  const lastCard = cards.length - 1;
  const TILTS = [-2.4, 2, -1.4, 2.6, -2];
  const pile = { at: 0, to: 0, width: 0, drag: null, movedAt: -999 };
  function layCards() {
    if (!list) return;
    const front = Math.round(pile.at);
    cards.forEach((el, i) => {
      const d = i - pile.at;
      const out = Math.min(0, d);
      const under = Math.max(0, d);
      const tilt = TILTS[i % TILTS.length] * Math.min(1, under);
      el.style.transform = `translate3d(${(out * pile.width).toFixed(1)}px,${(Math.min(under, 3.4) * 11 - out * 26).toFixed(1)}px,0) rotate(${(out * 13 + tilt).toFixed(2)}deg) scale(${(1 - Math.min(under, 3) * 0.035).toFixed(4)})`;
      el.style.zIndex = cards.length - i;
      el.style.visibility = d <= -1 || d > 3.4 ? 'hidden' : '';
      el.style.opacity = clamp(3.4 - d);
      el.style.setProperty('--sh', clamp(under * 0.13, 0, 0.3).toFixed(3));
      el.inert = i !== front;
    });
    dayButtons.forEach((el, i) => {
      el.classList.toggle('lf-on', i === front);
      el.setAttribute('aria-current', i === front);
    });
    $('#lf-days')?.style.setProperty('--f', lastCard ? clamp(pile.at / lastCard) : 0);
    const [back, next] = $$('#lf-turn button');
    if (back) back.disabled = pile.to <= 0;
    if (next) next.disabled = pile.to >= lastCard;
  }
  function turnTo(index) {
    const to = clamp(index, 0, lastCard);
    hang.speed -= Math.sign(to - pile.to) * 0.16;
    pile.to = to;
    if (calm) pile.at = to;
    layCards();
  }
  if (list && lastCard > 0) {
    const [back, next] = $$('#lf-turn button');
    listen(back, 'click', () => turnTo(Math.round(pile.to) - 1));
    listen(next, 'click', () => turnTo(Math.round(pile.to) + 1));
    dayButtons.forEach((el, i) => listen(el, 'click', () => turnTo(i)));
    listen(list, 'pointerdown', (e) => {
      if (!e.button) {
        pile.drag = {
          x: e.clientX,
          at: pile.at,
          card: Math.round(pile.to),
          d: 0,
          moved: false,
          t: win.performance.now(),
        };
      }
    });
    listen(win, 'pointermove', (e) => {
      const { drag } = pile;
      if (!drag) return;
      const d = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(d) < 7) return;
        drag.moved = true;
        list.classList.add('lf-grab');
        try {
          list.setPointerCapture(e.pointerId);
        } catch {
          // The finger has already left the screen.
        }
      }
      let at = drag.at - d / (pile.width * 0.8);
      if (at < 0) at *= 0.25;
      if (at > lastCard) at = lastCard + (at - lastCard) * 0.12;
      pile.at = clamp(at, Math.max(-0.2, drag.at - 1), drag.at + 1);
      drag.d = d;
      layCards();
    });
    const drop = () => {
      const { drag } = pile;
      if (!drag) return;
      pile.drag = null;
      list.classList.remove('lf-grab');
      if (!drag.moved) return;
      pile.movedAt = win.performance.now();
      const pace = drag.d / (pile.movedAt - drag.t);
      const far = Math.abs(drag.d) > pile.width * 0.2 || Math.abs(pace) > 0.35;
      turnTo(far ? drag.card - Math.sign(drag.d) : drag.card);
    };
    listen(win, 'pointerup', drop);
    listen(list, 'pointercancel', drop);
    // A swipe that ends on a link must not open it.
    listen(list, 'click', (e) => win.performance.now() - pile.movedAt < 350 && e.preventDefault(), true);
    listen($('#section-events'), 'keydown', (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      turnTo(Math.round(pile.to) + step);
    });
    if (!calm) {
      // The top card lifts once to show that it moves.
      const once = watch(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          once.disconnect();
          later(() => {
            if (pile.to || pile.at || pile.drag) return;
            pile.to = 0.16;
            later(() => pile.to === 0.16 && (pile.to = 0), 420);
          }, 500);
        },
        { threshold: 0.6 },
        list,
      );
    }
  }

  /* ---------- outfits hang from a cord and swing when it moves ---------- */
  const deck = $('#lf-deck');
  const outfits = deck ? $$('figure', deck) : [];
  const rail = { at: 0, to: 0, last: 0, swing: 0, swingSpeed: 0, drag: null };
  function layOutfits() {
    if (!outfits.length) return;
    const step = outfits[0].offsetWidth + 22;
    outfits.forEach((el, i) => {
      const d = i - rail.at;
      el.style.transform = `translateX(${(d * step).toFixed(1)}px) rotate(${(rail.swing * (1 + i * 0.12) + d * 0.6).toFixed(2)}deg)`;
      el.style.setProperty('--dim', (Math.min(1, Math.abs(d)) * 0.5).toFixed(3));
    });
  }
  function showOutfit(index) {
    rail.to = clamp(index, 0, outfits.length - 1);
    if (calm) {
      rail.at = rail.to;
      layOutfits();
    }
    options.onOutfit?.(rail.to);
  }
  function moveOutfits(dt) {
    if (!outfits.length) return;
    let changed = false;
    if (!rail.drag && Math.abs(rail.to - rail.at) > 0.001) {
      rail.at += (rail.to - rail.at) * (1 - Math.exp(-dt * 9));
      changed = true;
    }
    const pace = (rail.at - rail.last) / dt;
    rail.last = rail.at;
    rail.swingSpeed += (-rail.swing * 46 - rail.swingSpeed * 2.6 + clamp(pace, -6, 6) * 26) * dt;
    rail.swing = clamp(rail.swing + rail.swingSpeed * dt, -9, 9);
    if (changed || Math.abs(rail.swing) + Math.abs(rail.swingSpeed) > 0.02) layOutfits();
  }
  if (outfits.length > 1) {
    listen(deck, 'pointerdown', (e) => {
      rail.drag = { x: e.clientX, at: rail.at, d: 0 };
      deck.setPointerCapture(e.pointerId);
    });
    listen(deck, 'pointermove', (e) => {
      if (!rail.drag) return;
      rail.drag.d = e.clientX - rail.drag.x;
      rail.at = clamp(rail.drag.at - rail.drag.d / 250, -0.3, outfits.length - 0.7);
      layOutfits();
    });
    const drop = (e) => {
      const { drag } = rail;
      if (!drag) return;
      rail.drag = null;
      const from = Math.round(drag.at);
      let to = from;
      if (Math.abs(drag.d) > 30) to = from - Math.sign(drag.d);
      else if (e.type === 'pointerup') {
        const box = deck.getBoundingClientRect();
        const off = e.clientX - box.left - box.width / 2;
        if (Math.abs(off) > 110) to = from + Math.sign(off);
      }
      showOutfit(to);
    };
    listen(deck, 'pointerup', drop);
    listen(deck, 'pointercancel', drop);
    listen(deck, 'keydown', (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      showOutfit(rail.to + step);
    });
  }

  /* ---------- the reply goes into its envelope ---------- */
  const post = $('#lf-post');
  const letter = $('#lf-letter');
  /** How much of the letter stays above the envelope once it is inside. */
  const closeUp = () => (post.style.marginTop = `${310 - letter.offsetHeight}px`);
  function sendLetter(onDone) {
    const height = letter.offsetHeight;
    letter.inert = true;
    post.classList.add('lf-sent');
    const top = post.getBoundingClientRect().top + win.scrollY;
    win.scrollTo({ top: top + height - win.innerHeight * 0.55, behavior: calm ? 'auto' : 'smooth' });
    later(
      () => {
        // The empty space goes, and the page moves by the same amount, so nothing seems to jump.
        post.style.transition = 'none';
        closeUp();
        win.scrollBy({ top: 310 - height, behavior: 'instant' });
        onDone();
        burst(post);
      },
      calm ? 60 : 2500,
    );
  }
  function reopenLetter() {
    letter.inert = false;
    post.style.marginTop = '';
    post.classList.remove('lf-sent');
    later(() => (post.style.transition = ''), 50);
    post.scrollIntoView({ block: 'start' });
  }

  /* ---------- the envelope opens ---------- */
  const cover = $('#lf-env');
  const main = $('#lf-main');
  const reveal = watch(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('lf-in');
        reveal.unobserve(entry.target);
      }),
    { rootMargin: '0px 0px -9% 0px', threshold: 0.05 },
  );
  function finishOpening() {
    root.classList.remove('lf-shut');
    main.classList.add('lf-free');
    $$('[data-r]').forEach((el) => reveal.observe(el));
    if (!calm) request = win.requestAnimationFrame(frame);
    else toranArt?.ready.then(() => !gone && drawStill());
    options.onOpen?.();
  }
  function open({ sound = true, quick = false } = {}) {
    if (isOpen) return;
    isOpen = true;
    if (sound) music(true);
    if (calm || quick || !cover) {
      finishOpening();
      return;
    }
    cover.classList.add('lf-go');
    later(() => {
      cover.classList.add('lf-lift');
      burst($('#lf-seal'));
    }, 850);
    later(() => {
      cover.classList.add('lf-away');
      root.classList.remove('lf-shut');
    }, 1750);
    later(finishOpening, 3300);
  }
  listen(cover, 'click', () => open());

  /* ---------- sizes ---------- */
  /** Shrinks a long name until it fits on one line. */
  function fitNames() {
    const room = Math.min(root.clientWidth - 40, 900);
    $$('h1 span b').forEach((el) => {
      el.style.fontSize = '';
      if (el.offsetWidth > room) el.style.fontSize = `${(room / el.offsetWidth).toFixed(3)}em`;
    });
  }
  function resize() {
    const w = win.innerWidth;
    const h = win.innerHeight;
    let k =
      w < 760 ? Math.max(w / 684, 0.48) : Math.min(clamp(w / 1130, 0.8, 1.5), Math.max(0.72, (h * 1.08 - 200) / 895));
    if (w / k > MANDAP.width) k = w / MANDAP.width;
    root.style.setProperty('--k', k.toFixed(4));
    flame.width = 120 * k * sharpness();
    flame.height = 135 * k * sharpness();
    if (!isOpen && cover) {
      const art = envelopeArt(w, h, $('#lf-seal').offsetWidth);
      $('#lf-body').innerHTML = art.body;
      $('#lf-flap').innerHTML = art.flap;
    }
    pile.width = list ? list.offsetWidth * (w < 760 ? 1.25 : 1.15) : 0;
    refresh();
    sizePetals();
  }
  /** Measures again after the words change. */
  function refresh() {
    fitNames();
    layCards();
    layOutfits();
    if (post.style.marginTop) closeUp();
  }
  let lastWidth = win.innerWidth;
  listen(win, 'resize', () => {
    // On a phone the height changes with the address bar, and that must not redraw the page.
    if (win.innerWidth === lastWidth && isOpen) return;
    lastWidth = win.innerWidth;
    resize();
    if (calm) drawStill();
  });
  listen(
    win,
    'pointermove',
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    },
    { passive: true },
  );
  listen(win, 'pointerup', (e) => e.pointerType !== 'mouse' && (pointer.x = -1));
  listen(win, 'pointercancel', () => (pointer.x = -1));

  /* ---------- one loop ---------- */
  const garland = $('#lf-bless-bg');
  function frame(now) {
    const t = now / 1000;
    const dt = clamp((now - time) / 1000, 0.001, 0.033);
    time = now;
    speed = speed * 0.8 + clamp((win.scrollY - lastScroll) * 60, -1400, 1400) * 0.2;
    lastScroll = win.scrollY;
    if (win.scrollY < win.innerHeight * 1.3) {
      swaying.forEach(({ image, kind, mirrored, phase }) => {
        const angle =
          kind === 'hang'
            ? Math.sin(t * 1.15 + phase) * 1.5
            : Math.sin(t * 0.75 + phase) * 1.15 + Math.sin(t * 1.9 + phase) * 0.35;
        image.style.transform = `rotate(${angle.toFixed(2)}deg)${mirrored ? ' scaleX(-1)' : ''}`;
      });
      drawFire(t, dt);
    }
    drawPetals(t, dt);
    drawToran(t, dt);
    drawLake(t, dt);
    moveOutfits(dt);
    if (pile.at !== pile.to && !pile.drag) {
      pile.at += (pile.to - pile.at) * (1 - Math.exp(-dt * 7.5));
      if (Math.abs(pile.to - pile.at) < 0.002) pile.at = pile.to;
      layCards();
    }
    const box = garland && near(garland);
    if (box) {
      const off = (box.top + box.height / 2 - win.innerHeight / 2) * -0.07;
      garland.style.backgroundPositionY = `calc(50% + ${off.toFixed(1)}px)`;
    }
    request = win.requestAnimationFrame(frame);
  }
  /** One still picture of the toran, for guests who asked for less movement. */
  function drawStill() {
    drawToran(0, 0.001);
  }
  if (calm) listen(win, 'scroll', drawStill, { passive: true });

  resize();
  doc.fonts?.ready.then(() => !gone && refresh());
  if (options.opened) {
    isOpen = true;
    finishOpening();
  }

  return {
    calm,
    burst,
    refresh,
    sendLetter,
    reopenLetter,
    showOutfit,
    skipIntro: () => open({ sound: false, quick: true }),
    toggleMusic: () => music(track.paused),
    goTo(id) {
      open({ sound: false, quick: true });
      later(() => doc.getElementById(id)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), 60);
    },
    destroy() {
      gone = true;
      win.cancelAnimationFrame(request);
      timers.forEach((id) => win.clearTimeout(id));
      cleanups.forEach((undo) => undo());
      observers.forEach((observer) => observer.disconnect());
      swaying.forEach(({ image }) => image.remove());
      track.pause();
    },
  };
}
