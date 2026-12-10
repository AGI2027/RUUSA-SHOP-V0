// RUUSA · общий модуль витрины: язык, пути, API, курс, хранилище, форматирование, DOM-хелперы.
// Правило: DOM только через createElement/textContent/setAttribute. Разметку из строк не собираем никогда.
import { quote, kToFixed, kToNumber } from './money.js';
import { STR } from './i18n.js';

export const LANG = document.documentElement.lang.startsWith('en') ? 'en' : 'ru';
export const API = 'https://ruusashop.pplx.app/port/8000/api/public';
export const VERSION = document.querySelector('meta[name="build"]')?.content || 'dev';
/** Корень сайта (…/RUUSA-SHOP-V0/) вычисляется от адреса модуля: assets/js/core.js → ../../ */
export const ROOT = new URL('../../', import.meta.url);
/** Корень страниц текущего языка. */
export const PAGES = LANG === 'en' ? new URL('en/', ROOT) : ROOT;
export const BEAUTY_VIBE = 'https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/';
export const FLOW = ['new', 'quoted', 'accepted', 'prepaid', 'bought', 'in_transit', 'customs', 'in_moscow',
  'delivery_paid', 'shipped', 'done'];

/** Строка интерфейса по ключу; {name} подставляется из vars. */
export function t(key, vars) {
  let s = (STR[LANG] && STR[LANG][key]) ?? STR.ru[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split('{' + k + '}').join(String(v));
  return s;
}
export const pick = (ru, en) => (LANG === 'en' ? en : ru);
export const field = (obj, base) => obj[base + '_' + LANG] ?? obj[base + '_ru'];
export const pageUrl = (path) => new URL(path, PAGES).href;

// ---------------------------------------------------------------- DOM
/**
 * el('div', {class: 'x', 'aria-label': '…'}, 'text', child) — безопасный конструктор.
 * Атрибуты on* запрещены; href/src проверяются (только http(s)/относительные).
 */
export function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (/^on/i.test(k) || k === 'style' || k === 'srcdoc') throw new Error('forbidden attribute ' + k);
    if ((k === 'href' || k === 'src') && !safeUrl(v)) continue;
    node.setAttribute(k, v === true ? '' : String(v));
  }
  append(node, children);
  return node;
}
export function append(node, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}
export function safeUrl(u) {
  try {
    const x = new URL(String(u), location.href);
    return x.protocol === 'https:' || x.protocol === 'http:' && x.hostname === 'localhost' || x.origin === location.origin;
  } catch { return false; }
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function svgEl(tag, attrs, ...children) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, String(v));
  for (const c of children.flat()) if (c != null) n.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return n;
}
/** Ссылка на сноску *N (в футере есть #fnN на каждой странице). */
export function fnRef(n) {
  return el('a', { class: 'fnref', href: '#fn' + n, 'aria-label': t('fn_aria', { n }) }, '*' + n);
}
export function fnRefs(list) {
  const out = [];
  for (const n of list) { out.push(fnRef(n)); out.push(' '); }
  out.pop();
  return out;
}

// ---------------------------------------------------------------- formatting
const nfRub = new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU', LANG === 'en'
  ? { style: 'currency', currency: 'RUB', currencyDisplay: 'code', minimumFractionDigits: 2 }
  : { style: 'currency', currency: 'RUB', minimumFractionDigits: 2 });
const nfRub0 = new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU', LANG === 'en'
  ? { style: 'currency', currency: 'RUB', currencyDisplay: 'code', maximumFractionDigits: 0 }
  : { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
const nfUsd = new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU', { style: 'currency', currency: 'USD' });
const nfNum = (d) => new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU', { maximumFractionDigits: d });

/** Копейки (BigInt) или строка «123.45» → «28 978,64 ₽» / «RUB 28,978.64». */
export function rub(v) {
  const n = typeof v === 'bigint' ? kToNumber(v) : Number(v);
  return nfRub.format(n);
}
export const rub0 = (n) => nfRub0.format(Number(n));
export const usd = (n) => nfUsd.format(Number(n));
export const num = (n, d = 2) => nfNum(d).format(Number(n));
/** Курс с 4 знаками. */
export const fxFmt = (s) => new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU',
  { minimumFractionDigits: 4, maximumFractionDigits: 4 }).format(Number(s));
/** Простая дата YYYY-MM-DD без сдвига часового пояса. */
export function dateFmt(ymd, opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(ymd));
  if (!m) return String(ymd);
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
  return new Intl.DateTimeFormat(LANG === 'en' ? 'en-US' : 'ru-RU', { ...opts, timeZone: 'UTC' }).format(d);
}
export function ymdAdd(ymd, days) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(ymd));
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + days, 12));
  return d.toISOString().slice(0, 10);
}
/** Момент времени ISO → «12 декабря, 14:05 МСК». */
export function mskFmt(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return String(iso);
  return new Intl.DateTimeFormat(LANG === 'en' ? 'en-US' : 'ru-RU', {
    day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow',
  }).format(d) + ' ' + t('msk');
}

// ---------------------------------------------------------------- storage (общий origin → префикс)
const NS = 'ruusa:v0:';
export const store = {
  get(key, dflt) {
    try { const v = localStorage.getItem(NS + key); return v == null ? dflt : JSON.parse(v); } catch { return dflt; }
  },
  set(key, val) { try { localStorage.setItem(NS + key, JSON.stringify(val)); } catch { /* приватный режим */ } },
};
export function favs() { return store.get('favs', []).filter((s) => typeof s === 'string').slice(0, 200); }
export function toggleFav(slug) {
  const f = favs(); const i = f.indexOf(slug);
  if (i >= 0) f.splice(i, 1); else f.push(slug);
  store.set('favs', f); updateFavCount(); return i < 0;
}
export function compareList() { return store.get('compare', []).filter((s) => typeof s === 'string').slice(0, 3); }
export function toggleCompare(slug) {
  const c = compareList(); const i = c.indexOf(slug);
  if (i >= 0) { c.splice(i, 1); store.set('compare', c); return { on: false, c }; }
  if (c.length >= 3) return { on: false, full: true, c };
  c.push(slug); store.set('compare', c); return { on: true, c };
}
export function updateFavCount() {
  const n = favs().length;
  for (const x of $$('[data-fav-count]')) x.textContent = n ? ' (' + n + ')' : '';
}
export function rememberOrder(code) {
  const list = store.get('orders', []).filter((c) => c !== code && /^RU-[A-Z0-9]{6}$/.test(c));
  list.unshift(code); store.set('orders', list.slice(0, 5));
}

// ---------------------------------------------------------------- API (timeout 12 s; POST без повторов)
export class ApiError extends Error {
  constructor(kind, status, detail) { super(kind); this.kind = kind; this.status = status; this.detail = detail; }
}
let wakeTimer = null;
function announceWake(on) {
  const s = $('[data-core-status]');
  if (!s) return;
  if (on) s.dataset.waking = '1'; else delete s.dataset.waking;
  if (on) s.textContent = t('core_waking');
}
export async function api(path, { method = 'GET', body, timeout = 12000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  clearTimeout(wakeTimer);
  wakeTimer = setTimeout(() => announceWake(true), 1500);
  let res;
  try {
    res = await fetch(API + path, {
      method, credentials: 'omit', mode: 'cors', cache: 'no-store', referrerPolicy: 'no-referrer',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined, signal: ctrl.signal,
    });
  } catch (e) {
    throw new ApiError(e.name === 'AbortError' ? 'timeout' : 'network', 0);
  } finally {
    clearTimeout(timer); clearTimeout(wakeTimer);
    if ($('[data-core-status]')?.dataset.waking) announceWake(false), renderCoreStatus();
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok) {
    const kind = res.status === 429 ? 'rate' : res.status === 404 ? 'notfound' : res.status === 409 ? 'conflict'
      : res.status === 422 ? 'invalid' : 'server';
    throw new ApiError(kind, res.status, detailText(data && data.detail));
  }
  return data;
}
/** Только GET: одна повторная попытка через 2–4 с. */
export async function apiGet(path) {
  try { return await api(path); } catch (e) {
    if (e.kind === 'notfound' || e.kind === 'invalid') throw e;
    await new Promise((r) => setTimeout(r, 2000 + Math.random() * 2000));
    return api(path);
  }
}
function detailText(d) {
  if (!d) return '';
  if (typeof d === 'string') return d.slice(0, 200);
  if (Array.isArray(d)) return d.map((x) => (x && x.msg) || '').filter(Boolean).join('; ').slice(0, 200);
  return '';
}
export function apiErrorText(e, ctx) {
  if (!(e instanceof ApiError)) return t('err_generic');
  if (ctx === 'post' && (e.kind === 'timeout' || e.kind === 'network')) return t('err_post_unknown');
  const base = t('err_' + e.kind);
  return e.detail ? base + ' (' + e.detail + ')' : base;
}

// ---------------------------------------------------------------- курс: LIVE → CACHED → BUNDLED
let catalogPromise = null;
export function loadCatalog() {
  catalogPromise ??= fetch(new URL('data/catalog.json?v=' + VERSION, ROOT), { credentials: 'omit' })
    .then((r) => { if (!r.ok) throw new Error('catalog'); return r.json(); });
  return catalogPromise;
}
export function loadJson(rel) {
  return fetch(new URL(rel + '?v=' + VERSION, ROOT), { credentials: 'omit' }).then((r) => {
    if (!r.ok) throw new Error(rel); return r.json();
  });
}

const FX_MAX_AGE_DAYS = 4;
export const fxState = { state: 'BUNDLED', usd_rub: null, date: null, stale: false, source: '' };
const fxListeners = new Set();
export function onFx(fn) { fxListeners.add(fn); if (fxState.usd_rub) fn(fxState); }
function setFx(s) { Object.assign(fxState, s); renderCoreStatus(); for (const f of fxListeners) f(fxState); }
function validRate(x) { const n = Number(x); return n >= 30 && n <= 300; }
function ageDays(ymd) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(ymd)); if (!m) return 99;
  return (Date.now() - Date.UTC(+m[1], +m[2] - 1, +m[3])) / 864e5;
}
export async function initFx() {
  try {
    const c = await loadCatalog();
    const cached = store.get('fx', null);
    if (cached && validRate(cached.usd_rub) && ageDays(cached.date) <= FX_MAX_AGE_DAYS) {
      setFx({ state: 'CACHED', usd_rub: cached.usd_rub, date: cached.date, stale: false, source: cached.source });
    } else if (c.fx && validRate(c.fx.usd_rub)) {
      setFx({ state: 'BUNDLED', usd_rub: c.fx.usd_rub, date: c.fx.effective_date,
        stale: ageDays(c.fx.effective_date) > FX_MAX_AGE_DAYS, source: 'bundled' });
    }
  } catch { /* каталог недоступен — останется только живой курс */ }
  try {
    const f = await apiGet('/fx');
    if (f && f.available && validRate(f.usd_rub) && typeof f.usd_rub === 'string') {
      const live = { usd_rub: f.usd_rub, date: String(f.effective_date || ''), source: String(f.source || '') };
      if (f.source === 'cbr_xml') store.set('fx', live);
      setFx({ state: f.source === 'cbr_xml' ? 'LIVE' : 'LIVE-DEMO', ...live, stale: !!f.stale });
    } else renderCoreStatus(true);
  } catch { renderCoreStatus(true); }
}
let apiDown = false;
export function renderCoreStatus(down) {
  if (down === true) apiDown = true;
  const s = $('[data-core-status]');
  if (!s || s.dataset.waking) return;
  s.replaceChildren();
  const dot = el('span', { class: 'dot ' + (fxState.state.startsWith('LIVE') ? 'on' : 'off'), 'aria-hidden': 'true' });
  let msg;
  if (!fxState.usd_rub) msg = t('fx_none');
  else {
    const vars = { rate: fxFmt(fxState.usd_rub), date: dateFmt(fxState.date) };
    msg = t('fx_' + fxState.state.toLowerCase().replace('-', '_'), vars);
    if (fxState.stale) msg += ' · ' + t('fx_stale');
  }
  const core = apiDown && !fxState.state.startsWith('LIVE') ? t('core_down') : fxState.state.startsWith('LIVE')
    ? t('core_on') : t('core_wait');
  append(s, [dot, core + ' · ' + msg + ' ', fnRef(12)]);
}
export const canFix = () => fxState.state.startsWith('LIVE');

// ---------------------------------------------------------------- цены товаров
export function itemPrice(it, fx = fxState.usd_rub) {
  if (it.price_usd_ref == null || it.markup_pct == null || !fx) return null;
  return quote(String(it.price_usd_ref), fx, it.markup_pct);
}

/** Блок «честной цены»: товар по цене США + работа RUUSA + предоплата + исключения. */
export function priceBlock(it, { compact = false } = {}) {
  const box = el('div', { class: 'price' + (compact ? ' compact' : '') });
  if (it.sale_mode === 'certificate') {
    append(box, [el('p', { class: 'price-total' }, rub(String(it.price_rub_ref))),
      el('p', { class: 'small' }, t('cert_nominal'), ' ', fnRef(14))]);
    return box;
  }
  const q = itemPrice(it);
  if (!q) { box.append(el('p', null, t('price_none'))); return box; }
  const dl = el('dl', { class: 'price-split' });
  const row = (dt, dd, cls) => append(dl, [el('dt', cls ? { class: cls } : null, dt), el('dd', cls ? { class: cls } : null, dd)]);
  row([t('price_total'), ' ', fnRef(2)], rub(q.goodsK), 'total');
  row(t('price_us', { usd: usd(it.price_usd_ref) }), rub(q.usdInRubK));
  row(t('price_work', { m: it.markup_pct }), rub(q.serviceK));
  row(t('price_prepay'), rub(q.prepayK), 'prepay');
  box.append(dl);
  if (it.price_estimated) box.append(el('p', { class: 'small' }, t('price_estimated')));
  box.append(el('p', { class: 'small excl' }, t('excl_a'), ' ', fnRef(15), t('excl_b'), ' ', fnRef(4), t('excl_c')));
  if (!compact) box.append(el('p', { class: 'small' }, t('fx_line', { rate: fxFmt(fxState.usd_rub), date: dateFmt(fxState.date) }), ' ', fnRef(12)));
  return box;
}

const NIT = { NOT_IN_TRUNK_LITHIUM: 'nit_lithium', NOT_IN_TRUNK_LIQUID_UNIT: 'nit_liquid' };
export function badges(it) {
  const ul = el('ul', { class: 'badges', 'aria-label': t('badges') });
  if (it.not_in_trunk) ul.append(el('li', { class: 'badge warn' }, '⚠ ' + t(NIT[it.not_in_trunk] || 'nit_other')));
  if (it.golden_zone && !it.not_in_trunk && it.sale_mode === 'preorder') ul.append(el('li', { class: 'badge gold' }, '★ ' + t('b_golden')));
  if (it.liquid_ml > 0) ul.append(el('li', { class: 'badge' }, t('b_liquid', { ml: it.liquid_ml })));
  if (it.battery && it.battery !== 'none') ul.append(el('li', { class: 'badge' }, t('b_battery')));
  if (it.sale_mode === 'service') ul.append(el('li', { class: 'badge' }, t('b_service')));
  if (it.sale_mode === 'certificate') ul.append(el('li', { class: 'badge' }, t('b_cert')));
  if (it.price_estimated) ul.append(el('li', { class: 'badge' }, t('b_estimated')));
  if (it.bv) ul.append(el('li', { class: 'badge' }, 'Beauty Vibe'));
  return ul;
}

// ---------------------------------------------------------------- SVG-заглушки (детерминированные)
const MOTIF = {
  perfume: (c) => [svgEl('rect', { x: 64, y: 30, width: 32, height: 12, rx: 2, fill: c }),
    svgEl('rect', { x: 52, y: 42, width: 56, height: 48, rx: 8, fill: c }),
    svgEl('rect', { x: 60, y: 54, width: 40, height: 18, rx: 3, fill: '#F6F3EC', opacity: 0.6 })],
  cosmetics: (c) => [svgEl('rect', { x: 50, y: 52, width: 22, height: 40, rx: 3, fill: c }),
    svgEl('path', { d: 'M52 52 L52 34 Q61 26 70 34 L70 52 Z', fill: c, opacity: 0.75 }),
    svgEl('circle', { cx: 100, cy: 70, r: 20, fill: c }), svgEl('circle', { cx: 100, cy: 70, r: 12, fill: '#F6F3EC', opacity: 0.5 })],
  vitamins: (c) => [svgEl('rect', { x: 58, y: 28, width: 44, height: 12, rx: 3, fill: c }),
    svgEl('rect', { x: 54, y: 40, width: 52, height: 52, rx: 6, fill: c }),
    svgEl('rect', { x: 62, y: 54, width: 36, height: 20, rx: 2, fill: '#F6F3EC', opacity: 0.6 })],
  apparel: (c) => [svgEl('path', { d: 'M60 30 L48 40 L40 56 L52 62 L56 54 L56 92 L104 92 L104 54 L108 62 L120 56 L112 40 L100 30 Q80 44 60 30 Z', fill: c })],
  watches: (c) => [svgEl('rect', { x: 70, y: 22, width: 20, height: 76, rx: 4, fill: c, opacity: 0.6 }),
    svgEl('circle', { cx: 80, cy: 60, r: 24, fill: c }), svgEl('circle', { cx: 80, cy: 60, r: 18, fill: '#F6F3EC' }),
    svgEl('path', { d: 'M80 60 L80 47 M80 60 L89 64', stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round' })],
  jewelry: (c) => [svgEl('circle', { cx: 80, cy: 66, r: 24, fill: 'none', stroke: c, 'stroke-width': 7 }),
    svgEl('path', { d: 'M70 40 L80 28 L90 40 L80 48 Z', fill: c })],
  gadgets: (c) => [svgEl('rect', { x: 60, y: 24, width: 40, height: 72, rx: 7, fill: c }),
    svgEl('rect', { x: 64, y: 32, width: 32, height: 54, rx: 2, fill: '#F6F3EC', opacity: 0.55 })],
  'gift-cards': (c) => [svgEl('rect', { x: 38, y: 36, width: 84, height: 52, rx: 6, fill: c }),
    svgEl('rect', { x: 38, y: 50, width: 84, height: 8, fill: '#F6F3EC', opacity: 0.6 }),
    svgEl('rect', { x: 48, y: 68, width: 30, height: 8, rx: 2, fill: '#F6F3EC', opacity: 0.6 })],
  other: (c) => [svgEl('rect', { x: 40, y: 50, width: 40, height: 20, rx: 10, fill: 'none', stroke: c, 'stroke-width': 7 }),
    svgEl('rect', { x: 80, y: 50, width: 40, height: 20, rx: 10, fill: 'none', stroke: c, 'stroke-width': 7 })],
  parcel: (c) => [svgEl('rect', { x: 44, y: 40, width: 72, height: 52, rx: 3, fill: c }),
    svgEl('path', { d: 'M44 40 L58 28 L102 28 L116 40 Z', fill: c, opacity: 0.7 }),
    svgEl('rect', { x: 74, y: 40, width: 12, height: 52, fill: '#F6F3EC', opacity: 0.5 })],
};
export function placeholder(it, { large = false } = {}) {
  const h = Number.isFinite(it.hue) ? it.hue : [...it.slug].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 360, 7);
  const bg = `hsl(${h} 42% 88%)`; const fg = `hsl(${h} 38% 30%)`;
  const s = svgEl('svg', { viewBox: '0 0 160 120', class: 'ph' + (large ? ' large' : ''), 'aria-hidden': 'true', focusable: 'false' },
    svgEl('rect', { width: 160, height: 120, fill: bg }),
    svgEl('path', { d: 'M0 112 H160', stroke: fg, 'stroke-dasharray': '4 4', opacity: 0.4 }),
    ...(MOTIF[it.cat] || MOTIF.other)(fg),
    svgEl('text', { x: 8, y: 110, 'font-size': 9, fill: '#0E1B2C', 'font-family': 'system-ui, sans-serif' }, String(it.brand || '').slice(0, 26)),
    svgEl('rect', { x: 112, y: 6, width: 42, height: 14, rx: 2, fill: '#C2401F' }),
    svgEl('text', { x: 133, y: 16.5, 'font-size': 9, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle', 'font-family': 'system-ui, sans-serif' }, LANG === 'en' ? 'DEMO' : 'ДЕМО'));
  return s;
}

// ---------------------------------------------------------------- карточка каталога
export function productHref(it) {
  if (it.sale_mode === 'certificate') return pageUrl('gift-cards.html#' + it.slug);
  return pageUrl('product.html?slug=' + encodeURIComponent(it.slug));
}
export function card(it, { onCompare } = {}) {
  const li = el('li', { class: 'card', 'data-slug': it.slug });
  const title = field(it, 'title');
  const a = el('a', { href: productHref(it), class: 'card-link' }, title);
  const favOn = favs().includes(it.slug);
  const favBtn = el('button', { type: 'button', class: 'btn-icon', 'aria-pressed': favOn ? 'true' : 'false' },
    favOn ? '♥ ' + t('fav_on') : '♡ ' + t('fav_off'));
  favBtn.addEventListener('click', () => {
    const on = toggleFav(it.slug);
    favBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    favBtn.textContent = on ? '♥ ' + t('fav_on') : '♡ ' + t('fav_off');
  });
  const actions = el('div', { class: 'card-actions' }, favBtn);
  if (it.sale_mode === 'preorder') {
    const cid = 'cmp-' + it.slug;
    const cb = el('input', { type: 'checkbox', id: cid, checked: compareList().includes(it.slug) });
    cb.addEventListener('change', () => {
      const r = toggleCompare(it.slug);
      if (r.full) { cb.checked = false; toast(t('compare_full')); }
      onCompare && onCompare(r.c);
    });
    actions.append(el('span', { class: 'cmp' }, cb, el('label', { for: cid }, t('compare'))));
  }
  append(li, [
    placeholder(it),
    el('p', { class: 'brand' }, it.brand),
    el('h3', { class: 'card-title' }, a),
    badges(it),
    priceBlock(it, { compact: true }),
    it.sale_mode === 'preorder' && it.trunk_score != null
      ? el('p', { class: 'small muted' }, t('trunk_idx', { s: num(it.trunk_score, 1) }), ' · ', t('weight_kg', { w: num(it.weight_kg, 2) }))
      : null,
    actions,
  ]);
  return li;
}

export function toast(msg) {
  let r = $('#toast');
  if (!r) { r = el('div', { id: 'toast', class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(r); }
  r.textContent = msg; r.classList.add('show');
  setTimeout(() => r.classList.remove('show'), 3500);
}

/** Псевдоним «Гость-XXXX» (нельзя ввести реальное имя, *6). */
export function guestAlias() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = new Uint8Array(4); crypto.getRandomValues(b);
  return (LANG === 'en' ? 'Guest-' : 'Гость-') + [...b].map((x) => A[x % A.length]).join('');
}

/** Нормализация кода заказа: «ru-abc234» → «RU-ABC234». */
export function normCode(s) {
  const x = String(s || '').trim().toUpperCase().replace(/\s+/g, '').replace(/^RU(?!-)/, 'RU-');
  return /^RU-[A-Z0-9]{6}$/.test(x) ? x : null;
}

export { quote, kToFixed };
