#!/usr/bin/env node
// RUUSA-SHOP-V0 · генератор статических страниц (zero-dependency).
//   node scripts/build.mjs          — собрать RU (корень) и EN (/en/)
//   node scripts/build.mjs --check  — проверить, что закоммиченный HTML совпадает с шаблонами
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, faqPlain } from './pages.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const SITE = 'https://agi2027.github.io/RUUSA-SHOP-V0/';
const catalog = JSON.parse(readFileSync(join(ROOT, 'data/catalog.json'), 'utf8'));
// Реестр пунктов для сносок «* см. п. N.M» (номера — из документа для юриста).
const clauses = JSON.parse(readFileSync(join(ROOT, 'data/legal-clauses.json'), 'utf8')).clauses;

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

// Хост бэкенда задаётся одной константой SERVICE_ORIGIN в assets/js/config.js; CSP берёт origin оттуда.
export const SERVICE_ORIGIN = readFileSync(join(ROOT, 'assets/js/config.js'), 'utf8').match(/export const SERVICE_ORIGIN = '([^']+)'/)[1];
const API_ORIGIN = new URL(SERVICE_ORIGIN).origin;
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
  "connect-src 'self' " + API_ORIGIN + "; font-src 'none'; object-src 'none'; frame-src 'none'; " +
  "worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'";

export const TG = {
  bot: 'https://t.me/ruusa_bot',
  channel: 'https://t.me/ruusashop',
  chat: 'https://t.me/ruusagroup',
  start: (p) => 'https://t.me/ruusa_bot?start=' + encodeURIComponent(String(p).slice(0, 64)),
  // «Написать менеджеру» — единая точка входа к менеджеру RUUSA (решение D50, сессия 2026-12-16).
  manager: 'https://t.me/ruusa_bot?start=site_ruusa_lead',
};

// Внешние ссылки на сайты проекта — с UTM: utm_source=ruusa, utm_medium=<место CTA>, utm_campaign=session1216.
export const BV_SITE = 'https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/';
export const HUB_SITE = 'https://agi2027.github.io/';
export const utm = (url, medium) => url + (url.includes('?') ? '&' : '?') + 'utm_source=ruusa&utm_medium=' + encodeURIComponent(medium) + '&utm_campaign=session1216';

// Короткое латинское имя страницы для start=site_<page> и source заявки.
export function pageKey(pg) {
  if (pg.path === '404.html') return 'notfound';
  if (pg.cat) return 'cat_' + pg.cat.replace(/-/g, '_');
  return pg.page;
}

function makeL(lang, path) {
  const depth = path.split('/').length - 1;
  const up = '../'.repeat(depth);
  const is404 = path === '404.html';
  const root = is404 ? SITE : up + (lang === 'en' ? '../' : '');
  const langRoot = is404 ? SITE + (lang === 'en' ? 'en/' : '') : up;
  const L = {
    lang, path, catalog, VERSION, esc, TG,
    T: (ru, en) => (lang === 'en' ? en : ru),
    root, langRoot,
    href: (p) => langRoot + p,
    asset: (p) => root + p,
    cat: (slug) => catalog.categories.find((c) => c.slug === slug),
    items: (slug) => catalog.items.filter((i) => i.cat === slug),
    clauses,
    privacy: PRIVACY,
  };
  // Кнопка Telegram с deep-link (start=site_<page> или произвольный параметр).
  L.tgBtn = (start, label, cls = 'btn btn-tg') =>
    `<a class="${cls}" href="${esc(TG.start(start))}" rel="noopener" data-tg>${label || L.T('Написать менеджеру', 'Message a manager')}</a>`;
  // Формула условий: «Все подробности уточняйте у менеджера» + кнопка заявки + кнопка Telegram.
  L.askManager = (start) => `<div class="ask-mgr"><p>${L.T('Все подробности уточняйте у менеджера', 'Ask your manager for all the details')}</p>
<p class="cta-row"><a class="btn btn-primary" href="#lead" data-lead-open>${L.T('Оставить заявку', 'Send a request')}</a> ${L.tgBtn(start)}</p></div>`;
  // Позитивная подача обязательных условий.
  L.terms = () => `<ul class="terms">
<li>${L.T('Оплата в два этапа: 50% при заказе, 50% при получении', 'Pay in two steps: 50% when you order, 50% on delivery')}</li>
<li>${L.T('Выкупаем товар в США под ваш заказ', 'We buy the item in the US for your order')}</li>
<li>${L.T('Доставка по РФ — СДЭК или Авито Доставка, оплачивается отдельно', 'Shipping in Russia via CDEK or Avito Delivery, paid separately')}</li>
</ul>`;
  L.leadForm = (opts) => leadForm(L, opts);
  // Кнопка «Написать менеджеру» (единый deep link site_ruusa_lead).
  L.mgrBtn = (cls = 'btn btn-tg') => `<a class="${cls}" href="${TG.manager}" rel="noopener" data-tg data-mgr>${L.T('Написать менеджеру', 'Message a manager')}</a>`;
  L.bv = (medium) => utm(BV_SITE + (lang === 'en' ? 'en/' : ''), medium);
  return L;
}

// Строка о конфиденциальности и сноски формы (*¹ WhatsApp — п. 9.3, *² данные — п. 10.3): обычный текст, без разметки сносок.
export const PRIVACY = {
  ru: 'Заботимся о вашей конфиденциальности. Ваши данные используем только для связи по заявке и вашего заказа*².',
  en: 'We care about your privacy. We use your data only to contact you about your request and fulfil your order*².',
};
export const LEAD_FN = {
  ru: '*¹ WhatsApp — сервис компании Meta Platforms Inc.; см. п. 9.3 · *² см. п. 10.3',
  en: '*¹ WhatsApp is a service of Meta Platforms Inc.; see section 9.3 · *² see section 10.3',
};

/**
 * Общий компонент «Оставить заявку»: 4 поля (что купить · способ связи · ник или номер · имя) + строка согласия.
 * opts: { source, category, slug, title, lead, whatLabel, whatPlaceholder, what, extra, cta, tgStart, note }
 */
export function leadForm(L, opts = {}) {
  const { T } = L;
  const src = opts.source || 'site_home';
  return `<section class="lead-box" id="lead" aria-labelledby="lead-h">
<h2 id="lead-h">${opts.title || T('Оставить заявку', 'Send a request')}</h2>
<p class="lead-sub">${opts.lead || T('Пришлите ссылку или опишите товар — менеджер рассчитает стоимость и свяжется с вами.', 'Send a link or describe the item, and a manager will price it and get in touch.')}</p>
<form class="lead-form" data-lead data-source="${esc(src)}" novalidate>
<div class="f-field"><label for="ld-what">${opts.whatLabel || T('Что купить: ссылка или описание', 'What to buy: a link or a description')}</label>
<textarea id="ld-what" name="what" rows="3" minlength="3" maxlength="1000" required aria-describedby="ld-what-e" placeholder="${esc(opts.whatPlaceholder || T('https://… или «кроссовки Nike, размер US 9»', 'https://… or “Nike sneakers, US size 9”'))}">${esc(opts.what || '')}</textarea>
<p class="error" id="ld-what-e" data-err="what" hidden></p></div>
${opts.extra || ''}
<div class="f-field contact-set" role="group" aria-labelledby="ld-contacts-l" aria-describedby="ld-contacts-h ld-contacts-e"><p class="f-label" id="ld-contacts-l">${T('Как с вами связаться', 'How to reach you')} <span class="req" aria-hidden="true">*</span></p>
<div class="contact-pair">
<div><label for="ld-channel">${T('Способ связи', 'Contact method')}</label><select id="ld-channel" name="channel">
<option value="telegram">Telegram</option><option value="whatsapp">WhatsApp*¹</option><option value="max">MAX</option><option value="phone">${T('Телефон', 'Phone')}</option>
</select></div>
<div><label for="ld-contact">${T('Ник или номер', 'Username or number')}</label><input id="ld-contact" name="contact" maxlength="64" autocomplete="off" spellcheck="false" placeholder="${T('@username или +7 900 000-00-00', '@username or +7 900 000-00-00')}" aria-invalid="false"></div>
</div>
<p class="hint" id="ld-contacts-h">${T('Менеджер ответит там, где вам удобно.', 'A manager will reply where it suits you.')}</p>
<p class="error" id="ld-contacts-e" data-err="contacts" role="alert" hidden></p>
</div>
<div class="f-field"><label for="ld-name">${T('Имя (по желанию)', 'Name (optional)')}</label><input id="ld-name" name="name" maxlength="60" autocomplete="given-name"></div>
<div class="hp" aria-hidden="true"><label for="ld-website">Website</label><input id="ld-website" name="website" tabindex="-1" autocomplete="off"></div>
<input type="hidden" name="category" value="${esc(opts.category || '')}"><input type="hidden" name="product_slug" value="${esc(opts.slug || '')}"><input type="hidden" name="price_usd" value="">
${opts.note ? `<p class="small muted">${opts.note}</p>` : ''}
<p class="cta-row"><button class="btn btn-primary" type="submit" data-lead-btn>${opts.cta || T('Отправить заявку', 'Send request')}</button> ${L.mgrBtn()} <button class="btn btn-ghost" type="button" data-chat-open>${T('Спросить Руслана в чате', 'Ask Ruslan in chat')}</button></p>
<p class="consent-note">${T(PRIVACY.ru, PRIVACY.en)} <span aria-hidden="true">✅</span></p>
<p class="small muted lead-fn">${T(LEAD_FN.ru, LEAD_FN.en)}</p>
</form>
<div class="lead-out" data-lead-out role="status" aria-live="polite"></div>
</section>`;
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

const pageUrlAbs = (lang, path) => (lang === 'en' ? SITE + 'en/' : SITE) + (path === 'index.html' ? '' : path.replace(/index\.html$/, ''));

const SITE_VERIFY = '<meta name="google-site-verification" content="t4rqd8su1_i8IIQq07QUH1QCUPhUZCHlAaZtC27Poxg" />\n<meta name="yandex-verification" content="e0171ae09e9485e3" />\n';
const LASTMOD = catalog.fx.effective_date;
function jsonLd(L, url) {
  const data = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': SITE + '#org', name: 'RUUSA', url: SITE, logo: SITE + 'assets/img/og.png',
      sameAs: [TG.bot, TG.channel, TG.chat] },
    { '@type': 'WebSite', '@id': SITE + '#website', name: 'RUUSA', url, inLanguage: L.lang === 'en' ? 'en-US' : 'ru', publisher: { '@id': SITE + '#org' } },
  ] };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n`;
}

const ldScript = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n`;
// BreadcrumbList для каталога, категорий и карточек; Product — для статических карточек товара.
function pageLd(L, pg, canonical) {
  const out = [];
  if (pg.crumbs) {
    const list = [['Главная', 'Home', 'index.html'], ...pg.crumbs];
    out.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([ru, en, path], i) =>
      ({ '@type': 'ListItem', position: i + 1, name: L.T(ru, en), item: pageUrlAbs(L.lang, path) })) });
  }
  const it = pg.item;
  if (it) {
    const offer = { '@type': 'Offer', url: canonical, priceCurrency: 'RUB', availability: 'https://schema.org/PreOrder',
      itemCondition: 'https://schema.org/NewCondition', seller: { '@type': 'Organization', name: 'RUUSA', url: SITE } };
    if (it.price_rub_ref != null) {
      offer.price = Math.round(it.price_rub_ref);
      offer.priceValidUntil = ymdPlus(LASTMOD, 30);
      offer.description = L.T('Ориентир по курсу ЦБ РФ; точная цена — по запросу у менеджера', 'Estimate at the Bank of Russia rate; exact price on request');
    }
    out.push({ '@context': 'https://schema.org', '@type': 'Product', name: L.T(it.title_ru, it.title_en), sku: it.slug,
      description: L.T(it.desc_ru, it.desc_en), image: [SITE + 'assets/img/og.png'], brand: { '@type': 'Brand', name: it.brand },
      category: L.T(L.cat(it.cat).title_ru, L.cat(it.cat).title_en), url: canonical, offers: offer });
  }
  if (pg.faq) {
    out.push({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: L.lang === 'en' ? 'en-US' : 'ru', url: canonical,
      mainEntity: faqPlain(L.lang).map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) });
  }
  return out.map(ldScript).join('');
}
function ymdPlus(ymd, days) {
  const d = new Date(ymd + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function layout(L, pg, bodyHtml) {
  const { T } = L;
  const key = pageKey(pg);
  const src = 'site_' + key;
  const other = L.lang === 'en' ? 'ru' : 'en';
  const otherHref = pg.path === '404.html'
    ? SITE + (other === 'en' ? 'en/' : '')
    : (L.lang === 'en' ? L.root : L.root + 'en/') + pg.path;
  const title = `${T(pg.title[0], pg.title[1])} — RUUSA`;
  const desc = T(pg.desc?.[0] || 'RUUSA: оригинальные товары из США под ваш заказ с доставкой по России через СДЭК и Авито Доставку.',
    pg.desc?.[1] || 'RUUSA: original US goods bought for your order and delivered across Russia via CDEK or Avito Delivery.');
  const navKey = pg.nav || pg.page;
  const nav = NAV.map(([p, ru, en, k]) =>
    `<li><a href="${L.href(p)}"${k === navKey ? ' aria-current="page"' : ''}>${T(ru, en)}</a></li>`).join('');
  const canonical = pageUrlAbs(L.lang, pg.path);
  const alt = (lng) => pageUrlAbs(lng, pg.path);
  const ogImage = SITE + 'assets/img/og.png';
  const lead = pg.leadInline ? '' : leadForm(L, { source: src, category: pg.cat && !['gift-cards'].includes(pg.cat) ? pg.cat : '' });
  return `<!doctype html>
<html lang="${L.lang === 'en' ? 'en-US' : 'ru'}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="build" content="${VERSION}">
<meta name="description" content="${esc(desc)}">
<title>${esc(title)}</title>
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="RUUSA">
<meta property="og:locale" content="${L.lang === 'en' ? 'en_US' : 'ru_RU'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${T('RUUSA — товары из США под ваш заказ', 'RUUSA — US goods bought for your order')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${ogImage}">
${pg.path === '404.html' ? '' : `<link rel="alternate" hreflang="ru" href="${alt('ru')}">
<link rel="alternate" hreflang="en-US" href="${alt('en')}">
<link rel="alternate" hreflang="x-default" href="${alt('ru')}">
`}<link rel="stylesheet" href="${L.asset('assets/css/site.css')}?v=${VERSION}">
<link rel="stylesheet" href="${L.asset('assets/css/chat.css')}?v=${VERSION}">
<link rel="icon" href="${L.asset('assets/img/favicon.svg')}" type="image/svg+xml">
${pg.path === 'index.html' ? SITE_VERIFY + jsonLd(L, canonical) : ''}${pageLd(L, pg, canonical)}<meta name="theme-color" content="#0E1B2C">
<link rel="manifest" href="${L.asset('manifest.webmanifest')}">
<link rel="apple-touch-icon" href="${L.asset('assets/img/icon-180.png')}">
<script src="${L.asset('assets/js/early.js')}?v=${VERSION}"></script>
<script type="module" src="${L.asset('assets/js/app.js')}?v=${VERSION}"></script>
</head>
<body data-page="${pg.page}" data-key="${key}"${pg.cat ? ` data-cat="${pg.cat}"` : ''}>
<a class="skip" href="#main">${T('Перейти к содержанию', 'Skip to content')}</a>
<header class="site-header">
<div class="wrap header-row">
<a class="logo" href="${L.href('index.html')}"><span class="logo-tag" aria-hidden="true">RU✈US</span><span class="logo-text">RUUSA</span><span class="visually-hidden">${T(' — на главную', ' — home')}</span></a>
<p class="header-cta"><a class="btn btn-primary btn-sm" href="#lead" data-lead-open>${T('Оставить заявку', 'Send a request')}</a> ${L.mgrBtn('btn btn-tg btn-sm')}</p>
<button class="menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-controls="site-nav" hidden>${T('Меню', 'Menu')}</button>
<nav id="site-nav" class="site-nav" aria-label="${T('Основное меню', 'Main menu')}">
<ul>${nav}<li><a href="${L.href('favorites.html')}"${navKey === 'favorites' ? ' aria-current="page"' : ''}>♡ ${T('Избранное', 'Saved')}<span data-fav-count></span></a></li></ul>
<ul class="nav-aux">
<li><a href="${otherHref}" data-lang-switch hreflang="${other === 'en' ? 'en-US' : 'ru'}" lang="${other === 'en' ? 'en-US' : 'ru'}">${other === 'en' ? 'English' : 'Русский'}</a></li>
<li><a class="bv-link" href="${L.bv('nav')}">Beauty Vibe →</a></li>
</ul>
</nav>
</div>
</header>
<p class="core-status wrap" data-core-status role="status" aria-live="polite">${T('Курс ЦБ РФ', 'Bank of Russia rate')}: ${catalog.fx.usd_rub.replace('.', T(',', '.'))} ₽/$ · ${catalog.fx.effective_date}</p>
<main id="main" tabindex="-1" class="wrap">
${bodyHtml}
${lead}
<p class="js-error" data-js-error hidden></p>
</main>
<footer class="site-footer">
<div class="wrap">
<section class="footer-tg" aria-labelledby="ftg-h"><h2 id="ftg-h" class="h3">${T('Связь с RUUSA', 'Contact RUUSA')}</h2>
<ul class="tg-links">
<li><a href="${TG.bot}">${T('Бот @ruusa_bot — заявки и расчёт', 'Bot @ruusa_bot — requests and quotes')}</a></li>
<li><a href="${TG.channel}">${T('Канал @ruusashop — новинки и рейсы', 'Channel @ruusashop — new arrivals and flights')}</a></li>
<li><a href="https://t.me/beautivib">${T('Канал @beautivib — косметика и ароматы', 'Channel @beautivib — beauty and fragrance')}</a></li>
<li><a href="${TG.chat}">${T('Чат @ruusagroup — вопросы и общение', 'Chat @ruusagroup — questions and community')}</a></li>
</ul>
<p class="small">${T('Сайт работает сам по себе: заявка, расчёт, трекинг и чат с Русланом — прямо здесь. Telegram, VK и OK — дополнительные каналы.', 'The site has everything you need: requests, quotes, tracking and the chat with Ruslan, right here. Telegram, VK and OK are extra channels.')}</p>
<div class="footer-channels" data-channels="${src}"></div></section>
<nav class="footer-nav" aria-label="${T('Разделы сайта', 'Site sections')}">
<ul>
<li><a href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a></li>
<li><a href="${L.href('how-it-works.html')}">${T('Как это работает', 'How it works')}</a></li>
<li><a href="${L.href('request.html')}">${T('Заказ по ссылке', 'Order by link')}</a></li>
<li><a href="${L.href('parcel.html')}">${T('Посылка', 'Parcel')}</a></li>
<li><a href="${L.href('compare.html')}">${T('Сравнение товаров', 'Compare items')}</a></li>
<li><a href="${L.href('faq.html')}">${T('Вопросы и ответы', 'FAQ')}</a></li>
<li><a href="${L.href('legal.html')}">${T('Информация для клиентов', 'Customer information')}</a></li>
<li><a href="${L.bv('footer')}">${T('RUUSA beautyvibe — бьюти-магазин', 'RUUSA beautyvibe — beauty store')}</a></li>
<li><a href="${utm(HUB_SITE, 'footer')}">${T('Все магазины RUUSA', 'All RUUSA stores')}</a></li>
</ul>
</nav>
<p class="small footer-meta">RUUSA · 2026 · <a href="https://github.com/AGI2027/RUUSA-SHOP-V0">${T('исходный код', 'source code')}</a></p>
</div>
</footer>
<div class="rc-root" data-ruslan data-channel="site_ruusa" data-track-href="${L.href('track.html')}" data-lead-href="${L.href('request.html')}#lead"></div>
<div class="sticky-cta" data-sticky-cta>
<a class="btn btn-primary" href="#lead" data-lead-open>${T('Оставить заявку', 'Send a request')}</a>
${L.mgrBtn()}
</div>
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
// sitemap.xml (все страницы RU и EN, кроме 404)
{
  const urls = [];
  for (const pg of PAGES(catalog)) {
    if (pg.path === '404.html') continue;
    for (const lang of ['ru', 'en']) urls.push(`  <url><loc>${pageUrlAbs(lang, pg.path)}</loc><lastmod>${LASTMOD}</lastmod>` +
      `<xhtml:link rel="alternate" hreflang="ru" href="${pageUrlAbs('ru', pg.path)}"/>` +
      `<xhtml:link rel="alternate" hreflang="en-US" href="${pageUrlAbs('en', pg.path)}"/></url>`);
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  const out = join(ROOT, 'sitemap.xml');
  written.push('sitemap.xml');
  const prev = existsSync(out) ? readFileSync(out, 'utf8') : null;
  if (prev !== xml) {
    changed++;
    if (CHECK) console.error('OUT OF DATE: sitemap.xml'); else writeFileSync(out, xml);
  }
}
// PWA: manifest.webmanifest и sw.js (версия кеша = VERSION ассетов) генерируются здесь же.
function emit(name, content) {
  const out = join(ROOT, name);
  written.push(name);
  const prev = existsSync(out) ? readFileSync(out, 'utf8') : null;
  if (prev !== content) { changed++; if (CHECK) console.error('OUT OF DATE: ' + name); else writeFileSync(out, content); }
}
emit('manifest.webmanifest', JSON.stringify({
  name: 'RUUSA — товары из США под заказ', short_name: 'RUUSA', lang: 'ru', dir: 'ltr',
  description: 'Выкуп товаров в США под заказ и доставка по России.',
  start_url: './', scope: './', id: './', display: 'standalone', background_color: '#F6F3EC', theme_color: '#0E1B2C',
  icons: [
    { src: 'assets/img/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'assets/img/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'assets/img/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2) + '\n');
emit('sw.js', readFileSync(join(ROOT, 'scripts', 'sw.template.js'), 'utf8').replace('__VERSION__', VERSION));
if (CHECK) {
  if (changed) { console.error(`build check failed: ${changed} file(s) differ — run node scripts/build.mjs`); process.exit(1); }
  console.log(`OK: build up to date (${written.length} pages, v=${VERSION})`);
} else console.log(`built ${written.length} pages (${changed} changed), v=${VERSION}`);
