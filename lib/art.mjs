// Line icons, the faceted "cubist" project covers and the logo, all generated
// as inline SVG. The "Who I am" collage lives in about-art.mjs.
// Nothing is random at runtime: covers are seeded by the project slug, so a
// card always looks the same from build to build.

import { ACCENTS, INK } from './palette.mjs';

/* ------------------------------------------------------------------ *
 *  Line icons: 32×32 grid, drawn with a 2px round stroke.
 * ------------------------------------------------------------------ */

function gearTeeth() {
  let d = '';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const p = (r) => `${(16 + r * Math.cos(a)).toFixed(2)} ${(16 + r * Math.sin(a)).toFixed(2)}`;
    d += `M${p(7)}L${p(10.3)}`;
  }
  return d;
}

export const ICONS = {
  // Projects
  robot:
    '<rect x="6" y="10" width="20" height="15" rx="4"/><path d="M16 10V6.5"/><circle cx="16" cy="4.8" r="1.7"/>' +
    '<circle cx="12" cy="16.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="20" cy="16.5" r="1.5" fill="currentColor" stroke="none"/>' +
    '<path d="M12.5 20.5c2 1.6 5 1.6 7 0M6 15H3.5v5H6M26 15h2.5v5H26"/>',
  drone:
    '<rect x="12.5" y="12.5" width="7" height="7" rx="2"/><path d="M12.5 12.5 9.8 9.8M19.5 12.5l2.7-2.7M12.5 19.5l-2.7 2.7M19.5 19.5l2.7 2.7"/>' +
    '<circle cx="7" cy="7" r="4"/><circle cx="25" cy="7" r="4"/><circle cx="7" cy="25" r="4"/><circle cx="25" cy="25" r="4"/>',
  car:
    '<circle cx="8.5" cy="21" r="3.5"/><circle cx="23.5" cy="21" r="3.5"/>' +
    '<path d="M5 21H3.5v-3.5c0-1.4.9-2.4 2.3-2.7l5.2-1.3 3.5-4H20l4 4 3.6.9c1.4.4 2.4 1.6 2.4 3.1V21h-3M12 21h8M11 13.5h13M2 9.5h5.5M5 9.5v5"/>',
  house:
    '<path d="M4 15 16 5l12 10M7.5 12.5V27h17V12.5M13.5 27v-6.5h5V27"/>' +
    '<path d="M25.5 1.8l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="currentColor" stroke-width="1"/>',
  gear: `<circle cx="16" cy="16" r="7"/><circle cx="16" cy="16" r="2.5"/><path d="${gearTeeth()}" stroke-width="3.2"/>`,
  humanoid:
    '<rect x="11.5" y="3" width="9" height="7" rx="2.5"/><path d="M14.3 6.5h.01M17.7 6.5h.01" stroke-width="2.6"/>' +
    '<path d="M16 10v2"/><rect x="10.5" y="12" width="11" height="9" rx="2.5"/><path d="M10.5 14.5 6.5 19.5M21.5 14.5l4 5M13.5 21v7M18.5 21v7"/>',
  tennis:
    '<circle cx="16" cy="16" r="11"/><path d="M7.6 8.9c3.6 3.9 3.6 10.3 0 14.2M24.4 8.9c-3.6 3.9-3.6 10.3 0 14.2"/>',
  wave: '<path d="M5 13v6M9.5 9v14M14 5v22M18.5 11v10M23 7.5v17M27.5 13.5v5"/>',
  sprout:
    '<path d="M16 27V15M10 27h12"/><path d="M16 17c0-5-3.5-8.5-10-8.5 0 5.5 3.5 8.5 10 8.5Z"/><path d="M16 14.5c0-4.5 3.5-8 10-8 0 5.5-3.5 8-10 8Z"/>',
  pencil: '<path d="M21.5 4.5l6 6L12 26H6v-6Z"/><path d="M18 8l6 6M17 28.5c2.5-1.5 4.5 1 7-.5"/>',

  // Interface
  arrowRight: '<path d="M6 16h20M19 9l7 7-7 7"/>',
  arrowLeft: '<path d="M26 16H6M13 9l-7 7 7 7"/>',
  external: '<path d="M14 7H7v18h18v-7M19 7h6v6M25 7 14 18"/>',
  doc: '<path d="M9 4h10l6 6v18H9z"/><path d="M19 4v6h6M13 16h8M13 21h8"/>',
  close: '<path d="M9 9l14 14M23 9 9 23"/>',
};

export function icon(name, { className = 'icon', size = 24 } = {}) {
  const body = ICONS[name];
  if (!body) throw new Error(`Unknown icon "${name}"`);
  return (
    `<svg class="${className}" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" stroke="currentColor" ` +
    `stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`
  );
}

/* ------------------------------------------------------------------ *
 *  Seeded facets: the light, cubist "shards" behind every cover.
 * ------------------------------------------------------------------ */

function seededRandom(seed) {
  let h = 2166136261 >>> 0; // FNV-1a hash of the seed…
  for (const ch of seed) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return () => {
    // …feeding mulberry32
    h = (h + 0x6d2b79f5) >>> 0;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const points = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

function facets(seed, w, h) {
  const rand = seededRandom(seed);
  const at = (a, b) => a + (b - a) * rand();
  const bandX = at(0.1, 0.28) * w;
  const bandW = at(0.16, 0.26) * w;
  const skew = at(-0.14, 0.14) * w;
  const sunRight = rand() > 0.5;
  const sun = {
    cx: sunRight ? at(0.78, 0.9) * w : at(0.1, 0.22) * w,
    cy: at(0.14, 0.28) * h,
    r: at(0.14, 0.2) * h,
  };
  const shards = [
    { pts: [[bandX, 0], [bandX + bandW, 0], [bandX + bandW + skew, h], [bandX + skew, h]], fill: '#fff', op: 0.2 },
    { pts: [[w, at(0.05, 0.35) * h], [w, h], [at(0.45, 0.65) * w, h]], fill: '#fff', op: 0.16 },
    { pts: [[at(0.58, 0.74) * w, 0], [w, 0], [w, at(0.3, 0.5) * h], [at(0.72, 0.86) * w, at(0.36, 0.56) * h]], fill: INK, op: 0.07 },
    { pts: [[0, at(0.48, 0.72) * h], [at(0.18, 0.34) * w, h], [0, h]], fill: INK, op: 0.08 },
  ];
  return (
    `<circle cx="${sun.cx.toFixed(1)}" cy="${sun.cy.toFixed(1)}" r="${sun.r.toFixed(1)}" fill="#fff" fill-opacity=".3"/>` +
    shards.map((s) => `<polygon points="${points(s.pts)}" fill="${s.fill}" fill-opacity="${s.op}"/>`).join('')
  );
}

/** Project cover: pastel panel, seeded facets, big friendly icon. */
export function coverSvg({ seed, accent, iconName, className = 'cover-art' }) {
  const W = 320;
  const H = 200;
  const size = 78;
  const fill = ACCENTS[accent];
  return (
    `<svg class="${className}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
    `<rect width="${W}" height="${H}" fill="${fill}"/>${facets(seed, W, H)}` +
    `<g transform="translate(${(W - size) / 2} ${(H - size) / 2}) scale(${size / 32})">` +
    `<g class="cover-icon" fill="none" stroke="${INK}" color="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[iconName]}</g>` +
    `</g></svg>`
  );
}

/** The faceted brand mark (also the favicon). */
export function logoSvg({ className = 'logo', size = 32 } = {}) {
  return (
    `<svg class="${className}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">` +
    `<rect width="32" height="32" rx="9" fill="#323235"/>` +
    `<polygon points="16,5 27,16 16,16" fill="${ACCENTS.sun}"/>` +
    `<polygon points="27,16 16,27 16,16" fill="${ACCENTS.coral}"/>` +
    `<polygon points="16,27 5,16 16,16" fill="${ACCENTS.sky}"/>` +
    `<polygon points="5,16 16,5 16,16" fill="${ACCENTS.mint}"/>` +
    `</svg>`
  );
}
