// Public offers only. Moonbase checks purchase history at checkout.
(function () {
  "use strict";
  // Past paid customers can buy these for $39 until each time below.
  // The regular price stays the same when the offer ends.
  var offers = {
    split: "2027-01-11T15:40:00-08:00",
    meridian: "2027-01-11T16:20:00-08:00"
  };
  // The January sale. Moonbase discounts checkout between the same two times.
  // Pages carry the regular price in [data-price] and the sale wording in [data-sale].
  var sale = {
    from: "2027-01-11T00:00:00-08:00",
    until: "2027-01-25T23:59:00-08:00",
    prices: { "$49": "$12.99", "$39": "$9.99" }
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

  function onSale() { return Date.now() >= Date.parse(sale.from) && Date.now() < Date.parse(sale.until); }
  function price(regular) { return onSale() && sale.prices[regular] || regular; }
  // Everyone pays less than $39 during the sale, so the customer offer steps aside.
  function active(key) { return !onSale() && Date.now() < Date.parse(offers[key]); }
  function deadline(key) {
    return new Date(key === "sale" ? sale.until : offers[key]).toLocaleString("en-US", {
      timeZone: "America/Los_Angeles", month: "long", day: "numeric", year: "numeric",
      hour: "numeric", minute: "2-digit", timeZoneName: "short"
    });
  }
  window.FigStore = { checkout: checkout, active: active, deadline: deadline, onSale: onSale, price: price };

  var timer;
  function refresh() {
    clearTimeout(timer);
    var now = Date.now(), next = Infinity, times = [sale.from, sale.until];
    Object.keys(offers).forEach(function (key) {
      times.push(offers[key]);
      document.querySelectorAll("[data-" + key + "-offer]").forEach(function (el) { el.hidden = !active(key); });
    });
    document.querySelectorAll("[data-sale]").forEach(function (el) { el.hidden = !onSale(); });
    document.querySelectorAll("[data-price]").forEach(function (el) {
      if (!el.dataset.price) el.dataset.price = el.textContent;
      el.textContent = price(el.dataset.price);
    });
    times.forEach(function (time) { if (now < Date.parse(time)) next = Math.min(next, Date.parse(time)); });
    if (isFinite(next)) timer = setTimeout(refresh, Math.min(2147483000, next - now));
  }
  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
})();
