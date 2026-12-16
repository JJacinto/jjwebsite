import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { CASES } from '../src/data/cases';

/* A visible case must never ship with a [TODO placeholder. Hidden cases are
   drafts and may keep them. Checks the case data and the built page. */
test.describe('case placeholders', () => {
  const visible = CASES.filter(c => !c.hidden);

  test('there are visible cases to check', () => {
    expect(visible.length).toBeGreaterThan(0);
  });

  for (const c of visible) {
    test(`${c.slug} has no [TODO placeholder`, () => {
      expect(JSON.stringify(c), 'case data in src/data/cases.ts').not.toContain('[TODO');
      const built = join(process.cwd(), 'dist', 'case-studies', c.slug, 'index.html');
      expect(existsSync(built), `built page ${built}`).toBe(true);
      expect(readFileSync(built, 'utf8'), 'built page').not.toContain('[TODO');
    });
  }
});
