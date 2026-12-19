import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import MobileMenu from '../src/assets/js/components/mobileMenu.js';

// jsdom has no matchMedia — a stub whose "change" we can fire by hand.
let mediaListener;
function matchMediaStub() {
  return {
    matches: false,
    addEventListener: (_type, cb) => (mediaListener = cb),
    removeEventListener: () => (mediaListener = undefined)
  };
}

function render() {
  document.body.innerHTML = `
    <a href="#main" class="skip-link">Skip</a>
    <header class="header">
      <button data-menu-toggle aria-label="Menu" aria-expanded="false" aria-controls="mobile-menu"></button>
      <div id="mobile-menu" data-menu>
        <div data-menu-close></div>
        <div role="dialog">
          <a href="./community.html">Community</a>
          <a href="./about.html">About</a>
        </div>
      </div>
    </header>
    <main id="main"></main>
    <footer></footer>`;
  return {
    toggle: document.querySelector('[data-menu-toggle]'),
    menu: document.querySelector('[data-menu]'),
    header: document.querySelector('header'),
    links: document.querySelectorAll('[data-menu] a')
  };
}

const key = (k, opts = {}) =>
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, ...opts })
  );

describe('MobileMenu', () => {
  let cleanup;

  beforeEach(() => {
    vi.stubGlobal('matchMedia', vi.fn(matchMediaStub));
  });

  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    document.documentElement.className = '';
  });

  it('is a no-op without the markup', () => {
    document.body.innerHTML = '';
    expect(() => MobileMenu()()).not.toThrow();
  });

  it('opens: classes, aria, scroll lock, inert page, focus on first link', () => {
    const { toggle, menu, header, links } = render();
    cleanup = MobileMenu();
    toggle.click();

    expect(menu.classList.contains('is-open')).toBe(true);
    expect(header.classList.contains('is-menu-open')).toBe(true);
    expect(document.documentElement.classList.contains('has-menu-open')).toBe(
      true
    );
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Close menu');
    expect(document.querySelector('main').inert).toBe(true);
    expect(document.querySelector('footer').inert).toBe(true);
    expect(document.querySelector('.skip-link').inert).toBe(true);
    expect(header.inert).toBeFalsy();
    expect(document.activeElement).toBe(links[0]);
  });

  it('closes with the toggle and restores everything', () => {
    const { toggle, menu } = render();
    cleanup = MobileMenu();
    toggle.click();
    toggle.click();

    expect(menu.classList.contains('is-open')).toBe(false);
    expect(document.documentElement.classList.contains('has-menu-open')).toBe(
      false
    );
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Menu');
    expect(document.querySelector('main').inert).toBe(false);
    expect(document.activeElement).toBe(toggle);
  });

  it('closes on Escape, backdrop click and link click', () => {
    const { toggle, menu, links } = render();
    cleanup = MobileMenu();

    toggle.click();
    key('Escape');
    expect(menu.classList.contains('is-open')).toBe(false);

    toggle.click();
    document.querySelector('[data-menu-close]').click();
    expect(menu.classList.contains('is-open')).toBe(false);

    toggle.click();
    links[1].addEventListener('click', (e) => e.preventDefault()); // no jsdom navigation
    links[1].click();
    expect(menu.classList.contains('is-open')).toBe(false);
  });

  it('keeps Tab inside the menu (toggle ↔ last link)', () => {
    const { toggle, links } = render();
    cleanup = MobileMenu();
    toggle.click();

    links[1].focus();
    key('Tab');
    expect(document.activeElement).toBe(toggle);

    key('Tab', { shiftKey: true });
    expect(document.activeElement).toBe(links[1]);
  });

  it('closes when the viewport reaches the desktop breakpoint', () => {
    const { toggle, menu } = render();
    cleanup = MobileMenu();
    toggle.click();

    mediaListener({ matches: true });
    expect(menu.classList.contains('is-open')).toBe(false);
  });

  it('does not touch elements that were already inert', () => {
    const { toggle } = render();
    const footer = document.querySelector('footer');
    footer.inert = true;
    cleanup = MobileMenu();
    toggle.click();
    toggle.click();
    expect(footer.inert).toBe(true);
  });
});
