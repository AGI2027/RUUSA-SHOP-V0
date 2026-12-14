// Решения владельца 2026-12-11: сайт открыт для индексации, новый адрес API, согласие без чекбокса.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('pages are indexable; robots.txt allows crawling with Sitemap; sitemap has lastmod', () => {
  for (const f of ['index.html', 'en/index.html', 'legal.html', 'en/legal.html', 'catalog/index.html']) {
    const h = read(f);
    assert.ok(!h.includes('noindex'), f);
    assert.match(h, /<meta name="robots" content="index, follow">/, f);
    assert.match(h, /<meta name="description" content="[^"]{20,}">/, f);
  }
  const r = read('robots.txt');
  assert.match(r, /^Allow: \/$/m);
  assert.match(r, /^Sitemap: https:\/\/agi2027\.github\.io\/RUUSA-SHOP-V0\/sitemap\.xml$/m);
  const sm = read('sitemap.xml');
  const urls = sm.match(/<url>/g).length;
  assert.equal((sm.match(/<loc>https:\/\/agi2027\.github\.io\/RUUSA-SHOP-V0\/[^<]*<\/loc><lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g) || []).length, urls);
  for (const f of ['index.html', 'en/index.html']) assert.match(read(f), /"@type":"Organization"[^<]*"name":"RUUSA"[^<]*"@type":"WebSite"/, f);
});

test('API host is one constant (config.js) mirrored in CSP; consent is a privacy note, not a checkbox', () => {
  const cfg = read('assets/js/config.js');
  const origin = cfg.match(/export const SERVICE_ORIGIN = '(https:\/\/[^']+)'/)[1];
  assert.equal(origin, 'https://ru-usa.pplx.app');
  const lead = read('assets/js/lead.js');
  assert.match(lead, /consent: true/);
  assert.ok(!lead.includes('err_consent') && !read('assets/js/i18n.js').includes('err_consent'));
  for (const [f, txt] of [['index.html', 'Заботимся о вашей конфиденциальности. Ваши данные используем только для связи по заявке и вашего заказа*².'],
    ['en/index.html', 'We care about your privacy. We use your data only to contact you about your request and fulfil your order*².']]) {
    const h = read(f);
    assert.ok(h.includes("connect-src 'self' " + origin + '; font-src'), f);
    assert.ok(!/name="consent"/.test(h), f);
    assert.ok(h.includes('<p class="consent-note">' + txt + ' <span aria-hidden="true">✅</span></p>'), f);
    // сноски формы — обычным текстом: *¹ WhatsApp (п. 9.3), *² данные (п. 10.3)
    assert.match(h, /<p class="small muted lead-fn">\*¹ WhatsApp[^<]*Meta Platforms Inc\.; (см\. п\.|see section) 9\.3 · \*² (см\. п\.|see section) 10\.3<\/p>/, f);
  }
  assert.ok(read('legal.html').includes('Ваши данные используем только для связи по заявке и вашего заказа*. ✅'));
  assert.ok(read('en/legal.html').includes('We use your data only to contact you about your request and fulfil your order*. ✅'));
  for (const f of ['legal.html', 'en/legal.html']) assert.ok(!read(f).includes('/delete_my_data'), f);
});

test('search engine verification meta on home pages', () => {
  for (const f of ['index.html', 'en/index.html']) {
    const h = read(f);
    assert.ok(h.includes('<meta name="google-site-verification" content="t4rqd8su1_i8IIQq07QUH1QCUPhUZCHlAaZtC27Poxg" />'), f);
    assert.ok(h.includes('<meta name="yandex-verification" content="e0171ae09e9485e3" />'), f);
  }
});
