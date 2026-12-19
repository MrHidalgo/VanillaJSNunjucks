/**
 * Swiper with only the modules the site uses.
 * Static named imports let Rollup tree-shake swiper/modules (a dynamic
 * `import('swiper/modules')` pulls in every module, ~87 kB). This file itself
 * is loaded lazily by components/carousels.js.
 */
import Swiper from 'swiper';
import { A11y, Keyboard, Navigation } from 'swiper/modules';

export { A11y, Keyboard, Navigation, Swiper };
