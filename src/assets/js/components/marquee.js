import { debounce } from '../utilities/helpers.js';

/**
 * Marquee / infinite scroll slider.
 *
 * <div class="marquee-slider" data-speed="0.05" data-reverse="true">
 *   <div>Item</div>
 *   ...
 * </div>
 */
export default function Marquee() {
  const sliders = document.querySelectorAll('.marquee-slider');
  if (!sliders.length) return;
  
  const DEFAULT_SPEED = 0.05;
  
  for (const slider of sliders) {
    const speed = Number.parseFloat(slider.dataset.speed) || DEFAULT_SPEED;
    const isReverse = slider.dataset.reverse === 'true';
    
    const originalChildren = [...slider.children];
    const baseHTML = originalChildren.map((c) => c.outerHTML).join('');
    
    let animation;
    
    const getBaseWidth = () =>
      [...slider.children]
        .slice(0, originalChildren.length)
        .reduce((sum, el) => sum + el.offsetWidth, 0);
    
    function setupClones() {
      const needed = Math.ceil((window.innerWidth * 2) / (getBaseWidth() || 1));
      const current = slider.children.length;
      const target = needed * originalChildren.length;
      
      if (current < target) {
        for (let i = 0; i < needed - 1; i++) {
          slider.insertAdjacentHTML('beforeend', baseHTML);
        }
      }
    }
    
    function play() {
      if (animation) animation.cancel();
      
      const width = getBaseWidth();
      if (!width) return;
      
      const duration = width / speed;
      if (!duration || !isFinite(duration)) return;
      
      if (isReverse) slider.style.marginLeft = `-${width}px`;
      
      animation = slider.animate(
        { transform: `translateX(${isReverse ? '' : '-'}${width}px)` },
        { duration, easing: 'linear', iterations: Infinity, fill: 'backwards' }
      );
    }
    
    setupClones();
    play();
    
    window.addEventListener(
      'resize',
      debounce(() => {
        setupClones();
        play();
      }, 200)
    );
  }
}