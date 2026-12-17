# Vite + Vanilla JS + Tailwind CSS v4 + Nunjucks — Starter

Base template for client sites: static multi-page output, Nunjucks partials, SCSS for components, Tailwind v4 for utilities.

## Requirements

- Node.js `>=22.12` (see `.nvmrc`; enforced via `engines` + `engine-strict`)
- npm

## Quick start

```bash
npm install
npm run dev      # dev server, opens /index.html
npm run build    # production build -> dist/
npm run preview  # serve dist/ locally
```

| Script                      | Purpose                                   |
| :-------------------------- | :---------------------------------------- |
| `npm run lint` / `lint:fix` | ESLint 9 (flat config) over `src/**/*.js` |
| `npm test` / `test:watch`   | Vitest + jsdom component tests (`tests/`) |

## Structure

```
src/
  *.html                   pages (each becomes an entry point automatically)
  assets/
    css/                   app.scss, _components/*.scss
    js/main.js             enable components by uncommenting
    js/components/         accordion, modals, carousels, dropdown, marquee, validationForm
  template/
    layouts/base.njk       base layout
    components/*.njk       header, footer, form, ...
    data/site.json         global `site` data (changes trigger full reload)
public/                    copied as-is to dist/ (robots.txt, favicons, og image)
tests/                     Vitest specs
.github/workflows/ci.yml   lint, format check, tests, build on push/PR
.husky/pre-commit          lint-staged on commit
```

## Templating

- `site` (from `src/template/data/site.json`) and `pageUrl` are injected into every page by `vite.config.js`. `pageUrl` is `/` for `index.html`, `/<name>` otherwise.
- Page-level values (`title`, `lang`, `metaDescription`, ...) are declared with `{% set %}` in the page itself and take priority.
- To add a page: create `src/<name>.html`. It is picked up by dev and build with no config change.

## SEO

`meta.njk` emits title, description, canonical, Open Graph and Twitter tags from `site.json` and page-level `{% set %}` values. `sitemap.xml` is generated on build from `src/*.html` and `site.url` (exclude pages in `SITEMAP_EXCLUDE` in `vite.config.js`). Update the `Sitemap:` line in `public/robots.txt` to the real domain.

## Styling

- Tailwind v4 is configured in CSS (`@theme {}`), not `tailwind.config.js`.
- Tailwind runs through `@tailwindcss/vite` only. Do not add a PostCSS Tailwind plugin; it would process styles twice.
- Component styles live in `src/assets/css/_components/`. Layering values (e.g. modal `z-index` 1000+ above the header's 100) are defined there, not as Tailwind classes in markup.

## JS components

Enable in `src/assets/js/main.js`. Behavior is driven by data attributes (see the doc comment at the top of each component). Modals manage focus (focus in, Tab trap, focus return) and the layout ships a skip-link and `prefers-reduced-motion` handling. Initial visual state (e.g. accordion closed) is set by JS, never by inline HTML styles.

## Browser support

Defined in `.browserslistrc`. A wider range means larger bundles.

## New project checklist

1. Copy the template, `git init`, update `name`/`repository` in `package.json`.
2. Edit `src/template/data/site.json` (name, **url**, meta, socials).
3. Add favicons and the og image to `public/assets/images/`; set the domain in `public/robots.txt`.
4. Enable the needed components in `main.js`.
5. `npm install && npm run lint && npm test && npm run build`.
