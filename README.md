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

| Script                      | Purpose                                       |
| :-------------------------- | :-------------------------------------------- |
| `npm run lint` / `lint:fix` | ESLint 9 (flat config) over the whole project |
| `npm test` / `test:watch`   | Vitest + jsdom component tests (`tests/`)     |

## Structure

```
src/
  *.html                   pages (each becomes an entry point automatically)
  assets/
    css/                   app.scss, _shared/, _components/ (c-*), _sections/<page>/
    js/main.js             enable components by uncommenting
    js/components/         accordion, carousels, mobileMenu, stickyHeader, videoEmbed,
                           modals, dropdown, marquee, validationForm
    js/vendor/swiper.js    Swiper with only the modules in use (lazy-loaded)
    fonts/                 self-hosted font files
  template/
    layouts/base.njk       base layout
    components/*.njk       shared macros: header, hamburger, image, video, heading, form, ...
    sections/<page>/*.njk  page sections, included by src/<page>.html
    data/*.json            every file becomes a template variable named after it
                           (site.json → `site`; a change triggers a full reload)
public/                    copied as-is to dist/ (robots.txt, favicons, og image)
tests/                     Vitest specs
.github/workflows/ci.yml      lint, format check, tests, build on push/PR
.github/workflows/pages.yml   manual GitHub Pages deploy (enable push trigger in the file)
scripts/images.mjs            WebP + srcset generation (runs before dev and build)
.husky/pre-commit          lint-staged on commit
```

## Templating

- `site` (from `src/template/data/site.json`) and `pageUrl` are injected into every page by `vite.config.js`. `pageUrl` is `/` for `index.html`, `/<name>` otherwise.
- Page-level values (`title`, `lang`, `metaDescription`, ...) are declared with `{% set %}` in the page itself and take priority.
- To add a page: create `src/<name>.html`. It is picked up by dev and build with no config change.

## Page sections

Every page is a list of sections. Page-specific sections live in
`src/template/sections/<page>/<section>.njk` and are pulled in with
`{% include %}`; shared blocks (hero, quote, banner, contact form) stay macro
calls in the page file.

Each section uses the same skeleton:

```html
<!-- section: block name + section-level utilities (background, vertical padding) -->
<section class="sway bg-cream pt-[100px]">
  <!-- c-grid: the content container (max-width + side padding) -->
  <div class="c-grid">
    <!-- wrapper: the section's layout (grid, flex, offsets) -->
    <div class="sway__wrapper grid grid-cols-2 gap-5">
      <h2 class="sway__title">...</h2>
    </div>
  </div>
</section>
```

Rules:

- **`__wrapper` is always present**, even when it holds no styles. It is
  intentional: every section has the same three levels, so adaptive styles and
  JS always have the same hook, and adding layout later does not change markup.
- **BEM names are hooks, Tailwind does the styling.** Utilities stay in the
  markup; a section gets its own SCSS file
  (`src/assets/css/_sections/<page>/_<section>.scss`) only when utilities are not
  enough.
- **Prefixes:** `c-` marks reusable components (`c-card-work`, `c-pager`);
  page sections use plain names (`sway`, `lead-article`). If two pages have a
  section with the same idea, prefix with the page (`home-perspectives`).
- **No `id` by default.** Add one only when the section is an anchor target or
  JS needs it; ids must be unique per page.
- **Data:** a section may read page context (`site`, `work`) and keep its own
  local data in `{% set %}` while the content is static. When the same section
  needs different data on different pages, turn it into a macro with props.

## SEO

`meta.njk` emits title, description, canonical, Open Graph and Twitter tags from `site.json` and page-level `{% set %}` values. `sitemap.xml` is generated on build from `src/*.html` and `site.url` (exclude pages in `SITEMAP_EXCLUDE` in `vite.config.js`). Update the `Sitemap:` line in `public/robots.txt` to the real domain.

## Styling

- Tailwind v4 is configured in CSS (`@theme {}`), not `tailwind.config.js`.
- Tailwind runs through `@tailwindcss/vite` only. Do not add a PostCSS Tailwind plugin; it would process styles twice.
- Component styles live in `src/assets/css/_components/`. Layering values (e.g. the header's `z-index` 100) are defined there, not as Tailwind classes in markup.

## JS components

Enable in `src/assets/js/main.js`. Behavior is driven by data attributes (see the doc comment at the top of each component). Modals manage focus (focus in, Tab trap, focus return) and the layout ships a skip-link and `prefers-reduced-motion` handling. Initial visual state (e.g. accordion closed) is set by JS, never by inline HTML styles.

## Browser support

Defined in `.browserslistrc`. A wider range means larger bundles.

The real floor is set by Tailwind CSS v4: **Chrome 111, Safari 16.4, Firefox 128**
(it relies on cascade layers, `@property` and `color-mix()`). Older browsers
cannot render the site at all, so there is no point in fallbacks below that line.

- `gap` is safe in both grid and flex layouts (flex `gap` needs Safari 14.1+,
  well under the floor). Use `gap-*` for spacing between siblings; do not
  replace it with margins.
- Supporting older browsers would mean moving to Tailwind v3, not patching
  individual properties.

## Adaptive

Desktop-first, the 1440 design frame is the reference; the smallest supported phone width is 320. Breakpoints (`style.css`):
`sm` 374 · `md` 768 · `lg` 1024 · `xl` 1280 · `0xl` 1366 · `1xl` 1440 · `2xl` 1536.

- **Type and spacing scale fluidly** between 320 and 1440 with the SCSS
  `fluid($min, $max)` function (rem-based `clamp()`), so most sizes need no
  breakpoint at all. Use `fluid-type()` for font sizes: it also warns at build
  time if max > 2.5 × min (WCAG 1.4.4 zoom).
- **Container:** `.c-grid` gutters go from 20px on phones (≤ 360) to 80px (1440); the
  content column is 1280px at 1440 and above.
- **Breakpoints change layout** (columns, order, visibility), not sizes.
- **Section spacing in markup:** `pt-fl-<n>`, `pb-fl-<n>`, `py-fl-<n>`,
  `mt-fl-<n>`, `mb-fl-<n>`, `gap-y-fl-<n>` (defined in `style.css`) give the
  design value `n`px at 1440 and scale down to `n / 2` at 320. Use them for
  values ≥ 40px; smaller gaps stay static (`mt-[22px]`).
- **Layout overrides** are written desktop-first with Tailwind `max-*`
  variants: `grid-cols-3 max-lg:grid-cols-1`. When a grid loses columns, reset
  spans too (`col-span-2 max-md:col-span-1`).

## Performance

Verify with PageSpeed Insights / Lighthouse after real content is in.

- **Images.** Put originals (JPG/PNG, any size) in `src/assets/images/`.
  `npm run images` (runs automatically before `dev` and `build`) writes WebP
  copies in several widths to `src/assets/images/opt/` and a manifest to
  `src/template/data/images.json` — both generated, not committed.
  Render images with the macro, never a raw `<img>`:
  ```njk
  {% import "src/template/components/image.njk" as responsive %}
  {{ responsive.img({ src: './assets/images/hero-home.jpg', width: 1440, height: 791,
                      sizes: '100vw', priority: true }) }}
  ```
  `sizes` tells the browser how wide the image is on screen (cheat sheet in the
  macro). `priority: true` only for the first-screen / LCP image; everything
  else is lazy.
- **Fonts** are self-hosted (`_shared/fonts.scss`, `src/assets/fonts/`): the
  face used on the first screen is preloaded in `utilities/font.njk`. No Google
  Fonts request (set `site.googleFont` to bring it back). Keep `fonts.scss`,
  `font.njk` and the `--font-*` tokens in `style.css` in sync.
- **JS.** Swiper loads only on pages with a slider, and only when the slider is
  near the viewport.
- **Caching** is set by the host. GitHub Pages serves everything with a
  10-minute cache and can't be configured, so PageSpeed's "Use efficient cache
  lifetimes" stays on Pages. On Netlify / Cloudflare Pages / Vercel give
  `images/`, `fonts/`, `js/`, `css/` a long `Cache-Control`.

## Pages

- `src/*.html` — one file per page. A page named `ui-kit.html` is treated as a
  **dev-only** component showcase: served by `npm run dev`, left out of
  `npm run build` and the sitemap (`BUILD_EXCLUDE` / `SITEMAP_EXCLUDE` in
  `vite.config.js`).
- `404.html` — servers return it for any missing URL (GitHub Pages and Netlify
  do it automatically; Nginx: `error_page 404 /404.html;`). Because it can be
  shown at any depth (`/blog/foo`), it sets `<base href>` from `SITE_BASE`:
  `/` by default, `/<repo>/` in the Pages workflow. Set `SITE_BASE` at build
  time if the site lives in a sub-folder on the production server.

## Workflow

The order in which a project is built. Each stage ends with something that can be
reviewed, so problems surface while they are still cheap to fix.

1. **Project review.** Read the design end to end: pages, states (hover, focus,
   error, empty), repeated blocks, fonts, colours, assets. Note gaps and
   inconsistencies in the design and agree on them before coding.
2. **Shared components.** Build everything reused on more than one page first:
   header, footer, buttons, form fields, cards, section wrappers, typography
   and spacing tokens. Add them to `ui-kit.html` so they can be checked in one place.
3. **Desktop pages, no JS.** Assemble the pages at the 1440 reference width with
   HTML, SCSS and Tailwind only. Everything must already look right and be
   usable with the keyboard.
4. **QA, round 1.** Compare against the design (spacing, type, colours), check
   semantics, headings, alt text, and run `npm run lint`, `npm test` and `npm run build`.
5. **Adaptive, step 1: 1440 → 1024.** Make the layout hold together down to the
   `lg` breakpoint (laptops, small desktops, landscape tablets).
6. **JS and logic.** Enable the components in `main.js` (menu, accordion,
   modals, sliders, forms) and add page-specific behaviour. Add tests for
   anything with state.
7. **Adaptive, step 2: 1023 → 320.** Tablets and phones. Check in a real
   browser at 768, 375 and 320, including the mobile menu and touch targets.
8. **QA, round 2.** Re-check every page at every breakpoint with JS on:
   forms, modals, focus order, reduced motion, console errors, broken links,
   `sitemap.xml` and `robots.txt`.
9. **PageSpeed Insights.** Run every page (mobile and desktop) and fix what is
   reported: image sizes and formats, font loading, unused JS/CSS, layout
   shift. Record the scores before launch.

JS comes after the desktop and first adaptive stages on purpose: layout bugs are
then never confused with script bugs, and components are written against a
layout that is already final.

## New project checklist

1. Copy the template, `git init`, update `name`/`repository` in `package.json`.
2. Edit `src/template/data/site.json`: name, **url**, meta, socials, `nav`, footer contact.
3. Add favicons and the og image to `public/assets/images/`; set the domain in `public/robots.txt`.
4. Put the palette and font tokens in `src/assets/css/style.css` (`@theme static`), the font files in `src/assets/fonts/` and match `_shared/fonts.scss` + `utilities/font.njk`.
5. Enable the needed components in `main.js`.
6. `npm install && npm run lint && npm test && npm run build`.
7. Deploy: `pages.yml` for GitHub Pages (set `SITE_BASE` if the site lives in a sub-folder), or any static host with `dist/`.

## Gotchas worth remembering

- **Tests that need real layout.** jsdom has no layout or transitions, so a test
  can pass while the browser fails (a `visibility` transition once made modal
  `focus()` a no-op). After changing an interactive component, click through it
  in a browser at 1440 and 375.
- **Open/close timers.** Hide timers (`setTimeout`) must be per element and
  cancelled when the element is shown again; a shared "close all" that also
  schedules the element being opened makes it vanish after the animation time.
- **Cascade order = `@forward` order** in `_components/index.scss`. A
  component that hides another's element (`.header__toggle` vs `.c-hamburger`)
  must come after it.
- **iOS rubber-band / status bar colour** comes from the `<html>` background,
  not `<body>`: set `--page-canvas` (see `_shared/main-setting-reset.scss`).
- **Fixed headers and anchors:** `scroll-padding-top` on `:root` equals the
  sticky bar height, so `#anchor` targets are not hidden under it.
