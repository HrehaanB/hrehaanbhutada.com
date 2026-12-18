// Page templates. Every project card and every project page comes from the
// same function, so they can't drift apart: same order, same labels, same shape.

import { html, raw, jsonForScript } from './html.mjs';
import { icon, coverSvg } from './art.mjs';
import { ABOUT_ART, aboutSprite, collageBackdropSvg, useArt } from './about-art.mjs';
import { TRAVEL_STOPS } from './travel-data.mjs';
import { contentSecurityPolicy, FONTS_URL } from './headers.mjs';

const ico = (name, opts) => raw(icon(name, opts));
const absolute = (site, pagePath) => (site.url ? new URL(pagePath, site.url).href : null);

/* ------------------------------------------------------------------ *
 *  Shell
 * ------------------------------------------------------------------ */

function layout(ctx, { title, description, pagePath, body, jsonLd }) {
  const { site, root, asset } = ctx;
  const canonical = absolute(site, pagePath);
  return html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy({ meta: true })}">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#1c1c1e">
${canonical ? html`<link rel="canonical" href="${canonical}">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
${canonical ? html`<meta property="og:url" content="${canonical}">` : ''}
${canonical && ctx.ogImage ? html`<meta property="og:image" content="${absolute(site, `/${ctx.ogImage.path}`)}">
<meta property="og:image:width" content="${ctx.ogImage.width}">
<meta property="og:image:height" content="${ctx.ogImage.height}">
<meta property="og:image:alt" content="${site.name}'s portfolio">` : ''}
<meta name="twitter:card" content="${canonical && ctx.ogImage ? 'summary_large_image' : 'summary'}">
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS_URL}">
<link rel="stylesheet" href="${root}${asset('styles.css')}">
${jsonLd ? html`<script type="application/ld+json">${jsonForScript(jsonLd)}</script>` : ''}
</head>
<body>
<main id="main">
${body}
</main>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ *
 *  Shared pieces
 * ------------------------------------------------------------------ */

const accentFor = (site, project) => site.kinds[project.kind];

function kindBadge(site, project) {
  return html`<span class="badge" data-accent="${accentFor(site, project)}"><span class="badge-dot" aria-hidden="true"></span>${project.kind}</span>`;
}

function projectCard(ctx, project) {
  const { site } = ctx;
  const shownTools = project.tools.slice(0, 3);
  const more = project.tools.length - shownTools.length;
  return html`<li class="card" data-accent="${accentFor(site, project)}" data-reveal>
  <div class="card-cover vt-${project.slug}">${raw(coverSvg({ seed: project.slug, accent: accentFor(site, project), iconName: project.icon }))}</div>
  <div class="card-body">
    <p class="card-meta">${kindBadge(site, project)}<span class="card-when">${project.when}</span></p>
    <h3 class="card-title"><a href="${ctx.root}projects/${project.slug}/">${project.title}</a></h3>
    <p class="card-tagline">${project.tagline}</p>
    <ul class="tags" role="list" aria-label="Tools">
      ${shownTools.map((t) => html`<li>${t}</li>`)}${more > 0 ? html`<li class="tag-more">+${more}</li>` : ''}
    </ul>
    <span class="card-cta" aria-hidden="true">View project ${ico('arrowRight', { size: 18 })}</span>
  </div>
</li>`;
}

function buttonLink({ href, label, iconName, variant = 'ghost', external = false }) {
  const trailing = iconName === 'arrowRight';
  const glyph = iconName ? ico(iconName, { size: 20 }) : '';
  return html`<a class="btn btn-${variant}" href="${href}"${external ? raw(' target="_blank" rel="noopener noreferrer"') : ''}>${trailing ? '' : glyph}<span>${label}</span>${trailing ? glyph : ''}${external ? html`<span class="sr-only"> (opens in a new tab)</span>` : ''}</a>`;
}

/* ------------------------------------------------------------------ *
 *  Home
 * ------------------------------------------------------------------ */

export function renderHome(ctx) {
  const { site, projects, root } = ctx;

  const body = html`
<section class="hero wrap" aria-labelledby="hero-title">
  <h1 id="hero-title" class="hero-title">${site.name}<span class="dot" aria-hidden="true">.</span></h1>
  <div class="hero-tagline">${site.tagline.map((line) => html`<p>${line.text}${line.red ? html` <span class="tagline-red">${line.red}</span>` : ''}</p>`)}</div>
  ${site.resume ? html`<div class="actions">${buttonLink({ href: `${root}${site.resume}`, label: 'Résumé (PDF)', iconName: 'doc' })}</div>` : ''}
</section>

<section id="projects" class="section section-projects wrap" aria-labelledby="projects-title">
  <h2 id="projects-title" class="sr-only">Projects</h2>
  <ul class="grid" role="list">
    ${projects.map((p) => projectCard(ctx, p))}
  </ul>
</section>

${aboutSection(ctx)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    description: site.description,
    ...(site.url ? { url: site.url } : {}),
  };

  return layout(ctx, {
    title: `${site.name} · Projects & portfolio`,
    description: site.description,
    pagePath: '/',
    body,
    jsonLd,
  });
}

/* ------------------------------------------------------------------ *
 *  Who I am: a 3 × 2 cubist collage plus a travel map. Every picture is a
 *  button that opens a pop-up (the HTML popover API, so no JavaScript)
 *  with a larger drawing and the story behind it.
 * ------------------------------------------------------------------ */

function story({ id, art, title, text, quote, stops, accent, wide = false }) {
  return html`<div id="${id}" class="story${wide ? ' story-wide' : ''}" popover role="dialog" aria-labelledby="${id}-title" data-accent="${accent}">
  <div class="story-inner">
    <div class="story-art">${raw(useArt(art, 'story-svg'))}</div>
    <div class="story-body">
      <h3 id="${id}-title" class="story-title">${title}</h3>
      ${stops ? html`<ol class="story-stops" role="list">${stops.map((s) => html`<li>${s}</li>`)}</ol>` : ''}
      <p class="story-text">${text}</p>
      ${quote ? html`<figure class="story-quote"><blockquote><p>${quote.text}</p></blockquote><figcaption>${quote.by}</figcaption></figure>` : ''}
    </div>
  </div>
  <button type="button" class="story-close" popovertarget="${id}" popovertargetaction="hide" autofocus>${ico('close', { size: 22 })}<span class="sr-only">Close</span></button>
</div>`;
}

function aboutSection({ site }) {
  const about = site.about;
  const lastName = site.name.trim().split(/\s+/).at(-1);
  const stops = TRAVEL_STOPS.map((s) => s.country);
  const travelId = 'story-travel';
  return html`<section id="about" class="section about" aria-labelledby="about-title">
  <div class="wrap">
    <div class="about-head">
      <h2 id="about-title" class="section-title">${about.heading}</h2>
      ${about.hint ? html`<p class="about-hint">${about.hint}</p>` : ''}
    </div>
    ${raw(aboutSprite({ lastName }))}
    <div class="collage" data-reveal>
      ${raw(collageBackdropSvg())}
      <ul class="collage-grid" role="list">
        ${about.collage.map((item) => html`<li>
          <button type="button" class="collage-item" popovertarget="story-${item.art}" data-accent="${ABOUT_ART[item.art].accent}">
            ${raw(useArt(item.art, 'collage-art'))}
            <span class="collage-label">${item.title}</span>
          </button>
        </li>`)}
      </ul>
      <button type="button" class="collage-travel" popovertarget="${travelId}" data-accent="sky" aria-label="${about.travel.title}: ${stops.join(', ')}">
        ${raw(useArt('travel', 'travel-art'))}
        <span class="travel-stops">${stops.map((s) => html`<span class="collage-label">${s}</span>`)}</span>
      </button>
    </div>
    ${about.collage.map((item) =>
      story({ id: `story-${item.art}`, art: item.art, title: item.title, text: item.text, quote: item.quote, accent: ABOUT_ART[item.art].accent }),
    )}
    ${story({ id: travelId, art: 'travel', title: about.travel.title, text: about.travel.text, stops, accent: 'sky', wide: true })}
  </div>
</section>`;
}

/* ------------------------------------------------------------------ *
 *  Project page
 * ------------------------------------------------------------------ */

export function renderProject(ctx, project, index) {
  const { site, projects, root, asset, imageSizes } = ctx;
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const accent = accentFor(site, project);

  const body = html`
<article class="project wrap" data-accent="${accent}">
  <a class="back-link" href="${root}#projects">${ico('arrowLeft', { size: 18 })}All projects</a>

  <header class="project-head">
    <div class="project-intro">
      <p class="card-meta">${kindBadge(site, project)}<span class="card-when">${project.when}</span></p>
      <h1 class="project-title">${project.title}</h1>
      <p class="lead">${project.tagline}</p>
      <dl class="facts">
        <div><dt>My role</dt><dd>${project.role}</dd></div>
        <div><dt>When</dt><dd>${project.when}</dd></div>
        <div><dt>Where</dt><dd>${project.where}</dd></div>
      </dl>
      ${project.links?.length ? html`<div class="actions">${project.links.map((l, i) => buttonLink({ href: l.url, label: l.label, iconName: 'external', variant: i === 0 ? 'primary' : 'ghost', external: true }))}</div>` : ''}
    </div>
    <div class="project-cover vt-${project.slug}">${raw(coverSvg({ seed: project.slug, accent, iconName: project.icon }))}</div>
  </header>

  ${project.images?.length ? html`<div class="shots">
    ${project.images.map((img) => {
      const size = imageSizes[img.src];
      return html`<figure class="shot">
        <img src="${root}${asset(img.src)}" alt="${img.alt}"${size ? raw(` width="${size.width}" height="${size.height}"`) : ''} loading="lazy" decoding="async">
        ${img.caption ? html`<figcaption>${img.caption}</figcaption>` : ''}
      </figure>`;
    })}
  </div>` : ''}

  <div class="details">
    <section class="detail" aria-labelledby="what-title">
      <h2 id="what-title" class="detail-title"><span class="detail-num" aria-hidden="true">1</span>What it is</h2>
      <p>${project.what}</p>
    </section>
    <section class="detail" aria-labelledby="did-title">
      <h2 id="did-title" class="detail-title"><span class="detail-num" aria-hidden="true">2</span>What I did</h2>
      <ul class="checks" role="list">${project.did.map((d) => html`<li>${d}</li>`)}</ul>
    </section>
    <section class="detail" aria-labelledby="results-title">
      <h2 id="results-title" class="detail-title"><span class="detail-num" aria-hidden="true">3</span>How it turned out</h2>
      <ul class="checks" role="list">${project.results.map((d) => html`<li>${d}</li>`)}</ul>
    </section>
    <section class="detail" aria-labelledby="tools-title">
      <h2 id="tools-title" class="detail-title"><span class="detail-num" aria-hidden="true">4</span>Tools &amp; skills</h2>
      <ul class="tags tags-lg" role="list">${project.tools.map((t) => html`<li>${t}</li>`)}</ul>
    </section>
  </div>

  <nav class="pager" aria-label="More projects">
    <a class="pager-link" href="${root}projects/${prev.slug}/" rel="prev">
      <span class="pager-dir">${ico('arrowLeft', { size: 18 })}Previous</span>
      <span class="pager-title">${prev.title}</span>
    </a>
    <a class="pager-link pager-next" href="${root}projects/${next.slug}/" rel="next">
      <span class="pager-dir">Next${ico('arrowRight', { size: 18 })}</span>
      <span class="pager-title">${next.title}</span>
    </a>
  </nav>
</article>`;

  return layout(ctx, {
    title: `${project.title} · ${site.name}`,
    description: project.tagline,
    pagePath: `/projects/${project.slug}/`,
    body,
  });
}

/* ------------------------------------------------------------------ *
 *  404
 * ------------------------------------------------------------------ */

export function renderNotFound(ctx) {
  const body = html`
<section class="not-found wrap" aria-labelledby="nf-title">
  <div class="not-found-art">${raw(coverSvg({ seed: 'lost', accent: 'lilac', iconName: 'globe' }))}</div>
  <h1 id="nf-title" class="hero-title">This page wandered off.</h1>
  <p class="lead">The link might be old, or it might have a typo. The projects are all still here, though.</p>
  <div class="actions">${buttonLink({ href: `${ctx.root}#projects`, label: 'Back to projects', iconName: 'arrowLeft', variant: 'primary' })}</div>
</section>`;
  return layout(ctx, { title: `Page not found · ${ctx.site.name}`, description: ctx.site.description, pagePath: '/404.html', body });
}
