#!/usr/bin/env node
// Builds the static site into dist/.
//
//   content/*.json  ->  validated  ->  HTML pages
//   src/assets/**   ->  fingerprinted (name.<hash>.ext) for long-term caching
//   src/public/**   ->  copied as-is (résumé PDF, etc.)
//
// No dependencies: plain Node.js 20+.

import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { loadContent, validateContent, ContentError } from '../lib/content.mjs';
import { paletteCss } from '../lib/palette.mjs';
import { headersFile } from '../lib/headers.mjs';
import { imageSize } from '../lib/image-size.mjs';
import { logoSvg } from '../lib/art.mjs';
import { renderHome, renderProject, renderNotFound } from '../lib/render.mjs';

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function listFiles(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true, recursive: true });
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
  return entries
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => path.join(e.parentPath ?? e.path, e.name))
    .sort();
}

const toPosix = (p) => p.split(path.sep).join('/');
const hashOf = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 10);

function fingerprint(rel, buf) {
  const ext = path.posix.extname(rel);
  return `${rel.slice(0, rel.length - ext.length)}.${hashOf(buf)}${ext}`;
}

async function emit(outDir, rel, data) {
  const file = path.join(outDir, ...rel.split('/'));
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
}

export async function build({ root = PROJECT_ROOT, outDir = path.join(root, 'dist'), log = console.log } = {}) {
  const started = performance.now();
  const srcDir = path.join(root, 'src');
  const assetsDir = path.join(srcDir, 'assets');
  const publicDir = path.join(srcDir, 'public');

  // Only ever wipe a folder that lives inside the project.
  const resolvedOut = path.resolve(outDir);
  if (!resolvedOut.startsWith(path.resolve(root) + path.sep)) {
    throw new Error(`Refusing to build into ${resolvedOut}: it is outside the project folder.`);
  }

  // 1. Read and check content before touching dist/, so a typo never leaves you with an empty site.
  const { site, projects } = await loadContent(path.join(root, 'content'));
  const assetFiles = (await listFiles(assetsDir)).map((f) => ({ abs: f, rel: toPosix(path.relative(assetsDir, f)) }));
  const publicFiles = (await listFiles(publicDir)).map((f) => ({ abs: f, rel: toPosix(path.relative(publicDir, f)) }));
  const assetNames = new Set(assetFiles.map((a) => a.rel));
  const publicNames = new Set(publicFiles.map((a) => a.rel));
  validateContent({ site, projects }, { assetExists: (rel) => assetNames.has(rel), publicExists: (rel) => publicNames.has(rel) });

  await rm(resolvedOut, { recursive: true, force: true });
  await mkdir(resolvedOut, { recursive: true });

  // 2. Fingerprinted assets.
  const manifest = {};
  const imageSizes = {};
  for (const { abs, rel } of assetFiles) {
    const buf = await readFile(abs);
    const out = `assets/${fingerprint(rel, buf)}`;
    await emit(resolvedOut, out, buf);
    manifest[rel] = out;
    const size = imageSize(buf);
    if (size) imageSizes[rel] = size;
  }

  const transitionCss = projects
    .map((p) => `.vt-${p.slug} { view-transition-name: cover-${p.slug}; }`)
    .join('\n');
  const css = Buffer.from(`${paletteCss()}\n${await readFile(path.join(srcDir, 'styles.css'), 'utf8')}\n${transitionCss}\n`);
  manifest['styles.css'] = `assets/${fingerprint('styles.css', css)}`;
  await emit(resolvedOut, manifest['styles.css'], css);

  const js = await readFile(path.join(srcDir, 'main.js'));
  manifest['main.js'] = `assets/${fingerprint('main.js', js)}`;
  await emit(resolvedOut, manifest['main.js'], js);

  // 3. Public files, copied verbatim.
  for (const { abs, rel } of publicFiles) await emit(resolvedOut, rel, await readFile(abs));
  await emit(resolvedOut, 'favicon.svg', logoSvg().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));

  // 4. Pages.
  const asset = (name) => {
    if (!manifest[name]) throw new Error(`Unknown asset "${name}"`);
    return manifest[name];
  };
  // A link-preview image (src/public/og-image.jpg or .png) is used once site.url is set.
  const ogName = ['og-image.jpg', 'og-image.png'].find((n) => publicNames.has(n));
  const ogImage = ogName ? { path: ogName, ...imageSize(await readFile(path.join(publicDir, ogName))) } : null;
  const base = { site, projects, asset, imageSizes, ogImage, year: new Date().getFullYear() };

  await emit(resolvedOut, 'index.html', renderHome({ ...base, root: './' }).toString());
  for (const [i, project] of projects.entries()) {
    await emit(resolvedOut, `projects/${project.slug}/index.html`, renderProject({ ...base, root: '../../' }, project, i).toString());
  }
  // The 404 page can be served from any depth, so it links from the site root.
  await emit(resolvedOut, '404.html', renderNotFound({ ...base, root: '/' }).toString());

  // 5. Crawl + host config.
  const robots = ['User-agent: *', 'Allow: /'];
  if (site.url) {
    robots.push(`Sitemap: ${new URL('/sitemap.xml', site.url).href}`);
    const urls = ['/', ...projects.map((p) => `/projects/${p.slug}/`)];
    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map((u) => `  <url><loc>${new URL(u, site.url).href}</loc></url>`).join('\n') +
      '\n</urlset>\n';
    await emit(resolvedOut, 'sitemap.xml', xml);
  }
  await emit(resolvedOut, 'robots.txt', `${robots.join('\n')}\n`);
  await emit(resolvedOut, '_headers', headersFile());

  const ms = Math.round(performance.now() - started);
  log(`✓ Built ${projects.length + 2} pages and ${Object.keys(manifest).length} assets into ${path.relative(root, resolvedOut) || resolvedOut}/ in ${ms}ms`);
  return { manifest, outDir: resolvedOut };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  build().catch((err) => {
    console.error(err instanceof ContentError ? `\n${err.message}\n` : err);
    process.exitCode = 1;
  });
}
