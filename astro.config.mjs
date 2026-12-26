import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import i18nPages from './integrations/i18n-pages.mjs';
import hiddenCases from './integrations/hidden-cases.mjs';

/* React is only needed in dev to mount the Retune visual-editing
   overlay. Skip the integration in prod so the production bundle
   stays React-free. */
const isDev = process.env.NODE_ENV !== 'production';

export default defineConfig({
  site: 'https://joaojacinto.com',
  integrations: [
    ...(isDev ? [react()] : []),
    /* Left out of the sitemap: the error pages, which are noindex. */
    sitemap({
      filter: (page) => !/\/(403|404|500|error)\/?$/.test(page),
    }),
    /* Every language at real URLs (/pt/, /es/, …) plus the stamps the browser
       needs to switch language in place. Must stay after sitemap(): it edits
       the sitemap file that sitemap() writes. */
    i18nPages(),
    /* Last: checks the finished pages, then overwrites the old addresses and
       images of hidden cases. */
    hiddenCases(),
  ],
  outDir: './dist',
  /* Astro 7 defaults to 'jsx', which drops whitespace between inline
     elements. Keep the Astro 6 behaviour so copy spacing doesn't change. */
  compressHTML: true,
  /* The one stylesheet (about 45 KB gzipped) is inlined into each page: it was a
     render-blocking request ahead of the first paint and of the hero intro. */
  build: { inlineStylesheets: 'always' },
  vite: {
    build: {
      /* Astro 7 (Vite 8) defaults to esnext and strips vendor prefixes such
         as -webkit-backdrop-filter that older Safari still needs. Same
         browser floor as Vite 7's default. */
      cssTarget: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    },
  },
  redirects: {
    '/en/':              '/',
    '/en/about':         '/about/',
    '/en/case-studies':  '/case-studies/',
    '/en/contact':       '/contact/',
  },
});
