// Public offers only. Moonbase checks purchase history at checkout.
(function () {
  "use strict";
  // Past paid customers can buy these for $39 until each time below.
  // The regular price stays the same when the offer ends.
  var offers = {
    split: "2027-01-11T15:40:00-08:00",
    meridian: "2027-01-11T16:20:00-08:00"
  };

  // The page name comes from the authored canonical URL. Ignore visitor
  // parameters, referrers, the contents of the chat and listening choices.
  var canonical = document.querySelector('link[rel="canonical"]');
  var page = canonical ? new URL(canonical.href).pathname.replace(/\.html$/, "").replace(/^\/|\/$/g, "").replace(/[/-]/g, "_") : "";
  function checkout(product, medium, placement) {
    var url = new URL(product === "figonseteq"
      ? "https://figproaudio.com/buy/figonseteq/"
      : "https://aldana-consulting-llc.moonbase.sh/buy/" + product);
    url.searchParams.set("utm_source", "figproaudio");
    url.searchParams.set("utm_medium", medium);
    url.searchParams.set("utm_campaign", product + "_site");
    url.searchParams.set("utm_content", (page || "home") + "_" + placement);
    return url.href;
  }

  function active(key) { return Date.now() < Date.parse(offers[key]); }
  function deadline(key) {
    return new Date(offers[key]).toLocaleString("en-US", {
      timeZone: "America/Los_Angeles", month: "long", day: "numeric", year: "numeric",
      hour: "numeric", minute: "2-digit", timeZoneName: "short"
    });
  }
  window.FigStore = { checkout: checkout, active: active, deadline: deadline };

  var timer;
  function refresh() {
    clearTimeout(timer);
    var now = Date.now(), next = Infinity;
    Object.keys(offers).forEach(function (key) {
      var end = Date.parse(offers[key]);
      document.querySelectorAll("[data-" + key + "-offer]").forEach(function (el) { el.hidden = now >= end; });
      if (now < end) next = Math.min(next, end);
    });
    if (isFinite(next)) timer = setTimeout(refresh, Math.min(2147483000, next - now));
  }
  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
})();
