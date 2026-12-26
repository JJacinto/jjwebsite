import { test, expect } from './fixtures';

const CASE_URL = '/case-studies/redefining-webinar-customization';
const EXPECTED_TOC_COUNT = 6;

test.describe('side TOC scroll-spy', () => {
  test('has every section as an anchor', async ({ page }) => {
    await page.goto(CASE_URL);
    await expect(page.locator('.case-toc a[data-toc-target]')).toHaveCount(EXPECTED_TOC_COUNT);
  });

  test('active link tracks the section under the 35% activation line', async ({ page }) => {
    await page.goto(CASE_URL);

    const targets = await page.locator('.case-toc a[data-toc-target]').evaluateAll(
      els => els.map(el => el.getAttribute('data-toc-target') as string)
    );
    expect(targets.length).toBe(EXPECTED_TOC_COUNT);

    /* Skip the first (it's active by default before any scroll) and
       the last (fade zone near the wrap bottom may drop pointer-
       events and the active link). Walk the middle anchors and
       assert the active link is either the target itself or the
       immediate predecessor — short sections can straddle the
       activation line, so a one-anchor tolerance keeps this from
       flaking without losing meaningful coverage. */
    for (let i = 1; i < targets.length - 1; i++) {
      const id = targets[i];
      await page.evaluate((targetId) => {
        const el = document.getElementById(targetId);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        // Park the section's top just below the 35% activation line
        // (i.e. 30% from the viewport top) so it's the deepest one
        // that's crossed.
        const targetY = window.innerHeight * 0.30;
        window.scrollTo({ top: window.scrollY + rect.top - targetY, behavior: 'instant' as ScrollBehavior });
      }, id);

      // The script paints on scroll; give the next frame a chance to land.
      await page.waitForFunction(() => true);
      await page.waitForTimeout(50);

      const activeId = await page.locator('.case-toc a.is-active').first().getAttribute('data-toc-target');
      const allowed = new Set([targets[i], targets[i - 1]]);
      expect(allowed.has(activeId ?? ''), `expected active to be ${id} or ${targets[i - 1]}, got ${activeId}`).toBe(true);

      // Exactly one active link at any time.
      await expect(page.locator('.case-toc a.is-active')).toHaveCount(1);
    }
  });

  /* The case now opens on a full-width story, where there is no room for the
     TOC. It comes back over the text column, so that is where it is measured. */
  test('shows only where it clears the case text', async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 800 });
    await page.goto(CASE_URL);
    await expect(page.locator('.case-toc-rail')).toBeHidden();
    const toSummary = () => page.locator('#case-summary').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    const rail = page.locator('.case-toc-rail');
    for (const width of [1100, 1280, 1360, 1440, 1600]) {
      await page.setViewportSize({ width, height: 800 });
      await toSummary();
      await expect.poll(() => page.evaluate(() => {
        const railEl = document.querySelector('.case-toc-rail')!;
        const column = document.querySelector('.case-wrap .story ~ .container')!;
        const textEnd = column.getBoundingClientRect().right - parseFloat(getComputedStyle(column).paddingRight);
        const clears = railEl.getBoundingClientRect().left >= textEnd;
        return clears === (getComputedStyle(railEl).visibility === 'visible');
      }), `rail at ${width}px`).toBe(true);
    }
    await expect(rail).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 800 });
    await toSummary();
    await expect(rail).toBeHidden();
  });
});
