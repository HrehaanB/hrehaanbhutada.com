// All illustration on the site is generated here as inline SVG: line icons,
// the faceted "cubist" covers, and the guitar composition in "Who I am".
// Nothing is random at runtime: covers are seeded by the project slug, so a
// card always looks the same from build to build.

import { ACCENTS, BOLD, INK } from './palette.mjs';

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

  // Who I am
  guitar:
    '<g transform="rotate(40 16 16)"><path d="M16 10.5a4.5 4.5 0 0 0-3.82 6.88A6 6 0 1 0 19.82 17.38 4.5 4.5 0 0 0 16 10.5Z"/>' +
    '<path d="M16 10.5V2.5M14 25h4"/><circle cx="16" cy="19" r="1.6"/></g>',
  belt:
    '<rect x="2.5" y="10.5" width="27" height="6.5" rx="2"/><path d="M13.6 18.2 10.2 28l3.4.9 2.4-8.6M18.4 18.2l3.4 9.8-3.4.9-2.4-8.6"/>' +
    '<rect x="12" y="8.5" width="8" height="10.5" rx="2.5" fill="currentColor"/>',
  drum:
    '<ellipse cx="16" cy="14" rx="10" ry="3.5"/><path d="M6 14v8c0 1.9 4.5 3.5 10 3.5s10-1.6 10-3.5v-8M6 18l5 6.5M26 18l-5 6.5M16 17.5v8M10 3l5 7M22 3l-5 7"/>',
  cupcake: '<path d="M8.5 17h15l-2 10h-11z"/><path d="M7.5 17c0-5 3.8-8 8.5-8s8.5 3 8.5 8M13 17l.8 10M19 17l-.8 10"/><circle cx="16" cy="5.8" r="1.8"/>',
  globe: '<circle cx="16" cy="16" r="11"/><ellipse cx="16" cy="16" rx="4.8" ry="11"/><path d="M5 16h22M7 10.5h18M7 21.5h18"/>',
  heart: '<path d="M16 26.5C6.5 20 4.5 15 6.6 11.2 8.6 7.6 13.4 7.5 16 11.4c2.6-3.9 7.4-3.8 9.4-.2 2.1 3.8.1 8.8-9.4 15.3Z"/>',

  // Interface
  arrowRight: '<path d="M6 16h20M19 9l7 7-7 7"/>',
  arrowLeft: '<path d="M26 16H6M13 9l-7 7 7 7"/>',
  external: '<path d="M14 7H7v18h18v-7M19 7h6v6M25 7 14 18"/>',
  mail: '<rect x="4" y="7" width="24" height="18" rx="3"/><path d="m5 9 11 8 11-8"/>',
  copy: '<rect x="11" y="11" width="15" height="15" rx="3"/><path d="M7 21V9a2 2 0 0 1 2-2h12"/>',
  doc: '<path d="M9 4h10l6 6v18H9z"/><path d="M19 4v6h6M13 16h8M13 21h8"/>',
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

/** Facets only, for laying over a colored "Who I am" tile. */
export function tileFacetsSvg(seed) {
  return (
    `<svg class="tile-facets" viewBox="0 0 300 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">` +
    `${facets(seed, 300, 220)}</svg>`
  );
}

/** The faceted brand mark (also the favicon). */
export function logoSvg({ className = 'logo', size = 32 } = {}) {
  return (
    `<svg class="${className}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">` +
    `<rect width="32" height="32" rx="9" fill="#262A38"/>` +
    `<polygon points="16,5 27,16 16,16" fill="${ACCENTS.sun}"/>` +
    `<polygon points="27,16 16,27 16,16" fill="${ACCENTS.coral}"/>` +
    `<polygon points="16,27 5,16 16,16" fill="${ACCENTS.sky}"/>` +
    `<polygon points="5,16 16,5 16,16" fill="${ACCENTS.mint}"/>` +
    `</svg>`
  );
}

/**
 * A cubist guitar: the subject Picasso and Braque kept returning to.
 * Overlapping color planes, a body split down the middle and shifted
 * (two viewpoints at once), and a sun for the transcendentalists.
 */
export function cubistGuitarSvg() {
  const B = BOLD;
  const leftBody = 'M200 135A55 55 0 0 0 159.3 227A75 75 0 0 0 200 365Z';
  const rightBody = 'M200 135A55 55 0 0 1 240.7 227A75 75 0 0 1 200 365Z';
  const frets = [62, 84, 106, 128, 150].map((y) => `<path d="M189 ${y}h22"/>`).join('');
  const strings = [194, 198, 202, 206].map((x) => `<path d="M${x} 22V328"/>`).join('');
  return `<svg class="guitar-art" viewBox="0 0 400 400" role="img" aria-labelledby="guitar-title">
  <title id="guitar-title">A cubist-style guitar made of overlapping colored shapes</title>
  <polygon points="34,70 232,26 262,214 66,252" fill="${B.cobalt}"/>
  <polygon points="236,30 382,44 360,168" fill="${B.teal}"/>
  <circle cx="320" cy="88" r="44" fill="${B.sun}"/>
  <polygon points="190,92 372,138 344,362 166,300" fill="${B.violet}"/>
  <polygon points="22,250 196,206 236,388 34,378" fill="${B.coral}"/>
  <polygon points="120,300 262,252 300,392" fill="${B.pink}" fill-opacity=".9"/>
  <g stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".55" fill="none">
    <path d="M30 186L382 118"/><path d="M96 396L176 20"/>
  </g>
  <g transform="rotate(-16 200 220)">
    <path d="${leftBody}" fill="${B.cream}"/>
    <path d="${rightBody}" fill="${B.sun}" transform="translate(10 14)"/>
    <path d="${leftBody}" fill="none" stroke="${INK}" stroke-width="3" transform="translate(-9 -7)"/>
    <circle cx="200" cy="250" r="24" fill="${INK}"/>
    <path d="M200 226A24 24 0 0 1 200 274Z" fill="${B.cobalt}" transform="translate(7 5)"/>
    <rect x="189" y="40" width="22" height="122" rx="3" fill="#5B3A29"/>
    <g stroke="${B.cream}" stroke-opacity=".55" stroke-width="2">${frets}</g>
    <polygon points="184,12 216,12 212,42 188,42" fill="${INK}"/>
    <g fill="${B.cream}"><circle cx="180" cy="20" r="4"/><circle cx="180" cy="33" r="4"/><circle cx="220" cy="20" r="4"/><circle cx="220" cy="33" r="4"/></g>
    <rect x="176" y="322" width="48" height="10" rx="3" fill="${INK}"/>
    <g stroke="${B.cream}" stroke-opacity=".9" stroke-width="1.4">${strings}</g>
  </g>
</svg>`;
}
