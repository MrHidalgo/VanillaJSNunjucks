/**
 * Click-to-load video embeds — see template/components/video.njk.
 *
 * HTML:
 *   <div data-video data-video-embed="https://www.youtube-nocookie.com/embed/ID?autoplay=1"
 *        data-video-title="…">
 *     <a href="https://www.youtube.com/watch?v=ID" data-video-play>poster + play button</a>
 *   </div>
 *
 * Until the play button is used nothing loads from YouTube / Vimeo (no
 * requests, no cookies). On click the facade is replaced with the player
 * iframe (autoplay, since the user asked for it) and focus moves into it.
 * On first hover / focus the browser is warmed up with a preconnect, so the
 * player opens faster. Without JS the button is a normal link to the video.
 *
 * @param {string} [selector='[data-video]']
 * @returns {() => void} cleanup — removes listeners
 */
const IFRAME_ALLOW =
  'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';

const warmed = new Set();

function preconnect(url) {
  let origin;
  try {
    origin = new URL(url).origin;
  } catch {
    return;
  }
  if (warmed.has(origin)) return;
  warmed.add(origin);
  const link = document.createElement('link');
  link.rel = 'preconnect';
  link.href = origin;
  document.head.append(link);
}

export function createPlayer(embed, title) {
  const iframe = document.createElement('iframe');
  iframe.src = embed;
  iframe.title = title || 'Video';
  iframe.allow = IFRAME_ALLOW;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  iframe.allowFullscreen = true;
  return iframe;
}

export default function VideoEmbed(selector = '[data-video]') {
  const cleanups = [];

  for (const root of document.querySelectorAll(selector)) {
    const play = root.querySelector('[data-video-play]');
    const embed = root.dataset.videoEmbed;
    if (!play || !embed) continue;

    const warm = () => preconnect(embed);

    const onPlay = (event) => {
      // Keep the link behaviour for "open in new tab" clicks
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.button === 1
      )
        return;
      event.preventDefault();

      const iframe = createPlayer(embed, root.dataset.videoTitle);
      play.replaceWith(iframe);
      root.classList.add('is-playing');
      iframe.focus();
      cleanup();
    };

    function cleanup() {
      play.removeEventListener('pointerenter', warm);
      play.removeEventListener('focus', warm);
      play.removeEventListener('click', onPlay);
    }

    play.addEventListener('pointerenter', warm, { once: true });
    play.addEventListener('focus', warm, { once: true });
    play.addEventListener('click', onPlay);
    cleanups.push(cleanup);
  }

  return () => cleanups.forEach((fn) => fn());
}
