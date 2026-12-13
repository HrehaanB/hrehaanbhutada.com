// Page templates. Every project card and every project page comes from the
// same function, so they can't drift apart: same order, same labels, same shape.

import { html, raw, jsonForScript } from './html.mjs';
import { icon, coverSvg, tileFacetsSvg, logoSvg, cubistGuitarSvg } from './art.mjs';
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
<meta name="theme-color" content="#101118">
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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS_URL}">
<link rel="stylesheet" href="${root}${asset('styles.css')}">
<script src="${root}${asset('main.js')}" defer></script>
${jsonLd ? html`<script type="application/ld+json">${jsonForScript(jsonLd)}</script>` : ''}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${header(ctx)}
<main id="main" tabindex="-1">
${body}
</main>
${footer(ctx)}
</body>
</html>
`;
}

function header({ site, root }) {
  const home = root === './' ? './' : root;
  return html`<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${home}">${raw(logoSvg({ size: 30 }))}<span class="brand-name">${site.name}</span></a>
    <nav aria-label="Main">
      <ul class="nav">
        <li><a href="${home}#projects">Projects</a></li>
        <li><a href="${home}#about">About me</a></li>
        <li><a href="${home}#contact">Contact</a></li>
      </ul>
    </nav>
  </div>
</header>`;
}

function footer({ site, year }) {
  return html`<footer class="site-footer">
  <div class="wrap footer-inner">
    <p>© ${year} ${site.name}</p>
    <p>Hand-built with HTML, CSS and a little JavaScript.</p>
  </div>
</footer>`;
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
  return html`<li class="card" data-accent="${accentFor(site, project)}" data-cats="${project.categories.join(' ')}" data-reveal>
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
  const categoryCounts = Object.fromEntries(
    Object.keys(site.categories).map((key) => [key, projects.filter((p) => p.categories.includes(key)).length]),
  );
  const contactLinks = (site.contact.links ?? []).filter((l) => l.url);

  const body = html`
<section class="hero wrap" aria-labelledby="hero-title">
  <p class="eyebrow">${site.role}</p>
  <h1 id="hero-title" class="hero-title">Hi, I'm ${site.firstName}<span class="wave" aria-hidden="true">.</span></h1>
  <p class="lead">${site.intro}</p>
  <div class="actions">
    ${buttonLink({ href: '#projects', label: 'See my projects', iconName: 'arrowRight', variant: 'primary' })}
    ${site.resume ? buttonLink({ href: `${root}${site.resume}`, label: 'Résumé (PDF)', iconName: 'doc' }) : ''}
    ${buttonLink({ href: '#contact', label: 'Get in touch', iconName: 'mail' })}
  </div>
  <ul class="highlights" role="list">
    ${site.highlights.map((h, i) => html`<li class="highlight" data-accent="${['sun', 'sky', 'mint', 'coral'][i % 4]}"><span class="highlight-value">${h.value}</span><span class="highlight-label">${h.label}</span></li>`)}
  </ul>
  <div class="toolbox">
    <h2 class="toolbox-title">Toolbox</h2>
    <ul class="tags tags-lg" role="list">${site.toolbox.map((t) => html`<li>${t}</li>`)}</ul>
  </div>
</section>

<section id="projects" class="section wrap" aria-labelledby="projects-title">
  <div class="section-head">
    <h2 id="projects-title" class="section-title">Projects</h2>
    <p class="section-sub">Every card works the same way. Click one to see <strong>what it is</strong>, <strong>what I did</strong>, and <strong>how it turned out</strong>.</p>
  </div>
  <div class="filters" data-filters hidden>
    <span class="filters-label" id="filters-label">Show:</span>
    <div class="filter-buttons" role="group" aria-labelledby="filters-label">
      <button type="button" class="chip" data-filter="all" aria-pressed="true">All <span class="chip-count">${projects.length}</span></button>
      ${Object.entries(site.categories).map(([key, label]) =>
        categoryCounts[key] ? html`<button type="button" class="chip" data-filter="${key}" data-label="${label}" aria-pressed="false">${label} <span class="chip-count">${categoryCounts[key]}</span></button>` : '',
      )}
    </div>
  </div>
  <p class="sr-only" data-filter-status aria-live="polite"></p>
  <ul class="grid" role="list" data-project-grid>
    ${projects.map((p) => projectCard(ctx, p))}
  </ul>
</section>

<section id="about" class="section about" aria-labelledby="about-title">
  <div class="wrap">
    <div class="about-intro">
      <div class="about-text">
        <h2 id="about-title" class="section-title">${site.about.heading}</h2>
        <p class="lead">${site.about.intro}</p>
        ${site.about.quote ? html`<figure class="quote">
          <blockquote><p>${site.about.quote.text}</p></blockquote>
          <figcaption>${site.about.quote.by}${site.about.quote.note ? html`<span class="quote-note">${site.about.quote.note}</span>` : ''}</figcaption>
        </figure>` : ''}
      </div>
      <div class="about-art" data-reveal>${raw(cubistGuitarSvg())}</div>
    </div>
    <ul class="tiles" role="list">
      ${site.about.tiles.map((t) => html`<li class="tile" data-accent="${t.accent}" data-reveal>
        ${raw(tileFacetsSvg(t.title))}
        <span class="tile-icon">${ico(t.icon, { size: 34 })}</span>
        <h3 class="tile-title">${t.title}</h3>
        <p class="tile-text">${t.text}</p>
      </li>`)}
    </ul>
  </div>
</section>

<section id="contact" class="section section-contact wrap" aria-labelledby="contact-title">
  <div class="contact-card" data-reveal>
    <h2 id="contact-title" class="section-title">${site.contact.heading}</h2>
    <p class="lead">${site.contact.text}</p>
    <div class="actions">
      ${site.contact.email ? html`
        ${buttonLink({ href: `mailto:${site.contact.email}`, label: 'Email me', iconName: 'mail', variant: 'primary' })}
        <button type="button" class="btn btn-ghost" data-copy="${site.contact.email}" hidden>${ico('copy', { size: 20 })}<span data-copy-label>Copy email address</span></button>
      ` : ''}
      ${contactLinks.map((l) => buttonLink({ href: l.url, label: l.label, iconName: 'external', external: true }))}
    </div>
    ${site.contact.email ? html`<p class="contact-email">${site.contact.email}</p>` : ''}
  </div>
</section>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    description: site.description,
    ...(site.url ? { url: site.url } : {}),
    knowsAbout: site.toolbox,
    sameAs: contactLinks.map((l) => l.url),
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
