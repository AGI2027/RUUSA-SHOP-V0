#!/usr/bin/env node
// RUUSA-SHOP-V0 · генератор статических страниц (zero-dependency).
//   node scripts/build.mjs          — собрать RU (корень) и EN (/en/)
//   node scripts/build.mjs --check  — проверить, что закоммиченный HTML совпадает с шаблонами
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES } from './pages.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const SITE = 'https://agi2027.github.io/RUUSA-SHOP-V0/';
const catalog = JSON.parse(readFileSync(join(ROOT, 'data/catalog.json'), 'utf8'));

// Версия ассетов = хеш содержимого assets/ и data/ (детерминированно, не зависит от git).
function walk(dir) {
  return readdirSync(dir).sort().flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const h = createHash('sha256');
for (const f of [...walk(join(ROOT, 'assets')), ...walk(join(ROOT, 'data'))]) {
  h.update(relative(ROOT, f)); h.update(readFileSync(f));
}
const VERSION = h.digest('hex').slice(0, 10);

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
  "connect-src 'self' https://ruusashop.pplx.app; font-src 'none'; object-src 'none'; frame-src 'none'; " +
  "worker-src 'none'; manifest-src 'none'; base-uri 'none'; form-action 'none'";

const FN = catalog.footnotes; // [{n, ru, en}]

function makeL(lang, path) {
  const depth = path.split('/').length - 1;
  const up = '../'.repeat(depth);
  const is404 = path === '404.html';
  const root = is404 ? SITE : up + (lang === 'en' ? '../' : '');
  const langRoot = is404 ? SITE + (lang === 'en' ? 'en/' : '') : up;
  const L = {
    lang, path, catalog, VERSION, esc,
    T: (ru, en) => (lang === 'en' ? en : ru),
    root, langRoot,
    href: (p) => langRoot + p,
    asset: (p) => root + p,
    fn: (n) => `<a class="fnref" href="#fn${n}" aria-label="${lang === 'en' ? 'footnote' : 'сноска'} ${n}">*${n}</a>`,
    cat: (slug) => catalog.categories.find((c) => c.slug === slug),
    items: (slug) => catalog.items.filter((i) => i.cat === slug),
  };
  L.fns = (...ns) => ns.map(L.fn).join(' ');
  return L;
}

const NAV = [
  ['catalog/index.html', 'Каталог', 'Catalog', 'catalog'],
  ['how-it-works.html', 'Как это работает', 'How it works', 'how'],
  ['calculator.html', 'Калькулятор', 'Calculator', 'calculator'],
  ['flights.html', 'Рейсы', 'Flights', 'flights'],
  ['track.html', 'Трекинг', 'Tracking', 'track'],
  ['delivery.html', 'Доставка', 'Shipping', 'delivery'],
  ['gift-cards.html', 'Сертификаты', 'Gift certificates', 'gifts'],
  ['faq.html', 'Вопросы', 'FAQ', 'faq'],
];

function layout(L, pg, bodyHtml) {
  const { T } = L;
  const other = L.lang === 'en' ? 'ru' : 'en';
  const otherHref = pg.path === '404.html'
    ? SITE + (other === 'en' ? 'en/' : '')
    : (L.lang === 'en' ? L.root : L.root + 'en/') + pg.path;
  const title = `${T('ДЕМО', 'DEMO (ДЕМО)')} · ${T(pg.title[0], pg.title[1])} — RUUSA`;
  const navKey = pg.nav || pg.page;
  const nav = NAV.map(([p, ru, en, key]) =>
    `<li><a href="${L.href(p)}"${key === navKey ? ' aria-current="page"' : ''}>${T(ru, en)}</a></li>`).join('');
  const fnFirst = [...new Set([...(pg.fn || []), 1])];
  const order = [...fnFirst, ...FN.map((f) => f.n).filter((n) => !fnFirst.includes(n))];
  const fnItems = order.map((n) => {
    const f = FN.find((x) => x.n === n);
    return `<li id="fn${n}"${fnFirst.includes(n) ? ' class="rel"' : ''}><span class="fn-n">*${n}</span> ${esc(f[L.lang])}</li>`;
  }).join('\n');
  const alt = (lng) => (lng === 'en' ? SITE + 'en/' : SITE) + (pg.path === 'index.html' ? '' : pg.path);
  return `<!doctype html>
<html lang="${L.lang === 'en' ? 'en-US' : 'ru'}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="build" content="${VERSION}">
<meta name="description" content="${esc(T(pg.desc?.[0] || 'ДЕМО-витрина RUUSA: предзаказ товаров из США с доставкой по России.', pg.desc?.[1] || 'RUUSA demo storefront: preorder US goods with delivery across Russia.'))}">
<title>${esc(title)}</title>
${pg.path === '404.html' ? '' : `<link rel="alternate" hreflang="ru" href="${alt('ru')}">
<link rel="alternate" hreflang="en-US" href="${alt('en')}">
<link rel="alternate" hreflang="x-default" href="${alt('ru')}">
`}<link rel="stylesheet" href="${L.asset('assets/css/site.css')}?v=${VERSION}">
<link rel="icon" href="${L.asset('assets/img/favicon.svg')}" type="image/svg+xml">
<script src="${L.asset('assets/js/early.js')}?v=${VERSION}"></script>
<script type="module" src="${L.asset('assets/js/app.js')}?v=${VERSION}"></script>
</head>
<body data-page="${pg.page}"${pg.cat ? ` data-cat="${pg.cat}"` : ''}>
<a class="skip" href="#main">${T('Перейти к содержанию', 'Skip to content')}</a>
<section class="demo-banner" aria-label="${T('Демо-режим', 'Demo mode')}"><strong>${T('ДЕМО', 'DEMO <span lang="ru">(ДЕМО)</span>')}</strong> · ${T('Магазин работает в демонстрационном режиме: цены — ориентир, оплата не списывается, данные не собираются.', 'This store runs in demo mode: prices are estimates, no payment is taken, no personal data is collected.')} <a href="${L.href('legal.html')}">${T('Подробнее о демо-режиме', 'More about demo mode')}</a> ${L.fn(1)}</section>
<header class="site-header">
<div class="wrap header-row">
<a class="logo" href="${L.href('index.html')}"><span class="logo-tag" aria-hidden="true">RU✈US</span><span class="logo-text">RUUSA</span><span class="visually-hidden">${T(' — на главную', ' — home')}</span></a>
<button class="menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-controls="site-nav" hidden>${T('Меню', 'Menu')}</button>
<nav id="site-nav" class="site-nav" aria-label="${T('Основное меню', 'Main menu')}">
<ul>${nav}<li><a href="${L.href('favorites.html')}"${navKey === 'favorites' ? ' aria-current="page"' : ''}>♡ ${T('Избранное', 'Saved')}<span data-fav-count></span></a></li></ul>
<ul class="nav-aux">
<li><a href="${otherHref}" data-lang-switch hreflang="${other === 'en' ? 'en-US' : 'ru'}" lang="${other === 'en' ? 'en-US' : 'ru'}">${other === 'en' ? 'English' : 'Русский'}</a></li>
<li><a class="bv-link" href="https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/${L.lang === 'en' ? 'en/' : ''}">Beauty Vibe →</a></li>
</ul>
</nav>
</div>
</header>
<p class="core-status wrap" data-core-status role="status" aria-live="polite">${T('Курс ЦБ РФ на дату публикации сайта', 'Bank of Russia rate as of site publication')}: ${catalog.fx.usd_rub.replace('.', T(',', '.'))} ₽/$ · ${catalog.fx.effective_date} ${L.fn(12)}</p>
<main id="main" tabindex="-1" class="wrap">
${bodyHtml}
<p class="js-error" data-js-error hidden></p>
</main>
<footer class="site-footer">
<div class="wrap">
<nav class="footer-nav" aria-label="${T('Разделы сайта', 'Site sections')}">
<ul>
<li><a href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a></li>
<li><a href="${L.href('how-it-works.html')}">${T('Как это работает', 'How it works')}</a></li>
<li><a href="${L.href('request.html')}">${T('Заказ по ссылке', 'Order by link')}</a></li>
<li><a href="${L.href('parcel.html')}">${T('Посылка (ДЕМО)', 'Parcel (DEMO)')}</a></li>
<li><a href="${L.href('compare.html')}">${T('Сравнение', 'Compare')}</a></li>
<li><a href="${L.href('faq.html')}">${T('Вопросы и ответы', 'FAQ')}</a></li>
<li><a href="${L.href('legal.html')}">${T('Правовой статус', 'Legal status')}</a></li>
<li><a href="https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/${L.lang === 'en' ? 'en/' : ''}">${T('Beauty Vibe — партнёрский бьюти-магазин', 'Beauty Vibe — partner beauty store')}</a></li>
</ul>
</nav>
<p class="footer-demo"><strong>${T('ДЕМО-версия.', 'DEMO version.')}</strong> ${T('Данные не собираются', 'No data is collected')} ${L.fn(6)}. ${T('Изображения — условные заглушки, названия брендов приведены только для описания товара', 'Images are generic placeholders; brand names are descriptive only')} ${L.fn(10)}.</p>
<section class="footnotes" data-footnotes="${order.join(',')}" aria-labelledby="fn-h">
<h2 id="fn-h">${T('Сноски', 'Footnotes')}</h2>
<p class="small">${T('Сначала — сноски, относящиеся к этой странице.', 'Notes relevant to this page come first.')} <a href="${L.href('legal.html')}">${T('Пояснения ко всем сноскам', 'Explanations of all notes')}</a></p>
<ol>
${fnItems}
</ol>
</section>
<p class="small muted">RUUSA · ${T('демонстрационный проект', 'demo project')} · 2026 · <a href="https://github.com/AGI2027/RUUSA-SHOP-V0">${T('исходный код', 'source code')}</a></p>
</div>
</footer>
</body>
</html>
`;
}

let changed = 0; const written = [];
for (const lang of ['ru', 'en']) {
  for (const pg of PAGES(catalog)) {
    const L = makeL(lang, pg.path);
    const html = layout(L, pg, pg.body(L));
    const out = join(ROOT, lang === 'en' ? 'en' : '', pg.path);
    written.push(relative(ROOT, out));
    const prev = existsSync(out) ? readFileSync(out, 'utf8') : null;
    if (prev === html) continue;
    changed++;
    if (CHECK) { console.error('OUT OF DATE: ' + relative(ROOT, out)); continue; }
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, html);
  }
}
if (CHECK) {
  if (changed) { console.error(`build check failed: ${changed} file(s) differ — run node scripts/build.mjs`); process.exit(1); }
  console.log(`OK: build up to date (${written.length} pages, v=${VERSION})`);
} else console.log(`built ${written.length} pages (${changed} changed), v=${VERSION}`);
