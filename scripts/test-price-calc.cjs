const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { quote } = require('../price-calc.js');

const base = { orders: 200, aov: 1200, online: 100, apps: 1000, gateway: 1, provider: 'shopify', billing: 'yearly', vat: false };
const total = (input, plan) => Math.round(quote({ ...base, ...input }).plans.find((p) => p.name === plan).total);

test('matches the worked examples printed in both price guides', () => {
  const examples = [
    [{ orders: 50, aov: 1000 }, 'Basic', 2774],
    [{}, 'Basic', 7359],
    [{ orders: 1500, aov: 1500 }, 'Grow', 52620]
  ];
  const cs = readFileSync(join(__dirname, '../shopify-pruvodce/cena-shopify-eshopu/index.html'), 'utf8').replace(/&nbsp;/g, ' ');
  const en = readFileSync(join(__dirname, '../shopify-guide/shopify-store-cost/index.html'), 'utf8').replace(/&nbsp;/g, ' ');
  for (const [input, plan, expected] of examples) {
    assert.equal(quote({ ...base, ...input }).best.name, plan);
    assert.equal(total(input, plan), expected);
    assert.ok(cs.includes(`${expected.toLocaleString('en').replace(',', ' ')} Kč`), `cs ${expected}`);
    assert.ok(en.includes(`CZK ${expected.toLocaleString('en')}`), `en ${expected}`);
  }
});

test('another gateway adds the Shopify surcharge on top of its own fee', () => {
  assert.equal(total({ provider: 'other' }, 'Basic'), 499 + 1000 + 4800 + 2400);
});

test('cash on delivery and transfers carry no fee', () => {
  assert.equal(total({ online: 0 }, 'Basic'), 1499);
});

test('VAT is added to the Shopify invoice but not to card fees', () => {
  assert.equal(total({ vat: true, apps: 0, online: 0 }, 'Basic'), Math.round(499 * 1.21));
  assert.equal(total({ vat: true }, 'Basic') - total({}, 'Basic'), Math.round(1499 * 0.21));
});

test('plans pay for themselves at the published break-even turnover', () => {
  const at = (turnover, provider) => quote({ ...base, orders: 1, aov: turnover, apps: 0, provider }).best.name;
  assert.equal(at(87000, 'other'), 'Basic');
  assert.equal(at(87200, 'other'), 'Grow');
  assert.equal(at(870000, 'shopify'), 'Basic');
  assert.equal(at(872000, 'shopify'), 'Grow');
  assert.equal(at(999999, 'shopify'), 'Grow');
});

test('empty or invalid numbers do not break the result', () => {
  assert.equal(total({ orders: NaN, aov: -5, online: 900, apps: NaN }, 'Basic'), 499);
});
