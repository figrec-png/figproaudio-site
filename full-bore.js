// Full Bore uses the same one-player-at-a-time convention as the rig and demos.
(function () {
  const feature = document.getElementById('full-bore');
  if (!feature) return;
  const video = feature.querySelector('video');
  const play = feature.querySelector('.bore-play');
  const label = play.querySelector('span');
  const seek = feature.querySelector('input');
  const clock = feature.querySelector('.bore-duration');
  const expand = feature.querySelector('.bore-expand');
  const products = feature.querySelectorAll('.bore-product');
  const duration = Number(seek.max);
  // Each plug-in is named in Al's intro and then shown during the solo (24 fps).
  const cues = [[108, 131, 200, 322], [131, 166, 322, 444], [166, 200, 444, 554]];

  function time(seconds) {
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }

  function sync() {
    const live = !video.paused && !video.ended;
    const sec = Math.min(video.currentTime, duration);
    const frame = Math.floor(sec * 24);
    const total = time(Math.round(duration));
    const action = live ? 'Pause' : video.ended ? 'Replay' : 'Play';
    feature.toggleAttribute('data-playing', live);
    label.textContent = action === 'Play' ? 'Play Full Bore' : action;
    play.setAttribute('aria-label', action + ' Full Bore' + (live ? '' : ' with sound'));
    seek.value = sec;
    seek.setAttribute('aria-valuetext', time(sec) + ' of ' + total);
    seek.parentElement.style.setProperty('--played', (100 * sec / duration) + '%');
    clock.textContent = sec > 0 && !video.ended ? time(sec) : total;
    products.forEach((link, i) => {
      const [name, next, start, end] = cues[i];
      link.classList.toggle('lit', live && ((frame >= name && frame < next) || (frame >= start && frame < end)));
    });
  }

  function toggle() {
    if (!video.paused) return video.pause();
    if (video.ended) video.currentTime = 0;
    if (matchMedia('(max-width: 760px)').matches && video.getBoundingClientRect().bottom > innerHeight) {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      video.scrollIntoView({block: 'start', behavior: reduced ? 'instant' : 'smooth'});
    }
    video.play().catch(error => {
      if (error.name !== 'AbortError') video.controls = true;
    });
  }

  video.addEventListener('play', () => {
    document.dispatchEvent(new CustomEvent('figaudio:play', {detail: {source: video}}));
  });
  document.addEventListener('figaudio:play', event => {
    if (event.detail?.source !== video && !video.paused) video.pause();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  window.addEventListener('pagehide', () => video.pause());
  play.addEventListener('click', toggle);
  video.addEventListener('click', () => { if (!video.controls) toggle(); });
  seek.addEventListener('input', () => {
    if (!video.readyState) video.preload = 'auto';
    video.currentTime = Number(seek.value);
    sync();
  });
  for (const event of ['loadedmetadata', 'timeupdate', 'play', 'pause', 'ended', 'seeked']) {
    video.addEventListener(event, sync);
  }
  video.addEventListener('error', () => {
    feature.querySelector('.bore-error').hidden = false;
    feature.querySelector('.bore-transport').hidden = true;
    expand.hidden = true;
  });

  expand.addEventListener('click', async () => {
    video.controls = true;
    try {
      if (video.webkitEnterFullscreen && !document.fullscreenEnabled) {
        video.webkitEnterFullscreen();
      } else {
        await video.requestFullscreen();
      }
    } catch {
      // Native controls are also a fallback when the browser blocks fullscreen.
      video.controls = true;
    }
  });
  document.addEventListener('fullscreenchange', () => { video.controls = document.fullscreenElement === video; });
  video.addEventListener('webkitendfullscreen', () => { video.controls = false; });
  video.controls = false;
  feature.querySelector('.bore-transport').hidden = false;
  expand.hidden = !(document.fullscreenEnabled || video.webkitEnterFullscreen);
  sync();
})();
