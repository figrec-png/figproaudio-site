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
  // Discounts apply to the selected products only. An unlisted product keeps its checkout price.
  var sale = {
    from: "2027-01-11T00:00:00-08:00",
    until: "2027-01-25T23:59:00-08:00",
    prices: { figtecheq: "$12.99", figonseteq: "$12.99", figmeridian: "$12.99", figstrip: "$9.99", figecho: "$9.99" }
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
  function price(regular, product) {
    return onSale() && Object.prototype.hasOwnProperty.call(sale.prices, product) ? sale.prices[product] : regular;
  }
  // The two January offers on these products beat the customer price.
  function active(key) { return !onSale() && Date.now() < Date.parse(offers[key]); }
  function deadline(key) {
    return new Date(key === "sale" ? sale.until : offers[key]).toLocaleString("en-US", {
      timeZone: "America/Los_Angeles", month: "long", day: "numeric", year: "numeric",
      hour: "numeric", minute: "2-digit", timeZoneName: "short"
    });
  }
  function updatePrices(root) {
    root.querySelectorAll("[data-price]").forEach(function (el) {
      if (!el.dataset.price) el.dataset.price = el.textContent;
      // Older saved assistant cards carry the product ID on the card.
      var card = el.closest("[data-product]");
      var products = el.dataset.priceFor || (card && card.dataset.product) || "";
      var amount = price(el.dataset.price, products.split(" ")[0]);
      if (el.textContent !== amount) el.textContent = amount;
    });
  }
  window.FigStore = { checkout: checkout, active: active, deadline: deadline, onSale: onSale, price: price, updatePrices: updatePrices };

  // Keep the search result offer and FAQ in step with the displayed prices.
  // Always start from the authored amounts so a tab can outlast the sale.
  var schemas = [];
  document.querySelectorAll('script[type="application/ld+json"]').forEach(function (script) {
    var data;
    try { data = JSON.parse(script.textContent); } catch (e) { return; }
    (data["@graph"] || [data]).forEach(function (item) {
      if (item["@type"] === "SoftwareApplication" && item.offers && item.offers.priceCurrency === "USD") {
        var offer = item.offers, regular = "$" + offer.price;
        schemas.push(function () {
          var product = item.name.toLowerCase().replace(/[^a-z0-9]/g, "");
          var amount = price(regular, product).slice(1);
          if (offer.price === amount) return;
          offer.price = amount;
          script.textContent = JSON.stringify(data);
        });
      }
      if (item["@type"] === "FAQPage") {
        document.querySelectorAll("main h3").forEach(function (heading) {
          var paragraph = heading.nextElementSibling;
          if (!paragraph || !paragraph.querySelector("[data-price]")) return;
          var question = item.mainEntity.find(function (q) { return q.name === heading.textContent.trim(); });
          if (!question) return;
          schemas.push(function () {
            var copy = paragraph.cloneNode(true);
            copy.querySelectorAll("[hidden]").forEach(function (el) { el.remove(); });
            var text = copy.textContent.trim().replace(/\s+/g, " ");
            if (question.acceptedAnswer.text === text) return;
            question.acceptedAnswer.text = text;
            script.textContent = JSON.stringify(data);
          });
        });
      }
    });
  });

  var timer;
  function refresh() {
    clearTimeout(timer);
    var now = Date.now(), next = Infinity, times = [sale.from, sale.until];
    Object.keys(offers).forEach(function (key) {
      times.push(offers[key]);
      document.querySelectorAll("[data-" + key + "-offer]").forEach(function (el) { el.hidden = !active(key); });
    });
    document.querySelectorAll("[data-sale]").forEach(function (el) { el.hidden = !onSale(); });
    updatePrices(document);
    schemas.forEach(function (update) { update(); });
    document.dispatchEvent(new Event("figstore:refresh"));
    times.forEach(function (time) { if (now < Date.parse(time)) next = Math.min(next, Date.parse(time)); });
    if (isFinite(next)) timer = setTimeout(refresh, Math.min(2147483000, next - now));
  }
  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
})();
