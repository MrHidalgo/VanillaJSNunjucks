import { afterEach, describe, expect, it, vi } from 'vitest';

// Swiper needs real layout; here we only check our wiring, so the lazily
// imported vendor module is replaced with a spy.
const SwiperSpy = vi.fn(function Swiper(el, options) {
  this.el = el;
  this.options = options;
});

vi.mock('../src/assets/js/vendor/swiper.js', () => ({
  Swiper: SwiperSpy,
  A11y: 'A11y',
  Keyboard: 'Keyboard',
  Navigation: 'Navigation'
}));

const { default: Carousels } =
  await import('../src/assets/js/components/carousels.js');

function slider(id) {
  return `
    <section data-slider id="${id}">
      <button data-slider-prev></button><button data-slider-next></button>
      <div class="c-slider__track" data-slider-track>
        <ul class="c-slider__list"><li class="c-slider__slide"></li></ul>
      </div>
    </section>`;
}

describe('Carousels', () => {
  afterEach(() => {
    SwiperSpy.mockClear();
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
  });

  it('does nothing (and loads nothing) without sliders', async () => {
    document.body.innerHTML = '<section data-slider></section>'; // no track
    expect(await Carousels()).toEqual([]);
    expect(SwiperSpy).not.toHaveBeenCalled();
  });

  it('creates one Swiper per slider on its track, with its own arrows', async () => {
    document.body.innerHTML = slider('a') + slider('b');
    const instances = await Carousels();

    expect(instances).toHaveLength(2);
    const [first] = SwiperSpy.mock.calls;
    const root = document.getElementById('a');
    expect(first[0]).toBe(root.querySelector('[data-slider-track]'));
    expect(first[1].navigation.prevEl).toBe(
      root.querySelector('[data-slider-prev]')
    );
    expect(first[1].navigation.nextEl).toBe(
      root.querySelector('[data-slider-next]')
    );
  });

  it('uses our class names, no loop and the agreed modules', async () => {
    document.body.innerHTML = slider('a');
    await Carousels();
    const options = SwiperSpy.mock.calls[0][1];

    expect(options).toMatchObject({
      wrapperClass: 'c-slider__list',
      slideClass: 'c-slider__slide',
      slidesPerView: 'auto',
      spaceBetween: 17,
      speed: 1500
    });
    expect(options.loop).toBeUndefined();
    expect(options.modules).toEqual(['Navigation', 'Keyboard', 'A11y']);
    expect(options.a11y.slideRole).toBe('listitem');
  });

  it('turns the animation off with prefers-reduced-motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    document.body.innerHTML = slider('a');
    await Carousels();
    expect(SwiperSpy.mock.calls[0][1].speed).toBe(0);
  });
});
