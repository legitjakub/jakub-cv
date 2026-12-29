/* Shopify cost calculator for the price guides (cs + en).
   Rates: shopify.com/cz/pricing, checked 2026-12-28. Update them together with the article tables. */
(() => {
  const PLANS = [
    { name: 'Basic', yearly: 499, monthly: 670, card: 1.9, surcharge: 2 },
    { name: 'Grow', yearly: 1370, monthly: 1830, card: 1.8, surcharge: 1 },
    { name: 'Advanced', yearly: 7130, monthly: 9510, card: 1.6, surcharge: 0.6 }
  ];
  const FIXED_FEE = 6.5;
  const VAT = 0.21;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));

  /* Cash on delivery and bank transfers carry no Shopify fee, so only the online share is charged.
     VAT covers what Shopify invoices (plan, apps, gateway surcharge), not the card fees deducted from payouts. */
  function quote(input) {
    const orders = clamp(input.orders, 0, 1e6);
    const aov = clamp(input.aov, 0, 1e6);
    const online = clamp(input.online, 0, 100) / 100;
    const apps = clamp(input.apps, 0, 1e6);
    const gateway = clamp(input.gateway, 0, 10);
    const paidOrders = orders * online;
    const paidValue = paidOrders * aov;

    const plans = PLANS.map((plan) => {
      const fee = input.billing === 'monthly' ? plan.monthly : plan.yearly;
      const surcharge = input.provider === 'other' ? paidValue * plan.surcharge / 100 : 0;
      const processing = input.provider === 'other'
        ? paidValue * gateway / 100
        : paidValue * plan.card / 100 + paidOrders * FIXED_FEE;
      const vat = input.vat ? (fee + apps + surcharge) * VAT : 0;
      return { name: plan.name, fee, payments: surcharge + processing, apps, vat, total: fee + surcharge + processing + apps + vat };
    });
    const best = plans.reduce((a, b) => (b.total < a.total ? b : a));
    return { plans, best, turnover: orders * aov };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PLANS, quote };
    return;
  }

  const TEXT = {
    cs: {
      fee: 'tarif', payments: 'platby', apps: 'aplikace', vat: 'DPH', best: 'Nejlevnější',
      money: (value) => `${value} Kč`,
      summary: (plan, total, share) => `Nejlevněji vyjde ${plan}: ${total} měsíčně${share ? `, tedy ${share} z obratu` : ''}.`
    },
    en: {
      fee: 'plan', payments: 'payments', apps: 'apps', vat: 'VAT', best: 'Cheapest',
      money: (value) => `CZK ${value}`,
      summary: (plan, total, share) => `${plan} is the cheapest: ${total} a month${share ? `, or ${share} of turnover` : ''}.`
    }
  };

  document.querySelectorAll('[data-price-calc]').forEach((box) => {
    const english = document.documentElement.lang === 'en';
    const text = TEXT[english ? 'en' : 'cs'];
    const whole = new Intl.NumberFormat(english ? 'en-GB' : 'cs-CZ', { maximumFractionDigits: 0 });
    const percent = new Intl.NumberFormat(english ? 'en-GB' : 'cs-CZ', { style: 'percent', maximumFractionDigits: 1 });
    const form = box.querySelector('form');
    const summary = box.querySelector('[data-summary]');
    const list = box.querySelector('[data-plans]');
    const gatewayField = box.querySelector('[data-gateway]');
    const money = (value) => text.money(whole.format(value));

    const render = () => {
      const data = new FormData(form);
      const number = (name) => parseFloat(String(data.get(name) || '0').replace(',', '.'));
      const provider = data.get('provider');
      gatewayField.hidden = provider !== 'other';
      const result = quote({
        orders: number('orders'), aov: number('aov'), online: number('online'), apps: number('apps'),
        gateway: number('gateway'), provider, billing: data.get('billing'), vat: data.has('vat')
      });

      summary.textContent = text.summary(
        result.best.name, money(result.best.total),
        result.turnover ? percent.format(result.best.total / result.turnover) : ''
      );
      list.replaceChildren(...result.plans.map((plan) => {
        const item = document.createElement('li');
        const name = document.createElement('span');
        const total = document.createElement('strong');
        const parts = document.createElement('small');
        item.classList.toggle('is-best', plan === result.best);
        name.textContent = plan === result.best ? `${plan.name} · ${text.best}` : plan.name;
        total.textContent = money(plan.total);
        parts.textContent = ['fee', 'payments', 'apps', 'vat']
          .filter((key) => key !== 'vat' || plan.vat)
          .map((key) => `${text[key]} ${whole.format(plan[key])}`).join(' + ');
        item.append(name, total, parts);
        return item;
      }));
    };

    form.addEventListener('input', render);
    form.addEventListener('submit', (event) => event.preventDefault());
    render();
    box.hidden = false;
  });
})();
