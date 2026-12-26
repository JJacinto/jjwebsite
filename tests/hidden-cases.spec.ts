import { test, expect, HIDDEN_CASE_SLUGS } from './fixtures';
import { LANGUAGES } from '../src/i18n/languages.mjs';

/* The deploy never deletes, so a hidden case must leave something harmless at
   its old addresses. See integrations/hidden-cases.mjs. */
const PREFIXES = LANGUAGES.map(({ code }) => (code === 'en' ? '' : `/${code}`));

test.describe('hidden cases', () => {
  for (const slug of HIDDEN_CASE_SLUGS) {
    test(`${slug}: every old address only redirects to the list`, async ({ request }) => {
      for (const lang of PREFIXES) {
        const res = await request.get(`${lang}/case-studies/${slug}/`);
        const html = await res.text();
        expect(html, lang).toContain(`content="0;url=${lang}/case-studies/"`);
        expect(html, lang).toContain('noindex');
        expect(html.length, lang).toBeLessThan(600);
      }
    });
  }

  test('their images are empty', async ({ request }) => {
    for (const image of [
      '/assets/images/case-research.avif',
      '/assets/images/case-talkdesk.avif',
      '/assets/images/case-webinar.avif',
      '/assets/images/cases/sy-research/hero.webp',
      '/assets/images/cases/namecheap/hero.webp',
    ]) {
      const res = await request.get(image);
      expect((await res.body()).length, image).toBe(0);
    }
  });

  test('home and the case list show only the visible cases', async ({ page }) => {
    for (const url of ['/', '/case-studies/']) {
      await page.goto(url);
      const hrefs = await page.locator('main a[href*="/case-studies/"]').evaluateAll((els) => els.map((el) => el.getAttribute('href')));
      expect(hrefs.length, url).toBeGreaterThan(0);
      for (const slug of HIDDEN_CASE_SLUGS) expect(hrefs.join(' '), url).not.toContain(slug);
    }
  });
});
