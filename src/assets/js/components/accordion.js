/**
 * Accordion.
 *
 * HTML:
 *   <div data-accordion>                         one open at a time
 *   <div data-accordion="multiple">              items open independently
 *     <div data-accordion-item [data-accordion-open]>
 *       <button type="button" data-accordion-toggle>Title</button>
 *       <div data-accordion-content><div>Content (no padding on this div)</div></div>
 *     </div>
 *   </div>
 *
 * The height animation is pure CSS (_components/accordion.scss: grid rows
 * 0fr → 1fr), so nothing is measured here and an open item follows its content
 * when the viewport changes. JS only manages state:
 *   • `.is-ready` on the container — collapsing starts only once JS runs, so
 *     without JS every item stays readable;
 *   • `.is-active` on the item, `aria-expanded` on the toggle;
 *   • `inert` on closed content — its links are not focusable or read out;
 *   • `aria-controls` / `aria-labelledby` ids, generated when missing.
 *
 * @param {string} [selector='[data-accordion]']
 * @returns {() => void} cleanup — removes the click listeners
 */
let uid = 0;

export default function Accordion(selector = '[data-accordion]') {
  const containers = document.querySelectorAll(selector);
  const cleanups = [];

  for (const container of containers) {
    const multiple = container.dataset.accordion === 'multiple';
    const items = [...container.querySelectorAll('[data-accordion-item]')]
      .map((item) => ({
        item,
        toggle: item.querySelector('[data-accordion-toggle]'),
        content: item.querySelector('[data-accordion-content]')
      }))
      .filter(({ toggle, content }) => toggle && content);

    const setState = ({ item, toggle, content }, open) => {
      item.classList.toggle('is-active', open);
      toggle.setAttribute('aria-expanded', String(open));
      content.inert = !open;
    };

    for (const entry of items) {
      const { item, toggle, content } = entry;

      // Link the toggle and the panel for assistive tech
      uid += 1;
      content.id ||= `accordion-panel-${uid}`;
      toggle.id ||= `accordion-toggle-${uid}`;
      toggle.setAttribute('aria-controls', content.id);
      content.setAttribute('role', 'region');
      content.setAttribute('aria-labelledby', toggle.id);

      setState(entry, item.hasAttribute('data-accordion-open'));

      const onClick = () => {
        const open = !item.classList.contains('is-active');
        if (open && !multiple) {
          items
            .filter((other) => other !== entry)
            .forEach((other) => setState(other, false));
        }
        setState(entry, open);
      };

      toggle.addEventListener('click', onClick);
      cleanups.push(() => toggle.removeEventListener('click', onClick));
    }

    container.classList.add('is-ready');
  }

  return () => cleanups.forEach((fn) => fn());
}
