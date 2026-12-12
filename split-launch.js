// Mirror the two timed Moonbase discounts. Checkout checks the buyer's purchase history.
(function () {
  'use strict';
  const start = Date.parse('2026-12-12T15:40:00-08:00');
  const end = start + 30 * 86400000;
  const active = () => Date.now() >= start && Date.now() < end;
  window.figSplitIntro = active;
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', month: 'long', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });
  let timer;
  function render() {
    const promo = active();
    const price = promo ? 49 : 99;
    document.querySelectorAll('[data-split-price]').forEach(el => {
      el.innerHTML = promo ? ' · <s class="was">$99</s> $49' : ' · $99';
    });
    document.querySelectorAll('[data-split-sale]').forEach(el => { el.hidden = !promo; });
    document.querySelectorAll('[data-split-total]').forEach(el => {
      el.innerHTML = promo ? '<s class="was">MSRP $99</s> $49' : '$99';
    });
    document.querySelectorAll('[data-split-offer]').forEach(el => {
      el.hidden = !promo;
      el.innerHTML = promo ? '<strong>Already bought a Fig Pro Audio plugin?</strong> Sign in at checkout with your purchase email for <strong>$39</strong>. Both launch prices end ' + format.format(end) + '.' : '';
    });
    const schema = document.getElementById('split-software');
    if (schema) {
      const data = JSON.parse(schema.textContent);
      data.offers.price = String(price);
      if (promo) data.offers.validThrough = new Date(end).toISOString();
      else delete data.offers.validThrough;
      schema.textContent = JSON.stringify(data);
    }
    clearTimeout(timer);
    const now = Date.now();
    if (now < end) timer = setTimeout(render, Math.min(2147483000, (now < start ? start : end) - now + 20));
  }
  if (document.querySelector('[data-split-price]')) {
    render();
    window.addEventListener('pageshow', render);
    document.addEventListener('visibilitychange', render);
  }
}());
