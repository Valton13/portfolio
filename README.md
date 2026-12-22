# Nilesh Pradhan — Portfolio

Personal portfolio of **Nilesh Pradhan**, backend-focused software engineer and student.
Built with [Astro](https://astro.build) as a static site, designed to be deployed free on Vercel.

**Live site:** <https://nilesh-portfolio-swart.vercel.app>  
**Source:** <https://github.com/Valton13/portfolio>

## Commands

Run these from this folder (`~/MY_Portfolio`):

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (first time only) |
| `npm run dev` | Local preview at <http://localhost:4321> |
| `npm run build` | Build the production site into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run check` | Type-check the project |
| `npm run resume` | Regenerate `public/resume.pdf` from `scripts/resume.html` |
| `npm run mockups` | Regenerate the fake-data sample UI mockup in `public/screenshots/` |
| `npm run og` | Regenerate the 1200×630 social share image `public/og.png` |

## Folder map

```text
MY_Portfolio/
├── public/
│   ├── favicon.svg          Site icon
│   ├── apple-touch-icon.png 180×180 home-screen icon (from favicon.svg)
│   ├── og.png               1200×630 social share image (generated — see below)
│   ├── resume.pdf           Public, phone-free resume (generated — see below)
│   └── screenshots/         Clearly-labelled fake-data mockups
├── scripts/
│   ├── resume.html          Source for the public resume
│   ├── build-resume.sh      Prints resume.html to public/resume.pdf
│   ├── build-mockups.sh     Renders scripts/mockups/redactor-mockup.html to PNG
│   ├── og.html              Source for the social share image
│   ├── build-og.sh          Prints og.html to public/og.png
│   └── mockups/             Source for the sample UI mockup (fake data only)
├── src/
│   ├── components/          Intro overlay, header, footer, theme toggle, hero, live demo, cards, sections
│   ├── content/
│   │   ├── projects/        One Markdown file per project
│   │   └── writing/         One Markdown file per published post
│   ├── data/
│   │   ├── site.ts          Name, role, links, email — edit here first
│   │   └── codesight-sample.json  Real saved /health + /overview responses (fallback for the live demo panel)
│   ├── diagrams/            Inline SVG architecture diagrams for project pages
│   ├── layouts/BaseLayout.astro   HTML head, SEO tags, page shell
│   ├── pages/
│   │   ├── index.astro      Home page
│   │   ├── projects/[id].astro   Case-study page for each finished project
│   │   ├── llms.txt.ts      Plain-text summary for AI assistants
│   │   └── robots.txt.ts    Crawler rules + sitemap pointer
│   ├── styles/
│   │   ├── global.css       Design tokens (colours, type, spacing) + base styles
│   │   └── prose.css        Case-study typography, diagrams, decision/log cards
│   └── content.config.ts    Shape of project and writing Markdown files
├── astro.config.mjs
└── package.json
```

## How to change things

**Name, role, links, email** — edit `src/data/site.ts`. Never add a phone number anywhere on this site.

**Accent colour, background, fonts, spacing** — every design value lives at the top of
`src/styles/global.css` as a CSS variable. Colours use
`light-dark(lightValue, darkValue)`, so `--accent: light-dark(#0a7b57, #3ddc97);` is the
accent in light mode and dark mode. Change both values to keep contrast readable.

**Resume** — the public resume lives at `public/resume.pdf`. Its source is
`scripts/resume.html`; after editing it, run `npm run resume` to rebuild the PDF.
Keep the phone number out of it.

**Add a project** — create a Markdown file in `src/content/projects/`, e.g. `my-project.md`.
The frontmatter the site understands is defined in `src/content.config.ts`:

```md
---
title: My Project
tagline: One line about what it is.
problem: The problem it solves, in one sentence (shown on the home-page card).
status: finished        # or "in-progress"
order: 4                # lower numbers appear first
flagship: false
diagram: codesight      # optional: key of a diagram in src/diagrams/ (see below)
stack: [Python, Redis]
repo: https://github.com/Valton13/example
live: https://example.com
result:
  value: "2x faster"
  label: One proven result, if you have one.
---

## Problem and who has it
...

## What I built
...

## Architecture diagram

<figure class="arch" data-diagram="codesight"></figure>

## Key decisions and trade-offs
...

## What broke and how I fixed it
...

## Benchmarks and method
...

## Limits and next steps
...
```

- Every `finished` project automatically gets a case-study page at `/projects/<filename>/`.
- The seven `##` headings become the numbered sections (01–07) and the sticky contents list.
  Keep the same headings so every page reads consistently.
- **Architecture diagram:** the page template swaps `<figure class="arch" data-diagram="KEY"></figure>`
  for the inline SVG in `src/diagrams/KEY.svg`. Because the SVG is inlined, it uses the site's CSS
  variables (`var(--ink)`, `var(--surface)`, `var(--accent)` …) and follows light/dark mode
  automatically. Add a new diagram by dropping `src/diagrams/<key>.svg` in and mapping it in
  `src/pages/projects/[id].astro`.
- **Decision cards and "what broke" entries** are plain HTML blocks inside the Markdown
  (`.decision-grid` / `.decision` and `.log` / `.log-entry`); copy an existing project file as a template.

**Content rules to keep on the site**

- Never show the phone number, so the public resume is generated without it.
- Smart Document Redactor: no accuracy percentage until the measurement method is documented,
  and never claim compliance, "zero forensic recovery", "zero mistakes" or cost/time savings.
- FlowGraph: no speed-up or "production-grade" claims until benchmark results exist.
- The Smart Document Redactor screenshot is a **fake-data mockup** (`scripts/mockups/`), labelled
  as such on the page — regenerate it with `npm run mockups`.

**Writing section** — hidden until at least one published post exists in
`src/content/writing/`. Planned topics: LSM trees, B-trees, rate limiting.

## Intro, motion and reduced motion

- **Intro overlay** (`src/components/Intro.astro`): the first visit in a browser tab plays a ~2.2 s terminal
  sequence — `GET /backend-engineer` types out, `200 OK` appears, then the page is revealed. It has a **Skip
  intro** button (focused on open) and **Esc** also dismisses it. It plays **once per visit** (`sessionStorage`
  key `intro-seen`) and is **off for `prefers-reduced-motion`**. An inline script in `BaseLayout.astro` decides
  before first paint so repeat visits never flash it, and unlocks the page after 4 s if the intro script fails.
  To replay it while testing, clear that session-storage key or open a new tab.
- **Header monogram fold** (`SiteHeader.astro`): once the page's big title (`data-collapse-trigger`) scrolls out
  of view, the name in the header folds into the **NP** mark; scrolling back to the top expands it again.
- **Scroll reveals** (`BaseLayout.astro` + `.reveal-init` in `global.css`): elements marked `data-reveal` — plus
  headings, decision cards, log entries, diagrams, tables and images inside `.prose` — fade up once when they
  enter the viewport. Only elements below the fold at load get the hidden starting state, and only when reduced
  motion is off. Without JS or with reduced motion, everything is simply visible.
- **Number count-up** (`Numbers.astro`): each benchmark figure counts up once when the first row scrolls into
  view. The server HTML already contains the final numbers; reduced motion shows them immediately.
- **Reduced motion**: `global.css` collapses animations and transitions, and the intro, reveals and count-up
  are skipped.

## Social share image

`public/og.png` (1200×630) is rendered from `scripts/og.html` with `npm run og`. `BaseLayout.astro` points
every page's Open Graph and Twitter tags at it (`og:image`, `og:image:width/height/alt`, `summary_large_image`).
`public/apple-touch-icon.png` (180×180) is generated from `public/favicon.svg`.

## Live demo panel (home page)

The panel in the `#demo` section of the home page calls only two read-only endpoints on
`https://codesight-latest.onrender.com`:

- `GET /health` — live status and client-measured response time (20 s timeout, because Render's free tier sleeps)
- `GET /overview` — the latest analysis summary (8 s timeout)

It never calls `/analyze`, sends no keys, and calls nothing else. If the server does not answer, or the request
fails, the panel shows the saved sample in `src/data/codesight-sample.json` with a **saved sample** pill, a
banner, and the capture date. If `/overview` returns `{}` it shows a live “overview is empty” message. If
`/health` works but `/overview` fails, only the overview falls back to the saved copy.

To refresh the saved sample, capture real responses from the live API and update
`src/data/codesight-sample.json` (`capturedAt`, `elapsedMs` and the two `body` values). The file currently holds
responses captured on 2026-12-22; `root` in the saved overview is stored as `Valton13/codesight` instead of the
server's temporary clone path. The panel also shortens a live `root` path to `owner/repo` for display.

## Theme (light / dark)

The site follows the visitor's system theme by default. The toggle in the header stores
an explicit choice in `localStorage`. A tiny inline script in `BaseLayout.astro` applies
the saved choice before first paint so there is no flash.

## Deploying (Vercel)

The site is already deployed on Vercel:

- **Live URL:** <https://nilesh-portfolio-swart.vercel.app>
- **Vercel project:** `nilesh-portfolio` (linked in `.vercel/project.json`, which is not committed)
- **Environment variable:** `SITE_URL` is set to the live URL for Production, so canonical links,
  Open Graph URLs, the sitemap and `robots.txt` point to the real domain. `astro.config.mjs` uses
  the same address as its fallback.
- **GitHub repository:** <https://github.com/Valton13/portfolio>

**Deploy manually** from this folder (after Vercel is logged in on the machine):

```sh
npx vercel@latest deploy --prod --yes
```

**Automatic deploys on every push (optional, one-time):** in the Vercel dashboard, open the
`nilesh-portfolio` project → **Settings → Git** and connect the `Valton13/portfolio` GitHub
repository (this installs the Vercel GitHub app if needed). After that, every push to `main`
redeploys the site automatically.

**Changing the domain later:** update `SITE_URL` in Vercel (Project → Settings → Environment
Variables) and the fallback in `astro.config.mjs`, then redeploy.

## Build status

- [x] **Phase 0** — Setup & foundations
- [x] **Phase 1** — Home page (static) + first deploy
- [x] **Phase 2** — Project pages + architecture diagrams
- [x] **Phase 3** — Live demo panel
- [x] **Phase 4** — Intro + motion polish
- [ ] **Phase 5** — QA & phone test
- [ ] **Phase 6** — Final launch & handoff
