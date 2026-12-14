// Сноски витрины (правило 14.12.2026): знак * у слова и строка «* см. п. N.M» / «* see section N.M» обычным текстом.
// Разметки сносок (class="fnref", data-footnotes) и старых *1–*15 на витрине нет; каждый номер пункта есть в реестре
// data/legal-clauses.json, а legal.html перечисляет все пункты реестра.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const CLAUSES = JSON.parse(readFileSync(join(ROOT, 'data/legal-clauses.json'), 'utf8')).clauses;
const NUMS = new Set(CLAUSES.map((c) => c.n));
const SKIP = new Set(['node_modules', 'tests', 'scripts', '.git', 'docs']);
const pages = (dir = ROOT) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  if (statSync(p).isDirectory()) return SKIP.has(n) ? [] : pages(p);
  return n.endsWith('.html') ? [p] : [];
});
const REF = /(?:см\. п\.|see sections?) (\d+\.\d+(?:, \d+\.\d+)*)/g;

test('registry: unique N.M clause numbers with RU and EN text', () => {
  assert.equal(NUMS.size, CLAUSES.length);
  for (const c of CLAUSES) {
    assert.match(c.n, /^\d+\.\d+$/);
    assert.ok(c.ru && c.en, c.n);
  }
});

test('storefront: no footnote markup, no old *N, every referenced clause is in the registry', () => {
  let refs = 0;
  for (const f of pages()) {
    const h = readFileSync(f, 'utf8');
    assert.ok(!/class="fnref|data-footnotes/.test(h), f);
    assert.ok(!/\*\d/.test(h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')), `${f}: old *N footnote`);
    for (const m of h.matchAll(REF)) for (const n of m[1].split(', ')) { refs += 1; assert.ok(NUMS.has(n), `${f}: п. ${n}`); }
  }
  assert.ok(refs > 0);
});

test('legal.html lists every registry clause (RU + EN)', () => {
  for (const [f, lang] of [['legal.html', 'ru'], ['en/legal.html', 'en']]) {
    const h = readFileSync(join(ROOT, f), 'utf8');
    for (const c of CLAUSES) assert.ok(h.includes(`id="p${c.n.replace('.', '-')}"`), `${f}: ${c.n}`);
    assert.ok(h.includes('Meta Platforms Inc.'), f);
    assert.ok(!h.includes(lang === 'en' ? 'not a public offer' : 'не являются публичной офертой'), f);
  }
});

test('D24 items: Apple Gift Card, store cards and Meta show * and the clause line', () => {
  for (const [slug, n] of [['apple-gift-card-100', '11.3'], ['amazon-gift-card-100', '11.4'], ['meta-quest-3s-128', '9.3']]) {
    for (const [f, see] of [[`catalog/item/${slug}.html`, 'см. п.'], [`en/catalog/item/${slug}.html`, 'see section']]) {
      const h = readFileSync(join(ROOT, f), 'utf8');
      assert.match(h, /<h1 data-title>[^<]+\*<\/h1>/, f);
      assert.ok(h.includes(`<p class="small muted item-fn">* `) && h.includes(`${see} ${n}</p>`), f);
    }
  }
});
