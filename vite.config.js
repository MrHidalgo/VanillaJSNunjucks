import { dirname } from 'node:path';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import { glob } from 'glob';
import nunjucks from 'vite-plugin-nunjucks';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'src/template/data');
const SITE_DATA_PATH = path.join(DATA_DIR, 'site.json');

function readSiteData() {
  return JSON.parse(readFileSync(SITE_DATA_PATH, 'utf-8'));
}

/**
 * Every *.json in src/template/data becomes a template variable named after
 * the file: site.json → `site`, work.json → `work`, …
 */
function readTemplateData() {
  const data = {};
  for (const file of glob.sync('*.json', { cwd: DATA_DIR })) {
    data[path.basename(file, '.json')] = JSON.parse(
      readFileSync(path.join(DATA_DIR, file), 'utf-8')
    );
  }
  return data;
}

/**
 * vite-plugin-nunjucks variables API:
 *   { 'index.html': { ...vars }, 'about.html': { ...vars } }
 *
 * Щоб не дублювати site в кожній сторінці вручну — будуємо об'єкт
 * автоматично для всіх .html файлів у src/, вставляючи { site } у кожен.
 *
 * Page-level змінні (title, lang, metaDescription тощо) оголошуються
 * через {% set %} у самому .html файлі — вони мають пріоритет.
 */
function buildVariables() {
  const data = readTemplateData();
  const pages = glob.sync('./src/*.html');
  const variables = {};

  for (const pagePath of pages) {
    // ключ — відносний шлях від кореня vite (root: './src')
    // плагін порівнює саме з таким форматом
    const key = path.basename(pagePath); // 'index.html', 'about.html' ...
    const name = path.basename(pagePath, '.html');
    const pageUrl = name === 'index' ? '/' : `/${name}`;

    // `year` feeds the footer copyright line ({{ year }}).
    // `basePath` is the site's root on the server ('/' in production,
    // '/<repo>/' on GitHub Pages via SITE_BASE in the Pages workflow). Only
    // 404.html uses it (<base href>), because the server returns that page for
    // any missing URL, so its relative ./ paths can't rely on the address.
    variables[key] = {
      ...data,
      pageUrl,
      year: new Date().getFullYear(),
      basePath: process.env.SITE_BASE || '/'
    };
  }

  return variables;
}

/**
 * Watcher: при зміні будь-якого файлу в src/template/data/
 * надсилає full-reload без перезапуску сервера.
 */
function watchTemplateData() {
  return {
    name: 'watch-template-data',
    configureServer(server) {
      const dataDir = path.resolve(__dirname, 'src/template/data');
      server.watcher.add(dataDir);
      server.watcher.on('change', (filePath) => {
        if (!filePath.startsWith(dataDir)) return;
        server.ws.send({ type: 'full-reload' });
      });
    }
  };
}

// Pages kept out of search results (and the sitemap). `ui-kit.html` is the
// convention for an internal component showcase.
const SITEMAP_EXCLUDE = new Set(['404', 'ui-kit']);
// Dev-only pages: served by `npm run dev`, not part of `npm run build`.
const BUILD_EXCLUDE = new Set(['ui-kit']);

/**
 * Emits sitemap.xml at build time from the top-level src/*.html pages and
 * `site.url`. Pages listed in SITEMAP_EXCLUDE are skipped.
 */
function sitemap() {
  return {
    name: 'emit-sitemap',
    apply: 'build',
    generateBundle() {
      const { url } = readSiteData();
      const base = url.replace(/\/$/, '');
      const entries = glob
        .sync('./src/*.html')
        .map((f) => path.basename(f, '.html'))
        .filter((name) => !SITEMAP_EXCLUDE.has(name))
        .sort()
        .map(
          (name) =>
            `  <url><loc>${base}${name === 'index' ? '/' : `/${name}`}</loc></url>`
        );

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`
      });
    }
  };
}

/**
 * Nunjucks filter: `'./assets/images/hero-home.jpg' | imageMeta`
 * → { width, height, widths } from src/template/data/images.json (written by
 * scripts/images.mjs), or null if the image has no generated copies.
 * A filter rather than a template variable because macros pulled in with
 * `{% import %}` don't see page variables, but filters are global.
 * The manifest is re-read when it changes, so `npm run images` during dev is
 * picked up on the next render.
 */
const IMAGES_MANIFEST = path.join(DATA_DIR, 'images.json');
let imagesCache = { mtime: 0, data: {} };

function imageMeta(src = '') {
  try {
    const { mtimeMs } = statSync(IMAGES_MANIFEST);
    if (mtimeMs !== imagesCache.mtime) {
      imagesCache = {
        mtime: mtimeMs,
        data: JSON.parse(readFileSync(IMAGES_MANIFEST, 'utf-8'))
      };
    }
  } catch {
    return null; // no manifest yet → macro falls back to the original file
  }
  const name = path.parse(String(src)).name;
  return imagesCache.data[name] || null;
}

export default defineConfig({
  base: './',
  root: './src',
  // `root` is ./src, so Vite would otherwise look for src/public.
  publicDir: '../public',

  server: {
    open: '/index.html'
  },

  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      // ui-kit.html is a dev-only showcase (npm run dev → /ui-kit.html);
      // it isn't part of the production build.
      input: glob
        .sync('./src/*.html')
        .filter((f) => !BUILD_EXCLUDE.has(path.basename(f, '.html')))
        .map((f) => f.replaceAll('\\', '/')),
      output: {
        entryFileNames: 'js/[name].js',
        chunkFileNames: 'js/[name].js',
        assetFileNames: ({ name = '' }) => {
          if (/\.css$/.test(name)) return 'css/[name][extname]';
          if (/\.(png|jpe?g|gif|svg|webp|ico)$/.test(name))
            return 'images/[name][extname]';
          if (/\.(woff2?|ttf|svg|otf|eot)$/.test(name))
            return 'fonts/[name][extname]';
          return 'assets/[name][extname]';
        }
      }
    }
  },

  plugins: [
    tailwindcss(),
    watchTemplateData(),
    sitemap(),
    nunjucks({
      templatesDir: path.resolve(__dirname, 'src/template'),
      variables: buildVariables(),
      nunjucksEnvironment: { filters: { imageMeta } }
    })
  ]
});
