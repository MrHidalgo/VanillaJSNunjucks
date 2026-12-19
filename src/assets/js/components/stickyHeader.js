/**
 * Sticky header — toggles `.is-scrolled` once the page is scrolled past an offset.
 *
 * Markup API:
 *   <header data-sticky-header data-sticky-offset="40">
 *     data-sticky-header   — enables the component
 *     data-sticky-offset   — scroll distance (px) before the header switches; default 40
 *
 * All visuals (background, shrink, logo scale) live in header.scss and are
 * driven by the class with CSS transitions — the script only reports state.
 *
 * Implementation: an IntersectionObserver watches an invisible sentinel that is
 * `offset` px tall at the very top of the page. When the sentinel leaves the
 * viewport, the page has been scrolled past the offset. No scroll listeners,
 * no layout reads on scroll. Works in every evergreen browser (Safari 12.1+).
 */

const DEFAULT_OFFSET = 40;
const SCROLLED_CLASS = 'is-scrolled';

function createSentinel(offset) {
  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.dataset.stickySentinel = '';
  // Absolutely positioned at the document top, so it never affects layout.
  Object.assign(sentinel.style, {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '1px',
    height: `${offset}px`,
    pointerEvents: 'none',
    visibility: 'hidden'
  });
  document.body.prepend(sentinel);
  return sentinel;
}

/**
 * @param {string} selector
 * @returns {() => void} cleanup — disconnects the observer and removes the sentinel
 */
export default function StickyHeader(selector = '[data-sticky-header]') {
  const header = document.querySelector(selector);
  if (!header) return () => {};

  const offset =
    Number.parseInt(header.dataset.stickyOffset, 10) || DEFAULT_OFFSET;
  const setScrolled = (isScrolled) =>
    header.classList.toggle(SCROLLED_CLASS, isScrolled);

  // Fallback for very old engines: never break the page, keep the static header.
  if (!('IntersectionObserver' in window)) return () => {};

  const sentinel = createSentinel(offset);
  const observer = new IntersectionObserver(([entry]) =>
    setScrolled(!entry.isIntersecting)
  );
  observer.observe(sentinel);

  return () => {
    observer.disconnect();
    sentinel.remove();
    setScrolled(false);
  };
}
