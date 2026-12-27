// Public offers only. Moonbase checks purchase history at checkout.
(function () {
  "use strict";
  var launches = {
    split: { start: "2026-12-12T15:40:00-08:00", end: "2027-01-11T15:40:00-08:00" },
    meridian: { start: "2026-12-12T16:20:00-08:00", end: "2027-01-11T16:20:00-08:00" }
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

  function active(key) {
    var now = Date.now(), offer = launches[key];
    return now >= Date.parse(offer.start) && now < Date.parse(offer.end);
  }
  function deadline(key) {
    return new Date(launches[key].end).toLocaleString("en-US", {
      timeZone: "America/Los_Angeles", month: "long", day: "numeric", year: "numeric",
      hour: "numeric", minute: "2-digit", timeZoneName: "short"
    });
  }
  window.FigStore = { checkout: checkout, active: active, deadline: deadline };

  function showOffer(key, promo) {
    document.querySelectorAll("[data-" + key + "-price]").forEach(function (el) {
      el.innerHTML = promo ? ' · <s class="was">$99</s> $49' : " · $99";
    });
    document.querySelectorAll("[data-" + key + "-total]").forEach(function (el) {
      el.innerHTML = promo ? '<s class="was">MSRP $99</s> $49' : "$99";
    });
    document.querySelectorAll("[data-" + key + "-sale], [data-" + key + "-offer]").forEach(function (el) {
      el.hidden = !promo;
    });
    var schema = document.getElementById(key + "-software");
    if (schema) {
      var data = JSON.parse(schema.textContent);
      data.offers.price = promo ? "49" : "99";
      if (promo) {
        data.offers.validFrom = launches[key].start;
        data.offers.validThrough = launches[key].end;
      } else {
        delete data.offers.validFrom;
        delete data.offers.validThrough;
      }
      schema.textContent = JSON.stringify(data);
    }
  }

  var timer, displayed = {};
  function refresh() {
    clearTimeout(timer);
    var now = Date.now(), next = Infinity, changed = false;
    Object.keys(launches).forEach(function (key) {
      var promo = active(key);
      if (displayed[key] !== promo) {
        showOffer(key, promo);
        displayed[key] = promo;
        changed = true;
      }
      var start = Date.parse(launches[key].start), end = Date.parse(launches[key].end);
      if (now < end) next = Math.min(next, now < start ? start : end);
    });
    if (changed) document.dispatchEvent(new Event("fig:prices"));
    if (isFinite(next)) timer = setTimeout(refresh, Math.min(2147483000, next - now));
  }
  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
})();
