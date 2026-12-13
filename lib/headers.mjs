// Security headers, defined once and used in three places:
//   1. the Node server (server/server.mjs)
//   2. dist/_headers, which Netlify and Cloudflare Pages read on deploy
//   3. a <meta> CSP in every page, for hosts that can't set headers (GitHub Pages)

export const FONT_CSS_ORIGIN = 'https://fonts.googleapis.com';
export const FONT_FILE_ORIGIN = 'https://fonts.gstatic.com';
export const FONTS_URL = `${FONT_CSS_ORIGIN}/css2?family=Fredoka:wght@500..700&family=Nunito:wght@400..800&display=swap`;

const DIRECTIVES = [
  ['default-src', "'self'"],
  ['script-src', "'self'"],
  ['style-src', `'self' ${FONT_CSS_ORIGIN}`],
  ['font-src', FONT_FILE_ORIGIN],
  ['img-src', "'self' data:"],
  ['connect-src', "'self'"],
  ['object-src', "'none'"],
  ['base-uri', "'none'"],
  ['form-action', "'none'"],
  ['frame-ancestors', "'none'"], // not allowed in <meta>; dropped there
];

export function contentSecurityPolicy({ meta = false } = {}) {
  return DIRECTIVES.filter(([name]) => !(meta && name === 'frame-ancestors'))
    .map(([name, value]) => `${name} ${value}`)
    .join('; ');
}

export function securityHeaders({ https = false } = {}) {
  const headers = {
    'Content-Security-Policy': contentSecurityPolicy(),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
  };
  // HSTS only means something over HTTPS; sending it on localhost is noise.
  if (https) headers['Strict-Transport-Security'] = 'max-age=31536000';
  return headers;
}

/** Fingerprinted files (name.0123456789.ext) never change, so cache them for a year. */
export const HASHED_ASSET = /^\/assets\/.+\.[0-9a-f]{10}\.[a-z0-9]+$/;
export const IMMUTABLE = 'public, max-age=31536000, immutable';

/** Netlify / Cloudflare Pages `_headers` file. */
export function headersFile() {
  const lines = ['/*'];
  for (const [k, v] of Object.entries(securityHeaders({ https: true }))) lines.push(`  ${k}: ${v}`);
  lines.push('', '/assets/*', `  Cache-Control: ${IMMUTABLE}`, '');
  return lines.join('\n');
}
