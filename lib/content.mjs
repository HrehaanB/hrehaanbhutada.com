// Loads content/*.json and checks it before anything is built.
// The checks are what keep every project card and page the same shape:
// if a field is missing or too long, the build stops and says exactly where.

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ACCENTS } from './palette.mjs';
import { ICONS } from './art.mjs';
import { ABOUT_ART } from './about-art.mjs';

export class ContentError extends Error {
  constructor(problems) {
    super(`Content needs fixing:\n${problems.map((p) => `  • ${p}`).join('\n')}`);
    this.name = 'ContentError';
    this.problems = problems;
  }
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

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
    s.text(site, 'description', { max: 200 });
    if (!Array.isArray(site.tagline) || site.tagline.length < 1 || site.tagline.length > 3) {
      problems.push('site.json: "tagline" must be a list of 1 to 3 lines');
    } else {
      site.tagline.forEach((line, i) => {
        const tl = where(`site.json tagline[${i + 1}]`);
        tl.text(line, 'text', { max: 50 });
        tl.text(line, 'red', { max: 30, optional: true });
      });
    }
    if (site.url && !(isWebUrl(site.url) && site.url.startsWith('https://'))) {
      problems.push('site.json: "url" must be an https:// address (or empty)');
    }
    if (site.resume && !publicExists(site.resume)) {
      problems.push(`site.json: résumé "${site.resume}" was not found in src/public/`);
    }
    for (const [kind, accent] of Object.entries(site.kinds ?? {})) {
      if (!(accent in ACCENTS)) problems.push(`site.json: kind "${kind}" uses unknown color "${accent}" (choose from ${Object.keys(ACCENTS).join(', ')})`);
    }
    const about = site.about ?? {};
    const a = where('site.json about');
    a.text(about, 'heading', { max: 40 });
    a.text(about, 'hint', { max: 80, optional: true });
    const collage = about.collage;
    const artNames = Object.keys(ABOUT_ART);
    if (!Array.isArray(collage) || collage.length !== 6) {
      problems.push('site.json about: "collage" must list exactly 6 pictures (top row left to right, then the bottom row)');
    } else {
      const used = new Set();
      collage.forEach((item, i) => {
        const t = where(`site.json about collage ${i + 1}`);
        t.text(item, 'title', { max: 24 });
        t.text(item, 'text', { max: 220 });
        if (!artNames.includes(item?.art)) problems.push(`site.json about collage ${i + 1}: unknown picture "${item?.art}" (choose from ${artNames.join(', ')})`);
        else if (used.has(item.art)) problems.push(`site.json about collage ${i + 1}: picture "${item.art}" is used twice`);
        used.add(item?.art);
        if (item?.quote !== undefined) {
          const q = where(`site.json about collage ${i + 1} quote`);
          q.text(item.quote, 'text', { max: 140 });
          q.text(item.quote, 'by', { max: 60 });
        }
      });
    }
    const travel = where('site.json about travel');
    travel.text(about.travel, 'title', { max: 24 });
    travel.text(about.travel, 'text', { max: 220 });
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
