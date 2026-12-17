import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Modal from '../src/assets/js/components/modals.js';

describe('Modal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = `
      <button data-modal-id="m1" c-modal-js>Open</button>
      <div class="c-modal" id="m1">
        <div class="c-modal__container">
          <button c-modal-close-js>Close</button>
        </div>
      </div>`;
    Modal.init();
  });

  afterEach(() => {
    Modal.closeAllModals();
    vi.runAllTimers();
    vi.useRealTimers();
  });

  const modal = () => document.getElementById('m1');

  it('does not force inline display on init', () => {
    expect(modal().style.display).toBe('');
    expect(modal().classList.contains('is-show')).toBe(false);
  });

  it('opens via trigger and creates the overlay', () => {
    document.querySelector('[c-modal-js]').click();
    vi.advanceTimersByTime(60);
    expect(modal().classList.contains('is-show')).toBe(true);
    expect(modal().classList.contains('is-animate')).toBe(true);
    expect(document.querySelector('.c-modal__overlay')).not.toBeNull();
  });

  it('closes via close button and removes the overlay', () => {
    document.querySelector('[c-modal-js]').click();
    vi.advanceTimersByTime(60);
    document.querySelector('[c-modal-close-js]').click();
    vi.advanceTimersByTime(250);
    expect(modal().classList.contains('is-show')).toBe(false);
    expect(document.querySelector('.c-modal__overlay')).toBeNull();
  });

  it('closes on Escape', () => {
    document.querySelector('[c-modal-js]').click();
    vi.advanceTimersByTime(60);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    vi.advanceTimersByTime(250);
    expect(modal().classList.contains('is-show')).toBe(false);
  });
});
