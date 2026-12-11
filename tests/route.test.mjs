// S4: автовыбор маршрута «курьер / посылка» (модель BZ/40-LOGISTICS/UNIT-ECONOMICS-ROUTES.md) и «ссылка → расчёт».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LB_KG, toKg, chargeableWeight, parcelCostUsd, courierCostUsd, courierRate, routeLimits, chooseRoute,
  urlHost, detectStore, routeCatFor, validateRouteConfig, linkCalcQuery,
} from '../assets/js/route.js';
import { validateContacts, normVk } from '../assets/js/contacts.js';

const CFG = JSON.parse(readFileSync(new URL('../data/route-config.json', import.meta.url), 'utf8'));
const cfg = (patch = {}) => {
  const c = structuredClone(CFG);
  for (const [k, v] of Object.entries(patch)) c[k] = typeof v === 'object' && !Array.isArray(v) ? { ...c[k], ...v } : v;
  return c;
};
const near = (a, b, eps = 0.15) => assert.ok(Math.abs(a - b) <= eps, `${a} ≈ ${b}`);

test('config file is valid and broken config is reported', () => {
  assert.deepEqual(validateRouteConfig(CFG), []);
  assert.deepEqual(validateRouteConfig(null), ['config']);
  const bad = cfg({ fx: { usd_rub: 0 }, mode: '2030', tie_break_pct: 2 });
  delete bad.categories.alcohol;
  const e = validateRouteConfig(bad);
  for (const k of ['fx.usd_rub', 'mode', 'tie_break_pct', 'categories.alcohol']) assert.ok(e.includes(k), k);
});

test('control points of the model (parcel 2026/2027, courier)', () => {
  const r34 = cfg({ courier: { r_slot_usd_per_kg: 34 } });
  near(parcelCostUsd(250, 1, CFG, '2026'), 27.9);
  near(parcelCostUsd(250, 1, CFG, '2027'), 93.2);
  near(courierCostUsd(250, 1, r34), 36.5);
  near(parcelCostUsd(1000, 5, CFG, '2026'), 198.9);
  near(parcelCostUsd(1000, 5, CFG, '2027'), 362.5);
  near(courierCostUsd(1000, 5, r34), 180);
  near(parcelCostUsd(180, 5, CFG, '2026'), 79.0);
  near(parcelCostUsd(180, 5, CFG, '2027'), 118.6);
  near(courierCostUsd(180, 5, r34), 171.8);
});

test('auto choice: cheap heavy → parcel, mid-price light → courier, expensive → courier', () => {
  let r = chooseRoute({ priceUsd: 180, weightKg: 5, cat: 'general' }, CFG);
  assert.equal(r.route, 'parcel'); assert.equal(r.reason, 'cheaper');
  r = chooseRoute({ priceUsd: 250, weightKg: 1, cat: 'general' }, CFG);
  assert.equal(r.route, 'courier');
  r = chooseRoute({ priceUsd: 1000, weightKg: 5, cat: 'general' }, CFG);
  assert.equal(r.route, 'courier'); assert.equal(r.reason, 'cheaper');
  assert.ok(r.courier.rub > 0 && r.parcel.rub > 0 && r.courier.rub % 10 === 0, 'rubles rounded to 10');
  assert.ok(r.courier.days > 0 && r.parcel.days > 0);
});

test('price threshold: parcel below, courier above (2 kg, slot rate, 2026)', () => {
  // ниже порога пошлины посылка дешевле, выше — курьер; переключение происходит один раз
  const routes = [];
  for (let p = 100; p <= 600; p += 5) routes.push(chooseRoute({ priceUsd: p, weightKg: 2, cat: 'general' }, cfg({ tie_break_pct: 0 })).route);
  assert.equal(routes[0], 'parcel'); assert.equal(routes.at(-1), 'courier');
  const switches = routes.filter((x, i) => i && x !== routes[i - 1]).length;
  assert.equal(switches, 1);
  // 2027: посылка теряет преимущество раньше
  const at = (mode) => { for (let p = 50; p <= 600; p += 5) if (chooseRoute({ priceUsd: p, weightKg: 2, cat: 'general', mode }, cfg({ tie_break_pct: 0 })).route === 'courier') return p; return Infinity; };
  assert.ok(at('2027') <= at('2026'));
});

test('tie-break: difference under tie_break_pct → faster route (courier)', () => {
  const c = cfg({ tie_break_pct: 0.99 });
  const r = chooseRoute({ priceUsd: 180, weightKg: 5, cat: 'general' }, c);
  assert.equal(r.reason, 'faster');
  assert.equal(r.route, r.courier.days <= r.parcel.days ? 'courier' : 'parcel');
  assert.equal(r.route, 'courier');
});

test('category limits: perfume/aerosol, power banks, Li-ion, alcohol, marked, oversize, piece weight', () => {
  let r = chooseRoute({ priceUsd: 150, weightKg: 0.5, cat: 'perfume' }, CFG);
  assert.equal(r.route, 'courier'); assert.equal(r.reason, 'only'); assert.equal(r.parcel.status, 'manual');
  r = chooseRoute({ priceUsd: 150, weightKg: 0.5, cat: 'perfume', litersPerUnit: 0.75 }, CFG);
  assert.equal(r.route, 'manager');
  r = chooseRoute({ priceUsd: 150, weightKg: 3, cat: 'aerosol', qty: 25 }, CFG); // 25 × 0,1 л > 2 л на рейс
  assert.equal(r.route, 'manager');
  assert.deepEqual(routeLimits({ cat: 'perfume', w: 1, qty: 20 }, CFG).courier, 'yes'); // ровно 2 л — можно
  assert.equal(chooseRoute({ priceUsd: 60, weightKg: 0.4, cat: 'power_bank', qty: 2 }, CFG).route, 'courier');
  assert.equal(chooseRoute({ priceUsd: 60, weightKg: 0.6, cat: 'power_bank', qty: 3 }, CFG).route, 'manager');
  assert.equal(chooseRoute({ priceUsd: 60, weightKg: 0.4, cat: 'power_bank', wh: 101 }, CFG).route, 'manager');
  assert.equal(chooseRoute({ priceUsd: 60, weightKg: 0.4, cat: 'power_bank', wh: 100 }, CFG).route, 'courier');
  r = chooseRoute({ priceUsd: 900, weightKg: 2, cat: 'electronics_li', wh: 120 }, CFG);
  assert.equal(r.courier.status, 'manual'); assert.equal(r.route, 'parcel'); assert.equal(r.reason, 'only');
  assert.equal(routeLimits({ cat: 'electronics_li', w: 2, wh: 161 }, CFG).courier, 'no');
  assert.equal(routeLimits({ cat: 'electronics_li', w: 2, wh: 100 }, CFG).courier, 'yes');
  assert.equal(chooseRoute({ priceUsd: 50, weightKg: 1, cat: 'alcohol' }, CFG).route, 'manager');
  assert.equal(chooseRoute({ priceUsd: 50, weightKg: 1, cat: 'marked' }, CFG).route, 'manager');
  assert.equal(chooseRoute({ priceUsd: 300, weightKg: 10, cat: 'oversize', maxSideCm: 151 }, CFG).route, 'manager');
  assert.notEqual(chooseRoute({ priceUsd: 300, weightKg: 10, cat: 'oversize', maxSideCm: 150 }, CFG).route, 'manager');
  r = chooseRoute({ priceUsd: 2000, weightKg: 33, cat: 'general' }, CFG);
  assert.equal(r.route, 'parcel'); assert.equal(r.reason, 'only');
  assert.equal(chooseRoute({ priceUsd: 2000, weightKg: 32, cat: 'general' }, CFG).courier.allowed, true);
  assert.equal(routeLimits({ cat: 'unknown', w: 1 }, CFG).cat, 'general');
});

test('weight: pounds, volumetric weight, bad input', () => {
  near(toKg(10, 'lb'), 10 * LB_KG, 1e-9);
  near(toKg('1,5'), 1.5, 1e-9);
  assert.ok(Number.isNaN(toKg(0))); assert.ok(Number.isNaN(toKg('abc')));
  assert.equal(chargeableWeight(1, [50, 40, 30]), 12);
  assert.equal(chargeableWeight(2, [10, 10, 10]), 2);
  assert.equal(chargeableWeight(2, [10, 0, 10]), 2);
  const lb = chooseRoute({ priceUsd: 180, weightKg: 11.0231, unit: 'lb', cat: 'general' }, CFG);
  near(lb.w, 5, 0.01);
  assert.equal(chooseRoute({ priceUsd: 0, weightKg: 1 }, CFG).reason, 'bad_input');
  assert.equal(chooseRoute({ priceUsd: 100, weightKg: -1 }, CFG).route, 'manager');
  assert.equal(chooseRoute({ priceUsd: 'x', weightKg: 1 }, CFG).reason, 'bad_input');
});

test('courier rate modes: slot / extra / auto', () => {
  assert.equal(courierRate(5, CFG), CFG.courier.r_slot_usd_per_kg);
  assert.equal(courierRate(5, cfg({ courier: { rate_mode: 'extra' } })), CFG.courier.r_extra_usd_per_kg);
  const auto = cfg({ courier: { rate_mode: 'auto', free_kg: 3 } });
  assert.equal(courierRate(3, auto), CFG.courier.r_slot_usd_per_kg);
  assert.equal(courierRate(4, auto), CFG.courier.r_extra_usd_per_kg);
});

test('store detection by domain', () => {
  const cases = {
    'https://www.amazon.com/dp/B0ABC?tag=x': 'amazon', 'https://smile.amazon.com/x': 'amazon', 'https://amzn.to/3abc': 'amazon',
    'https://www.apple.com/shop/buy-iphone': 'apple', 'https://www.sephora.com/product/x': 'sephora', 'https://www.ulta.com/p/x': 'ulta',
    'https://www.nike.com/t/x': 'nike', 'https://www.newbalance.com/pd/x': 'newbalance', 'https://shop.lululemon.com/p/x': 'lululemon',
    'https://www.levi.com/US/en_US/x': 'levi', 'https://www.ralphlauren.com/x': 'ralphlauren', 'https://www.bestbuy.com/site/x': 'bestbuy',
    'https://www.target.com/p/x': 'target', 'https://www.walmart.com/ip/x': 'walmart', 'https://www.macys.com/shop/x': 'macys',
    'https://www.nordstrom.com/s/x': 'nordstrom', 'https://www.iherb.com/pr/x': 'iherb', 'https://www.vitacost.com/x': 'vitacost',
    'https://www.gnc.com/x': 'gnc', 'https://www.saksfifthavenue.com/x': 'saks', 'https://www.bloomingdales.com/x': 'bloomingdales',
    'https://www.zappos.com/p/x': 'zappos', 'https://www.coach.com/x': 'coach', 'https://www.michaelkors.com/x': 'michaelkors',
    'http://WWW.SEPHORA.COM/x': 'sephora',
  };
  for (const [url, key] of Object.entries(cases)) {
    const s = detectStore(url, CFG);
    assert.ok(s, url); assert.equal(s.key, key, url);
    assert.ok(s.weightKg > 0 && s.name, url);
  }
  for (const url of ['https://example.com/x', 'https://notamazon.com/x', 'https://amazon.com.evil.ru/x', 'not a url', '', 'javascript:alert(1)', 'ftp://amazon.com/x'])
    assert.equal(detectStore(url, CFG), null, url);
  assert.equal(urlHost('https://m.ulta.com/x'), 'ulta.com');
  assert.equal(detectStore('https://www.iherb.com/x', CFG).routeCat, 'general');
  assert.equal(detectStore('https://www.apple.com/x', CFG).routeCat, 'electronics_li');
});

test('site category → route category; link → calculator query', () => {
  assert.equal(routeCatFor('perfume', CFG), 'perfume');
  assert.equal(routeCatFor('gadgets', CFG), 'electronics_li');
  assert.equal(routeCatFor('nope', CFG), 'general');
  const q = linkCalcQuery('http://www.sephora.com/product/abc?utm_source=x&email=a@b.c#reviews', CFG);
  assert.equal(q.url, 'https://www.sephora.com/product/abc');
  assert.ok(q.kg && Number(q.kg) > 0);
  assert.equal(linkCalcQuery('https://example.com/x?y=1', CFG).kg, undefined);
  assert.equal(linkCalcQuery('javascript:alert(1)', CFG), null);
  assert.equal(linkCalcQuery('', CFG), null);
});

test('contacts rule unchanged: one of Telegram/WhatsApp/MAX/phone; email and VK optional', () => {
  assert.equal(validateContacts({ vk: 'vk.com/durov' }).errors.group, 'required');
  assert.equal(validateContacts({ email: 'a@b.ru' }).errors.group, 'required');
  assert.equal(validateContacts({ max: 'ivan_max' }).ok, true);
  const v = validateContacts({ phone: '+7 900 000-00-00', vk: 'https://vk.com/Durov' });
  assert.equal(v.ok, true); assert.equal(v.contacts.vk, 'vk.com/durov');
  assert.equal(validateContacts({ phone: '+7 900 000-00-00', vk: 'вк!' }).errors.vk, 'format');
  assert.equal(normVk('@id12345'), 'vk.com/id12345');
  assert.equal(normVk(''), null);
});
