import { lockedTest as test, expect } from './fixtures';

const CASE_URL = '/case-studies/designing-a-support-chat-experience';

test.describe('case-study password gate', () => {
  test('locked state hides case content and shows overlay', async ({ page }) => {
    await page.goto(CASE_URL);
    await expect(page.locator('#case-content')).toBeHidden();
    await expect(page.locator('#pw-overlay')).toBeVisible();
    await expect(page.locator('#pwInput')).toBeFocused();
  });

  test('public abstract (hero, summary, outcomes) is visible while locked', async ({ page }) => {
    await page.goto(CASE_URL);
    const overlay = page.locator('#pw-overlay');
    await expect(overlay.locator('.case-gate-head .case-cat')).toBeVisible();
    await expect(overlay.locator('.case-gate-head .case-title')).toBeVisible();
    await expect(overlay.locator('.case-gate-head .case-subtitle')).toBeVisible();
    await expect(overlay.locator('.case-summary')).toBeVisible();
    await expect(overlay.locator('.case-summary-row')).toHaveCount(4);
    await expect(page.locator('#case-content')).toBeHidden();
  });

  test('a matching SHA-256 digest unlocks and persists in sessionStorage', async ({ page }) => {
    await page.goto(CASE_URL);
    // Make digest() return the stored digest, so the compare is exercised
    // without the password appearing in the tests.
    await page.evaluate(() => {
      const hex: string = (window as any).eval('CASE_PASSWORD_SHA256');
      const bytes = new Uint8Array(hex.match(/../g)!.map(h => parseInt(h, 16)));
      (crypto.subtle as any).digest = async () => bytes.buffer;
    });
    await page.locator('#pwInput').fill('anything');
    await page.locator('#pwForm button[type="submit"]').click();

    await expect(page.locator('#case-content')).toBeVisible();
    await expect(page.locator('#pw-overlay')).toBeHidden();

    const flag = await page.evaluate(() => sessionStorage.getItem('jj-case-unlocked'));
    expect(flag).toBe('1');
  });

  test('the digest constant is a SHA-256 hex and a wrong input does not match it', async ({ page }) => {
    await page.goto(CASE_URL);
    const r = await page.evaluate(async () => {
      const w = window as any;
      const stored: string = w.eval('CASE_PASSWORD_SHA256');
      const wrong: string = await w.eval("jjSha256Hex('wrong')");
      return { stored, wrong };
    });
    expect(r.stored).toMatch(/^[0-9a-f]{64}$/);
    expect(r.wrong).toMatch(/^[0-9a-f]{64}$/);
    expect(r.wrong).not.toBe(r.stored);
  });

  test('wrong password shakes the input, clears it, and shows an error', async ({ page }) => {
    await page.goto(CASE_URL);
    const input = page.locator('#pwInput');
    await input.fill('wrong');
    await page.locator('#pwForm button[type="submit"]').click();

    await expect(input).toHaveClass(/pw-shake/);
    await expect(input).toHaveValue('');
    await expect(page.locator('#pwError')).toHaveText(/incorrect/i);

    // Class is removed on animationend — give it a beat, then assert clean state.
    await expect(input).not.toHaveClass(/pw-shake/, { timeout: 3_000 });

    // Still locked: overlay remains, content still hidden.
    await expect(page.locator('#case-content')).toBeHidden();
    await expect(page.locator('#pw-overlay')).toBeVisible();
  });
});
