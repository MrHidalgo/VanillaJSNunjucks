/**
 * Carousels — Swiper on every [data-slider].
 *
 * HTML (markup below):
 *   <section data-slider>
 *     <button data-slider-prev>…</button> <button data-slider-next>…</button>
 *     <div class="c-slider__track" data-slider-track>
 *       <ul class="c-slider__list">
 *         <li class="c-slider__slide">…</li>
 *       </ul>
 *     </div>
 *   </section>
 *
 * Swiper works with our own class names (wrapperClass / slideClass), so no
 * swiper-* classes in the markup, and Swiper's CSS is not loaded — the few
 * rules it needs live in _components/slider.scss.
 * Swiper is imported lazily (vendor/swiper.js, only the modules we use):
 * pages without a slider don't download it, and on pages with one it loads
 * only when a slider comes within 400px of the viewport (PageSpeed). Until then the native scroll-snap
 * fallback works, so nothing is lost if someone gets there first.
 *
 * Settings: no loop (arrows disable at the ends), free-width slides from CSS,
 * the same 17px gap after the last slide,
 * swipe/drag, arrow keys when the slider is on screen, a11y labels;
 * no animation with prefers-reduced-motion.
 *
 * @param {string} [selector='[data-slider]']
 * @returns {Promise<import('swiper').Swiper[]>} created instances
 */
// Resolves once `el` is within `margin` of the viewport (or at once when
// IntersectionObserver isn't available, e.g. in tests).
function whenNear(el, margin = '400px') {
  if (!('IntersectionObserver' in window)) return Promise.resolve();
  return new Promise((resolve) => {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          resolve();
        }
      },
      { rootMargin: `${margin} 0px` }
    );
    io.observe(el);
  });
}

// Gap between slides and after the last one — keep in sync with
// $slide-gap in _components/slider.scss (native-scroll state).
const SLIDE_GAP = 17;

export default async function Carousels(selector = '[data-slider]') {
  const roots = [...document.querySelectorAll(selector)].filter((root) =>
    root.querySelector('[data-slider-track]')
  );
  if (!roots.length) return [];

  await Promise.race(roots.map((root) => whenNear(root)));

  const { Swiper, A11y, Keyboard, Navigation } =
    await import('../vendor/swiper.js');

  const reducedMotion = window.matchMedia?.(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  return roots.map((root) => {
    const track = root.querySelector('[data-slider-track]');

    return new Swiper(track, {
      modules: [Navigation, Keyboard, A11y],
      wrapperClass: 'c-slider__list',
      slideClass: 'c-slider__slide',
      slidesPerView: 'auto', // slide width comes from CSS (280px)
      spaceBetween: SLIDE_GAP,
      // Gap after the last slide: the track bleeds to the viewport's
      // right edge, so without it the last card ends flush with the screen.
      slidesOffsetAfter: SLIDE_GAP,
      speed: reducedMotion ? 0 : 1500, // ms per slide change
      grabCursor: true,
      watchOverflow: true,
      navigation: {
        prevEl: root.querySelector('[data-slider-prev]'),
        nextEl: root.querySelector('[data-slider-next]'),
        disabledClass: 'is-disabled',
        lockClass: 'is-locked'
      },
      keyboard: { enabled: true, onlyInViewport: true },
      a11y: {
        slideRole: 'listitem', // keep <ul>/<li> list semantics
        itemRoleDescriptionMessage: 'slide',
        slideLabelMessage: '{{index}} of {{slidesLength}}'
      }
    });
  });
}
