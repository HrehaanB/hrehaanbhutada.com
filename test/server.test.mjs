import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import { createServer } from '../server/server.mjs';

let dir;
let outside;
let server;
let base;

// Raw requests, so paths like /../ reach the server exactly as written.
function request(method, rawPath, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(`${base}`, { method, path: rawPath, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    req.end();
  });
}

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'portfolio-site-'));
  outside = await mkdtemp(path.join(tmpdir(), 'portfolio-outside-'));
  await writeFile(path.join(outside, 'secret.txt'), 'top secret');
  await writeFile(path.join(dir, 'index.html'), `<!doctype html><title>Home</title>${'<p>hello</p>'.repeat(200)}`);
  await writeFile(path.join(dir, '404.html'), '<!doctype html><title>Lost</title>');
  await writeFile(path.join(dir, '.env'), 'SECRET=1');
  await writeFile(path.join(dir, '_headers'), '/*');
  await mkdir(path.join(dir, 'projects', 'demo'), { recursive: true });
  await writeFile(path.join(dir, 'projects', 'demo', 'index.html'), '<!doctype html><title>Demo</title>');
  await mkdir(path.join(dir, 'assets'));
  await writeFile(path.join(dir, 'assets', 'styles.0123456789.css'), 'body{}');
  await symlink(path.join(outside, 'secret.txt'), path.join(dir, 'leak.txt'));

  server = createServer({ root: dir, log: () => {} });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await rm(dir, { recursive: true, force: true });
  await rm(outside, { recursive: true, force: true });
});

test('serves the home page with security headers', async () => {
  const res = await request('GET', '/');
  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /text\/html/);
  assert.match(res.headers['content-security-policy'], /default-src 'self'/);
  assert.match(res.headers['content-security-policy'], /frame-ancestors 'none'/);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.equal(res.headers['x-frame-options'], 'DENY');
  assert.equal(res.headers['cache-control'], 'no-cache');
  assert.equal(res.headers['strict-transport-security'], undefined, 'no HSTS on plain http');
});

test('blocks path traversal, encoded or not', async () => {
  for (const p of ['/../package.json', '/%2e%2e/%2e%2e/etc/passwd', '/projects/%2e%2e/%2e%2e/etc/passwd', '/..%2fetc/passwd']) {
    const res = await request('GET', p);
    assert.equal(res.status, 404, p);
    assert.doesNotMatch(res.body.toString(), /root:|"name"/, p);
  }
});

test('rejects null bytes, backslashes and malformed encoding', async () => {
  assert.equal((await request('GET', '/index.html%00.txt')).status, 400);
  assert.equal((await request('GET', '/..%5c..%5cetc')).status, 400);
  assert.equal((await request('GET', '/%E0%A4%A')).status, 400);
});

test('never serves dotfiles, host config, or symlinks that leave the site', async () => {
  assert.equal((await request('GET', '/.env')).status, 404);
  assert.equal((await request('GET', '/_headers')).status, 404);
  const leak = await request('GET', '/leak.txt');
  assert.equal(leak.status, 404);
  assert.doesNotMatch(leak.body.toString(), /top secret/);
});

test('missing pages get the 404 page with a 404 status', async () => {
  const res = await request('GET', '/nope');
  assert.equal(res.status, 404);
  assert.match(res.body.toString(), /<title>Lost<\/title>/);
});

test('only GET and HEAD are allowed', async () => {
  const res = await request('POST', '/');
  assert.equal(res.status, 405);
  assert.equal(res.headers.allow, 'GET, HEAD');
});

test('HEAD returns headers without a body', async () => {
  const res = await request('HEAD', '/');
  assert.equal(res.status, 200);
  assert.ok(Number(res.headers['content-length']) > 0);
  assert.equal(res.body.length, 0);
});

test('adds the trailing slash to folders without allowing open redirects', async () => {
  const res = await request('GET', '/projects/demo');
  assert.equal(res.status, 301);
  assert.equal(res.headers.location, '/projects/demo/');

  const doubled = await request('GET', '/projects//demo');
  assert.equal(doubled.status, 301);
  assert.equal(doubled.headers.location, '/projects/demo/');

  // Protocol-relative tricks must never produce an off-site Location.
  for (const p of ['//projects/demo', '///evil.example/projects', '/%2F%2Fevil.example/projects']) {
    const res = await request('GET', p);
    if (res.headers.location) assert.match(res.headers.location, /^\/(?!\/)/, `${p} -> ${res.headers.location}`);
  }
});

test('fingerprinted assets are cached for a year', async () => {
  const res = await request('GET', '/assets/styles.0123456789.css');
  assert.equal(res.status, 200);
  assert.match(res.headers['cache-control'], /max-age=31536000, immutable/);
});

test('compresses text and answers repeat visits with 304', async () => {
  const res = await request('GET', '/', { 'accept-encoding': 'gzip' });
  assert.equal(res.headers['content-encoding'], 'gzip');
  assert.equal(res.headers.vary, 'Accept-Encoding');
  assert.match(zlib.gunzipSync(res.body).toString(), /<title>Home<\/title>/);

  const again = await request('GET', '/', { 'accept-encoding': 'gzip', 'if-none-match': res.headers.etag });
  assert.equal(again.status, 304);
  assert.equal(again.body.length, 0);

  const br = await request('GET', '/', { 'accept-encoding': 'br, gzip' });
  assert.equal(br.headers['content-encoding'], 'br');
  assert.notEqual(br.headers.etag, res.headers.etag, 'each encoding gets its own ETag');
});
