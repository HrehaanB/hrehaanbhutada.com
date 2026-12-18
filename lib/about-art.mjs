// Illustrations for the "Who I am" collage, drawn in the same cubist language as
// the project covers: flat color planes, a bright backdrop shard behind each
// object, and an offset second outline (two viewpoints at once).
//
// Each piece is an SVG <symbol> on a 200 × 200 grid. The page defines every
// symbol once and shows it twice with <use>: small in the collage, large in
// the pop-up that opens when you tap it.

import { ACCENTS, BOLD, INK } from './palette.mjs';
import { TRAVEL_STOPS, TRAVEL_VIEWBOX } from './travel-data.mjs';

const B = BOLD;
const RED = '#ff4f45';
const C = {
  cream: '#FFF6DD',
  custard: '#F7D98C',
  crust: '#C27C3E',
  crustLight: '#D99A55',
  berry: '#D92B57',
  leaf: '#35B86B',
  bread: '#EDB766',
  breadLight: '#F8D79C',
  breadDark: '#C68A44',
  lettuce: '#3FBF6A',
  lettuceDark: '#2C9F55',
  tomato: '#FF5A4E',
  cheese: '#FFC53D',
  wood: '#E8B46A',
  woodTip: '#FFF1CC',
  shadow: '#2B2B33',
};

const n = (v) => Number(v.toFixed(1));
const pts = (list) => list.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');
const poly = (list, attrs) => `<polygon points="${pts(list)}" ${attrs}/>`;
const line = (list, attrs) => `<polyline points="${pts(list)}" fill="none" ${attrs}/>`;

/** A many-sided "circle": cubists never drew a perfectly round one. */
function ngon(cx, cy, rx, ry, sides, from = 0, to = Math.PI * 2) {
  const out = [];
  const closed = to - from >= Math.PI * 2 - 1e-9;
  const count = closed ? sides : sides + 1;
  for (let i = 0; i < count; i++) {
    const a = from + ((to - from) * i) / sides;
    out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
}

/** A straight strip from p0 to p1 (belt tails, drumsticks). */
function strip([x0, y0], [x1, y1], w0, w1 = w0) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const [nx, ny] = [-(y1 - y0) / len, (x1 - x0) / len];
  return [
    [x0 + (nx * w0) / 2, y0 + (ny * w0) / 2],
    [x1 + (nx * w1) / 2, y1 + (ny * w1) / 2],
    [x1 - (nx * w1) / 2, y1 - (ny * w1) / 2],
    [x0 - (nx * w0) / 2, y0 - (ny * w0) / 2],
  ];
}
/** Keep the part of a polygon on the left of the line a → b (Sutherland–Hodgman). */
function halfPlane(list, [ax, ay], [bx, by], keepLeft = true) {
  const side = ([x, y]) => ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) * (keepLeft ? 1 : -1) >= 0;
  const cross = ([x0, y0], [x1, y1]) => {
    const d0 = (bx - ax) * (y0 - ay) - (by - ay) * (x0 - ax);
    const d1 = (bx - ax) * (y1 - ay) - (by - ay) * (x1 - ax);
    const t = d0 / (d0 - d1);
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  };
  const out = [];
  list.forEach((cur, i) => {
    const prev = list[(i + list.length - 1) % list.length];
    if (side(cur)) {
      if (!side(prev)) out.push(cross(prev, cur));
      out.push(cur);
    } else if (side(prev)) out.push(cross(prev, cur));
  });
  return out;
}
const scaleAbout = (list, [cx, cy], k) => list.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
const lerp = ([x0, y0], [x1, y1], t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
const shift = (list, dx, dy) => list.map(([x, y]) => [x + dx, y + dy]);

/** The cubist "second viewpoint": the same silhouette, outlined and offset. */
const echo = (list, dx, dy, color = INK, opacity = 0.5) =>
  poly(shift(list, dx, dy), `fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-opacity="${opacity}"`);

/* ------------------------------------------------------------------ *
 *  The six pieces
 * ------------------------------------------------------------------ */

function cheesecake() {
  const tip = [28, 116];
  const backLeft = [116, 66];
  const backMid = [150, 72];
  const backRight = [178, 92];
  const top = [tip, backLeft, backMid, backRight];
  const front = [tip, backRight, [178, 136], [28, 150]];
  const silhouette = [tip, backLeft, backMid, backRight, [186, 97], [186, 139], [178, 136], [28, 150]];
  const plate = ngon(102, 152, 90, 24, 12);
  return [
    poly([[16, 34], [150, 8], [194, 116], [64, 190], [6, 128]], `fill="${B.pink}"`),
    poly([[150, 8], [198, 24], [194, 116]], 'fill="#fff" fill-opacity=".2"'),
    poly(plate, `fill="${B.cream}"`),
    poly(ngon(104, 150, 70, 16, 12), 'fill="#E6D8C0"'),
    echo(silhouette, -8, -7),
    poly([backRight, [186, 97], [186, 139], [178, 136]], `fill="${C.crustLight}"`),
    poly(front, `fill="${C.custard}"`),
    poly([tip, [90, 106.1], [90, 144.2], [28, 150]], `fill="${C.cream}"`),
    poly([[28, 140], [178, 126], [178, 136], [28, 150]], `fill="${C.crust}"`),
    poly(top, `fill="${C.cream}"`),
    poly([[70, 92], backLeft, backMid, backRight, [168, 93], [156, 96], [142, 94], [128, 98], [114, 95], [100, 100], [86, 96]], `fill="${C.berry}"`),
    poly([[124, 100.6], [133, 99.2], [132, 116], [128, 120], [125, 113]], `fill="${C.berry}"`),
    poly([[150, 96.6], [158, 95.4], [157, 107], [153, 110]], `fill="${C.berry}"`),
    poly([[110, 74], [130, 71], [121, 90]], `fill="${RED}"`),
    poly([[114, 72], [126, 70], [120, 63]], `fill="${C.leaf}"`),
    poly([[141, 80], [159, 81], [150, 96]], `fill="${RED}"`),
    poly([[145, 79], [155, 79], [151, 72]], `fill="${C.leaf}"`),
    `<g fill="${C.custard}"><circle cx="52" cy="144" r="1.6"/><circle cx="84" cy="141" r="1.6"/><circle cx="116" cy="137" r="1.6"/><circle cx="150" cy="133" r="1.6"/></g>`,
  ].join('');
}

function sandwich() {
  // A slice of bread cut corner to corner; the lower half slides away to show
  // the filling, the way a cubist shows two moments at once.
  const slice = [[40, 160], [38, 96], [30, 76], [38, 56], [58, 44], [82, 46], [100, 56], [118, 46], [142, 44], [162, 56], [170, 76], [162, 96], [160, 160]];
  const centre = [100, 104];
  const crumb = scaleAbout(slice, centre, 0.84);
  // Lettuce frill: the slice outline, subdivided and pushed in and out.
  const frill = [];
  slice.forEach((p, i) => {
    const q = slice[(i + 1) % slice.length];
    const steps = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 9));
    for (let k = 0; k < steps; k++) frill.push(scaleAbout([lerp(p, q, k / steps)], centre, frill.length % 2 ? 1.1 : 1.03)[0]);
  });
  const a = [178, 50];
  const b = [22, 170];
  const gap = [15, 17];
  const halves = (list) => [halfPlane(list, a, b, true), shift(halfPlane(list, a, b, false), ...gap)];
  // Where the cut enters and leaves the slice; the filling fills the gap the
  // sliding half leaves behind, poking out a little at each end.
  const hits = [];
  slice.forEach((p, i) => {
    const q = slice[(i + 1) % slice.length];
    const den = (q[0] - p[0]) * (b[1] - a[1]) - (q[1] - p[1]) * (b[0] - a[0]);
    if (!den) return;
    const u = ((a[0] - p[0]) * (b[1] - a[1]) - (a[1] - p[1]) * (b[0] - a[0])) / den;
    const t = ((a[0] - p[0]) * (q[1] - p[1]) - (a[1] - p[1]) * (q[0] - p[0])) / den;
    if (u >= 0 && u <= 1) hits.push(t);
  });
  const t0 = Math.min(...hits) - 0.03;
  const t1 = Math.max(...hits) + 0.03;
  const layer = (f0, f1, color) => {
    const at = (t, f) => [a[0] + (b[0] - a[0]) * t + gap[0] * f, a[1] + (b[1] - a[1]) * t + gap[1] * f];
    return poly([at(t0, f0), at(t1, f0), at(t1, f1), at(t0, f1)], `fill="${color}"`);
  };
  const [frillTop, frillBottom] = halves(frill);
  const [crustTop, crustBottom] = halves(slice);
  const [crumbTop, crumbBottom] = halves(crumb);
  const heart = [[100, 40], [82, 23], [84, 12], [93, 7], [100, 13], [107, 7], [116, 12], [118, 23]];
  return [
    poly([[12, 60], [118, 4], [196, 66], [184, 190], [28, 196]], `fill="${B.teal}"`),
    poly([[118, 4], [196, 66], [150, 36]], 'fill="#fff" fill-opacity=".18"'),
    echo(slice, -9, -7),
    layer(-0.2, 0.42, C.lettuce),
    layer(0.4, 0.72, C.tomato),
    layer(0.7, 1.15, C.cheese),
    poly(frillTop, `fill="${C.lettuce}"`),
    poly(frillBottom, `fill="${C.lettuceDark}"`),
    poly(crustTop, `fill="${C.breadDark}"`),
    poly(crumbTop, `fill="${C.breadLight}"`),
    poly(crustBottom, `fill="${C.breadDark}"`),
    poly(crumbBottom, `fill="${C.bread}"`),
    poly(heart, `fill="${RED}"`),
    poly([[100, 13], [107, 7], [116, 12], [118, 23], [100, 40]], 'fill="#D93A3F"'),
  ].join('');
}

function belt(lastName) {
  const leftTail = [[94, 80], [62, 178]];
  const rightTail = [[106, 80], [144, 174]];
  const bar = (t0, t1) => strip(lerp(...leftTail, t0), lerp(...leftTail, t1), 23);
  const [mx, my] = lerp(...rightTail, 0.56);
  const angle = (Math.atan2(rightTail[1][1] - rightTail[0][1], rightTail[1][0] - rightTail[0][0]) * 180) / Math.PI;
  const name = lastName.toUpperCase();
  const fontSize = Math.min(13, 86 / name.length / 0.72);
  return [
    poly([[8, 24], [168, 6], [196, 148], [84, 196], [4, 144]], `fill="${B.coral}"`),
    poly([[168, 6], [196, 148], [148, 70]], 'fill="#fff" fill-opacity=".16"'),
    poly([[4, 144], [84, 196], [10, 196]], `fill="${B.sun}"`),
    echo([[10, 60], [88, 56], [112, 56], [190, 62], [188, 88], [112, 80], [144, 174], [124, 182], [100, 96], [72, 182], [52, 174], [88, 82], [12, 86]], -7, -6, B.cream, 0.55),
    poly(strip(...leftTail, 23), `fill="${INK}"`),
    poly(strip(...rightTail, 23), `fill="${C.shadow}"`),
    poly(bar(0.72, 0.79), `fill="${B.sun}"`),
    poly(bar(0.84, 0.91), `fill="${B.sun}"`),
    `<text transform="translate(${n(mx)} ${n(my)}) rotate(${n(angle)})" text-anchor="middle" dominant-baseline="central" ` +
      `font-family="Fredoka, ui-rounded, system-ui, sans-serif" font-weight="600" font-size="${n(fontSize)}" letter-spacing="1.2" fill="${B.sun}">${name}</text>`,
    poly([[10, 60], [88, 56], [88, 80], [12, 86]], `fill="${INK}"`),
    poly([[112, 56], [190, 62], [188, 88], [112, 80]], `fill="${C.shadow}"`),
    poly([[10, 60], [88, 56], [88, 60], [10, 64]], 'fill="#fff" fill-opacity=".14"'),
    poly([[80, 46], [120, 44], [124, 86], [78, 88]], `fill="${INK}"`),
    poly([[80, 46], [120, 44], [100, 66]], 'fill="#fff" fill-opacity=".1"'),
    line([[84, 84], [118, 48]], 'stroke="#fff" stroke-opacity=".22" stroke-width="2"'),
  ].join('');
}

function drum() {
  const top = (cy) => ngon(100, cy, 68, 20, 12, 0, Math.PI).reverse(); // front arc, left → right
  const bottom = (cy) => ngon(100, cy, 68, 20, 12, 0, Math.PI); // front arc, right → left
  const shell = [...top(98), ...bottom(150)];
  const rightHalf = [...top(98).filter(([x]) => x >= 99.9), ...bottom(150).filter(([x]) => x >= 99.9)];
  const silhouette = [...ngon(100, 98, 68, 20, 12, Math.PI, Math.PI * 2), ...bottom(150)];
  const lugs = [44, 70, 100, 130, 156]
    .map((x) => {
      const dy = 20 * Math.sqrt(Math.max(0, 1 - ((x - 100) / 68) ** 2));
      return `<path d="M${x} ${n(106 + dy)}V${n(142 + dy)}"/>`;
    })
    .join('');
  return [
    poly([[6, 44], [132, 6], [196, 62], [182, 192], [18, 182]], `fill="${B.cobalt}"`),
    poly([[132, 6], [196, 62], [170, 20]], 'fill="#fff" fill-opacity=".18"'),
    poly([[18, 182], [96, 168], [70, 196]], `fill="${ACCENTS.sky}"`),
    echo(silhouette, -8, -6),
    poly(shell, `fill="${B.coral}"`),
    poly(shift(rightHalf, 5, 4), 'fill="#E4594C"'),
    `<g stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-opacity=".7">${lugs}</g>`,
    line(top(98), `stroke="${B.cream}" stroke-width="7" stroke-linejoin="round"`),
    line(bottom(150), `stroke="${B.cream}" stroke-width="7" stroke-linejoin="round"`),
    poly(ngon(100, 98, 68, 20, 12), `fill="${B.cream}"`),
    poly([...ngon(100, 98, 68, 20, 12, Math.PI / 2, Math.PI * 1.5)], 'fill="#fff"'),
    poly(strip([58, 22], [118, 90], 8, 5), `fill="${C.wood}"`),
    poly(strip([152, 16], [94, 88], 8, 5), `fill="${C.wood}"`),
    `<g fill="${C.woodTip}"><circle cx="118" cy="90" r="4.2"/><circle cx="94" cy="88" r="4.2"/></g>`,
  ].join('');
}

function meditation() {
  const sun = ngon(100, 92, 72, 72, 16);
  const figure = [
    poly(ngon(100, 44, 15, 16, 8), ''),
    poly([[93, 58], [107, 58], [109, 72], [91, 72]], ''),
    poly([[68, 74], [132, 74], [138, 82], [126, 126], [118, 144], [82, 144], [74, 126], [62, 82]], ''),
    poly([[66, 76], [56, 86], [46, 124], [40, 146], [54, 150], [62, 126], [74, 96]], ''),
    poly([[134, 76], [144, 86], [154, 124], [160, 146], [146, 150], [138, 126], [126, 96]], ''),
    poly([[22, 164], [42, 142], [80, 140], [100, 150], [120, 140], [158, 142], [178, 164], [160, 176], [120, 170], [100, 164], [80, 170], [40, 176]], ''),
  ].join('');
  return [
    poly([[8, 118], [64, 30], [194, 18], [192, 172], [26, 196]], `fill="${B.violet}"`),
    poly(sun, `fill="${B.sun}"`),
    poly([[100, 92], ...ngon(100, 92, 72, 72, 16, -Math.PI / 2, -Math.PI / 8)], 'fill="#FFE08A"'),
    poly([[100, 92], ...ngon(100, 92, 72, 72, 16, Math.PI * 0.62, Math.PI)], `fill="${B.coral}" fill-opacity=".55"`),
    poly([[30, 164], [170, 164], [180, 186], [20, 186]], `fill="${B.teal}"`),
    poly([[100, 164], [170, 164], [180, 186], [100, 186]], 'fill="#17A893"'),
    `<g fill="${INK}">${figure}</g>`,
    poly([[100, 74], [132, 74], [138, 82], [126, 126], [118, 144], [100, 144]], `fill="${C.shadow}"`),
    poly([[100, 150], [120, 140], [158, 142], [178, 164], [160, 176], [120, 170], [100, 164]], `fill="${C.shadow}"`),
    `<g fill="${B.cream}" fill-opacity=".9"><circle cx="47" cy="148" r="5"/><circle cx="153" cy="148" r="5"/></g>`,
  ].join('');
}

function guitar() {
  const leftBody = 'M200 135A55 55 0 0 0 159.3 227A75 75 0 0 0 200 365Z';
  const rightBody = 'M200 135A55 55 0 0 1 240.7 227A75 75 0 0 1 200 365Z';
  const frets = [62, 84, 106, 128, 150].map((y) => `<path d="M189 ${y}h22"/>`).join('');
  const strings = [194, 198, 202, 206].map((x) => `<path d="M${x} 22V328"/>`).join('');
  return [
    poly([[14, 40], [140, 6], [196, 92], [172, 196], [10, 176]], `fill="${B.violet}"`),
    poly([[140, 6], [198, 8], [196, 92]], `fill="${B.teal}"`),
    `<circle cx="164" cy="38" r="22" fill="${B.sun}"/>`,
    poly([[10, 176], [90, 140], [70, 198]], `fill="${B.pink}" fill-opacity=".9"`),
    `<g transform="scale(.5) rotate(-16 200 220)">`,
    `<path d="${leftBody}" fill="${B.cream}"/>`,
    `<path d="${rightBody}" fill="${B.sun}" transform="translate(10 14)"/>`,
    `<path d="${leftBody}" fill="none" stroke="${INK}" stroke-width="4" stroke-opacity=".6" transform="translate(-12 -9)"/>`,
    `<circle cx="200" cy="250" r="24" fill="${INK}"/>`,
    `<path d="M200 226A24 24 0 0 1 200 274Z" fill="${B.cobalt}" transform="translate(7 5)"/>`,
    `<rect x="189" y="40" width="22" height="122" rx="3" fill="#5B3A29"/>`,
    `<g stroke="${B.cream}" stroke-opacity=".55" stroke-width="2">${frets}</g>`,
    `<polygon points="184,12 216,12 212,42 188,42" fill="${INK}"/>`,
    `<g fill="${B.cream}"><circle cx="180" cy="20" r="4"/><circle cx="180" cy="33" r="4"/><circle cx="220" cy="20" r="4"/><circle cx="220" cy="33" r="4"/></g>`,
    `<rect x="176" y="322" width="48" height="10" rx="3" fill="${INK}"/>`,
    `<g stroke="${B.cream}" stroke-opacity=".9" stroke-width="1.6">${strings}</g>`,
    `</g>`,
  ].join('');
}

/** Each piece and the color its pop-up uses. */
export const ABOUT_ART = {
  cheesecake: { draw: cheesecake, accent: 'pink' },
  sandwich: { draw: sandwich, accent: 'mint' },
  belt: { draw: belt, accent: 'coral' },
  drum: { draw: drum, accent: 'sky' },
  meditation: { draw: meditation, accent: 'sun' },
  guitar: { draw: guitar, accent: 'lilac' },
};

/* ------------------------------------------------------------------ *
 *  Travel map: Switzerland → South Africa → United States
 * ------------------------------------------------------------------ */

const LAND = '#3C3C43';

function travelMap() {
  const maps = TRAVEL_STOPS.map(
    ({ land, shape }) =>
      `<path d="${land}" fill="none" stroke="${B.cream}" stroke-width="4.4" stroke-linejoin="round"/>` +
      `<path d="${land}" fill="${LAND}" stroke="${LAND}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="${shape}" fill="${RED}" fill-rule="evenodd"/>`,
  ).join('');
  // Dashed "flight paths" that bow upward between the stops.
  const legs = TRAVEL_STOPS.slice(1).map(({ at: [x1, y1] }, i) => {
    const [x0, y0] = TRAVEL_STOPS[i].at;
    const [cx, cy] = [(x0 + x1) / 2, Math.min(y0, y1) - 92];
    const [dx, dy] = [x1 - cx, y1 - cy];
    const len = Math.hypot(dx, dy);
    const [ux, uy] = [dx / len, dy / len];
    const back = [x1 - ux * 14, y1 - uy * 14];
    const head = [
      [x1 - ux * 13 + -uy * 6, y1 - uy * 13 + ux * 6],
      [x1 - ux * 2, y1 - uy * 2],
      [x1 - ux * 13 + uy * 6, y1 - uy * 13 - ux * 6],
    ];
    return (
      `<path d="M${n(x0)} ${n(y0)}Q${n(cx)} ${n(cy)} ${n(back[0])} ${n(back[1])}" fill="none" stroke="${B.cream}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9"/>` +
      line(head, `stroke="${B.cream}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`)
    );
  });
  const pins = TRAVEL_STOPS.map(
    ({ at: [x, y] }) => `<circle cx="${n(x)}" cy="${n(y)}" r="9" fill="none" stroke="#fff" stroke-width="3"/>`,
  ).join('');
  return maps + legs.join('') + pins;
}

/* ------------------------------------------------------------------ *
 *  Page pieces
 * ------------------------------------------------------------------ */

/** Hidden sprite holding every symbol once. */
export function aboutSprite({ lastName }) {
  const symbols = Object.entries(ABOUT_ART)
    .map(([key, { draw }]) => `<symbol id="art-${key}" viewBox="0 0 200 200">${draw(lastName)}</symbol>`)
    .join('');
  const [w, h] = TRAVEL_VIEWBOX;
  return (
    `<svg class="art-sprite" aria-hidden="true" focusable="false">${symbols}` +
    `<symbol id="art-travel" viewBox="0 0 ${w} ${h}">${travelMap()}</symbol></svg>`
  );
}

/** Show a symbol from the sprite. */
export function useArt(key, className) {
  const [w, h] = key === 'travel' ? TRAVEL_VIEWBOX : [200, 200];
  return `<svg class="${className}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><use href="#art-${key}"/></svg>`;
}

/**
 * The shared background of the collage (900 × 840: a 3 × 2 grid of 300-unit
 * cells, then a 240-unit map strip). Shards cross cell borders so the six
 * pieces read as one painting.
 */
export function collageBackdropSvg() {
  const plane = (list, color) => poly(list, `fill="${color}"`);
  return (
    `<svg class="collage-bg" viewBox="0 0 900 840" preserveAspectRatio="none" aria-hidden="true" focusable="false">` +
    plane([[188, 34], [380, 66], [300, 186]], '#3A2F66') +
    plane([[40, 232], [262, 270], [214, 380], [18, 344]], '#4D2A3F') +
    plane([[330, 244], [570, 230], [512, 336]], '#1E4A45') +
    plane([[630, 254], [886, 230], [866, 360], [700, 330]], '#5A2440') +
    plane([[208, 464], [372, 420], [346, 560], [236, 590]], '#283466') +
    plane([[552, 430], [706, 396], [690, 560], [578, 520]], '#3A2F66') +
    plane([[0, 470], [118, 586], [0, 630]], '#1E4A45') +
    plane([[720, 520], [900, 474], [900, 630]], '#283466') +
    `<g stroke="${B.cream}" stroke-opacity=".08" stroke-width="2" fill="none">` +
    `<path d="M0 176L900 64"/><path d="M118 840L392 0"/><path d="M520 0L900 640"/><path d="M0 600L900 572"/></g>` +
    `</svg>`
  );
}
