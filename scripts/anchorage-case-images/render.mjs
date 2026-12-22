#!/usr/bin/env node
// Renders screens.mjs to the images used by the Shared Policies case.
// Usage: node scripts/anchorage-case-images/render.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { screens } from './screens.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const images = path.resolve(here, '../../public/assets/images');
const out = path.join(images, 'cases/anchorage-policies');
fs.mkdirSync(out, { recursive: true });

// The phone files are narrower and stacked, so the text stays readable.
const SIZES = [
  { suffix: '', width: 960, scale: 2 },
  { suffix: '-phone', width: 390, scale: 3 },
];
// The hero keeps one shape at every width.
const ONE_SIZE = ['hero', 'hero-wide'];

const sizes = {};
const pageFile = path.join(here, 'render.tmp.html');
fs.writeFileSync(pageFile, `<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="./styles.css">${Object.entries(screens).map(([name, html]) => `<div id="${name}">${html}</div>`).join('')}`);

const browser = await chromium.launch();
try {
  for (const { suffix, width, scale } of SIZES) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: scale });
    await page.goto(pathToFileURL(pageFile).href);
    await page.evaluate(() => document.fonts.ready);
    for (const name of Object.keys(screens)) {
      if (suffix && ONE_SIZE.includes(name)) continue;
      const png = await page.locator(`#${name} > .shot`).screenshot();
      const file = name === 'hero-wide' ? path.join(images, 'case-anchorage.avif') : path.join(out, `${name}${suffix}.webp`);
      const image = sharp(png);
      const info = await (file.endsWith('.avif') ? image.avif({ quality: 70 }) : image.webp({ quality: 90 })).toFile(file);
      if (!file.endsWith('.avif')) sizes[`${name}${suffix}`] = { width: info.width, height: info.height };
      console.log(`${path.basename(file)} ${info.width}x${info.height} ${Math.round(info.size / 1024)} KB`);
    }
    await page.close();
  }
  // PolicyScreen.astro reads this for its width and height attributes.
  fs.writeFileSync(path.resolve(here, '../../src/data/anchorage-policies-images.json'), `${JSON.stringify(sizes, null, 2)}\n`);
} finally {
  await browser.close();
  fs.rmSync(pageFile);
}
