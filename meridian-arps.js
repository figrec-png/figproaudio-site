// Each set of renders shares a tempo and chord timeline. Decode on demand
// so we can change presets at the same musical position even without HTTP ranges.
(() => {
  'use strict';
  const clips = [...document.querySelectorAll('[data-riff="meridian-industrial-chords"], [data-riff="meridian-keyboards"]')];
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context || !window.fetch || !clips.length) return; // Standard site player
  const cache = new Map();
  let context, playing, pending, paused, frame;

  function mark(button, state, offset = 0, duration) {
    if (button.dataset.state !== state) {
      button.dataset.state = state;
      button.setAttribute('aria-pressed', String(state === 'playing' || state === 'loading'));
    }
    button.querySelector('.bar i').style.width = duration ? Math.min(100, 100 * offset / duration) + '%' : '0%';
    button.querySelector('.t').textContent = state === 'loading' ? '…' :
      state === 'playing' || state === 'paused' ? '0:' + String(Math.floor(offset)).padStart(2, '0') :
      button.dataset.dur;
  }

  function elapsed() {
    return Math.max(0, context.currentTime - playing.origin);
  }

  function draw() {
    if (!playing) return;
    mark(playing.button, 'playing', elapsed(), playing.source.buffer.duration);
    frame = requestAnimationFrame(draw);
  }

  function stop(freeze = false) {
    if (!playing) return;
    cancelAnimationFrame(frame);
    const { source, gain, button } = playing;
    const at = context.currentTime;
    const offset = elapsed();
    playing = null;
    source.onended = null;
    gain.gain.cancelScheduledValues(at);
    gain.gain.setTargetAtTime(0, at, .003);
    source.stop(at + .018);
    if (freeze) paused = { button, offset };
    mark(button, freeze ? 'paused' : 'idle', freeze ? offset : 0, source.buffer.duration);
  }

  function cancel() {
    if (pending) mark(pending.button, 'idle');
    if (paused) mark(paused.button, 'idle');
    pending = paused = null;
  }

  function load(button) {
    const url = button.dataset.src;
    if (!cache.has(url)) {
      cache.set(url, fetch(url).then(response => {
        if (!response.ok) throw new Error('Preset unavailable');
        return response.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).catch(error => {
        cache.delete(url);
        throw error;
      }));
    }
    return cache.get(url);
  }

  async function play(button) {
    const offset = paused?.button === button ? paused.offset : 0;
    const deselect = pending?.button === button;
    cancel();
    if (deselect) return;
    if (playing?.button === button) { stop(true); return; }
    const request = pending = { button };
    mark(button, 'loading');
    try {
      const [, data] = await Promise.all([context.resume(), load(button)]);
      if (pending !== request) return;
      // Continue the previous part while the new file loads. Crossfade in 18 ms.
      const samePart = playing && playing.button.dataset.riff === button.dataset.riff;
      const position = samePart ? elapsed() : offset;
      const start = position < data.duration - .03 ? position : 0;
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = data;
      source.connect(gain).connect(context.destination);
      const now = context.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(1, now + .012);
      source.start(now, start);
      stop();
      pending = null;
      playing = { source, gain, button, origin: now - start };
      source.onended = () => {
        if (playing?.source !== source) return;
        cancelAnimationFrame(frame);
        playing = null;
        mark(button, 'idle');
      };
      document.dispatchEvent(new CustomEvent('figaudio:play', { detail: { source: context } }));
      draw();
    } catch {
      if (pending !== request) return;
      pending = null;
      mark(button, 'idle');
      button.querySelector('.t').textContent = 'Retry';
    }
  }

  // The shared site player handles the full mix, other presets and older browsers.
  for (const button of clips) {
    button.dataset.dur = button.querySelector('.t').textContent;
    button.addEventListener('click', event => {
      try { context ||= new Context(); } catch { return; }
      event.stopImmediatePropagation();
      play(button);
    }, true);
  }
  document.addEventListener('figaudio:play', event => {
    if (event.detail.source !== context) { cancel(); stop(); }
  });
  window.addEventListener('pagehide', () => { cancel(); stop(); });
})();
