// Loads content/*.json and checks it before anything is built.
// The checks are what keep every project card and page the same shape:
// if a field is missing or too long, the build stops and says exactly where.

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ACCENTS } from './palette.mjs';
import { ICONS } from './art.mjs';

export class ContentError extends Error {
  constructor(problems) {
    super(`Content needs fixing:\n${problems.map((p) => `  • ${p}`).join('\n')}`);
    this.name = 'ContentError';
    this.problems = problems;
  }
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

export function isWebUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

async function readJson(file) {
  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch (err) {
    throw new ContentError([`Could not read ${path.basename(file)} (${err.code ?? err.message})`]);
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new ContentError([`${path.basename(file)} is not valid JSON: ${err.message}`]);
  }
}

export async function loadContent(dir) {
  const [site, projects] = await Promise.all([
    readJson(path.join(dir, 'site.json')),
    readJson(path.join(dir, 'projects.json')),
  ]);
  return { site, projects };
}

/**
 * Validate everything at once and report every problem, not just the first.
 * `assetExists(rel)` and `publicExists(rel)` let the build confirm images and
 * the résumé are really on disk.
 */
export function validateContent({ site, projects }, { assetExists = () => true, publicExists = () => true } = {}) {
  const problems = [];
  const where = (label) => ({
    text(value, key, { max, optional = false } = {}) {
      const v = value?.[key];
      if (v === undefined || v === '') {
        if (!optional) problems.push(`${label}: "${key}" is required`);
        return;
      }
      if (typeof v !== 'string') return void problems.push(`${label}: "${key}" must be text`);
      if (max && v.length > max) problems.push(`${label}: "${key}" is ${v.length} characters; keep it under ${max} so cards stay tidy`);
    },
    list(value, key, { min = 1, max, itemMax } = {}) {
      const v = value?.[key];
      if (!Array.isArray(v)) return void problems.push(`${label}: "${key}" must be a list`);
      if (v.length < min) problems.push(`${label}: "${key}" needs at least ${min} item${min === 1 ? '' : 's'}`);
      if (max && v.length > max) problems.push(`${label}: "${key}" has ${v.length} items; keep it to ${max} or fewer`);
      v.forEach((item, i) => {
        if (typeof item !== 'string' || !item.trim()) problems.push(`${label}: "${key}" item ${i + 1} must be text`);
        else if (itemMax && item.length > itemMax) problems.push(`${label}: "${key}" item ${i + 1} is over ${itemMax} characters`);
      });
    },
  });

  // ---- site.json ----
  if (!site || typeof site !== 'object') {
    problems.push('site.json must be an object');
  } else {
    const s = where('site.json');
    s.text(site, 'name', { max: 60 });
    s.text(site, 'firstName', { max: 30 });
    s.text(site, 'role', { max: 90 });
    s.text(site, 'description', { max: 200 });
    s.text(site, 'intro', { max: 320 });
    s.list(site, 'toolbox', { max: 14, itemMax: 24 });
    if (site.url && !(isWebUrl(site.url) && site.url.startsWith('https://'))) {
      problems.push('site.json: "url" must be an https:// address (or empty)');
    }
    if (site.resume && !publicExists(site.resume)) {
      problems.push(`site.json: résumé "${site.resume}" was not found in src/public/`);
    }
    if (!Array.isArray(site.highlights) || site.highlights.length > 4) {
      problems.push('site.json: "highlights" must be a list of up to 4 items');
    } else {
      site.highlights.forEach((h, i) => {
        const hl = where(`site.json highlights[${i + 1}]`);
        hl.text(h, 'value', { max: 6 });
        hl.text(h, 'label', { max: 48 });
      });
    }
    const contact = site.contact ?? {};
    if (contact.email && !EMAIL.test(contact.email)) problems.push('site.json: contact "email" does not look like an email address');
    (contact.links ?? []).forEach((link, i) => {
      if (!link?.label) problems.push(`site.json: contact link ${i + 1} needs a "label"`);
      if (link?.url && !isWebUrl(link.url)) problems.push(`site.json: contact link "${link.label}" must start with https://`);
    });
    for (const [kind, accent] of Object.entries(site.kinds ?? {})) {
      if (!(accent in ACCENTS)) problems.push(`site.json: kind "${kind}" uses unknown color "${accent}" (choose from ${Object.keys(ACCENTS).join(', ')})`);
    }
    for (const key of Object.keys(site.categories ?? {})) {
      if (!SLUG.test(key)) problems.push(`site.json: category key "${key}" should be lowercase letters and dashes`);
    }
    const about = site.about ?? {};
    const a = where('site.json about');
    a.text(about, 'heading', { max: 40 });
    a.text(about, 'intro', { max: 360 });
    (about.tiles ?? []).forEach((tile, i) => {
      const t = where(`site.json about tile ${i + 1}`);
      t.text(tile, 'title', { max: 32 });
      t.text(tile, 'text', { max: 160 });
      if (!(tile?.icon in ICONS)) problems.push(`site.json about tile ${i + 1}: unknown icon "${tile?.icon}"`);
      if (!(tile?.accent in ACCENTS)) problems.push(`site.json about tile ${i + 1}: unknown color "${tile?.accent}"`);
    });
  }

  // ---- projects.json ----
  if (!Array.isArray(projects) || projects.length === 0) {
    problems.push('projects.json must be a list with at least one project');
    return finish(problems);
  }
  const seen = new Set();
  projects.forEach((p, i) => {
    const label = `project ${i + 1}${p?.slug ? ` (${p.slug})` : ''}`;
    const f = where(label);
    if (!SLUG.test(p?.slug ?? '')) problems.push(`${label}: "slug" must be lowercase letters, numbers and dashes, like "my-project"`);
    else if (seen.has(p.slug)) problems.push(`${label}: slug "${p.slug}" is used twice`);
    seen.add(p?.slug);

    f.text(p, 'title', { max: 40 });
    f.text(p, 'tagline', { max: 110 });
    f.text(p, 'role', { max: 60 });
    f.text(p, 'when', { max: 24 });
    f.text(p, 'where', { max: 60 });
    f.text(p, 'what', { max: 400 });
    f.list(p, 'did', { max: 6, itemMax: 220 });
    f.list(p, 'results', { max: 4, itemMax: 220 });
    f.list(p, 'tools', { max: 8, itemMax: 28 });

    if (!(p?.kind in (site?.kinds ?? {}))) problems.push(`${label}: kind "${p?.kind}" is not listed in site.json "kinds"`);
    if (!(p?.icon in ICONS)) problems.push(`${label}: unknown icon "${p?.icon}"`);
    if (!Array.isArray(p?.categories) || p.categories.length === 0) {
      problems.push(`${label}: "categories" needs at least one entry`);
    } else {
      for (const c of p.categories) if (!(c in (site?.categories ?? {}))) problems.push(`${label}: category "${c}" is not listed in site.json "categories"`);
    }
    (p?.links ?? []).forEach((link, j) => {
      if (!link?.label || !isWebUrl(link?.url ?? '')) problems.push(`${label}: link ${j + 1} needs a "label" and an https:// "url"`);
    });
    (p?.images ?? []).forEach((img, j) => {
      if (!img?.src || !assetExists(img.src)) problems.push(`${label}: image ${j + 1} "${img?.src}" was not found in src/assets/`);
      if (!img?.alt) problems.push(`${label}: image ${j + 1} needs "alt" text describing it`);
    });
  });
  return finish(problems);
}

function finish(problems) {
  if (problems.length) throw new ContentError(problems);
  return true;
}
