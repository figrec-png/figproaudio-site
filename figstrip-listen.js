/* The shuffle, playback and choice live only in this page. Share just the take. */
(() => {
  'use strict';
  const panel = document.querySelector('[data-blind-test]');
  if (!panel) return;
  const find = selector => panel.querySelector(selector);
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx || !window.fetch || !window.AbortController) return;

  // The same reference envelope is used for all three versions in a round.
  // Each character is the scaled RMS of a 125 ms window of the original take.
  const guitar = '/audio/figstrip-1.3.0/';
  const takes = {
    chords: {
      folder: guitar,
      files: ['chords-before', 'acoustic-strum-lift', 'shimmer-pedals'],
      names: ['FigSTRIP off', 'Acoustic Strum Lift', 'Shimmer Pedals'],
      shape: 'edpopnjokjjdhgkqprojpnnkkspqnirqollvqpqopmmqopmmljhplklhpqntqpnmjhfsromnjiijinrlurnmjpmnlfpojusa'
    },
    clean: {
      folder: guitar,
      files: ['clean-before', 'nashville-snap', 'jazz-box'],
      names: ['FigSTRIP off', 'Nashville Snap', 'Jazz Box'],
      shape: '44kfbjhdfdghec8a8886b6frlc7adampieb8a898697die97ad9hgcgedcanmckfkmemnjvusunc8b97h7baanbknjmjjni4'
    },
    heavy: {
      folder: guitar,
      files: ['heavy-before', 'palm-mute-tight', 'fuzz-fizz-control'],
      names: ['FigSTRIP off', 'Palm Mute Tight', 'Fuzz Fizz Control'],
      shape: 'pmpveeghfjjspsqrogggffhjkovmrkoneequmqfdfihhirpmmnsijghfhhhjhjpoqpmrotluogjppougighnlnrhffggghe5'
    },
    drums: {
      folder: '/audio/figstrip-order-1.3.0/',
      files: ['beat', 'tape-first', 'comp-first'],
      names: ['FigSTRIP off', 'Tape first', 'Compressor first'],
      shape: 'vg6666n83rd5tf86hipa3a76uf59hho859kl965re5pb8ka3uf5lc7o93tf8tf88gho93a76uf5a31o93rf8510pgapdbolj'
    }
  };
  const tabs = Array.from(panel.querySelectorAll('[data-take]'));
  const keys = Array.from(panel.querySelectorAll('[data-choice]'));
  const play = find('[data-play]'), seek = find('[data-seek]');
  const status = find('[data-status]'), pick = find('[data-pick]');
  const result = find('[data-result]'), share = find('[data-share]');
  const shareText = find('[data-share-text]'), backup = find('[data-backup]');
  const fallback = find('[data-fallback]');
  const letters = ['A', 'B', 'C'], duration = 12;
  let context, nodes = [], round, order, current = 0, epoch = 0;
  let running = false, loading = false, revealed = false, animation;
  let startTime = 0, offset = 0, pending;
  let cachedTake, cachedAudio;
  const heard = new Set();

  function label() {
    return revealed ? takes[round].names[order[current]] : letters[current];
  }

  function update() {
    play.dataset.state = loading ? 'waiting' : running ? 'playing' : 'idle';
    play.setAttribute('aria-label', loading ? 'Cancel loading' : (running ? 'Pause ' : 'Play ') + label());
    keys.forEach((key, i) => {
      key.setAttribute('aria-pressed', String(i === current));
      key.querySelector('span').textContent = revealed ? takes[round].names[order[i]]
        : i === current && running ? 'Playing' : heard.has(i) ? 'Heard' : 'Listen';
    });
    pick.disabled = !revealed && (loading || !heard.has(current));
    pick.textContent = revealed ? 'Shuffle again' : 'Pick ' + letters[current] + ' & reveal';
  }

  function position() {
    return running ? Math.max(0, context.currentTime - startTime) % duration : offset;
  }

  function showTime() {
    const seconds = position();
    find('[data-time]').textContent = '0:' + String(Math.floor(seconds)).padStart(2, '0') + ' / 0:12';
    seek.value = seconds;
    seek.setAttribute('aria-valuetext', Math.floor(seconds) + ' seconds of 12');
    find('[data-wave]').style.setProperty('--played', seconds * 100 / duration + '%');
  }

  function tick() {
    showTime();
    if (running) animation = requestAnimationFrame(tick);
  }

  function fade(gain, to, now) {
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(to, now + 0.018);
  }

  function halt() {
    epoch++;
    if (pending) pending.abort();
    pending = null;
    offset = position();
    running = loading = false;
    cancelAnimationFrame(animation);
    for (const { source, gain } of nodes) {
      const t = context.currentTime;
      fade(gain.gain, 0, t);
      source.stop(t + 0.020);
    }
    nodes = [];
    update();
    showTime();
  }

  function pause() {
    if (!running && !loading) return;
    const cancelled = loading;
    halt();
    status.textContent = cancelled ? 'Loading cancelled.' : 'Paused. Press play to resume.';
  }

  // Start all copies on one audio clock. Switching never seeks or reloads a file.
  function start(audio) {
    const when = context.currentTime + 0.030;
    startTime = when - offset;
    nodes = order.map((index, i) => {
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = audio[index];
      source.loop = true;
      source.loopEnd = duration;
      gain.gain.value = 0;
      source.connect(gain);
      gain.connect(context.destination);
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(i === current ? 1 : 0, when + 0.012);
      source.start(when, offset);
      return { source, gain };
    });
    loading = false;
    running = true;
    tick();
    markPlaying();
  }

  function markPlaying() {
    heard.add(current);
    status.textContent = revealed ? 'Switch between the named versions.'
      : heard.size === 3 ? 'Which one stays in your mix?' : 'Switch A, B and C as the take loops.';
    update();
  }

  async function listen() {
    if (loading || running) return;
    const token = ++epoch;
    const controller = new AbortController();
    pending = controller;
    const timer = setTimeout(() => controller.abort(), 20000);
    loading = true;
    update();
    status.textContent = 'Loading the three versions…';
    document.dispatchEvent(new CustomEvent('figaudio:play', { detail: { source: panel } }));
    try {
      if (!context) context = new AudioCtx();
      const take = takes[round];
      const resume = context.resume();
      const load = cachedTake === round ? cachedAudio : Promise.all(take.files.map(async file => {
        const response = await fetch(take.folder + file + '.mp3', { signal: controller.signal });
        if (!response.ok) throw new Error('Recording unavailable');
        const buffer = await context.decodeAudioData(await response.arrayBuffer());
        if (buffer.duration < duration - 0.05) throw new Error('Incomplete recording');
        return buffer;
      }));
      const timeout = new Promise((_, reject) =>
        controller.signal.addEventListener('abort', () => reject(new Error('Cancelled')), { once: true }));
      const [, audio] = await Promise.race([Promise.all([resume, load]), timeout]);
      if (epoch !== token) return;
      pending = null;
      cachedAudio = audio;
      cachedTake = round;
      fallback.hidden = true;
      start(audio);
    } catch (error) {
      if (token !== epoch) return;
      halt();
      fallback.hidden = false;
      status.textContent = 'Couldn’t play the loop. Retry or open the recordings below.';
    } finally {
      clearTimeout(timer);
    }
  }

  function choose(index) {
    current = index;
    if (running) {
      const t = context.currentTime;
      nodes.forEach(({ gain }, i) => fade(gain.gain, current === i ? 1 : 0, t));
      markPlaying();
    } else if (loading) {
      update();
    } else {
      listen();
    }
  }

  function drawEnvelope(shape) {
    const bars = Array.from(shape, (s, i) => {
      const h = Math.max(1, Math.min(31, parseInt(s, 36)));
      return 'M' + (5 * i + 2) + ' ' + (32 - h) + 'v' + (2 * h);
    }).join('');
    panel.querySelectorAll('[data-wave] path').forEach(path => path.setAttribute('d', bars));
  }

  function reset(name) {
    halt();
    round = name;
    current = 0;
    offset = 0;
    revealed = false;
    heard.clear();
    order = [0, 1, 2];
    for (let i = 2; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    result.hidden = backup.hidden = fallback.hidden = true;
    shareText.textContent = '';
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.take === round));
    find('[data-cue]').textContent = round === 'drums'
      ? 'One drum loop. Two signal orders and one bypass, matched for level. Listen to the snare.'
      : 'One guitar take. Two presets and one bypass, matched for level. Pick your favourite by ear.';
    status.textContent = 'Choose A, B or C to start.';
    drawEnvelope(takes[round].shape);
    showTime();
    update();
  }

  pick.addEventListener('click', () => {
    if (revealed) return reset(round);
    if (loading || !heard.has(current)) return;
    revealed = true;
    halt();
    result.hidden = false;
    const dry = order[current] === 0;
    find('[data-winner]').textContent = 'Your pick · ' + letters[current] + ' · ' + label();
    find('[data-tip]').textContent = dry ? 'You preferred the original. Keep it on this take. Try another comparison or shuffle for a second listen.'
      : round === 'drums' ? 'Start with Tape Into Glue in Bus mode. Use the settings in the lesson and put ' + (order[current] === 1 ? 'Tape before Dynamics.' : 'Dynamics before Tape.')
      : 'In FigSTRIP, open PRESETS and search for “' + label() + '”. Try it on your own track.';
    find('[data-offer]').hidden = dry;
    const guide = find('[data-lesson]');
    guide.href = round === 'drums' ? '/guides/tape-before-or-after-compression/#settings'
      : '/guides/getting-started-with-figstrip/#new-presets';
    guide.textContent = round === 'drums' ? 'Get the drum settings' : 'Find all 48 new presets';
    status.textContent = 'The names are now visible. Replay any version.';
  });

  keys.forEach((key, i) => key.addEventListener('click', () => choose(i)));
  play.addEventListener('click', () => running || loading ? pause() : listen());
  seek.addEventListener('input', () => {
    const t = Math.min(duration - 0.01, Number(seek.value));
    const resume = running;
    if (resume) halt();
    offset = t;
    showTime();
    if (resume) start(cachedAudio);
  });

  function fromLink() {
    const tab = tabs.find(t => '#' + t.id === location.hash);
    return tab ? tab.dataset.take : panel.dataset.blindTest;
  }
  tabs.forEach(tab => tab.addEventListener('click', () => {
    if (round !== tab.dataset.take) reset(tab.dataset.take);
    history.replaceState(null, '', '#' + tab.id);
  }));
  window.addEventListener('hashchange', () => {
    if (tabs.some(t => '#' + t.id === location.hash) && fromLink() !== round) reset(fromLink());
  });
  share.addEventListener('click', async () => {
    const link = document.querySelector('link[rel="canonical"]').href +
      (tabs.length ? '#listen-' + round : '#blind-test');
    try {
      await navigator.clipboard.writeText(link);
      shareText.textContent = 'Test link copied. Your choice stays private.';
    } catch {
      backup.hidden = false;
      backup.value = link;
      backup.select();
      shareText.textContent = 'Copy this link to share the test.';
    }
  });
  document.addEventListener('figaudio:play', e => { if (!e.detail || e.detail.source !== panel) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);

  // Leave the ordinary recording links available if Web Audio is unsupported.
  reset(fromLink());
  find('[data-controls]').hidden = false;
})();
