/**
 * Responsive images.
 *
 * For every JPG/PNG in src/assets/images/ this writes WebP copies in several
 * widths to src/assets/images/opt/ and a manifest to
 * src/template/data/images.json, which vite.config.js exposes to templates as
 * `images`. components/image.njk reads it to build `srcset`.
 *
 *   src/assets/images/hero-home.jpg (2880 × 1582)
 *     → opt/hero-home-400.webp … opt/hero-home-2560.webp
 *     → images.json: { "hero-home": { width, height, widths: [400, …, 2560] } }
 *
 * WebP only: every browser above our floor (Tailwind v4 — Safari 16.4,
 * Chrome 111, Firefox 128) supports it, so no JPEG fallback is needed.
 * Runs before `vite` and `vite build` (predev / prebuild). Already generated
 * files that are newer than their source are skipped, so repeat runs are fast.
 * Output is not committed (.gitignore) — CI generates it.
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'src/assets/images');
const OUT = path.join(SRC, 'opt');
const MANIFEST = path.join(root, 'src/template/data/images.json');

// Candidate widths; each image gets those below its own width + its width
// (capped at the largest step — 2560px covers a 1280px slot on 2× screens).
const STEPS = [400, 600, 800, 1200, 1600, 2000, 2560];
const QUALITY = 72;

const isFresh = (out, src) =>
  existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs;

mkdirSync(OUT, { recursive: true });

const manifest = {};
let written = 0;
const started = Date.now();

const files = readdirSync(SRC).filter((f) => /\.(jpe?g|png)$/i.test(f));

for (const file of files) {
  const src = path.join(SRC, file);
  const name = path.parse(file).name;
  const { width, height } = await sharp(src).metadata();

  const max = Math.min(width, STEPS.at(-1));
  // Skip steps within 10% of the full size (1600 next to 1608 adds nothing)
  const widths = [...STEPS.filter((w) => w < max * 0.9), max];

  for (const w of widths) {
    const out = path.join(OUT, `${name}-${w}.webp`);
    if (isFresh(out, src)) continue;
    await sharp(src)
      .resize({ width: w })
      .webp({ quality: QUALITY })
      .toFile(out);
    written += 1;
  }

  manifest[name] = { width, height, widths };
}

writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);

const seconds = ((Date.now() - started) / 1000).toFixed(1);
console.log(
  `images: ${files.length} sources, ${written} new WebP files (${seconds}s)`
);
