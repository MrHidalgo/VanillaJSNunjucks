// ─── DOM ──────────────────────────────────────────────────────────────────────

/** @param {string} sel @param {Element|Document} [ctx] */
export const $ = (sel, ctx = document) => ctx.querySelector(sel);

/** @param {string} sel @param {Element|Document} [ctx] */
export const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ─── EVENTS ───────────────────────────────────────────────────────────────────

/**
 * Debounce: delays execution until after `wait` ms of inactivity.
 * @param {Function} fn
 * @param {number} wait
 */
export function debounce(fn, wait = 200) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/**
 * Throttle: executes at most once per `limit` ms.
 * @param {Function} fn
 * @param {number} limit
 */
export function throttle(fn, limit = 100) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= limit) {
      last = now;
      fn(...args);
    }
  };
}

// ─── MISC ─────────────────────────────────────────────────────────────────────

/**
 * Lock / unlock body scroll.
 * @param {boolean} lock
 */
export function lockScroll(lock) {
  document.body.classList.toggle('is-hide-scroll', lock);
}

/**
 * Check if an element is visible (not hidden via display/visibility).
 * @param {Element} el
 */
export const isVisible = (el) => getComputedStyle(el).display !== 'none';
