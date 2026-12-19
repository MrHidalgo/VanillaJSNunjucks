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
          <a href="#x" id="last-link">Link</a>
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

  it('moves focus into the modal on open and back to the trigger on close', () => {
    const trigger = document.querySelector('[c-modal-js]');
    trigger.focus();
    trigger.click();
    vi.advanceTimersByTime(60);
    expect(document.activeElement).toBe(
      document.querySelector('[c-modal-close-js]')
    );

    document.querySelector('[c-modal-close-js]').click();
    expect(document.activeElement).toBe(trigger);
  });

  it('traps Tab inside the open modal', () => {
    document.querySelector('[c-modal-js]').click();
    vi.advanceTimersByTime(60);
    document.getElementById('last-link').focus();

    const tab = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    document.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(
      document.querySelector('[c-modal-close-js]')
    );

    const shiftTab = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      cancelable: true
    });
    document.dispatchEvent(shiftTab);
    expect(document.activeElement).toBe(document.getElementById('last-link'));
  });

  it('stays open after the hide animation time has passed', () => {
    document.querySelector('[c-modal-js]').click();
    vi.advanceTimersByTime(1000);
    expect(modal().classList.contains('is-show')).toBe(true);
    expect(modal().classList.contains('is-animate')).toBe(true);
    expect(document.querySelector('.c-modal__overlay')).not.toBeNull();
  });

  it('can be re-opened right after closing', () => {
    const trigger = document.querySelector('[c-modal-js]');
    trigger.click();
    vi.advanceTimersByTime(60);
    document.querySelector('[c-modal-close-js]').click();
    trigger.click(); // before the hide timer fires
    vi.advanceTimersByTime(1000);
    expect(modal().classList.contains('is-show')).toBe(true);
  });
});
