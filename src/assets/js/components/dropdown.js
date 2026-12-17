import { isVisible } from '../utilities/helpers.js';

/**
 * Dropdown component.
 * Data attributes:
 *   dropdown-parent-js   — wrapper element
 *   dropdown-toggle-js   — toggle button
 *   dropdown-result-js   — selected value display
 *   dropdown-search-js   — search input
 *   dropdown-clear-js    — clear button
 *   dropdown-close-js    — explicit close button
 *   dropdown-checkbox-js — checkbox item
 *   dropdown-country-js  — country item
 *   dropdown-link-js     — plain link item
 */
const Dropdown = (() => {
  const parents = () => document.querySelectorAll('[dropdown-parent-js]');
  let selectedValue = '';

  // ─── TEMPLATES ───────────────────────────────────────────────────────────

  const tplResult = (text, count = '', name = '') => `
    <span>${text}</span>
    ${count ? `<i>${count}</i>` : ''}
    ${name ? `<input type="hidden" name="dropdown_${name}" value="${text}">` : ''}
  `;

  const tplText = (text, name) => `
    <span>${text}</span>
    <input type="hidden" name="dropdown_${name}" value="${text}">
  `;

  const tplCountry = (imgSrc, name, inputName) => `
    ${imgSrc ? `<img src="${imgSrc}" alt="${name}">` : ''}
    <span>${name}</span>
    <input type="hidden" name="dropdown_${inputName}" value="${name}">
  `;

  // ─── HELPERS ─────────────────────────────────────────────────────────────

  function closeAllDropdowns() {
    for (const parent of parents()) {
      parent.classList.remove('is-open');
      parent.querySelector('.c-dropdown')?.removeAttribute('style');
    }
  }

  function openDropdown(parent) {
    closeAllDropdowns();
    parent.classList.remove('is-focus');
    parent.classList.add('is-open');

    const dropdown = parent.querySelector('.c-dropdown');
    if (dropdown) {
      setTimeout(() => {
        dropdown.style.minWidth = `${dropdown.getBoundingClientRect().width}px`;
      }, 300);
    }

    const selected = parent.querySelector('[dropdown-result-js] span');
    if (selected) selectedValue = selected.innerText;

    parent.querySelector('[dropdown-search-js]')?.focus();
  }

  // ─── LISTENERS ───────────────────────────────────────────────────────────

  function initClose() {
    document.addEventListener('keyup', (e) => {
      if (e.key === 'Escape') closeAllDropdowns();
    });

    document.body.addEventListener('click', (e) => {
      if (!e.target.closest('[dropdown-parent-js]')) {
        closeAllDropdowns();
        return;
      }

      const closeBtn = e.target.closest('[dropdown-close-js]');
      if (closeBtn) {
        const parent = closeBtn.closest('[dropdown-parent-js]');
        parent.classList.remove('is-open', 'is-focus');
        parent.querySelector('.c-dropdown')?.removeAttribute('style');
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    });
  }

  function initClear() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[dropdown-clear-js]');
      if (!btn) return;

      const parent = btn.closest('[dropdown-parent-js]');
      selectedValue = '';

      parent
        .querySelectorAll('[dropdown-checkbox-js]')
        .forEach((cb) => (cb.checked = false));
      parent.classList.remove('is-append');

      const result = parent.querySelector('[dropdown-result-js]');
      result.innerHTML = result.getAttribute('data-name');
      parent.querySelector('.c-dropdown')?.removeAttribute('style');
    });
  }

  function initFocus() {
    document.addEventListener('focusin', (e) => {
      const toggle = e.target.closest('[dropdown-toggle-js]');
      if (toggle)
        toggle.closest('[dropdown-parent-js]')?.classList.add('is-focus');
    });

    document.addEventListener('focusout', (e) => {
      const toggle = e.target.closest('[dropdown-toggle-js]');
      if (!toggle) return;
      const parent = toggle.closest('[dropdown-parent-js]');
      if (!parent) return;
      setTimeout(() => {
        if (!parent.contains(document.activeElement)) {
          parent.classList.remove('is-focus');
        }
      }, 50);
    });
  }

  function initToggle() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[dropdown-toggle-js]');
      if (!btn) return;
      e.preventDefault();

      const parent = btn.closest('[dropdown-parent-js]');
      if (parent.classList.contains('is-open')) {
        parent.classList.remove('is-open');
      } else {
        openDropdown(parent);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (
        e.code === 'Space' &&
        e.target.matches('[dropdown-toggle-js]') &&
        e.target.closest('[dropdown-parent-js]')
      ) {
        e.preventDefault();
        const parent = e.target.closest('[dropdown-parent-js]');
        const isOpen = parent.classList.contains('is-open');
        if (!isOpen) openDropdown(parent);
        else closeAllDropdowns();
      }
    });
  }

  function initSearch() {
    document.querySelectorAll('[dropdown-search-js]').forEach((input) => {
      input.addEventListener('input', () => {
        const parent = input.closest('[dropdown-parent-js]');
        const query = input.value.toLowerCase();
        const hasCheckboxes =
          parent.querySelectorAll('[dropdown-checkbox-js]').length > 0;

        const items = hasCheckboxes
          ? [...parent.querySelectorAll('[dropdown-checkbox-js]')].map((el) =>
              el.closest('.c-checkbox__wrapper')
            )
          : parent.querySelectorAll(
              '[dropdown-country-js], [dropdown-link-js]'
            );

        for (const item of items) {
          const val = item.getAttribute('data-val')?.toLowerCase() ?? '';
          item.style.display = val.includes(query) ? '' : 'none';
        }
      });
    });
  }

  function initCollapse() {
    document
      .querySelectorAll('.c-dropdown__body-row-title')
      .forEach((title) => {
        title.addEventListener('click', () => {
          title.classList.toggle('is-active');
          const sibling = title.closest(
            '.c-dropdown__body-row'
          ).nextElementSibling;
          if (sibling)
            sibling.style.display = isVisible(sibling) ? 'none' : 'block';
        });
      });
  }

  function initChoose() {
    document.addEventListener('click', (e) => {
      const countryEl = e.target.closest('[dropdown-country-js]');
      const linkEl = e.target.closest('[dropdown-link-js]');
      const el = countryEl ?? linkEl;
      if (!el) return;

      const parent = el.closest('[dropdown-parent-js]');
      const result = parent.querySelector('[dropdown-result-js]');
      const name = result.getAttribute('data-name').toLowerCase();
      const val = el.getAttribute('data-val');

      result.classList.add('is-text');
      result.innerHTML = countryEl
        ? tplCountry(
            countryEl.querySelector('img')?.getAttribute('src') ?? '',
            val,
            name
          )
        : tplText(val, name);

      parent.classList.add('is-append', 'is-focus');
      parent.classList.remove('is-open');
      parent.querySelector('[dropdown-toggle-js]')?.focus();

      const fieldWrapper = parent.closest('.c-form__field');
      if (fieldWrapper?.classList.contains('is-error')) {
        fieldWrapper.classList.remove('is-error');
        fieldWrapper.querySelector('.c-form__message')?.classList.add('hidden');
      }

      const search = parent.querySelector('[dropdown-search-js]');
      if (search) search.value = '';

      parent
        .querySelectorAll(
          '[dropdown-country-js], [dropdown-link-js], .c-checkbox__wrapper'
        )
        .forEach((item) => (item.style.display = ''));
    });

    document.addEventListener('change', (e) => {
      const cb = e.target.closest('[dropdown-checkbox-js]');
      if (!cb) return;

      const parent = cb.closest('[dropdown-parent-js]');
      const result = parent.querySelector('[dropdown-result-js]');
      const name = result.getAttribute('data-name').toLowerCase();
      const checked = [
        ...parent.querySelectorAll('input[type="checkbox"]')
      ].filter((c) => c.checked);

      if (!checked.length) {
        result.innerHTML = result.getAttribute('data-name');
        parent.classList.remove('is-append');
        return;
      }

      if (checked.length === 1)
        selectedValue = checked[0].getAttribute('data-val');
      result.innerHTML = tplResult(
        selectedValue,
        checked.length > 1 ? `+ ${checked.length - 1}` : '',
        name
      );
      parent.classList.add('is-append', 'is-focus');
    });
  }

  function initKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      const open = document.querySelector('[dropdown-parent-js].is-open');
      if (!open) return;

      const search = open.querySelector('[dropdown-search-js]');
      const items = [
        ...open.querySelectorAll(
          '[dropdown-country-js], [dropdown-link-js], .c-checkbox__wrapper'
        )
      ].filter((el) => isVisible(el));

      if (!items.length) return;

      let idx = items.findIndex((el) =>
        el.classList.contains('is-keyboard-active')
      );

      if (document.activeElement === search) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          items.forEach((el) => el.classList.remove('is-keyboard-active'));
          const first = items[0];
          first.classList.add('is-keyboard-active');
          first.focus?.();
          first.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        items.forEach((el) => el.classList.remove('is-keyboard-active'));

        idx =
          idx === -1
            ? e.key === 'ArrowDown'
              ? 0
              : items.length - 1
            : e.key === 'ArrowDown'
              ? (idx + 1) % items.length
              : (idx - 1 + items.length) % items.length;

        const active = items[idx];
        active.classList.add('is-keyboard-active');
        active.focus?.();
        active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }

      if (e.key === 'Enter' && idx >= 0) {
        e.preventDefault();
        items[idx].click();
      }

      if (e.key === 'Escape') closeAllDropdowns();
    });
  }

  function init() {
    initFocus();
    initToggle();
    initClear();
    initClose();
    initSearch();
    initCollapse();
    initChoose();
    initKeyboardNavigation();
  }

  return { init };
})();

export default Dropdown;
