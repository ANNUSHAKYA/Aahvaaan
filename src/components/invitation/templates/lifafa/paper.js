/** Paper shapes: torn edges between sections, and the embossed envelope. */

const ART = '/templates/lifafa';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** An uneven line of points. The same seed always gives the same line. */
function roughLine(seed, width, height, rough, step = 5) {
  let state = seed;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const count = Math.round(width / step);
  const wave = (length) => {
    const values = Array.from({ length: Math.ceil(count / length) + 2 }, random);
    return (i) => {
      const at = i / length;
      const k = Math.floor(at);
      const f = at - k;
      const ease = f * f * (3 - 2 * f);
      return values[k] * (1 - ease) + values[k + 1] * ease;
    };
  };
  const [wide, middle, fine] = [wave(26), wave(8), wave(2.2)];
  return Array.from({ length: count + 1 }, (_, i) => [
    i * step,
    height * (0.5 + (wide(i) - 0.5) * rough + (middle(i) - 0.5) * rough * 0.55 + (fine(i) - 0.5) * 0.2),
  ]);
}

/** The torn edge above or below a dark section: a shadow, the white core of the paper, and the paper. */
export function tornEdge(seed, above) {
  const W = 1000;
  const H = 46;
  const line = roughLine(seed, W, H, 0.75);
  const fibre = roughLine(seed + 77, W, H, 0.3);
  const end = above ? H + 1 : -1;
  const path = (offset) => {
    const points = line.map(([x, v], i) => {
      const y = clamp(v - offset * (1.5 + fibre[i][1] * 0.24), 1, H - 3);
      return `L${x} ${(above ? y : H - y).toFixed(1)}`;
    });
    return `M0 ${end}${points.join('')}L${W} ${end}Z`;
  };
  return `<path d="${path(1)}" fill="#D9BBAF"/><path d="${path(0.55)}" fill="#FBF1E6"/><path d="${path(0)}" fill="${above ? '#4B0B1C' : '#43091A'}"/>`;
}

/** A clip path with rough top and bottom edges, for the countdown slips. */
export function jaggedEdge() {
  const line = roughLine(9, 100, 4, 1, 4);
  const top = line.map(([x, v]) => `${x}% ${v.toFixed(1)}%`);
  const bottom = line.map(([x, v]) => `${100 - x}% ${(96 + v).toFixed(1)}%`);
  return `polygon(${[...top, ...bottom].join(',')})`;
}

/** The embossed envelope, drawn to fit any screen: two sides and a bottom, and the flap on its own. */
export function envelopeArt(w, h, sealWidth) {
  const cx = w / 2;
  const cy = h / 2;
  const r = sealWidth / 2;
  const X = 30;
  const tip = cy + r * 0.45;
  const base = cy - r * 0.35;
  const shapes = {
    left: `M${-X} ${-X}L${cx + r * 0.2} ${cy}L${-X} ${h + X}Z`,
    right: `M${w + X} ${-X}L${cx - r * 0.2} ${cy}L${w + X} ${h + X}Z`,
    bottom: `M${-X} ${h + X}V${h * 0.9}L${cx - r * 0.62} ${base + r * 0.5}Q${cx} ${base - r * 0.18} ${cx + r * 0.62} ${base + r * 0.5}L${w + X} ${h * 0.9}V${h + X}Z`,
    flap: `M${-X} ${-X}H${w + X}V${h * 0.02}C${w * 0.94} ${h * 0.26} ${cx + w * 0.17} ${h * 0.37} ${cx + r * 0.5} ${tip - r * 0.2}Q${cx} ${tip + r * 0.3} ${cx - r * 0.5} ${tip - r * 0.2}C${cx - w * 0.17} ${h * 0.37} ${w * 0.06} ${h * 0.26} ${-X} ${h * 0.02}Z`,
  };
  const iw = clamp(w * 1.25, h * 0.5, 900);
  const ih = iw * 1.5;

  const paper = (left, top) => {
    let x0 = left;
    let y0 = top;
    let out = '';
    while (x0 > 0) x0 -= iw * 2;
    while (y0 > 0) y0 -= ih * 2;
    for (let row = 0, y = y0; y < h; y += ih - 1, row++) {
      for (let col = 0, x = x0; x < w; x += iw - 1, col++) {
        if (x + iw > 0 && y + ih > 0) {
          out += `<image href="${ART}/emboss.webp" width="${iw}" height="${ih}" preserveAspectRatio="none" transform="translate(${col % 2 ? x + iw : x} ${row % 2 ? y + ih : y}) scale(${col % 2 ? -1 : 1} ${row % 2 ? -1 : 1})"/>`;
        }
      }
    }
    return out;
  };
  const face = (name, x, y, { mirror = false, heavy = false } = {}) => {
    const d = shapes[name];
    return `<clipPath id="lf-clip-${name}"><path d="${d}"/></clipPath>
      <path d="${d}" fill="#120004" stroke="#120004" stroke-width="${heavy ? 26 : 16}" opacity="${heavy ? 0.9 : 0.75}" transform="translate(0 ${heavy ? 12 : 4})" filter="url(#lf-soft)"/>
      <path d="${d}" fill="#5A0E22"/>
      <g clip-path="url(#lf-clip-${name})"><g${mirror ? ` transform="translate(${w} 0) scale(-1 1)"` : ''}>${paper(x, y)}</g><path d="${d}" fill="url(#lf-shade-${name})"/></g>
      <path d="${d}" fill="none" stroke="#7d1b30" stroke-width="3"/>
      <path d="${d}" fill="none" stroke="#E07F92" stroke-opacity=".5"/>`;
  };
  const shade = (name, [x1, y1, x2, y2], from, to) =>
    `<linearGradient id="lf-shade-${name}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;
  const svg = (inner) => `<svg width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
  const defs = `<defs><filter id="lf-soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="13"/></filter>
    ${shade('left', [0, 0, 1, 0], '#24000855', '#240008b0')}
    ${shade('right', [1, 0, 0, 0], '#24000866', '#240008b8')}
    ${shade('bottom', [0, 0, 0, 1], '#ff90a014', '#24000830')}
    ${shade('flap', [0, 0, 0, 1], '#24000830', '#ff90a01c')}</defs>`;
  return {
    body: svg(
      `${defs}<rect width="${w}" height="${h}" fill="#25030B"/>${face('left', -iw * 0.12, -ih * 0.05)}${face('right', -iw * 0.3, -ih * 0.22, { mirror: true })}${face('bottom', -iw * 0.02, h - ih * 0.72)}`,
    ),
    flap: svg(face('flap', (w - iw) / 2, -ih * 0.02, { heavy: true })),
  };
}
