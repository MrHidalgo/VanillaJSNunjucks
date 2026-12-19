import { afterEach, describe, expect, it } from 'vitest';

import Accordion from '../src/assets/js/components/accordion.js';

function render(mode = '', openSecond = false) {
  document.body.innerHTML = `
    <div data-accordion${mode ? `="${mode}"` : ''}>
      <div data-accordion-item>
        <button type="button" data-accordion-toggle>One</button>
        <div data-accordion-content><div>First <a href="#">link</a></div></div>
      </div>
      <div data-accordion-item ${openSecond ? 'data-accordion-open' : ''}>
        <button type="button" data-accordion-toggle>Two</button>
        <div data-accordion-content><div>Second</div></div>
      </div>
      <div data-accordion-item>
        <button type="button" data-accordion-toggle>No content</button>
      </div>
    </div>`;
  return {
    container: document.querySelector('[data-accordion]'),
    items: document.querySelectorAll('[data-accordion-item]'),
    toggles: document.querySelectorAll('[data-accordion-toggle]'),
    contents: document.querySelectorAll('[data-accordion-content]')
  };
}

const isOpen = (item) => item.classList.contains('is-active');

describe('Accordion', () => {
  let cleanup;
  afterEach(() => {
    cleanup?.();
    document.body.innerHTML = '';
  });

  it('marks the container ready and starts closed', () => {
    const { container, items, toggles, contents } = render();
    cleanup = Accordion();
    expect(container.classList.contains('is-ready')).toBe(true);
    for (const i of [0, 1]) {
      expect(isOpen(items[i])).toBe(false);
      expect(toggles[i].getAttribute('aria-expanded')).toBe('false');
      expect(contents[i].inert).toBe(true);
    }
  });

  it('links toggles and panels with ids', () => {
    const { toggles, contents } = render();
    cleanup = Accordion();
    expect(toggles[0].getAttribute('aria-controls')).toBe(contents[0].id);
    expect(contents[0].getAttribute('aria-labelledby')).toBe(toggles[0].id);
    expect(contents[0].getAttribute('role')).toBe('region');
    expect(contents[0].id).not.toBe(contents[1].id);
  });

  it('opens and closes an item on click', () => {
    const { items, toggles, contents } = render();
    cleanup = Accordion();
    toggles[0].click();
    expect(isOpen(items[0])).toBe(true);
    expect(toggles[0].getAttribute('aria-expanded')).toBe('true');
    expect(contents[0].inert).toBe(false);
    toggles[0].click();
    expect(isOpen(items[0])).toBe(false);
    expect(contents[0].inert).toBe(true);
  });

  it('keeps one item open at a time by default', () => {
    const { items, toggles } = render();
    cleanup = Accordion();
    toggles[0].click();
    toggles[1].click();
    expect(isOpen(items[0])).toBe(false);
    expect(isOpen(items[1])).toBe(true);
  });

  it('lets items open independently with data-accordion="multiple"', () => {
    const { items, toggles } = render('multiple');
    cleanup = Accordion();
    toggles[0].click();
    toggles[1].click();
    expect(isOpen(items[0])).toBe(true);
    expect(isOpen(items[1])).toBe(true);
  });

  it('respects data-accordion-open', () => {
    const { items } = render('', true);
    cleanup = Accordion();
    expect(isOpen(items[1])).toBe(true);
  });

  it('ignores items without content and cleans up listeners', () => {
    const { items, toggles } = render();
    cleanup = Accordion();
    toggles[2].click();
    expect(isOpen(items[2])).toBe(false);
    cleanup();
    toggles[0].click();
    expect(isOpen(items[0])).toBe(false);
  });
});
