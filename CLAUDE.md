# junbuluv.github.io

Academic personal webpage. **Astro 5 static build**, served by GitHub Pages.
Live: https://junbuluv.github.io

## Stack at a glance

- **Astro 5** with `output: 'static'` and `build.format: 'file'` so URLs are
  `/research.html`, `/teaching.html`, etc. — preserves existing canonicals
  and the hand-maintained sitemap.
- **Tailwind 3** via `@astrojs/tailwind` (no base styles; our own reset in
  `src/styles/global.css`). Navy/oxford serif palette is the project's
  identity — Baruch navy `#05336B` over a cool near-white base, defined in
  `tailwind.config.mjs` under `colors` (the `navy` token group drives links,
  active nav, the solid header band, the CV button, badges, and 1px
  hairlines; `paper.card` is the card surface) and `fontFamily.serif`. The
  reusable `.card` component class (soft surface + hover lift) lives in
  `src/styles/global.css` and is used by the What's-new feed and research
  papers.
- **Content collections** with Zod schemas for `papers`, `presentations`,
  `awards`, and `teaching` (`src/content/config.ts`). All site data is JSON
  in `src/content/<collection>/`; pages just `getCollection()` and render.
- **Node 22+** required.

Path aliases (`tsconfig.json`): `@components/*`, `@layouts/*`, `@content/*`,
`@styles/*`, `@/*`.

## Where things live

- Pages: `src/pages/{index,research,teaching,contact}.astro`, plus `404.astro` (served by GitHub Pages for unknown URLs; not in the nav or sitemap)
- Layout: `src/layouts/BaseLayout.astro` (skip link + nav + footer + SEO + JSON-LD slot + `<ClientRouter />`). Nav links are root-absolute so they work from the 404 page. A `<noscript>` block and the `@media print` rule in `global.css` force `.reveal` content and abstracts visible; keep both in step if the reveal classes change.
- Content collections:
  - `src/content/papers/<slug>.json` — papers; `research.html` groups them by `section` (`Job Market Paper` | `Working Papers` | `Work in Progress`, mirroring the CV) and orders each group by `order`. The homepage job-market notice links the `Job Market Paper` entry.
  - `src/content/presentations/<slug>.json` — talks; the index "What's new" feed pulls this year's and last year's talks from here (Brown Bag venues are filtered out).
  - `src/content/awards/<slug>.json` — fellowships/honors; only awards with `"includeInFeed": true` (and a year span that includes this year or last year) appear in What's new.
  - `src/content/teaching/<slug>.json` — courses; `teaching.html` groups by `institution`.
  - `src/content/materials/<slug>.json` — job-market documents (CV today; research/teaching statements later). The homepage's "Latest version" stamp reads `materials/cv.json` → `updated`.
- Site-wide data module: `src/data/profiles.ts` — single source of truth for LinkedIn/GitHub URLs (`profiles` drives `rel="me"`, JSON-LD `sameAs`, and the contact page list). `jmpLink` is the hosted JMP PDF, shown first on the contact page but deliberately kept out of `profiles` (a file, not an identity).
- Static assets (served at site root): `public/cv.pdf`,
  `public/jmp.pdf` (the job market paper, linked from the homepage notice, `research.html`, and the contact page; replace the file to ship a new version),
  `public/credit-guarantees.pdf` (working-paper draft linked from `research.html` via the paper's `url`; the debtor-protection draft is deliberately not hosted, decided 2026-12-13),
  `public/headshot.jpg`, `public/favicon.svg`, `public/robots.txt`,
  `public/sitemap.xml`, `public/.nojekyll`, `public/google*.html`.
- CV LaTeX source: `cv.tex` at repo root. `npm run build:cv` runs `pdflatex`
  twice and copies `cv.pdf` into `public/`. The regular `npm run build` also
  copies an already-built `cv.pdf` into `public/` so a fresh `npm run build`
  always ships the latest PDF.
- **CV contents mirror the job-market master** at
  `/Volumes/harmless_ssd/job_market/materials/master/documents/cv.tex`
  (outside this repo). When the master changes, port its **contents** into
  `cv.tex` but keep this file's **format**: margin-label template, A4, 2
  pages, and an abstract for the job market paper only (other papers stay
  title-only). Where the master only compresses detail that keeps the
  record accurate (exact semesters, a "poster" qualifier), keep the precise
  version. The public CV includes the master's citizenship line (decided
  2026-09-30). Neither CV lists brown bag seminars; the research page still
  does (decided 2027-01-02).
- **Local CV with abstracts**: `npm run build:cv:abstracts` defines
  `\CVAbstracts` and builds `cv_abstracts.pdf` (gitignored, never
  published): the same CV plus the credit-guarantees abstract. That abstract
  lives in three places (the `\CVAbstracts` block in `cv.tex`,
  `src/content/papers/credit-guarantees.json`, and the master CV), so edit
  them together.

## Build / deploy

- **Dev**: `npm run dev` → local preview at <http://localhost:4321>.
- **Typecheck**: `npm run typecheck` (wraps `astro check`).
- **Build**: `npm run build` → static output in `dist/`.
- **Format**: `npm run format` (prettier over `src/**/*.{ts,astro,json,css,md}`).
- **CV**: `npm run build:cv` (pdflatex × 2 + copy to `public/`);
  `npm run build:cv:abstracts` for the local copy with the extra abstract.
- **Deploy**: `npm run deploy` runs the Astro build then `npx gh-pages -d dist
  -b gh-pages --dotfiles` to publish the built output to the `gh-pages`
  branch. GitHub Pages serves from `gh-pages`. The `main` branch holds
  source only.

  Important: after this migration, the `gh-pages` branch contains the
  **built `dist/` contents**, not source. Don't push `main` to `gh-pages`
  directly — use `npm run deploy`. See `AGENTS.md` for the
  verify-before-deploy checklist.

  `--dotfiles` is required because `public/.nojekyll` must ship; without it
  GitHub Pages runs Jekyll, which silently strips Astro's `_astro/` CSS
  bundle (Jekyll excludes any `_underscore` directory).

## Conventions

- Adding a talk → drop a JSON file in `src/content/presentations/<slug>.json`.
  It will appear under the matched paper on `/research.html` and (unless the
  venue contains "Brown Bag" — those are filtered) in the homepage
  "What's new" feed — but **only if its `year` is this calendar year or the
  last one** (decided 2027-01-01; resolved at build time via
  `new Date().getFullYear()`, so it auto-rolls on the next deploy each year).
  The feed is capped at 8 items, with one heading per year, newest year first.
  Within a year, talks sort newest first by `date` (ISO, month precision is
  fine: `"2026-12"`); undated talks go last, and awards follow the talks.
- Adding an award → JSON in `src/content/awards/<slug>.json`. `year` is a
  string ("2026", "2026–2027", "2023, 2025"). Awards are **opt-in** for the
  homepage feed: set `"includeInFeed": true` to surface one (default is
  CV/research-record only). An opted-in award appears in What's new only when
  its year span includes this year or last year. It shows once, under the
  newer of the two that it includes (in 2027, a "2026–2027" fellowship shows
  under 2027).
- Adding a course → JSON in `src/content/teaching/<slug>.json`. `role` is one
  of `Adjunct Lecturer` (default) | `Instructor of Record` | `Teaching
  Assistant`; it renders in a muted meta line beneath the title as
  `<role> · <semesters>`. Use `websiteUrl` for the `[course website]` link.
- Adding a paper → JSON in `src/content/papers/<slug>.json` with required
  `title`, `order`, and a `section` (`Job Market Paper` | `Working Papers`
  (default) | `Work in Progress`). Optional `abstract` (the toggle is hidden
  when absent), `coauthors`, `url`, `urlLabel`, `ssrn`, `status`, `presentations`
  (free-form strings). The research page reads
  this embedded `presentations` field, **not** the `presentations`
  collection — duplicate the venue string in both places when relevant.
- **Job-market notice**: the homepage hero panel ("I am on the 2026–2027 job
  market." + JMP link), the meta-description clause, and the job-market
  keywords read `jobMarketSeason` in `index.astro` and hide themselves on
  the first build after `jobMarketUntil` (2027-06-30). It's build-time like
  the What's-new year, so it takes a deploy after that date. For a later
  market, update both constants.
- URLs: keep `.html` extensions in canonicals, og:url, and `sitemap.xml`
  consistent with `build.format: 'file'`.
- **Sitemap is hand-maintained** at `public/sitemap.xml`. When you add or
  rename a page (or change a PDF URL), update it manually — there is no
  sitemap integration. Keep `<lastmod>` current for changed entries.
- SEO keywords: each page sets its own `keywords` prop on `BaseLayout`.
- Styling new UI → follow the navy/oxford system: use the `navy` tokens
  (`text-navy`, `border-navy`, `bg-navy-tint`, `border-navy-line`) for
  accents, the `.card` class (`src/styles/global.css`) for list/panel
  surfaces, and `inline-block border-b border-navy pb-1` for section `<h2>`
  underlines. The site header is a **solid navy band** (`bg-navy` in
  `BaseLayout.astro`) with white nav text; its inactive links use the
  literal `text-[#c8d4e6]`.
  The **neutral base** (non-accent) tokens, also in `tailwind.config.mjs`:
  `text-ink` (body, slate) / `text-ink-soft` (secondary text), `border-rule`
  (default borders & dividers), `bg-paper` (page) / `bg-paper-alt` (chips,
  panels) / `bg-paper-card` (the `.card` surface). Reach for navy only
  for accents; everything else uses ink/rule/paper. The CV PDF's link color
  (`\definecolor{navy}` in `cv.tex`) and `public/favicon.svg` match the
  same navy — keep all three in sync if the accent ever changes.

## Gotchas

- **View Transitions / ClientRouter**: page-level scripts must re-arm on
  `astro:page-load`, not `DOMContentLoaded`/`load`. Cross-page navigation is
  client-routed, so the document is not re-parsed and `DOMContentLoaded` only
  fires once per session. See `BaseLayout.astro` (scroll-reveal observer) and
  `research.astro` (abstract toggle) for the pattern.
- **Sitemap drift**: `public/sitemap.xml` is hand-maintained. Update
  `<lastmod>` and add new URLs by hand when you ship a new page or PDF.
- **Headshot is dual-purpose**: `public/headshot.jpg` is both the homepage
  portrait (rendered in an `aspect-[4/5]` container with `object-cover` in
  `index.astro`) **and** the site's `og:image` / JSON-LD `image` (set in
  `index.astro` and `BaseLayout.astro`). Keep it a ~800×1000 **4:5 portrait**
  — a square or low-res source crops awkwardly and looks pixelated when the
  4:5 box upscales it. Re-export from a high-res original (e.g. `sips` on
  macOS) rather than upscaling the existing file.

## Ponytail

- Keep to the existing grain: content in `src/content/`, Tailwind tokens, no new JS or dependencies.
- Never cut: extending `src/content/config.ts` before adding a field, updating `public/sitemap.xml` and canonicals when
  a page or PDF URL changes, and `npm run typecheck` plus `npm run build` before any deploy.
- `shortcut:` comments are allowed here as the one exception to "comments: rare". `/ponytail-debt` reads them.

## Impeccable (design skill)

- Installed at project scope from <https://github.com/pbakaus/impeccable>
  (engine v0.1.18): skill in `.claude/skills/impeccable/`, subagents in
  `.claude/agents/impeccable-*.md`, config in `.impeccable/config.json`
  (telemetry **off** for this repo). Commands are `/impeccable <polish|audit|
  critique|…>`. Run `/impeccable init` once to write `PRODUCT.md`, and
  `/impeccable document` to capture the navy/oxford system in `DESIGN.md`.
- The design hook (SessionStart, PostToolUse `Edit|Write`, Stop →
  `scripts/impeccable hook`) sits in `.claude/settings.local.json`, so it is
  per-machine, not shared via git. It runs outside model approval;
  `/impeccable doctor` checks it and `npx impeccable update` upgrades it.
- The 17 MB engine binary under `.claude/skills/impeccable/scripts/bin/` is
  gitignored; on a fresh clone the launcher downloads it (sha256-checked) into
  `~/.impeccable/bin/`.
- The navy/oxford serif identity above is deliberate: steer `/impeccable`
  commands to that system rather than letting them re-theme the site. `.astro`
  files only get the regex rules; `npx impeccable detect dist/` scans the
  rendered pages.

## Companion docs

- `AGENTS.md` — AI-agent collaboration conventions + verify-before-deploy.
- `ARCHITECTURE.md` — design rationale (why Astro, why Tailwind, why
  hand-maintained sitemap, etc.).
- `docs/superpowers/specs/` & `docs/superpowers/plans/` — design specs and
  implementation plans from brainstormed feature work (e.g. the burgundy
  design refresh).

## Local files / gitignore

- `cv.aux`, `cv.log`, `cv.out`, `cv.fls`, `cv.fdb_latexmk`, `cv.synctex.gz` — LaTeX build artifacts
- `node_modules/`, `dist/`, `.astro/` — Node + Astro output
- `preview*.png`, `.DS_Store`, `.playwright-mcp/` — local artifacts
- `.superpowers/` — Visual Companion brainstorm mockups (session-local)
- `.claude/skills/impeccable/scripts/bin/`, `.impeccable/` runtime state — Impeccable engine + caches (the block in `.gitignore` lists which `.impeccable/` files stay tracked)
- `scholarship_application_2026-2027/` — private personal documents (W-2s etc.); never commit
