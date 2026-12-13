#!/usr/bin/env node
// A small, dependency-free static file server for dist/.
//
// What it does for you:
//   • Security headers on every response (CSP, nosniff, frame blocking, …)
//   • Path-traversal, dotfile and symlink-escape protection
//   • GET/HEAD only; everything else gets 405
//   • ETags + 304s; fingerprinted assets cached for a year, HTML always revalidated
//   • Brotli/gzip for text, compressed once and kept in memory
//   • Friendly 404 page, request timeouts, graceful shutdown
//
// Config (environment variables):
//   PORT        default 4321
//   HOST        default 127.0.0.1 (use 0.0.0.0 inside a container)
//   NODE_ENV    "production" adds HSTS (only do this behind HTTPS)

import http from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { readFile, realpath, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import zlib from 'node:zlib';

import { securityHeaders, HASHED_ASSET, IMMUTABLE } from '../lib/headers.mjs';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.mjs', '.json', '.xml', '.txt', '.svg', '.webmanifest']);
const MAX_BUFFERED = 2 * 1024 * 1024; // files bigger than this are streamed, uncompressed
const NOT_SERVED = new Set(['_headers']); // host config, not content

const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);

function pickEncoding(header = '') {
  const accepted = new Map(
    header
      .split(',')
      .map((part) => part.trim().split(';'))
      .filter(([name]) => name)
      .map(([name, ...params]) => {
        const q = params.find((p) => p.trim().startsWith('q='));
        return [name.trim().toLowerCase(), q ? Number(q.trim().slice(2)) : 1];
      }),
  );
  if ((accepted.get('br') ?? 0) > 0) return 'br';
  if ((accepted.get('gzip') ?? 0) > 0) return 'gzip';
  return null;
}

function etagMatches(ifNoneMatch, etag) {
  if (!ifNoneMatch) return false;
  if (ifNoneMatch.trim() === '*') return true;
  return ifNoneMatch.split(',').some((tag) => tag.trim().replace(/^W\//, '') === etag);
}

export function createServer({ root = DEFAULT_ROOT, https = false, log = defaultLog } = {}) {
  const baseHeaders = securityHeaders({ https });
  const cache = new Map(); // abs path -> { key, body, etag, br, gzip }
  let rootReal = null;

  async function resolveRoot() {
    rootReal ??= await realpath(root);
    return rootReal;
  }

  function send(res, status, body, headers = {}) {
    const buf = Buffer.from(body);
    res.writeHead(status, {
      ...baseHeaders,
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Length': buf.length,
      'Cache-Control': 'no-store',
      ...headers,
    });
    res.end(res.req.method === 'HEAD' ? undefined : buf);
  }

  async function loadEntry(file, info) {
    const key = `${info.size}:${info.mtimeMs}`;
    const hit = cache.get(file);
    if (hit?.key === key) return hit;
    const body = await readFile(file);
    const entry = { key, body, etag: `"${createHash('sha1').update(body).digest('base64url').slice(0, 22)}"` };
    cache.set(file, entry);
    return entry;
  }

  async function serveFile(req, res, file, info, { status = 200, cacheControl } = {}) {
    const ext = path.extname(file).toLowerCase();
    const headers = {
      ...baseHeaders,
      'Content-Type': MIME[ext] ?? 'application/octet-stream',
      'Cache-Control': cacheControl,
    };

    // Big binary files: stream them, no compression.
    if (info.size > MAX_BUFFERED) {
      headers['Content-Length'] = info.size;
      headers['Last-Modified'] = info.mtime.toUTCString();
      res.writeHead(status, headers);
      if (req.method === 'HEAD') return res.end();
      createReadStream(file)
        .on('error', () => res.destroy())
        .pipe(res);
      return;
    }

    const entry = await loadEntry(file, info);
    let body = entry.body;
    let etag = entry.etag;

    if (COMPRESSIBLE.has(ext) && body.length > 1024) {
      headers.Vary = 'Accept-Encoding';
      const encoding = pickEncoding(req.headers['accept-encoding']);
      if (encoding) {
        entry[encoding] ??=
          encoding === 'br'
            ? await brotli(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 10 } })
            : await gzip(body, { level: 9 });
        body = entry[encoding];
        headers['Content-Encoding'] = encoding;
        etag = `${etag.slice(0, -1)}-${encoding}"`;
      }
    }
    headers.ETag = etag;

    if (status === 200 && etagMatches(req.headers['if-none-match'], etag)) {
      delete headers['Content-Type'];
      res.writeHead(304, headers);
      return res.end();
    }

    headers['Content-Length'] = body.length;
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  }

  async function notFound(req, res) {
    const base = await resolveRoot();
    const page = path.join(base, '404.html');
    try {
      const info = await stat(page);
      return serveFile(req, res, page, info, { status: 404, cacheControl: 'no-cache' });
    } catch {
      return send(res, 404, 'Not found');
    }
  }

  async function handle(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return send(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
    }

    let url;
    let pathname;
    try {
      url = new URL(req.url, 'http://localhost');
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return send(res, 400, 'Bad request');
    }
    if (pathname.includes('\0') || pathname.includes('\\')) return send(res, 400, 'Bad request');

    // No "..", no dotfiles (.env, .git), no host config files.
    const segments = pathname.split('/').filter(Boolean);
    if (segments.some((s) => s.startsWith('.')) || NOT_SERVED.has(segments.at(-1))) {
      return notFound(req, res);
    }

    const base = await resolveRoot();
    let file = path.join(base, ...segments);
    if (file !== base && !file.startsWith(base + path.sep)) return notFound(req, res);

    let info;
    try {
      info = await stat(file);
      if (info.isDirectory()) {
        if (!url.pathname.endsWith('/')) {
          // /projects/boombot -> /projects/boombot/ so relative links resolve correctly.
          // Built from the cleaned segments, so "//evil.example" can never become the target.
          const location = `/${segments.map(encodeURIComponent).join('/')}/${url.search}`;
          return send(res, 301, 'Moved permanently', { Location: location, 'Cache-Control': 'public, max-age=3600' });
        }
        file = path.join(file, 'index.html');
        info = await stat(file);
      }
      // Symlinks must not lead outside the site folder.
      const real = await realpath(file);
      if (!real.startsWith(base + path.sep)) return notFound(req, res);
    } catch (err) {
      if (err.code === 'ENOENT' || err.code === 'ENOTDIR') return notFound(req, res);
      throw err;
    }
    if (!info.isFile()) return notFound(req, res);

    const cacheControl = HASHED_ASSET.test(url.pathname) ? IMMUTABLE : 'no-cache';
    return serveFile(req, res, file, info, { cacheControl });
  }

  const server = http.createServer(async (req, res) => {
    const started = process.hrtime.bigint();
    res.on('finish', () => log(req, res, started));
    try {
      await handle(req, res);
    } catch (err) {
      console.error(err);
      if (!res.headersSent) send(res, 500, 'Something went wrong');
      else res.destroy();
    }
  });

  // Don't let slow or idle clients hold connections open.
  server.headersTimeout = 10_000;
  server.requestTimeout = 15_000;
  server.keepAliveTimeout = 5_000;
  return server;
}

function defaultLog(req, res, started) {
  const ms = Number(process.hrtime.bigint() - started) / 1e6;
  // Path only: no query strings, IPs or user agents in the logs.
  const pathOnly = (req.url ?? '').split('?')[0];
  console.log(`${req.method} ${pathOnly} ${res.statusCode} ${ms.toFixed(1)}ms`);
}

export function start({
  root = DEFAULT_ROOT,
  port = process.env.PORT ?? 4321,
  host = process.env.HOST ?? '127.0.0.1',
  https = process.env.NODE_ENV === 'production',
} = {}) {
  const portNumber = Number(port);
  if (!Number.isInteger(portNumber) || portNumber < 0 || portNumber > 65535) {
    throw new Error(`PORT must be a whole number between 0 and 65535 (got "${port}")`);
  }
  if (!existsSync(path.join(root, 'index.html'))) {
    console.error(`No site found in ${root}. Run "npm run build" first.`);
    process.exit(1);
  }

  const server = createServer({ root, https });
  server.listen(portNumber, host, () => {
    const shown = host === '0.0.0.0' || host === '::' ? 'localhost' : host;
    console.log(`Portfolio running at http://${shown}:${server.address().port}`);
  });

  const shutdown = (signal) => {
    console.log(`\n${signal} received, closing server…`);
    server.close(() => process.exit(0));
    server.closeIdleConnections();
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  return server;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) start();
