// Проход 2026-12-11: статические карточки товара (JSON-LD Product/BreadcrumbList), трекинг/расчёт через бот-хаб, PWA.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const has = (p) => existsSync(new URL('../' + p, import.meta.url));
const catalog = JSON.parse(read('data/catalog.json'));
const items = catalog.items.filter((i) => i.sale_mode !== 'certificate');
const lds = (h) => [...h.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1]));

test('every non-certificate item has a static RU+EN page with Product + BreadcrumbList JSON-LD', () => {
  assert.ok(items.length > 50);
  for (const it of items) {
    for (const pre of ['', 'en/']) {
      const f = `${pre}catalog/item/${it.slug}.html`;
      assert.ok(has(f), f);
      const h = read(f);
      const ld = lds(h);
      const prod = ld.find((x) => x['@type'] === 'Product');
      assert.ok(prod, f);
      assert.equal(prod.brand.name, it.brand);
      assert.equal(prod.sku, it.slug);
      assert.ok(prod.image[0].startsWith('https://'));
      assert.equal(prod.offers.priceCurrency, 'RUB');
      assert.equal(prod.offers.availability, 'https://schema.org/PreOrder');
      if (it.price_rub_ref != null) assert.equal(prod.offers.price, Math.round(it.price_rub_ref));
      const bc = ld.find((x) => x['@type'] === 'BreadcrumbList');
      assert.equal(bc.itemListElement.length, 4, f);
      assert.match(h, /<link rel="alternate" hreflang="x-default" href="https:/);
      assert.match(h, /<meta property="og:image" content="https:[^"]+">/);
      assert.match(h, /<meta name="twitter:card" content="summary_large_image">/);
      assert.ok(h.includes(`data-slug="${it.slug}"`));
    }
  }
  assert.ok(lds(read('catalog/index.html')).some((x) => x['@type'] === 'BreadcrumbList'));
  const sm = read('sitemap.xml');
  assert.ok(sm.includes('/catalog/item/' + items[0].slug + '.html'));
});

test('Telegram deep links match client bot /start parsing (prod_<slug>, ≤64 chars)', () => {
  const slugs = new Set(catalog.items.map((i) => i.slug));
  for (const it of items) {
    const h = read(`catalog/item/${it.slug}.html`);
    const starts = [...h.matchAll(/https:\/\/t\.me\/ruusa_bot\?start=([^"&]+)/g)].map((m) => decodeURIComponent(m[1]));
    const prod = starts.filter((s) => s.startsWith('prod_'));
    assert.deepEqual(prod, ['prod_' + it.slug]);
    for (const s of prod) {
      assert.match(s, /^prod_[a-z0-9-]{1,59}$/);
      assert.ok(slugs.has(s.slice(5)));
    }
  }
  assert.ok(read('assets/js/pages/product.js').includes("tgStart('prod_' + it.slug)"));
});

test('track + quote use the hub API from config.js (single SERVICE_ORIGIN)', () => {
  const cfg = read('assets/js/config.js');
  assert.match(cfg, /export const HUB_API = SERVICE \+ '\/hub\/api\/app';/);
  assert.match(cfg, /export const LEADS_API = HUB_API \+ '\/leads';/);
  const tr = read('assets/js/pages/track.js');
  assert.ok(tr.includes("HUB_API + '/track/' + encodeURIComponent(code)"));
  assert.ok(tr.includes('L-[A-Z0-9]{6}'));
  const calc = read('assets/js/pages/calculator.js');
  assert.ok(calc.includes("HUB_API + '/quote'"));
  assert.ok(!/https:\/\/[a-z0-9.-]+pplx\.app/.test(tr + calc), 'no hard-coded hosts in track/calculator');
});

test('PWA: manifest, icons, network-first service worker, CSP allows only self', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.start_url, './');
  assert.equal(m.display, 'standalone');
  for (const i of m.icons) assert.ok(has(i.src), i.src);
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  assert.ok(has('assets/img/icon-180.png'));
  const sw = read('sw.js');
  assert.match(sw, /const CACHE = 'ruusa-[0-9a-f]{10}'/);
  assert.ok(sw.includes('networkFirst') && sw.includes("req.mode === 'navigate'"));
  assert.ok(sw.includes('url.origin !== self.location.origin'), 'cross-origin (API) bypasses SW');
  const h = read('index.html');
  assert.match(h, /worker-src 'self'; manifest-src 'self'/);
  assert.match(h, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.ok(read('assets/js/app.js').includes("navigator.serviceWorker.register(new URL('../../sw.js'"));
});

test('IndexNow key file is kept', () => {
  assert.ok(has('d59400f38c5c8469f15e1e8a24ed37e7.txt'));
});
