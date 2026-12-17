import { dirname } from 'node:path';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import { glob } from 'glob';
import nunjucks from 'vite-plugin-nunjucks';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SITE_DATA_PATH = path.resolve(__dirname, 'src/template/data/site.json');

function readSiteData() {
  return JSON.parse(readFileSync(SITE_DATA_PATH, 'utf-8'));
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
  const site = readSiteData();
  const pages = glob.sync('./src/*.html');
  const variables = {};

  for (const pagePath of pages) {
    // ключ — відносний шлях від кореня vite (root: './src')
    // плагін порівнює саме з таким форматом
    const key = path.basename(pagePath); // 'index.html', 'about.html' ...
    const name = path.basename(pagePath, '.html');
    const pageUrl = name === 'index' ? '/' : `/${name}`;

    variables[key] = { site, pageUrl };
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

export default defineConfig({
  base: './',
  root: './src',

  server: {
    open: '/index.html'
  },

  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: glob.sync('./src/*.html').map((f) => f.replaceAll('\\', '/')),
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
    nunjucks({
      templatesDir: path.resolve(__dirname, 'src/template'),
      variables: buildVariables()
    })
  ]
});
