import '../css/app.scss';

import PreventDefault from './components/preventDefault.js';

// Uncomment components as needed:
import Accordion      from './components/accordion.js';
// import Carousels      from './components/carousels.js';
// import Dropdown       from './components/dropdown.js';
// import Marquee        from './components/marquee.js';
import Modal          from './components/modals.js';
// import ValidateForm   from './components/validationForm.js';

document.addEventListener('DOMContentLoaded', () => {
  PreventDefault();

  Accordion('[data-accordion]');
  // Carousels();
  // Dropdown.init();
  // Marquee();
  Modal.init();
  // ValidateForm('[data-validate]');
});