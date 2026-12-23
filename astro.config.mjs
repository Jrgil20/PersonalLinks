// @ts-check
import { defineConfig } from 'astro/config';

// Defaults target GitHub Pages project site: https://jrgil20.github.io/PersonalLinks/
// Override SITE_URL and BASE_PATH when deploying to a root domain (Netlify, Vercel, etc.).
const site = process.env.SITE_URL ?? 'https://jrgil20.github.io';
const base = process.env.BASE_PATH ?? '/PersonalLinks';

// https://astro.build/config
export default defineConfig({
  site,
  base,

  // Build optimisations
  build: {
    assets: 'assets',
    inlineStylesheets: 'auto'
  },

  // Development server
  server: {
    port: 4321,
    host: true
  }
});
