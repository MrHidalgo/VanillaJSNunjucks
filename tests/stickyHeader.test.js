import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import StickyHeader from '../src/assets/js/components/stickyHeader.js';

// jsdom has no IntersectionObserver — a minimal controllable stub.
let observerCallback;
class IntersectionObserverStub {
  constructor(callback) {
    observerCallback = callback;
  }
  observe() {}
  disconnect() {}
}

function render(attrs = '') {
  document.body.innerHTML = `<header class="header" data-sticky-header ${attrs}></header>`;
  return document.querySelector('[data-sticky-header]');
}

describe('StickyHeader', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', IntersectionObserverStub);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('returns a no-op cleanup when the header is missing', () => {
    document.body.innerHTML = '';
    expect(() => StickyHeader('[data-sticky-header]')()).not.toThrow();
  });

  it('adds a sentinel with the offset from data-sticky-offset', () => {
    render('data-sticky-offset="120"');
    StickyHeader();
    const sentinel = document.querySelector('[data-sticky-sentinel]');
    expect(sentinel).not.toBeNull();
    expect(sentinel.style.height).toBe('120px');
  });

  it('falls back to a 40px offset', () => {
    render();
    StickyHeader();
    expect(document.querySelector('[data-sticky-sentinel]').style.height).toBe(
      '40px'
    );
  });

  it('toggles .is-scrolled when the sentinel leaves / re-enters the viewport', () => {
    const header = render();
    StickyHeader();
    observerCallback([{ isIntersecting: false }]);
    expect(header.classList.contains('is-scrolled')).toBe(true);
    observerCallback([{ isIntersecting: true }]);
    expect(header.classList.contains('is-scrolled')).toBe(false);
  });

  it('cleanup removes the sentinel and the state', () => {
    const header = render();
    const cleanup = StickyHeader();
    observerCallback([{ isIntersecting: false }]);
    cleanup();
    expect(document.querySelector('[data-sticky-sentinel]')).toBeNull();
    expect(header.classList.contains('is-scrolled')).toBe(false);
  });

  it('keeps the static header when IntersectionObserver is unavailable', () => {
    vi.unstubAllGlobals();
    const original = window.IntersectionObserver;
    delete window.IntersectionObserver;
    render();
    StickyHeader();
    expect(document.querySelector('[data-sticky-sentinel]')).toBeNull();
    window.IntersectionObserver = original;
  });
});
