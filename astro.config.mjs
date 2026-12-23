// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * `SITE_URL` is the public address of the deployed site.
 * It is used for canonical links, Open Graph URLs, the sitemap and robots.txt.
 * The live site is https://nilesh-portfolio-swart.vercel.app
 */
const site = process.env.SITE_URL || 'https://nilesh-portfolio-swart.vercel.app';

// https://astro.build/config
export default defineConfig({
  site,
  output: 'static',
  devToolbar: { enabled: false },
  integrations: [sitemap()],
});
