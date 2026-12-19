import '../css/app.scss';

import Accordion from './components/accordion.js';
import Carousels from './components/carousels.js';
import MobileMenu from './components/mobileMenu.js';
import Modal from './components/modals.js';
import PreventDefault from './components/preventDefault.js';
import StickyHeader from './components/stickyHeader.js';
import VideoEmbed from './components/videoEmbed.js';
// Uncomment as needed:
// import Dropdown from './components/dropdown.js';
// import Marquee from './components/marquee.js';
// import ValidateForm from './components/validationForm.js';

document.addEventListener('DOMContentLoaded', () => {
  PreventDefault(); // placeholder links (href="#") don't jump to the top
  StickyHeader('[data-sticky-header]');
  MobileMenu();

  Accordion('[data-accordion]');
  Carousels('[data-slider]'); // loads Swiper only if a slider is on the page
  VideoEmbed('[data-video]');
  Modal.init();
  // Dropdown.init();
  // Marquee();
  // ValidateForm('[data-validate]');
});
