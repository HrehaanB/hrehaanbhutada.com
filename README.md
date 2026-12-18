# Hrehaan Bhutada · Portfolio

A dark, minimal portfolio site. Every project gets the same card and the same
four-part page (**What it is · What I did · How it turned out · Tools & skills**),
so recruiters can scan it quickly. The colorful, cubist-inspired art lives in
the **Who I am** section.

No frameworks and no npm dependencies. You only need **Node.js 20.12 or newer**.

## Run it

```bash
npm run dev
```

Opens at <http://localhost:4321>. It rebuilds whenever you change anything in
`content/` or `src/`; refresh the browser to see changes.

| Command | What it does |
| --- | --- |
| `npm run dev` | Build, serve, and rebuild on changes |
| `npm run build` | Build the site into `dist/` |
| `npm start` | Serve `dist/` (run `npm run build` first) |
| `npm test` | Run the server and build tests |
| `npm run check` | Build, then test |

## Edit your content

Everything you'd normally change is in two JSON files.

- **`content/site.json`**: your name, tagline lines (a white `text` part and an optional `red` part),
  the "Who I am" stories, and the card colors for each kind of project.
- **`content/projects.json`**: one entry per project, in the order they appear.

### The "Who I am" collage

`about.collage` in `site.json` lists the six pictures in reading order: the top
row left to right, then the bottom row. Each has an `art` name (`cheesecake`,
`sandwich`, `belt`, `drum`, `meditation`, `guitar`), a short `title` for the
label, and the `text` that appears when someone taps it. Any picture can also
carry a `quote` (`text` and `by`). `about.travel` is the map strip under the
collage (Switzerland → South Africa → United States).

The drawings themselves are code in `lib/about-art.mjs`. The belt shows your
last name, taken from `name`. The map outlines in `lib/travel-data.mjs` were
generated from Natural Earth's public-domain country shapes, so changing the
countries means regenerating that file.

The pop-ups use the browser's built-in popover feature, so they need no
JavaScript: Esc or a tap outside closes them, and focus returns to the picture.

### Add a project

Copy an existing entry in `content/projects.json` and change it. Every field is
checked when you build. If something is missing or too long, the build stops and
tells you exactly which project and field to fix.

| Field | Notes |
| --- | --- |
| `slug` | URL name, like `my-robot` → `/projects/my-robot/` |
| `title`, `tagline` | Tagline ≤ 110 characters so cards stay even |
| `kind` | One of the `kinds` in `site.json`; it sets the card color |
| `icon` | One of: `robot drone car house gear humanoid tennis wave sprout pencil` (see `lib/art.mjs`) |
| `role`, `when`, `where` | Shown as the three fact boxes |
| `what` | One short paragraph |
| `did` | 1–6 bullets |
| `results` | 1–4 bullets |
| `tools` | 1–8 short tags; the first 3 show on the card |
| `links` | Optional: `[{ "label": "Live demo", "url": "https://…" }]` |
| `images` | Optional: `[{ "src": "screenshots/x.jpg", "alt": "…", "caption": "…" }]` |

Put images in `src/assets/` (JPEG or PNG). Their sizes are read automatically,
and filenames get a content hash so browsers can cache them safely.

### Add your résumé

Drop the PDF in `src/public/` (for example `src/public/resume.pdf`) and set
`"resume": "resume.pdf"` in `site.json`. A **Résumé (PDF)** button appears in the
hero. Remove your phone number from the copy you publish.

## Before you deploy

1. **Set `url`** in `content/site.json` to your real address (for example
   `https://hrehaan.dev`). This turns on canonical links, `sitemap.xml`, and the
   link-preview image for LinkedIn and iMessage.
2. Run `npm run check`.

## Deploy

The output in `dist/` is plain static files.

- **Netlify or Cloudflare Pages (recommended)**: build command `npm run build`,
  publish directory `dist`. The generated `dist/_headers` file applies the same
  security headers and caching the local server uses.
- **GitHub Pages**: publish `dist/`. Pages can't set headers, so the site also
  carries its Content-Security-Policy in a `<meta>` tag. If you deploy to a
  sub-path (`username.github.io/portfolio/`), every page works except the 404
  page, which assumes the site root.
- **Any Node host**: `npm run build && NODE_ENV=production HOST=0.0.0.0 npm start`.
  Only set `NODE_ENV=production` behind HTTPS (it turns on HSTS).

## How it's built

```
content/        site.json + projects.json: the only files you need to edit
src/            styles.css, assets/ (hashed), public/ (copied as-is)
lib/            templates, art, content checks, security headers
scripts/        build.mjs, dev.mjs
server/         server.mjs: a zero-dependency static server
test/           node:test suites for the server and the build
```

- **Pages are pre-rendered HTML** with no JavaScript at all.
- **Templates escape by default.** `lib/html.mjs` escapes every value unless it is
  explicitly marked as trusted markup, and content links must be `https://`.
- **Strict Content-Security-Policy**: no inline scripts or styles. The only
  third-party origins are Google Fonts.
- **Accessibility**: semantic landmarks, visible focus rings,
  WCAG AA contrast on every text and color pair, and all motion turned off for
  people who ask their OS for reduced motion.
- **Server hardening**: GET/HEAD only, path-traversal, dotfile and symlink
  protection, no open redirects, request timeouts, ETags and 304s, Brotli/gzip,
  year-long caching for fingerprinted files, graceful shutdown, and logs that
  record paths only (no IPs or query strings).
