/* Retires hidden cases (hidden: true in src/data/cases.ts) from the live site.

   A hidden case is not built, but that alone does not take it offline: the
   deploy copies dist/ over the web root and never deletes, so a page or image
   from an earlier deploy stays reachable at its old address. So after the build,
   for every hidden case, this:
   - writes a small redirect to the case list at its old address, in every language;
   - empties its images in dist/. The originals stay untouched in public/.
   Both land on top of the old files at the next deploy.

   It also fails the build if a page, script, sitemap or llms.txt still mentions
   a hidden case. To bring a case back, remove its hidden flag and restore the
   lines that mention it. */
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CASES } from '../src/data/cases.ts';
import { LANGUAGES } from '../src/i18n/languages.mjs';

const LIST = '/case-studies/';
const TEXT_FILE = /\.(html|js|css|json|xml|txt|svg|webmanifest)$/;

const stub = (site, target) => `<!doctype html><title>João Jacinto</title><meta http-equiv="refresh" content="0;url=${target}"><meta name="robots" content="noindex"><link rel="canonical" href="${site}${target}"><body><a href="${target}">${target}</a></body>`;

async function filesIn(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries.filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name));
}

export default function hiddenCases() {
  let site = '';
  return {
    name: 'hidden-cases',
    hooks: {
      'astro:config:done': ({ config }) => { site = config.site.replace(/\/$/, ''); },
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const inDist = (urlPath) => path.join(outDir, ...urlPath.split('/').filter(Boolean));
        const hidden = CASES.filter((c) => c.hidden);

        const traces = hidden.flatMap((c) => [c.slug, c.img, c.assetDir].filter(Boolean));
        for (const file of (await filesIn(outDir)).filter((f) => TEXT_FILE.test(f))) {
          const text = await readFile(file, 'utf8');
          const found = traces.find((t) => text.includes(t));
          if (found) throw new Error(`Hidden case still mentioned: "${found}" in ${path.relative(outDir, file)}`);
        }

        for (const c of hidden) {
          const images = [inDist(c.img), ...(c.assetDir ? await filesIn(inDist(c.assetDir)) : [])];
          for (const image of images) {
            await stat(image); // a wrong path must fail, not create a stray file
            await writeFile(image, '');
          }
          for (const { code } of LANGUAGES) {
            const prefix = code === 'en' ? '' : `/${code}`;
            const page = inDist(`${prefix}${LIST}${c.slug}/index.html`);
            await mkdir(path.dirname(page), { recursive: true });
            await writeFile(page, stub(site, prefix + LIST));
          }
          logger.info(`${c.slug}: redirected in ${LANGUAGES.length} languages, ${images.length} images emptied`);
        }
      },
    },
  };
}
