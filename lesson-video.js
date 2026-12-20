// Load YouTube only after a listener asks to play a video or jump to a chapter.
document.querySelectorAll('[data-lesson-video]').forEach(lesson => {
  const screen = lesson.querySelector('.lesson-screen');
  const poster = screen.firstElementChild;
  lesson.addEventListener('click', event => {
    const link = event.target.closest('.lesson-screen a, .lesson-links a, a.chapter-time');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const start = Number(new URL(link.href).searchParams.get('t')) || 0;
    document.dispatchEvent(new CustomEvent('figaudio:play', {detail: {source: screen}}));
    const player = document.createElement('iframe');
    player.title = lesson.querySelector('h2').textContent;
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = 'https://www.youtube-nocookie.com/embed/' + lesson.dataset.lessonVideo +
      '?autoplay=1&playsinline=1&start=' + start;
    screen.replaceChildren(player);
    if (link === poster) player.focus({preventScroll: true});
    const bounds = screen.getBoundingClientRect();
    if (bounds.top < 80 || bounds.bottom > window.innerHeight) screen.scrollIntoView({block: 'center'});
  });
  document.addEventListener('figaudio:play', event => {
    if (event.detail?.source !== screen && !poster.isConnected) screen.replaceChildren(poster);
  });
});

// Copy only the published settings and the fixed demo URL, never a visitor's query string.
document.querySelectorAll('.lesson-recipe').forEach(recipe => {
  const button = recipe.parentElement.querySelector('.copy-recipe');
  const status = recipe.parentElement.querySelector('.copy-notice');
  const text = [...recipe.querySelectorAll('p')].map(p => p.textContent.trim()).join('\n\n') +
    '\n' + recipe.querySelector('a').href;
  button.hidden = false;
  button.addEventListener('click', async () => {
    recipe.parentElement.querySelector('textarea')?.remove();
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Copied the settings and listening link.';
    } catch {
      const fallback = document.createElement('textarea');
      fallback.readOnly = true;
      fallback.rows = 5;
      fallback.setAttribute('aria-label', 'Settings and listening link');
      fallback.value = text;
      status.after(fallback);
      fallback.focus();
      fallback.select();
      status.textContent = 'Copy the selected settings and link.';
    }
  });
});
