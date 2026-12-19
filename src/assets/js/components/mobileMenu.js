/**
 * Mobile menu.
 *
 * HTML (see template/components/header.njk):
 *   <button data-menu-toggle aria-controls="mobile-menu" aria-expanded="false">…</button>
 *   <div id="mobile-menu" data-menu>
 *     <div data-menu-close></div>            backdrop, click closes
 *     <div role="dialog" aria-modal="true">…links…</div>
 *   </div>
 *
 * Open:  .is-open on the menu, .is-menu-open on the closest <header>,
 *        .has-menu-open on <html> (scroll lock), aria-expanded="true",
 *        `inert` on every other top-level element, focus → first link.
 * Close: toggle, Esc, backdrop, any link inside the menu, or the viewport
 *        growing past the breakpoint (the menu doesn't exist on desktop).
 * Tab / Shift+Tab cycle between the toggle and the menu links.
 *
 * @param {object} [options]
 * @param {string} [options.toggle='[data-menu-toggle]']
 * @param {string} [options.menu='[data-menu]']
 * @param {number} [options.breakpoint=1024]  min-width where the menu is gone
 * @returns {() => void} cleanup — removes listeners and closes the menu
 */
export default function MobileMenu({
  toggle: toggleSelector = '[data-menu-toggle]',
  menu: menuSelector = '[data-menu]',
  breakpoint = 1024
} = {}) {
  const toggle = document.querySelector(toggleSelector);
  const menu = document.querySelector(menuSelector);
  if (!toggle || !menu) return () => {};

  const header = toggle.closest('header');
  const root = document.documentElement;
  const labels = {
    open: toggle.getAttribute('aria-label') || 'Menu',
    close: 'Close menu'
  };
  let inerted = [];

  const isOpen = () => menu.classList.contains('is-open');

  const focusables = () => [
    toggle,
    ...menu.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ];

  // Everything outside the header (main, footer, skip link) becomes inert, so
  // screen readers and Tab stay inside the menu.
  function setInert(on) {
    if (on) {
      inerted = [...document.body.children].filter(
        (el) =>
          el !== header &&
          !el.contains(toggle) &&
          el.tagName !== 'SCRIPT' &&
          !el.inert
      );
      inerted.forEach((el) => (el.inert = true));
    } else {
      inerted.forEach((el) => (el.inert = false));
      inerted = [];
    }
  }

  function open() {
    if (isOpen()) return;
    menu.classList.add('is-open');
    header?.classList.add('is-menu-open');
    root.classList.add('has-menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', labels.close);
    setInert(true);
    menu.querySelector('a[href]')?.focus({ preventScroll: true });
  }

  function close({ returnFocus = true } = {}) {
    if (!isOpen()) return;
    menu.classList.remove('is-open');
    header?.classList.remove('is-menu-open');
    root.classList.remove('has-menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', labels.open);
    setInert(false);
    if (returnFocus) toggle.focus({ preventScroll: true });
  }

  const onToggle = () => (isOpen() ? close() : open());

  function onMenuClick(event) {
    const target = event.target;
    if (target.closest('[data-menu-close]')) close();
    // Links navigate as usual; closing first keeps the page clean on same-page anchors
    else if (target.closest('a[href]')) close({ returnFocus: false });
  }

  function onKeydown(event) {
    if (!isOpen()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }

    if (event.key === 'Tab') {
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  const desktop = window.matchMedia(`(min-width: ${breakpoint}px)`);
  const onBreakpoint = (event) => {
    if (event.matches) close({ returnFocus: false });
  };

  toggle.addEventListener('click', onToggle);
  menu.addEventListener('click', onMenuClick);
  document.addEventListener('keydown', onKeydown);
  desktop.addEventListener('change', onBreakpoint);

  return () => {
    close({ returnFocus: false });
    toggle.removeEventListener('click', onToggle);
    menu.removeEventListener('click', onMenuClick);
    document.removeEventListener('keydown', onKeydown);
    desktop.removeEventListener('change', onBreakpoint);
  };
}
