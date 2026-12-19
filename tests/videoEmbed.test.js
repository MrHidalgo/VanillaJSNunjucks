import { afterEach, describe, expect, it } from 'vitest';

import VideoEmbed from '../src/assets/js/components/videoEmbed.js';

const EMBED = 'https://www.youtube-nocookie.com/embed/abc?autoplay=1';

function render(
  attrs = `data-video-embed="${EMBED}" data-video-title="Festival"`
) {
  document.body.innerHTML = `
    <div data-video ${attrs}>
      <a href="https://www.youtube.com/watch?v=abc" data-video-play>Play</a>
    </div>`;
  return {
    root: document.querySelector('[data-video]'),
    play: document.querySelector('[data-video-play]')
  };
}

const click = (el, opts = {}) => {
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    ...opts
  });
  el.dispatchEvent(event);
  return event;
};

describe('VideoEmbed', () => {
  let cleanup;
  afterEach(() => {
    cleanup?.();
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  it('loads nothing before the click', () => {
    render();
    cleanup = VideoEmbed();
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('swaps the facade for the player on click', () => {
    const { root, play } = render();
    cleanup = VideoEmbed();
    const event = click(play);

    const iframe = root.querySelector('iframe');
    expect(event.defaultPrevented).toBe(true);
    expect(iframe).not.toBeNull();
    expect(iframe.src).toBe(EMBED);
    expect(iframe.title).toBe('Festival');
    expect(iframe.allow).toContain('autoplay');
    expect(iframe.allowFullscreen).toBe(true);
    expect(root.querySelector('[data-video-play]')).toBeNull();
    expect(root.classList.contains('is-playing')).toBe(true);
    expect(document.activeElement).toBe(iframe);
  });

  it('keeps the link for ctrl / cmd clicks (open in a new tab)', () => {
    const { root, play } = render();
    cleanup = VideoEmbed();
    const event = click(play, { ctrlKey: true });
    expect(event.defaultPrevented).toBe(false);
    expect(root.querySelector('iframe')).toBeNull();
  });

  it('preconnects to the player origin once, on hover', () => {
    const { play } = render();
    cleanup = VideoEmbed();
    play.dispatchEvent(new Event('pointerenter'));
    play.dispatchEvent(new Event('pointerenter'));
    const links = document.head.querySelectorAll('link[rel="preconnect"]');
    expect(links).toHaveLength(1);
    expect(links[0].href).toBe('https://www.youtube-nocookie.com/');
  });

  it('skips blocks without an embed URL', () => {
    const { root, play } = render('');
    cleanup = VideoEmbed();
    click(play);
    expect(root.querySelector('iframe')).toBeNull();
  });
});
