/**
 * Accordion component.
 *
 * HTML structure:
 *   <div data-accordion>
 *     <div data-accordion-item>
 *       <button data-accordion-toggle>Title</button>
 *       <div data-accordion-content>Content</div>
 *     </div>
 *   </div>
 *
 * @param {string} [selector='[data-accordion]']
 */
export default function Accordion(selector = '[data-accordion]') {
  const containers = document.querySelectorAll(selector);
  if (!containers.length) return;

  for (const container of containers) {
    const items = container.querySelectorAll('[data-accordion-item]');

    for (const item of items) {
      const toggle = item.querySelector('[data-accordion-toggle]');
      const content = item.querySelector('[data-accordion-content]');

      if (!toggle || !content) continue;

      // Set initial closed state via JS — not inline HTML styles
      content.style.maxHeight = '0px';
      content.style.overflow = 'hidden';
      content.style.transition = 'max-height 0.3s ease';
      toggle.setAttribute('aria-expanded', 'false');

      toggle.addEventListener('click', () => {
        const isActive = item.classList.contains('is-active');

        // Close all siblings
        for (const sibling of items) {
          if (sibling === item) continue;
          sibling.classList.remove('is-active');
          const st = sibling.querySelector('[data-accordion-toggle]');
          const sc = sibling.querySelector('[data-accordion-content]');
          if (st) st.setAttribute('aria-expanded', 'false');
          if (sc) sc.style.maxHeight = '0px';
        }

        // Toggle current
        item.classList.toggle('is-active', !isActive);
        toggle.setAttribute('aria-expanded', String(!isActive));
        content.style.maxHeight = isActive
          ? '0px'
          : `${content.scrollHeight}px`;
      });
    }
  }
}
