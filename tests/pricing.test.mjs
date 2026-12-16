// node --test tests/ — контрольные векторы расчёта (совпадают с ruusa_core/pricing.py) и проверки данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { quote, kToFixed, toScaled, divHalfUp, volumetricKg, chargeableKg, boundsErrors, isGolden, demoDelivery }
  from '../assets/js/money.js';

const cat = JSON.parse(readFileSync(new URL('../data/catalog.json', import.meta.url), 'utf8'));

test('golden vector: 200 USD × 82.7961 × 1.75 → 28978.64 / 14489.32', () => {
  const q = quote('200', '82.7961', 75);
  assert.equal(kToFixed(q.usdInRubK), '16559.22');
  assert.equal(kToFixed(q.goodsK), '28978.64');
  assert.equal(kToFixed(q.prepayK), '14489.32');
  assert.equal(kToFixed(q.balanceK), '14489.32');
  assert.equal(kToFixed(q.serviceK), '12419.42');
});

test('golden vector: 200 USD × 82.7961 × 1.80 → 29806.60 / 14903.30 (live /quote)', () => {
  const q = quote(200, '82.7961', 80);
  assert.equal(kToFixed(q.goodsK), '29806.60');
  assert.equal(kToFixed(q.prepayK), '14903.30');
});

test('golden vector: 200 USD × 83.2502 × 1.75 → 29137.57 / 14568.79', () => {
  const q = quote('200', '83.2502', 75);
  assert.equal(kToFixed(q.goodsK), '29137.57');
  assert.equal(kToFixed(q.prepayK), '14568.79');
});

test('half-up, not half-even, at the kopeck', () => {
  assert.equal(divHalfUp(5n, 10n), 1n);
  assert.equal(divHalfUp(25n, 10n), 3n);
  assert.equal(divHalfUp(15n, 10n), 2n);
  assert.equal(divHalfUp(14n, 10n), 1n);
  // 0.01 × 1.5 = 0.015 → 0.02 (half-even дал бы 0.02 тоже; проверим 0.025 → 0.03)
  assert.equal(kToFixed(divHalfUp(25n * 100n, 100n * 10n)), '0.03');
});

test('decimal input with comma and many digits', () => {
  assert.equal(toScaled('199,99', 2), 19999n);
  assert.equal(toScaled('82.79615', 4), 827962n);
  assert.throws(() => toScaled('-5', 2));
  assert.throws(() => toScaled('abc', 2));
});

test('chargeable weight = max(physical, L×W×H/5000)', () => {
  assert.equal(volumetricKg([75, 45, 25]), 16.875);
  assert.equal(chargeableKg(3, [75, 45, 25]), 16.875);
  assert.equal(chargeableKg(1.2, [40, 30, 20]), 4.8);
  assert.equal(chargeableKg(2, [10, 10, 10]), 2);
  const d = demoDelivery(1.2, [40, 30, 20], 'central');
  assert.equal(d.billed, 5);
  assert.equal(d.pvz, 890);
  assert.equal(d.courier, 1140);
});

test('bounds mirror check_item_bounds', () => {
  assert.deepEqual(boundsErrors({ priceUsd: 89, weightKg: 1, dims: [10, 10, 10] }), ['price']);
  assert.deepEqual(boundsErrors({ priceUsd: 10001 }), ['price']);
  assert.deepEqual(boundsErrors({ priceUsd: 90, weightKg: 10.1 }), ['weight']);
  assert.deepEqual(boundsErrors({ dims: [76, 10, 10] }), ['dims']);
  assert.deepEqual(boundsErrors({ dims: [25, 75, 45] }), []);
  assert.equal(isGolden(2, [30, 20, 10]), true);
  assert.equal(isGolden(2.1, [30, 20, 10]), false);
  assert.equal(isGolden(1, [31, 20, 10]), false);
});

test('bundled catalog prices equal the pricing formula', () => {
  for (const it of cat.items) {
    if (it.price_usd_ref == null) continue;
    const q = quote(String(it.price_usd_ref), cat.fx.usd_rub, it.markup_pct);
    assert.equal(kToFixed(q.goodsK), it.price_rub_ref.toFixed(2), it.slug);
  }
});

// --- данные: allowlist / denylist ---
const ITEM_KEYS = new Set(['slug', 'cat', 'brand', 'title_ru', 'title_en', 'desc_ru', 'desc_en', 'price_usd_ref',
  'markup_pct', 'price_rub_ref', 'weight_kg', 'dims_cm', 'liquid_ml', 'battery', 'golden_zone', 'trunk_score',
  'not_in_trunk', 'warnings', 'footnotes', 'tags', 'bundle_qty', 'price_estimated', 'sale_mode', 'bv', 'origin', 'hue']);
const TOP_KEYS = new Set(['version', 'origin', 'fx', 'categories', 'items']);
const CATS = ['cosmetics', 'perfume', 'vitamins', 'apparel', 'watches', 'jewelry', 'gadgets', 'gift-cards', 'other', 'parcel'];

test('catalog: only allowlisted fields', () => {
  for (const k of Object.keys(cat)) assert.ok(TOP_KEYS.has(k), 'top-level key ' + k);
  for (const it of cat.items) for (const k of Object.keys(it)) assert.ok(ITEM_KEYS.has(k), `${it.slug}: ${k}`);
  const forbidden = /cost|purchase|supplier|margin|token|secret|source_url|coupon|cashback/i;
  const walk = (o, p) => {
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) {
      assert.ok(!forbidden.test(k), 'forbidden key ' + p + '.' + k);
      walk(v, p + '.' + k);
    }
  };
  walk(cat, '$');
});

// D24 (решение владельца, 14.12.2026): стоп-листов категорий нет. Apple Gift Card, карты магазинов США и товары Meta
// остаются в витрине со сноской: item.footnotes — номера пунктов из data/legal-clauses.json (п. 11.3, 11.4, 9.3).
const CLAUSES = JSON.parse(readFileSync(new URL('../data/legal-clauses.json', import.meta.url), 'utf8')).clauses.map((c) => c.n);

test('catalog: D24 — Apple/US store gift cards and Meta items carry their footnote clause; Rx stays out', () => {
  const need = [[/apple\s*gift/i, '11.3'], [/gift card/i, '11.4'], [/\bmeta\b/i, '9.3']];
  let apple = 0;
  let meta = 0;
  for (const it of cat.items) {
    const text = [it.brand, it.title_ru, it.title_en, it.desc_ru, it.desc_en].join(' ');
    assert.ok(!/рецептурн|prescription|\bRx\b/i.test(text), it.slug);
    assert.ok(!/\*\d/.test(text), `${it.slug}: old *N footnote in text`);
    const hit = need.find(([re]) => re.test(text));
    if (hit) assert.deepEqual(it.footnotes, [hit[1]], it.slug);
    if (hit && hit[1] === '11.3') apple += 1;
    if (hit && hit[1] === '9.3') meta += 1;
  }
  assert.ok(apple >= 1, 'Apple Gift Card is in the storefront');
  assert.ok(meta >= 1, 'Meta items are in the storefront');
});

test('catalog: ≥10 items in each of 10 categories, unique slugs, bounds', () => {
  assert.deepEqual(cat.categories.map((c) => c.slug).sort(), [...CATS].sort());
  const slugs = new Set();
  for (const c of CATS) assert.ok(cat.items.filter((i) => i.cat === c).length >= 10, c);
  for (const it of cat.items) {
    assert.match(it.slug, /^[a-z0-9-]{3,64}$/);
    assert.ok(!slugs.has(it.slug), 'dup ' + it.slug); slugs.add(it.slug);
    assert.ok(CATS.includes(it.cat));
    assert.ok(Array.isArray(it.footnotes) && it.footnotes.every((n) => CLAUSES.includes(n)), it.slug);
    if (it.price_usd_ref != null) {
      assert.ok(it.price_usd_ref >= 90 && it.price_usd_ref <= 10000, it.slug);
      const c = cat.categories.find((x) => x.slug === it.cat);
      assert.ok(it.markup_pct >= c.markup_min && it.markup_pct <= c.markup_max, it.slug);
    }
    if (it.sale_mode === 'certificate') assert.deepEqual([it.brand, it.footnotes], ['RUUSA', ['11.1']], it.slug);
  }
  assert.ok(!('footnotes' in cat), 'old *1–*15 list moved to data/legal-clauses.json');
});

test('demo tracking codes cannot collide with live codes', () => {
  const tr = JSON.parse(readFileSync(new URL('../data/demo-tracks.json', import.meta.url), 'utf8'));
  const live = /^RU-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
  for (const t of tr.tracks) {
    assert.ok(!live.test(t.code), t.code);
    assert.match(t.code, /^RU-EXMP0[1-9]$/);
  }
  const statuses = new Set(tr.tracks.flatMap((t) => t.timeline.map((e) => e.code)));
  for (const s of tr.flow) assert.ok(statuses.has(s), 'status not covered: ' + s);
  assert.equal(tr.flow.length, 11);
});
