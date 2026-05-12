import { lockScroll } from '../utilities/helpers.js';

/**
 * Modal component.
 *
 * Open:  <button data-modal-id="my-modal" c-modal-js>Open</button>
 * Close: <button c-modal-close-js>Close</button>
 * Nested: <button data-modal-id="inner" data-modal-inner="true" c-modal-js>Open inner</button>
 */
const Modal = (() => {
  const SEL = {
    modal: '.c-modal',
    trigger: '[c-modal-js]',
    close: '[c-modal-close-js]',
    overlay: '.c-modal__overlay',
    container: '.c-modal__container'
  };
  
  const CLS = {
    show: 'is-show',
    animate: 'is-animate'
  };
  
  const ANIMATION_DURATION = 200;
  
  function getOverlay() {
    return document.querySelector(SEL.overlay);
  }
  
  function createOverlay() {
    const el = document.createElement('div');
    el.className = 'c-modal__overlay';
    document.body.append(el);
    return el;
  }
  
  function closeAllModals() {
    const modals = document.querySelectorAll(SEL.modal);
    const overlay = getOverlay();
    
    if (overlay) overlay.remove();
    lockScroll(false);
    
    for (const modal of modals) {
      modal.classList.remove(CLS.animate);
      setTimeout(() => modal.classList.remove(CLS.show), ANIMATION_DURATION);
    }
  }
  
  function openModal(modal, isNested = false) {
    if (!modal) return;
    if (!isNested) closeAllModals();
    
    modal.classList.add(CLS.show);
    setTimeout(() => modal.classList.add(CLS.animate), 50);
    
    if (!getOverlay()) createOverlay();
    lockScroll(true);
  }
  
  function closeModal(modal, isNested = false) {
    if (!modal) return;
    modal.classList.remove(CLS.animate);
    setTimeout(() => modal.classList.remove(CLS.show), ANIMATION_DURATION);
    if (!isNested) closeAllModals();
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
    });
    
    // Make all modals block-level but hidden on init
    for (const modal of document.querySelectorAll(SEL.modal)) {
      modal.style.display = 'block';
    }
  }
  
  return { init, openModal, closeAllModals };
})();

export default Modal;