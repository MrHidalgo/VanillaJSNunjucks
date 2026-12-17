import { beforeEach, describe, expect, it } from 'vitest';

import Accordion from '../src/assets/js/components/accordion.js';

function render() {
  document.body.innerHTML = `
    <div data-accordion>
      <div data-accordion-item>
        <button data-accordion-toggle>One</button>
        <div data-accordion-content>First</div>
      </div>
      <div data-accordion-item>
        <button data-accordion-toggle>Two</button>
        <div data-accordion-content>Second</div>
      </div>
    </div>`;
  Accordion('[data-accordion]');
  return {
    items: document.querySelectorAll('[data-accordion-item]'),
    toggles: document.querySelectorAll('[data-accordion-toggle]'),
    contents: document.querySelectorAll('[data-accordion-content]')
  };
}

describe('Accordion', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('starts fully closed', () => {
    const { items, toggles, contents } = render();
    for (const [i, item] of items.entries()) {
      expect(item.classList.contains('is-active')).toBe(false);
      expect(toggles[i].getAttribute('aria-expanded')).toBe('false');
      expect(contents[i].style.maxHeight).toBe('0px');
    }
  });

  it('opens an item on click', () => {
    const { items, toggles } = render();
    toggles[0].click();
    expect(items[0].classList.contains('is-active')).toBe(true);
    expect(toggles[0].getAttribute('aria-expanded')).toBe('true');
  });

  it('closes siblings when another item opens', () => {
    const { items, toggles, contents } = render();
    toggles[0].click();
    toggles[1].click();
    expect(items[0].classList.contains('is-active')).toBe(false);
    expect(contents[0].style.maxHeight).toBe('0px');
    expect(items[1].classList.contains('is-active')).toBe(true);
  });

  it('closes the open item on second click', () => {
    const { items, toggles, contents } = render();
    toggles[0].click();
    toggles[0].click();
    expect(items[0].classList.contains('is-active')).toBe(false);
    expect(contents[0].style.maxHeight).toBe('0px');
  });

  it('does nothing when no container matches', () => {
    document.body.innerHTML = '<div></div>';
    expect(() => Accordion('[data-accordion]')).not.toThrow();
  });
});
