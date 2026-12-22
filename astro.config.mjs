// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * `SITE_URL` is the public address of the deployed site.
 * It is used for canonical links, Open Graph URLs, the sitemap and robots.txt.
 * Set it in Vercel (or a local .env file) to your real domain.
 * TODO (Phase 1): set the real Vercel URL after the first deploy.
 */
const site = process.env.SITE_URL || 'https://nilesh-portfolio.vercel.app';

// https://astro.build/config
export default defineConfig({
  site,
  output: 'static',
  devToolbar: { enabled: false },
  integrations: [sitemap()],
});
