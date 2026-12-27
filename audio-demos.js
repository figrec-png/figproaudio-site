/* One player per page. Buttons with the same data-riff refer to the
   same performance, so switching sounds keeps the playback position. */
(function () {
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".listen[data-src]"));
  if (!buttons.length) return;
  var audio = new Audio();
  audio.preload = "none";
  var current = null;
  var pendingTime = 0;
  var request = 0;

  audio.addEventListener("loadedmetadata", function () {
    if (!pendingTime) return;
    audio.currentTime = Math.min(pendingTime, audio.duration || pendingTime);
    pendingTime = 0;
  });

  function fmt(s) {
    if (!isFinite(s) || s < 0) s = 0;
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function setState(btn, state) {
    btn.setAttribute("data-state", state);
    btn.setAttribute("aria-pressed", state === "playing" || state === "loading" ? "true" : "false");
    var lbl = btn.querySelector(".lbl");
    if (lbl) lbl.textContent = state === "playing" ? "Pause" : state === "loading" ? "Loading" : btn.getAttribute("data-label") || "Hear it";
  }

  function reset(btn) {
    setState(btn, "idle");
    var bar = btn.querySelector(".bar i");
    if (bar) bar.style.width = "0%";
    var t = btn.querySelector(".t");
    if (t && btn.getAttribute("data-dur")) t.textContent = btn.getAttribute("data-dur");
  }

  function play(btn) {
    var token = ++request;
    var panel = btn.closest(".take-list");
    if (panel && panel.querySelector("[role=status]")) panel.querySelector("[role=status]").remove();
    var sameRiff = current && current !== btn && !audio.paused &&
      current.getAttribute("data-riff") && current.getAttribute("data-riff") === btn.getAttribute("data-riff");

    if (current && current !== btn) reset(current);
    if (current !== btn || audio.error) {
      pendingTime = sameRiff ? pendingTime || audio.currentTime : 0;
      current = btn;
      audio.src = btn.getAttribute("data-src");
    }
    setState(btn, "loading");
    var p = audio.play();
    if (p && p.catch) p.catch(function () {
      if (token === request && !audio.error) reset(btn);
    });
  }

  buttons.forEach(function (btn) {
    var t = btn.querySelector(".t");
    if (t) btn.setAttribute("data-dur", t.textContent);
    btn.setAttribute("data-label", (btn.querySelector(".lbl") || {}).textContent || "Hear it");
    reset(btn);
    btn.addEventListener("click", function () {
      if (current === btn && !audio.paused && !audio.error) { audio.pause(); return; }
      play(btn);
    });
  });

  // A preset bank can offer two performances. Keep the chosen effect, but start
  // the other performance at the beginning, even if the first one was paused.
  document.querySelectorAll("[data-riff-set]").forEach(function (bank) {
    var choices = bank.querySelectorAll("[data-choose-riff]");
    var clips = bank.querySelectorAll(".listen[data-alt-src]");
    choices.forEach(function (choice) {
      choice.addEventListener("click", function () {
        if (choice.getAttribute("aria-pressed") === "true") return;
        var previous = current && bank.contains(current) ? current : null;
        var playing = previous && !audio.paused;
        if (previous) {
          ++request;
          audio.pause();
          reset(previous);
          current = null;
          pendingTime = 0;
        }
        clips.forEach(function (btn) {
          var src = btn.dataset.src;
          btn.dataset.src = btn.dataset.altSrc;
          btn.dataset.altSrc = src;
          btn.dataset.riff = choice.dataset.chooseRiff;
        });
        choices.forEach(function (btn) {
          btn.setAttribute("aria-pressed", btn === choice ? "true" : "false");
        });
        if (playing) play(previous);
      });
    });
  });

  // One sound at a time: tell the other players (the Fig chain) to stop when a demo starts,
  // and stop the demo when one of them starts.
  audio.addEventListener("play", function () {
    document.dispatchEvent(new CustomEvent("figaudio:play", { detail: { source: audio } }));
  });
  document.addEventListener("figaudio:play", function (e) {
    if (e.detail.source !== audio && !audio.paused) audio.pause();
  });

  audio.addEventListener("playing", function () { if (current) setState(current, "playing"); });
  audio.addEventListener("pause", function () { if (current && !audio.ended) setState(current, "paused"); });
  audio.addEventListener("ended", function () { if (current) reset(current); current = null; });
  audio.addEventListener("timeupdate", function () {
    if (!current) return;
    var bar = current.querySelector(".bar i"), t = current.querySelector(".t");
    if (bar && audio.duration) bar.style.width = (100 * audio.currentTime / audio.duration).toFixed(1) + "%";
    if (t) t.textContent = fmt(audio.currentTime);
  });
  audio.addEventListener("error", function () {
    if (!current) return;
    var lbl = current.querySelector(".lbl");
    setState(current, "idle");
    if (lbl) lbl.textContent = "Couldn't load";
    var panel = current.closest(".take-list");
    if (panel) {
      var message = document.createElement("span");
      message.setAttribute("role", "status");
      message.textContent = "Couldn’t load this clip. Press play to retry.";
      panel.appendChild(message);
    }
  });
})();
