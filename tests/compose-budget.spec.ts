import { test, expect } from './fixtures';

/* Budget bands ($3k to $25k+) are freelance language: they belong to the
   "I have a project" intent only, never to hiring, chat or book-a-call. */
test.describe('compose modal budget field', () => {
  test('budget bands show only for the project intent', async ({ page }) => {
    await page.goto('/contact/');
    await page.locator('#compose-open').click();
    await expect(page.locator('#compose-modal')).toBeVisible();

    const budget = page.locator('input[name="proj-budget"]');
    await expect(budget).toHaveCount(5);

    // Default intent is chat: no budget visible.
    await expect(page.locator('#compose-fields-project')).toBeHidden();
    await expect(budget.first()).toBeHidden();

    // Hiring: no budget visible, and none inside the hiring fields.
    await page.getByRole('radio', { name: /I.m hiring/ }).click();
    await expect(page.locator('#compose-fields-hiring')).toBeVisible();
    await expect(page.locator('#compose-fields-project')).toBeHidden();
    await expect(budget.first()).toBeHidden();
    await expect(page.locator('#compose-fields-hiring')).not.toContainText(/\$\d+k|budget/i);

    // Project: budget bands visible.
    await page.getByRole('radio', { name: 'I have a project' }).click();
    await expect(page.locator('#compose-fields-project')).toBeVisible();
    await expect(page.locator('#proj-budget-label')).toBeVisible();
    await expect(budget.first()).toBeVisible();
    await expect(page.locator('#compose-fields-project')).toContainText('$25k+');

    // Back to hiring: hidden again.
    await page.getByRole('radio', { name: /I.m hiring/ }).click();
    await expect(budget.first()).toBeHidden();
  });
});
