/* The Fig chain: one guitar riff played through the real Fig plugins in signal-chain order.
   Every on/off combination was rendered offline through the plugins themselves, level-matched,
   and is the same length, so switching a plugin while the riff plays keeps your place and you
   hear only what that plugin does. Builds itself inside every .rig-board on the page. */
(function () {
  var boards = Array.prototype.slice.call(document.querySelectorAll(".rig-board"));
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!boards.length || !AC) return;

  var TRY = "https://aldana-consulting-llc.moonbase.sh/download/";
  var UNITS = [
    { id: "gut", name: "FigGutEQ", role: "Guitar EQ", page: "figguteq.html", slug: "figguteq", price: "Free", free: true, freeLabel: "Download free" },
    { id: "amp", name: "FigAMP", role: "Amp, cab and pedals", page: "/", slug: "figamp", price: "$49" },
    { id: "strip", name: "FigSTRIP", role: "Channel strip", page: "figstrip.html", slug: "figstrip", price: "$39" },
    { id: "tech", name: "FigTECH EQ", role: "Tube program EQ", page: "figtecheq.html", slug: "figtecheq", price: "$49" },
    { id: "verb", name: "FigVERB", role: "Guitar reverb", page: "figverb.html", slug: "figverb", price: "Free", free: true, freeLabel: "Download free" }
  ];
  var RIFFS = {
    "night-tide": {
      label: "Night Tide", amp: "Black Panel", version: "193cd1febc",
      presets: { gut: "Clean Sparkle", amp: "Black Panel, 3.2 Hz tremolo", strip: "Electric Track", tech: "Stereo Gtr Spread", verb: "Stereo Swells" }
    },
    clean: {
      label: "Clean riff", amp: "Singer", dir: "/audio/chain/clean/",
      presets: { gut: "Clean Sparkle", amp: "Singer, Classic Singer, Gain 6", strip: "Electric Track", tech: "Stereo Gtr Spread", verb: "Clean Chamber" }
    },
    heavy: {
      label: "Heavy riff", amp: "Steel 50", dir: "/audio/figamp/heavy/", version: "3720239749",
      presets: { gut: "Tight Low End", amp: "Steel 50, custom Modern Rhythm", strip: "Electric Track", tech: "Distorted Gtr Focus", verb: "Crunch Room" }
    }
  };

  var ctx = null, master = null;
  var cache = {};          // url -> Promise<AudioBuffer>
  var order = [];          // most recently used urls, for a small decoded-buffer cache
  var active = null;       // the board that owns playback

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fmt(s) {
    if (!isFinite(s) || s < 0) s = 0;
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ":" + (r < 10 ? "0" : "") + r;
  }
  function ensureCtx() {
    if (!ctx) {
      // iPhone: play through the ringer switch, like the other audio on the site.
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
      ctx = new AC();
      master = ctx.createGain();
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended" && ctx.resume) ctx.resume();
    return ctx;
  }
  function load(url) {
    if (cache[url]) { touch(url); return cache[url]; }
    cache[url] = fetch(url).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.arrayBuffer();
    }).then(function (data) {
      return new Promise(function (res, rej) { ensureCtx().decodeAudioData(data, res, rej); });
    });
    cache[url].catch(function () { delete cache[url]; });
    touch(url);
    return cache[url];
  }
  function touch(url) {
    var i = order.indexOf(url);
    if (i > -1) order.splice(i, 1);
    order.unshift(url);
    while (order.length > 8) delete cache[order.pop()];
  }

  async function copySound(riff, switches, status, manual) {
    // A page-specific take must open on the board that offers it.
    var url = new URL(RIFFS[riff].dir ? "/" : window.location.pathname, window.location.origin);
    url.searchParams.set("riff", riff);
    url.searchParams.set("fx", switches);
    url.hash = "chain";
    manual.hidden = true;
    status.textContent = "Copying link…";
    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = "Link copied. Open it on your computer to hear these settings.";
    } catch (err) {
      manual.value = url.href;
      manual.hidden = false;
      manual.focus();
      manual.select();
      status.textContent = "Copy the selected link to share your sound.";
    }
  }

  function comparison(root) {
    // The three stereo renders share the same start. Match K-weighted loudness
    // over the first 12 seconds at -22 LUFS. Recheck gains if replacing audio.
    var clips = [
      { file: "di", level: 0.7029641, setting: "Direct guitar · No effects" },
      { file: "0000", level: 0.63839923, setting: "Steel 50 · Custom Modern Rhythm" },
      { file: "0001", level: 0.63714467, setting: "Steel 50 + FigVERB · Crunch Room" }
    ];
    var panel = root.querySelector("[data-comparison]");
    var controls = panel.querySelectorAll("[data-fx]");
    var play = panel.querySelector(".rig-play");
    var seek = panel.querySelector("input[type=range]");
    var time = panel.querySelector(".first-timer span");
    var elapsed = panel.querySelector("#elapsed rect");
    var status = panel.querySelector(".first-status");
    var fallback = root.querySelector(".first-fallback");
    var duration = Number(seek.max), selected = 1, offset = 0;
    var tracks = [], output, startTime, frame, request = 0, playing = false;

    // Envelope of the excerpt, 125 ms per bar. No audio requests before Play.
    var envelope = [0,13,17,11,15,10,6,7,14,12,14,18,7,7,8,9,8,10,10,16,14,16,15,15,
      13,8,8,8,7,7,8,10,11,13,18,12,15,10,14,12,7,7,15,17,12,14,7,6,
      8,10,8,9,10,15,14,12,12,12,16,10,10,8,9,7,9,9,9,10,9,10,14,13,
      15,14,12,15,13,17,11,17,13,8,10,14,14,13,17,8,9,8,9,12,11,12,15,9];
    var path = envelope.map(function (v, i) { return "M" + (4*i+2) + " " + (20-v) + "v" + (2*v); }).join("");
    panel.querySelectorAll("path").forEach(function (p) { p.setAttribute("d", path); });

    function draw(pos) {
      seek.value = pos;
      time.textContent = fmt(pos);
      elapsed.setAttribute("width", 384 * pos / duration);
    }
    function position() {
      return tracks.length ? Math.min(duration, Math.max(offset, ctx.currentTime - startTime)) : offset;
    }
    function pause() {
      request++;
      cancelAnimationFrame(frame);
      offset = position();
      playing = false;
      root.removeAttribute("data-playing");
      root.removeAttribute("data-loading");
      play.setAttribute("aria-label", "Play 12-second comparison");
      if (tracks.length) {
        var now = ctx.currentTime;
        output.gain.cancelScheduledValues(now);
        output.gain.setTargetAtTime(0, now, 0.004);
        tracks.forEach(function (t) { t.source.stop(now + 0.02); });
        tracks = [];
      }
      draw(offset);
    }
    function tick() {
      var pos = position();
      if (pos >= duration) { pause(); return; }
      draw(pos);
      frame = requestAnimationFrame(tick);
    }
    async function start() {
      var id = ++request;
      if (offset >= duration) offset = 0;
      document.dispatchEvent(new CustomEvent("figaudio:play", { detail: { source: root } }));
      playing = true;
      root.setAttribute("data-playing", "");
      root.setAttribute("data-loading", "");
      play.setAttribute("aria-label", "Pause comparison");
      status.textContent = "";
      try {
        ensureCtx();
        var buffers = await Promise.all(clips.map(function (clip) {
          return load(RIFFS.heavy.dir + clip.file + ".mp3?v=" + RIFFS.heavy.version);
        }));
        if (id !== request) return;
        fallback.hidden = true;
        root.removeAttribute("data-loading");
        var when = ctx.currentTime + 0.02;
        startTime = when - offset;
        output = ctx.createGain();
        output.connect(master);
        output.gain.setValueAtTime(0, when);
        output.gain.linearRampToValueAtTime(1, when + 0.01);
        output.gain.setValueAtTime(1, startTime + duration - 0.02);
        output.gain.linearRampToValueAtTime(0, startTime + duration);
        tracks = buffers.map(function (buffer, i) {
          var source = ctx.createBufferSource(), mix = ctx.createGain();
          source.buffer = buffer;
          mix.gain.value = i === selected ? clips[i].level : 0;
          source.connect(mix);
          mix.connect(output);
          source.start(when, offset, duration - offset);
          return { source: source, gain: mix.gain };
        });
        tick();
      } catch (err) {
        if (id !== request) return;
        pause();
        fallback.hidden = false;
        status.textContent = "Comparison unavailable. Retry or play a full take below.";
      }
    }
    controls.forEach(function (button, index) {
      button.addEventListener("click", function () {
        selected = index;
        controls.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === index)); });
        panel.querySelector(".first-setting").textContent = clips[index].setting;
        status.textContent = "";
        tracks.forEach(function (t, i) {
          t.gain.setTargetAtTime(i === index ? clips[i].level : 0, ctx.currentTime, 0.005);
        });
      });
    });
    play.addEventListener("click", function () { if (playing) pause(); else start(); });
    seek.addEventListener("input", function () {
      var pos = Number(seek.value), resume = playing;
      if (playing) pause();
      offset = pos;
      draw(pos);
      if (resume && pos < duration) start();
    });
    document.addEventListener("figaudio:play", function (e) {
      if (e.detail.source !== root && playing) pause();
    });
    window.addEventListener("pagehide", pause);
    fallback.hidden = true;
    panel.hidden = false;
  }

  function Board(root) {
    var self = this;
    this.root = root;
    this.focus = root.getAttribute("data-focus") || "";
    var takes = Object.keys(RIFFS).filter(function (key) {
      return RIFFS[key].dir || root.getAttribute("data-" + key + "-dir");
    });
    this.riff = takes[0];
    this.on = { gut: false, amp: true, strip: false, tech: false, verb: true };
    if (this.focus && this.focus !== "amp") {
      this.on = { gut: false, amp: true, strip: false, tech: false, verb: false };
      this.on[this.focus] = true;
    }
    // A shared link contains only the riff and the five switches, never visitor data.
    var params = new URLSearchParams(window.location.search);
    var riff = params.get("riff"), switches = params.get("fx");
    if (takes.indexOf(riff) !== -1 && /^[01]{5}$/.test(switches)) {
      this.riff = riff;
      UNITS.forEach(function (u, i) { self.on[u.id] = switches[i] === "1"; });
    }
    this.playing = false;
    this.src = null; this.gain = null; this.buf = null;
    this.t0 = 0;            // context time at which the riff's position 0 played
    this.pausedAt = 0;
    this.want = 0;          // id of the latest switch request, so stale loads are ignored

    root.textContent = "";
    var top = el("div", "rig-top");
    var riffs = el("div", "rig-riffs");
    riffs.setAttribute("role", "group");
    riffs.setAttribute("aria-label", "Choose the riff");
    this.riffBtns = {};
    takes.forEach(function (k) {
      var b = el("button", "rig-riff");
      b.type = "button";
      b.appendChild(el("strong", null, RIFFS[k].label));
      b.appendChild(el("span", null, (takes.length > 2 ? "" : "on FigAMP ") + RIFFS[k].amp));
      b.addEventListener("click", function () { self.setRiff(k); });
      self.riffBtns[k] = b;
      riffs.appendChild(b);
    });
    top.appendChild(riffs);
    var tip = el("p", "rig-tip", "Tap any plugin to switch it in or out while it plays.");
    top.appendChild(tip);
    root.appendChild(top);

    var row = el("div", "rig-row");
    var jack = el("div", "rig-jack");
    jack.appendChild(el("span", "rig-jack-ico"));
    jack.appendChild(el("span", null, "Guitar DI"));
    row.appendChild(jack);
    this.unitBtns = {};
    UNITS.forEach(function (u) {
      row.appendChild(el("span", "rig-cable"));
      var b = el("button", "rig-unit" + (u.id === self.focus ? " rig-focus" : ""));
      b.type = "button";
      b.setAttribute("data-unit", u.id);
      var led = el("span", "rig-led");
      led.setAttribute("aria-hidden", "true");
      b.appendChild(led);
      b.appendChild(el("strong", null, u.name));
      b.appendChild(el("span", "rig-role", u.role));
      b.appendChild(el("span", "rig-preset"));
      var sw = el("span", "rig-switch");
      sw.setAttribute("aria-hidden", "true");
      b.appendChild(sw);
      b.appendChild(el("span", "rig-state"));
      b.addEventListener("click", function () { self.toggle(u.id); });
      self.unitBtns[u.id] = b;
      row.appendChild(b);
    });
    row.appendChild(el("span", "rig-cable"));
    var out = el("div", "rig-jack rig-out");
    out.appendChild(el("span", "rig-jack-ico"));
    out.appendChild(el("span", null, "Your mix"));
    row.appendChild(out);
    root.appendChild(row);

    var tr = el("div", "rig-transport");
    this.playBtn = el("button", "rig-play");
    this.playBtn.type = "button";
    this.playBtn.appendChild(el("span", "ico"));
    this.playLbl = el("span", "lbl", "Play the chain");
    this.playBtn.appendChild(this.playLbl);
    this.playBtn.addEventListener("click", function () { self.playing ? self.pause() : self.play(); });
    tr.appendChild(this.playBtn);
    var meter = el("div", "rig-meter");
    this.now = el("div", "rig-now");
    this.now.setAttribute("aria-live", "polite");
    meter.appendChild(this.now);
    var bar = el("div", "rig-bar");
    this.fill = el("i");
    bar.appendChild(this.fill);
    meter.appendChild(bar);
    tr.appendChild(meter);
    this.time = el("span", "rig-time", "0:00");
    tr.appendChild(this.time);
    root.appendChild(tr);

    var share = el("div", "rig-share");
    this.copy = el("button", "btn btn-ghost", "Copy link to this sound");
    this.copy.type = "button";
    this.copyStatus = el("span", "rig-note");
    this.copyStatus.setAttribute("role", "status");
    this.manual = el("input", "rig-url");
    this.manual.readOnly = true;
    this.manual.hidden = true;
    this.manual.setAttribute("aria-label", "Link to this sound");
    this.copy.addEventListener("click", function () {
      var switches = UNITS.map(function (u) { return self.on[u.id] ? "1" : "0"; }).join("");
      copySound(self.riff, switches, self.copyStatus, self.manual);
    });
    share.appendChild(this.copy);
    share.appendChild(this.copyStatus);
    share.appendChild(this.manual);
    root.appendChild(share);
    this.get = el("div", "rig-get");
    root.appendChild(this.get);
    root.appendChild(el("p", "rig-note",
      (this.riffBtns["night-tide"] ? "Night Tide uses Black Panel with tremolo at 3.2 Hz. " : "") +
      "Clean uses Classic Singer with Gain at 6. Heavy uses the same two guitar takes and settings as the Steel 50 demo, including a touch of room. " +
      "We matched the playback levels. Switch FigAMP off to hear the dry guitar."));

    this.render();
  }

  Board.prototype.url = function () {
    var r = RIFFS[this.riff], o = this.on;
    var dir = this.root.getAttribute("data-" + this.riff + "-dir") || r.dir;
    var take = o.amp ? [o.gut, o.strip, o.tech, o.verb].map(function (on) { return on ? "1" : "0"; }).join("") : "di";
    return dir + take + ".mp3" + (r.version ? "?v=" + r.version : "");
  };

  Board.prototype.render = function () {
    this.copyStatus.textContent = "";
    this.manual.hidden = true;
    var self = this, r = RIFFS[this.riff];
    Object.keys(this.riffBtns).forEach(function (k) {
      self.riffBtns[k].setAttribute("aria-pressed", k === self.riff ? "true" : "false");
    });
    UNITS.forEach(function (u) {
      var b = self.unitBtns[u.id], on = !!self.on[u.id];
      var bypassed = on && u.id !== "amp" && !self.on.amp;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("data-bypassed", bypassed ? "true" : "false");
      b.querySelector(".rig-preset").textContent = r.presets[u.id];
      b.querySelector(".rig-state").textContent = bypassed ? "Needs the amp" : on ? "On" : "Off";
      b.setAttribute("aria-label", u.name + ", " + u.role + ", " + (on ? "on" : "off") + ". Preset: " + r.presets[u.id]);
    });
    var chain = UNITS.filter(function (u) { return self.on[u.id] && self.on.amp; }).map(function (u) { return u.name; });
    this.now.textContent = chain.length ? "Now hearing: " + chain.join(" › ") : "Now hearing: the dry DI, no plugins";

    // What this chain costs, with a trial or download for each plugin in it.
    this.get.textContent = "";
    var inChain = UNITS.filter(function (u) { return self.on[u.id] && (u.id === "amp" || self.on.amp); });
    if (!inChain.length) return;
    this.get.appendChild(el("strong", "rig-get-h", "Get this chain"));
    var list = el("div", "rig-get-list");
    inChain.forEach(function (u) {
      var item = el("div", "rig-get-item");
      var name = el("a", null, u.name);
      name.href = u.page;
      item.appendChild(name);
      var cost = el("span", "rig-get-price", window.FigStore.price(u.price));
      cost.dataset.price = u.price;
      item.appendChild(cost);
      if (!u.free) {
        var buy = el("a", "rig-get-buy", "Buy");
        buy.href = window.FigStore.checkout(u.slug, "chain", "rig");
        item.appendChild(buy);
      }
      var a = el("a", "rig-get-try", u.free ? u.freeLabel : "Free trial");
      a.href = TRY + u.slug;
      item.appendChild(a);
      list.appendChild(item);
    });
    this.get.appendChild(list);
    if (inChain.some(function (u) { return !u.free; })) {
      var note = el("p", "rig-get-note", "Buying a plugin gives you a license to use it on 2 computers at a time. ");
      var terms = el("a", null, "License terms");
      terms.href = "/terms.html#license";
      note.appendChild(terms);
      this.get.appendChild(note);
    }
  };

  Board.prototype.position = function () {
    if (!this.buf) return this.pausedAt;
    if (!this.playing) return this.pausedAt;
    var d = this.buf.duration;
    return ((ctx.currentTime - this.t0) % d + d) % d;
  };

  // Starts the current combination at the riff's current position, crossfading from the old one.
  Board.prototype.switchTo = function () {
    var self = this, id = ++this.want, url = this.url();
    this.root.setAttribute("data-loading", "true");
    load(url).then(function (buf) {
      if (id !== self.want) return;
      self.root.removeAttribute("data-loading");
      var pos = self.position();
      self.buf = buf;
      if (!self.playing) { self.pausedAt = pos % buf.duration; return; }
      var now = ctx.currentTime, fade = 0.03;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(1, now + fade);
      g.connect(master);
      var s = ctx.createBufferSource();
      s.buffer = buf; s.loop = true;
      s.connect(g);
      s.start(now, pos % buf.duration);
      if (self.src) {
        self.gain.gain.cancelScheduledValues(now);
        self.gain.gain.setValueAtTime(self.gain.gain.value, now);
        self.gain.gain.linearRampToValueAtTime(0, now + fade);
        try { self.src.stop(now + fade + 0.01); } catch (e) {}
      }
      self.src = s; self.gain = g;
      self.t0 = now - (pos % buf.duration);
      self.preloadNeighbours();
    }).catch(function () {
      if (id !== self.want) return;
      self.root.removeAttribute("data-loading");
      self.now.textContent = "Couldn't load this clip. Try again in a moment.";
    });
  };

  // Fetch the clips one switch away, so the next tap is instant.
  Board.prototype.preloadNeighbours = function () {
    var self = this, saved = JSON.stringify(this.on);
    UNITS.forEach(function (u) {
      self.on[u.id] = !self.on[u.id];
      var url = self.url();
      self.on = JSON.parse(saved);
      if (!cache[url] && order.length < 8) load(url);
    });
  };

  Board.prototype.play = function () {
    ensureCtx();
    if (active && active !== this) active.pause();
    active = this;
    // Tell every other player on the page (the amp demos) to stop: one sound at a time.
    document.dispatchEvent(new CustomEvent("figaudio:play", { detail: { source: this } }));
    this.playing = true;
    this.t0 = ctx.currentTime - this.pausedAt;
    this.root.setAttribute("data-playing", "true");
    this.playLbl.textContent = "Pause";
    this.switchTo();
    this.tick();
  };

  Board.prototype.pause = function () {
    this.pausedAt = this.position();
    this.playing = false;
    this.want++;
    this.root.removeAttribute("data-playing");
    this.root.removeAttribute("data-loading");
    this.playLbl.textContent = "Play the chain";
    if (this.src && ctx) {
      var now = ctx.currentTime;
      this.gain.gain.setValueAtTime(this.gain.gain.value, now);
      this.gain.gain.linearRampToValueAtTime(0, now + 0.03);
      try { this.src.stop(now + 0.05); } catch (e) {}
    }
    this.src = null;
  };

  Board.prototype.tick = function () {
    var self = this;
    if (!this.playing) return;
    if (this.buf) {
      var p = this.position();
      this.fill.style.width = (100 * p / this.buf.duration).toFixed(2) + "%";
      this.time.textContent = fmt(p);
    }
    requestAnimationFrame(function () { self.tick(); });
  };

  Board.prototype.toggle = function (id) {
    this.on[id] = !this.on[id];
    this.render();
    if (this.playing) this.switchTo();
    else if (!ctx) { /* first touch: start playing so the tap is heard */ this.play(); }
    else this.switchTo();
  };

  Board.prototype.setRiff = function (k) {
    if (k === this.riff) return;
    this.riff = k;
    this.pausedAt = 0;
    this.t0 = ctx ? ctx.currentTime : 0;
    this.buf = null;
    this.render();
    if (this.playing) this.switchTo();
  };

  var all = boards.map(function (b) { return new Board(b); });

  var listen = document.querySelector(".first-listen");
  if (listen) comparison(listen);

  // Another player on the page started: stop the chain, keeping its place in the riff.
  document.addEventListener("figaudio:play", function (e) {
    all.forEach(function (b) { if (b !== e.detail.source && b.playing) b.pause(); });
  });
})();
