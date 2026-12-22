# Nilesh Pradhan — Portfolio

Personal portfolio of **Nilesh Pradhan**, backend-focused software engineer and student.
Built with [Astro](https://astro.build) as a static site, designed to be deployed free on Vercel.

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

## Folder map

```text
MY_Portfolio/
├── public/
│   ├── favicon.svg          Site icon
│   └── resume.pdf           Public, phone-free resume (generated — see below)
├── scripts/
│   ├── resume.html          Source for the public resume
│   └── build-resume.sh      Prints resume.html to public/resume.pdf
├── src/
│   ├── components/          Header, footer, theme toggle
│   ├── content/
│   │   ├── projects/        One Markdown file per project
│   │   └── writing/         One Markdown file per published post
│   ├── data/site.ts         Name, role, links, email — edit here first
│   ├── layouts/BaseLayout.astro   HTML head, SEO tags, page shell
│   ├── pages/
│   │   ├── index.astro      Home page
│   │   ├── llms.txt.ts      Plain-text summary for AI assistants
│   │   └── robots.txt.ts    Crawler rules + sitemap pointer
│   ├── styles/global.css    Design tokens (colours, type, spacing) + base styles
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
stack: [Python, Redis]
repo: https://github.com/Valton13/example
live: https://example.com
result:
  value: "2x faster"
  label: One proven result, if you have one.
---

Write the project story here in Markdown.
```

**Writing section** — hidden until at least one published post exists in
`src/content/writing/`. Planned topics: LSM trees, B-trees, rate limiting.

## Theme (light / dark)

The site follows the visitor's system theme by default. The toggle in the header stores
an explicit choice in `localStorage`. A tiny inline script in `BaseLayout.astro` applies
the saved choice before first paint so there is no flash.

## Deploying (Vercel)

1. Push this folder to a GitHub repository.
2. In Vercel, **Add New → Project** and import that repository. Framework preset: **Astro**.
   No build settings need changing (`npm run build`, output `dist`).
3. Set an environment variable `SITE_URL` to the site's public address (for example
   `https://your-project.vercel.app`) so canonical links, Open Graph URLs, the sitemap and
   `robots.txt` point to the real domain. Also update the fallback in `astro.config.mjs`
   if you want builds without that variable to use the same address.
4. Every push to the main branch redeploys automatically.

## Build status

- [x] **Phase 0** — Setup & foundations
- [x] **Phase 1** — Home page (static) + first deploy
- [ ] **Phase 2** — Project pages + architecture diagrams
- [ ] **Phase 3** — Live demo panel
- [ ] **Phase 4** — Intro + motion polish
- [ ] **Phase 5** — QA & phone test
- [ ] **Phase 6** — Final launch & handoff
