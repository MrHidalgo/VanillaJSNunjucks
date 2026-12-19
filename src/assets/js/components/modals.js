import { lockScroll } from '../utilities/helpers.js';

/**
 * Modal component.
 *
 * Open:  <button data-modal-id="my-modal" c-modal-js>Open</button>
 * Close: <button c-modal-close-js>Close</button>
 * Nested: <button data-modal-id="inner" data-modal-inner="true" c-modal-js>Open inner</button>
 *
 * Accessibility: focus moves into the modal on open, Tab/Shift+Tab are
 * trapped inside the top-most open modal, and focus returns to the trigger
 * once every modal is closed. Markup should carry role="dialog",
 * aria-modal="true" and aria-labelledby.
 */
const Modal = (() => {
  const SEL = {
    modal: '.c-modal',
    trigger: '[c-modal-js]',
    close: '[c-modal-close-js]',
    overlay: '.c-modal__overlay',
    container: '.c-modal__container',
    focusable:
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  };

  const CLS = {
    show: 'is-show',
    animate: 'is-animate'
  };

  const ANIMATION_DURATION = 200;

  let returnFocusTo = null;

  function getOverlay() {
    return document.querySelector(SEL.overlay);
  }

  function createOverlay() {
    const el = document.createElement('div');
    el.className = 'c-modal__overlay';
    document.body.append(el);
    return el;
  }

  function getFocusable(modal) {
    return [...modal.querySelectorAll(SEL.focusable)];
  }

  function getTopModal() {
    const open = document.querySelectorAll(`${SEL.modal}.${CLS.show}`);
    return open.length > 0 ? open[open.length - 1] : null;
  }

  function moveFocusInto(modal) {
    const [first] = getFocusable(modal);
    if (first) {
      first.focus();
      return;
    }
    // Fallback so keyboard users never stay behind the overlay.
    modal.setAttribute('tabindex', '-1');
    modal.focus();
  }

  function restoreFocus() {
    if (returnFocusTo?.isConnected) returnFocusTo.focus();
    returnFocusTo = null;
  }

  // Per-modal timers, so re-opening a modal cancels its pending hide.
  const hideTimers = new WeakMap();

  function hideModal(modal) {
    modal.classList.remove(CLS.animate);
    clearTimeout(hideTimers.get(modal));
    hideTimers.set(
      modal,
      setTimeout(() => modal.classList.remove(CLS.show), ANIMATION_DURATION)
    );
  }

  function closeAllModals() {
    const overlay = getOverlay();

    if (overlay) overlay.remove();
    lockScroll(false);
    restoreFocus();

    for (const modal of document.querySelectorAll(SEL.modal)) hideModal(modal);
  }

  function openModal(modal, isNested = false) {
    if (!modal) return;

    // A plain (non-nested) open replaces whatever is open — except the modal
    // being opened, which must not be scheduled for hiding.
    if (!isNested) {
      for (const other of document.querySelectorAll(SEL.modal)) {
        if (other !== modal) hideModal(other);
      }
    }

    // Remember the origin once per stack (kept while one modal replaces another).
    returnFocusTo ??= document.activeElement;

    clearTimeout(hideTimers.get(modal));
    modal.classList.add(CLS.show);
    // Focus after the animate class: the modal is opacity 0 until then.
    setTimeout(() => {
      modal.classList.add(CLS.animate);
      moveFocusInto(modal);
    }, 50);

    if (!getOverlay()) createOverlay();
    lockScroll(true);
  }

  function closeModal(modal, isNested = false) {
    if (!modal) return;
    hideModal(modal);
    if (!isNested) closeAllModals();
  }

  function trapTab(e) {
    const modal = getTopModal();
    if (!modal) return;

    const focusable = getFocusable(modal);
    if (focusable.length === 0) {
      e.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (e.shiftKey && (active === first || !modal.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !modal.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  }

  function handleClick(e) {
    // Open trigger
    const trigger = e.target.closest(SEL.trigger);
    if (trigger) {
      const modal = document.getElementById(trigger.dataset.modalId);
      openModal(modal, trigger.dataset.modalInner === 'true');
      return;
    }

    // Click on container background
    if (e.target.matches(SEL.container)) {
      closeAllModals();
      return;
    }

    // Close button
    const closeBtn = e.target.closest(SEL.close);
    if (closeBtn) {
      const modal = closeBtn.closest(SEL.modal);
      const isNested = closeBtn.dataset.modalInner === 'true';
      closeModal(modal, isNested);
    }
  }

  function init() {
    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
      if (e.key === 'Tab') trapTab(e);
    });
  }

  return { init, openModal, closeAllModals };
})();

export default Modal;
