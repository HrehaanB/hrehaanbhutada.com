// The one place colors are defined. The build turns this into CSS custom
// properties, and the SVG art reads the same values, so they never drift.

export const ACCENTS = {
  sun: '#FFD166',
  coral: '#FF8C7A',
  mint: '#7EE0B5',
  sky: '#86C8FF',
  lilac: '#BBA6FF',
  pink: '#FF9DCB',
  peach: '#FFB67D',
};

// Deeper, more saturated tones used only for the cubist art.
export const BOLD = {
  cobalt: '#4C6FFF',
  sun: '#FFC53D',
  coral: '#FF6B5B',
  teal: '#1FBFA8',
  violet: '#8D6BFF',
  pink: '#FF6FAE',
  cream: '#F6EBD9',
};

export const INK = '#18181A';

/** CSS generated from the palette: tokens plus [data-accent] hooks. */
export function paletteCss() {
  const tokens = Object.entries(ACCENTS)
    .map(([name, hex]) => `  --${name}: ${hex};`)
    .join('\n');
  const hooks = Object.keys(ACCENTS)
    .map((name) => `[data-accent="${name}"] { --accent: var(--${name}); }`)
    .join('\n');
  return `:root {\n${tokens}\n  --ink: ${INK};\n}\n${hooks}\n`;
}
