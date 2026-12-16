import { test, expect, type Page } from './fixtures';

/* Focus stays inside the compose modal and the mobile menu while they are
   open, Escape closes them from anywhere, and focus goes back to the opener. */

async function insideModal(page: Page) {
  return page.evaluate(() => !!document.activeElement?.closest('#compose-modal'));
}

test.describe('compose modal focus', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact');
  });

  test('Tab and Shift+Tab never leave the dialog', async ({ page }) => {
    const opener = page.locator('#compose-open');
    await opener.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#compose-backdrop')).toHaveClass(/is-open/);
    expect(await insideModal(page)).toBe(true);

    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      expect(await insideModal(page)).toBe(true);
    }
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Shift+Tab');
      expect(await insideModal(page)).toBe(true);
    }
  });

  test('page behind is inert while open and restored after', async ({ page }) => {
    await page.locator('#compose-open').click();
    await expect(page.locator('main')).toHaveJSProperty('inert', true);
    await expect(page.locator('#nav')).toHaveJSProperty('inert', true);
    await page.keyboard.press('Escape');
    await expect(page.locator('main')).toHaveJSProperty('inert', false);
    await expect(page.locator('#nav')).toHaveJSProperty('inert', false);
  });

  test('Escape closes it and returns focus to the opener', async ({ page }) => {
    const opener = page.locator('#compose-open');
    await opener.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#compose-backdrop')).toHaveClass(/is-open/);

    await page.keyboard.press('Escape');
    await expect(page.locator('#compose-backdrop')).not.toHaveClass(/is-open/);
    await expect(opener).toBeFocused();
  });

  test('Escape works after focus was moved to the page body', async ({ page }) => {
    await page.locator('#compose-open').click();
    await expect(page.locator('#compose-backdrop')).toHaveClass(/is-open/);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('Escape');
    await expect(page.locator('#compose-backdrop')).not.toHaveClass(/is-open/);
  });
});

test.describe('mobile menu focus', () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/contact');
  });

  test('Tab stays in the bar and the menu, Escape closes and returns to the button', async ({ page }) => {
    const toggle = page.locator('#navToggle');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#mobileMenu')).toHaveClass(/open/);
    await expect(page.locator('main')).toHaveJSProperty('inert', true);
    expect(await page.evaluate(() => !!document.activeElement?.closest('#mobileMenu'))).toBe(true);

    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      const ok = await page.evaluate(
        () => !!document.activeElement?.closest('#mobileMenu, #nav'),
      );
      expect(ok).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(page.locator('#mobileMenu')).not.toHaveClass(/open/);
    await expect(page.locator('main')).toHaveJSProperty('inert', false);
    await expect(toggle).toBeFocused();
  });
});

test.describe('settings button name', () => {
  test('starts with its visible text, in every language', async ({ page }) => {
    for (const lang of ['', '/pt', '/es', '/fr', '/de', '/zh', '/ja']) {
      await page.goto(`${lang}/contact`);
      const btn = page.locator('#settingsBtn');
      const visible = ((await btn.innerText()) || '').trim();
      expect(visible.length).toBeGreaterThan(0);
      const name = await page.evaluate(() => {
        const b = document.getElementById('settingsBtn')!;
        return b.getAttribute('aria-label') ||
          (b.getAttribute('aria-labelledby') || '').split(/\s+/)
            .map((id) => document.getElementById(id)?.textContent?.trim() || '')
            .join(' ');
      });
      expect(name.toLowerCase().startsWith(visible.toLowerCase())).toBe(true);
      expect(name.length).toBeGreaterThan(visible.length + 3);
    }
  });
});
