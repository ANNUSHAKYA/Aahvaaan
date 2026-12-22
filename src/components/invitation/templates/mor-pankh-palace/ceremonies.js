/**
 * One photograph per celebration, set in the same gold arch on the same teal page.
 *
 * The colour of each day comes from its photograph alone. A tap adds what belongs
 * to that day: haldi in the air, a beat of the dhol, seven lamps or fireworks.
 */
import { arch, clamp, diya, ease, glow, pic, puffSprite, ready, rnd, sparks } from './drawing';

const WITH_LAMPS = ['vivaah', 'puja'];

/**
 * @param c canvas to draw on
 * @param kind a SceneKind from ./content
 */
export function createScene(c, kind, { calm, ratio, bell, drum }) {
  const is = (...kinds) => kinds.includes(kind);
  const photo = pic(`cer-${kind}`);
  const later = [];
  const wait = (fn, ms) => later.push(setTimeout(fn, ms));
  const x = c.getContext('2d');
  const fireworks = sparks(calm);
  const words = c.parentElement.querySelector('.mp-ct');
  let wordsTop = 0;
  let w = 1;
  let h = 1;
  let cx = 0; // middle of the arch
  let by = 0; // its lower edge
  let aw = 0;
  let ah = 0;
  let dust = [];
  let time = 0;
  let enteredAt = -9;
  let beat = 0;
  let lamps = calm ? 7 : 0;
  let shine = 0;

  /** The photograph covers the arch and drifts slowly closer. */
  const drawPhoto = (t, arrive) => {
    if (!ready(photo)) return;
    const drift = calm ? 1.02 : 1.05 + 0.03 * Math.sin(t * 0.12) + 0.1 * (1 - arrive) + beat * 0.03;
    const scale = Math.max((aw * 1.02) / photo.naturalWidth, (ah * 1.02) / photo.naturalHeight) * drift;
    const pw = photo.naturalWidth * scale;
    const ph = photo.naturalHeight * scale;
    x.drawImage(photo, cx - pw / 2, by - ah / 2 - ph / 2, pw, ph);
  };

  const throwHaldi = () => {
    for (let i = 0; i < (calm ? 0 : 90); i++) {
      const angle = rnd(-2.6, -0.55);
      const speed = rnd(120, 620) * (ah / 560);
      dust.push({
        x: cx + rnd(-0.2, 0.2) * aw,
        y: by - ah * 0.2,
        u: Math.cos(angle) * speed,
        v: Math.sin(angle) * speed,
        life: rnd(1.2, 2.8),
        age: 0,
        size: rnd(18, 70) * (ah / 560),
      });
    }
  };
  const drawHaldi = (dt) => {
    for (const p of dust) {
      p.age += dt;
      p.u *= 1 - dt * 2.1;
      p.v = p.v * (1 - dt * 2.1) + dt * 14;
      p.x += p.u * dt;
      p.y += p.v * dt;
      const r = p.size * (1 + p.age);
      x.globalAlpha = Math.max(0, 1 - p.age / p.life) * 0.42;
      x.drawImage(puffSprite(), p.x - r, p.y - r, r * 2, r * 2);
    }
    x.globalAlpha = 1;
    dust = dust.filter((p) => p.age < p.life);
  };

  const scene = {
    fit() {
      w = c.clientWidth;
      h = c.clientHeight;
      wordsTop = words.getBoundingClientRect().top - c.getBoundingClientRect().top;
      c.width = w * Math.min(ratio(), 2);
      c.height = h * Math.min(ratio(), 2);
      if (w > 820) {
        aw = Math.min(w * 0.36, h * 0.62, 540);
        ah = Math.min(h * 0.76, aw * 1.3);
        const page = Math.min(1240, w - 2 * Math.min(72, w * 0.05));
        cx = w / 2 + page / 2 - aw * 0.58;
        by = h * 0.5 + ah * 0.5;
      } else {
        // The arch takes the room that is left above the words.
        ah = clamp(wordsTop - h * 0.05 - 26, h * 0.2, h * 0.47);
        aw = Math.min(w * 0.74, ah * 0.9);
        cx = w / 2;
        by = ah + h * 0.05;
      }
    },
    enter() {
      if (time - enteredAt < 2) return;
      enteredAt = time;
      if (is(...WITH_LAMPS)) lamps = 0;
      if (!calm) wait(() => scene.act(null, null, true), 450);
    },
    act(px, py, quiet) {
      beat = calm ? 0 : 1;
      if (is('mehendi')) {
        shine = calm ? 0 : 1;
        if (!quiet) [523, 659, 784, 988].forEach((pitch, i) => bell(pitch, 0.06, i * 0.18));
      }
      if (is('haldi')) {
        throwHaldi();
        if (!quiet) bell(1180, 0.06);
      }
      if (is('sangeet', 'baraat') && !quiet) {
        [0, 0.18, 0.3, 0.5, 0.68, 0.8].forEach((delay, i) => drum(i % 3 ? 150 : 78, delay));
        if (!calm) [180, 300, 500, 680, 800].forEach((ms) => wait(() => (beat = 1), ms));
      }
      if (is('puja') && !quiet) [880, 880, 880].forEach((pitch, i) => bell(pitch, 0.12, i * 0.55));
      if (is(...WITH_LAMPS)) {
        if (!quiet && lamps >= 7 && !calm) lamps = 0;
        for (let i = 0; i < 7; i++) {
          wait(
            () => {
              lamps = Math.max(lamps, i + 1);
              if (!quiet && is('vivaah')) bell(660 + i * 90, 0.06);
            },
            quiet ? 600 + i * 420 : i * 190,
          );
        }
        if (calm) lamps = 7;
      }
      if (is('reception', 'other', 'baraat')) {
        if (calm && !quiet) bell(1180, 0.06);
        for (let i = 0; i < (calm ? 0 : 4); i++) {
          wait(() => {
            const tapped = i === 0 && px != null;
            fireworks.add(
              tapped ? px : cx + rnd(-0.34, 0.34) * aw,
              tapped ? py : by - ah * rnd(0.6, 0.88),
              (rnd(0.5, 0.85) * ah) / 560,
            );
            if (!quiet) bell(rnd(700, 1500), 0.04);
          }, i * 330);
        }
      }
    },
    draw(dt, t, arrive) {
      time = t;
      // Another language or a late font can make the words taller.
      const top = words.getBoundingClientRect().top - c.getBoundingClientRect().top;
      if (Math.abs(top - wordsTop) > 1) scene.fit();
      const f = Math.min(ratio(), 2);
      const S = ah / 560;
      beat = Math.max(0, beat - dt * 3.2);
      shine = Math.max(0, shine - dt * 0.6);
      x.setTransform(f, 0, 0, f, 0, 0);
      x.clearRect(0, 0, w, h);

      // One fine gold line around the photograph, and a second one close to its edge.
      const opening = arch(cx, by, aw, ah);
      x.save();
      x.shadowColor = 'rgba(0,14,20,.55)';
      x.shadowBlur = 44;
      x.shadowOffsetY = 18;
      x.fillStyle = '#04323d';
      x.fill(arch(cx, by, aw, ah, 12 * S + 4));
      x.restore();
      x.strokeStyle = '#d9b565';
      x.lineWidth = 1.5;
      x.stroke(arch(cx, by, aw, ah, 12 * S + 4));

      x.save();
      x.clip(opening);
      drawPhoto(t, arrive);
      if (is('vivaah', 'puja', 'other')) {
        // Firelight breathes a little.
        const flicker = calm ? 0 : 0.05 * Math.sin(t * 7) + 0.04 * Math.sin(t * 11.3);
        glow(x, cx, by - ah * 0.42, ah * 0.55, 0.16 + flicker + beat * 0.12);
      }
      if (is('reception', 'other', 'baraat')) fireworks.draw(x, dt);
      if (shine > 0) {
        const at = cx - aw + (1 - shine) * aw * 2;
        const band = x.createLinearGradient(at - aw * 0.4, 0, at + aw * 0.4, ah * 0.3);
        band.addColorStop(0, 'rgba(255,240,200,0)');
        band.addColorStop(0.5, 'rgba(255,240,200,.38)');
        band.addColorStop(1, 'rgba(255,240,200,0)');
        x.fillStyle = band;
        x.fillRect(cx - aw, by - ah * 1.1, aw * 2, ah * 1.2);
      }
      x.restore();
      x.stroke(opening);
      if (is('haldi')) drawHaldi(dt);

      if (is(...WITH_LAMPS)) {
        const size = (w > 820 ? 32 : 22) * Math.max(0.8, S);
        for (let i = 0; i < 7; i++) {
          x.globalAlpha = ease(arrive, 0.2, 0.9);
          diya(x, cx + ((i - 3) / 3) * aw * 0.45, by - size * 0.2, size, clamp(lamps - i), t, i);
        }
        x.globalAlpha = 1;
      }
    },
    destroy() {
      later.forEach(clearTimeout);
    },
  };
  return scene;
}
