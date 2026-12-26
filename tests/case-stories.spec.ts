import { createHash } from 'node:crypto';
import { test, lockedTest, expect } from './fixtures';
import type { Page } from '@playwright/test';

/* The three visible cases are told as self-playing stories. Each scene says
   where its telling is in data-play: ready, playing, paused, done or taken. */
const STORIES = [
  {
    slug: 'policies-and-permissions',
    end: async (page: Page) => expect(page.locator('#problem .vault.done')).toHaveCount(40),
  },
  {
    slug: 'redefining-webinar-customization',
    end: async (page: Page) => expect(page.locator('#problem [data-reg]')).toBeChecked(),
  },
  {
    slug: 'leading-and-managing-a-design-system',
    end: async (page: Page) => expect(page.locator('#problem .readout')).toContainText('4 fixes'),
  },
];

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

/* Puts the scene's picture on screen, which is what starts it. */
async function showScene(page: Page, id: string) {
  await page.locator(`#${id}`).evaluate(sc => {
    const picture = sc.querySelector('.stage,.vaults,.bigbtns,.drift>.saves,.dots') || sc;
    picture.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
}

for (const story of STORIES) {
  const url = `/case-studies/${story.slug}`;

  test.describe(`story: ${story.slug}`, () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test('plays its first scene to the end, with one h1 and no errors', async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(url);
      await expect(page.locator('h1')).toHaveCount(1);
      await showScene(page, 'problem');
      await expect(page.locator('#problem')).toHaveAttribute('data-play', 'playing');
      await expect(page.locator('#problem')).toHaveAttribute('data-play', 'done', { timeout: 30_000 });
      await story.end(page);
      expect(errors).toEqual([]);
    });

    test('pause holds the scene and play resumes it', async ({ page }) => {
      await page.goto(url);
      await showScene(page, 'problem');
      const scene = page.locator('#problem');
      const player = page.locator('.story .player');
      await expect(scene).toHaveAttribute('data-play', 'playing');
      await player.click();
      await expect(scene).toHaveAttribute('data-play', 'paused');
      /* Let the arrival animation settle, then nothing may move on. */
      await page.waitForTimeout(800);
      const held = await scene.innerHTML();
      await page.waitForTimeout(2500);
      expect(await scene.innerHTML()).toBe(held);
      await player.click();
      await expect(scene).toHaveAttribute('data-play', 'playing');
      await expect(scene).toHaveAttribute('data-play', 'done', { timeout: 30_000 });
    });

    test('with reduced motion each scene is finished as the reader reaches it', async ({ page }) => {
      const errors = watchErrors(page);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(url);
      const scenes = page.locator('.story .scene');
      /* A scene further down must not have changed the page yet. */
      await expect(scenes.first()).toHaveAttribute('data-play', 'done');
      await expect(scenes.last()).toHaveAttribute('data-play', 'ready');
      await showScene(page, (await scenes.last().getAttribute('id'))!);
      await expect.poll(() => scenes.evaluateAll(els => els.every(el => (el as HTMLElement).dataset.play === 'done'))).toBe(true);
      await story.end(page);
      await expect(page.locator('.story .player')).toBeHidden();
      expect(errors).toEqual([]);
    });

    test('does not scroll sideways on a 375px phone', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(url);
      const ids = await page.locator('.story .scene').evaluateAll(els => els.map(el => el.id));
      for (const id of ids) {
        await showScene(page, id);
        await page.waitForTimeout(300);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBeLessThanOrEqual(375);
      }
    });
  });
}

test.describe('story controls', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('using a control inside a scene takes over from the autoplay', async ({ page }) => {
    await page.goto('/case-studies/redefining-webinar-customization');
    await showScene(page, 'problem');
    const scene = page.locator('#problem');
    await expect(scene).toHaveAttribute('data-play', 'playing');
    await scene.locator('.onoff').first().click();
    await expect(scene).toHaveAttribute('data-play', 'taken');
    const checked = await scene.locator('[data-reg]').isChecked();
    await page.waitForTimeout(4000);
    expect(await scene.locator('[data-reg]').isChecked()).toBe(checked);
  });

  test('the colour rule darkens the button text when white fails', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/case-studies/redefining-webinar-customization');
    const scene = page.locator('.story .scene').nth(2);
    await showScene(page, (await scene.getAttribute('id'))!);
    await expect(scene).toHaveAttribute('data-play', 'done');
    await page.waitForTimeout(400);
    const [button, text] = await scene.locator('.bb.ruled').evaluate(el => {
      const s = getComputedStyle(el);
      return [s.backgroundColor, s.color].map(c => c.match(/\d+/g)!.slice(0, 3).map(Number));
    });
    expect(text).toEqual(button.map(v => Math.round(v * 0.3)));
  });

  test('tells the story in Portuguese on the Portuguese page', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/pt/case-studies/redefining-webinar-customization/');
    await showScene(page, 'what-changed');
    await expect(page.locator('#what-changed .readout')).toHaveText('Cerca de 600 webinars por semana.');
  });
});

lockedTest('a story starts playing after a fresh unlock', async ({ page }) => {
  /* Swap the stored hash for a test one, so the test needs no real password. */
  const hash = createHash('sha256').update('story-test').digest('hex');
  await page.route('**/case-studies/redefining-webinar-customization', async route => {
    const res = await route.fetch();
    const body = (await res.text()).replace(/(CASE_PASSWORD_SHA256\s*=\s*['"])[0-9a-f]{64}/, `$1${hash}`);
    await route.fulfill({ response: res, body });
  });
  await page.goto('/case-studies/redefining-webinar-customization');
  await expect(page.locator('#problem')).toBeHidden();
  await page.locator('#pwInput').fill('story-test');
  await page.locator('#pwForm button[type="submit"]').click();
  await expect(page.locator('#problem')).toBeVisible();
  await showScene(page, 'problem');
  await expect(page.locator('#problem')).toHaveAttribute('data-play', 'playing');
});
