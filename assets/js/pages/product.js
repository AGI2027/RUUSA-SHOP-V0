// Карточка товара: ориентир цены, схема чемодана, характеристики, ближайший рейс, «Заказать» → заявка, похожие.
import {
  $, el, svgEl, t, field, pick, loadCatalog, onFx, priceBlock, badges, placeholder, num, pageUrl, itemPrice,
  rub0, apiGet, dateFmt, ymdAdd, toggleFav, favs, card, append, LANG, productHref, itemFn,
} from '../core.js';
import { volumetricKg, chargeableKg, kToNumber } from '../money.js';
import { prefillLead, tgStart } from '../lead.js';
import { initShare } from '../extras.js';

export const CUTOFF_DAYS = 3; // ADR-107: приём заказов закрывается за 3 дня до вылета

function suitcase(it) {
  // Вид сверху: чемодан 75×50 см, коробка товара L×W в масштабе. 1 см = 4 px.
  const [l, w, h] = [...it.dims_cm].sort((a, b) => b - a);
  const S = 4; const W = 75 * S; const H = 50 * S; const pad = 20;
  const vol = (it.dims_cm[0] * it.dims_cm[1] * it.dims_cm[2]) / 1000;
  const bw = Math.min(l, 75) * S; const bh = Math.min(w, 50) * S;
  const label = t('suitcase_alt', { l: num(l, 1), w: num(w, 1), h: num(h, 1), vol: num(vol, 1) });
  return svgEl('svg', { viewBox: `0 0 ${W + pad * 2} ${H + pad * 2 + 24}`, class: 'suitcase', role: 'img', 'aria-label': label },
    svgEl('title', null, label),
    svgEl('rect', { x: pad, y: pad, width: W, height: H, rx: 14, fill: '#F6F3EC', stroke: '#0E1B2C', 'stroke-width': 3 }),
    svgEl('rect', { x: pad + W / 2 - 40, y: pad - 12, width: 80, height: 12, rx: 4, fill: 'none', stroke: '#0E1B2C', 'stroke-width': 3 }),
    svgEl('rect', { x: pad + 8, y: pad + 8, width: bw, height: bh, fill: '#C2401F', opacity: 0.85, stroke: '#0E1B2C', 'stroke-width': 1.5 }),
    svgEl('text', { x: pad, y: H + pad * 2 + 14, 'font-size': 13, fill: '#0E1B2C', 'font-family': 'system-ui, sans-serif' },
      t('suitcase_caption', { vol: num(vol, 1) })));
}

export default async function () {
  const root = $('[data-product]');
  const status = $('[data-product-status]');
  const staticSlug = root.dataset.slug || '';
  const slug = staticSlug || new URLSearchParams(location.search).get('slug') || '';
  const c = await loadCatalog().catch(() => null);
  const it = c && c.items.find((i) => i.slug === slug);
  // Старые ссылки product.html?slug=… ведут на статическую карточку (её индексируют поисковики).
  if (it && !staticSlug && it.sale_mode !== 'certificate') { location.replace(productHref(it)); return; }
  if (!it && staticSlug) { status.remove(); return; } // каталог не загрузился — остаётся статическая карточка
  if (!it) {
    status.textContent = '';
    status.append(t('product_404'), ' ', el('a', { href: pageUrl('catalog/index.html') }, t('to_catalog')));
    prefillLead({ source: 'site_product', scroll: false });
    return;
  }
  if (it.sale_mode === 'certificate') { location.replace(pageUrl('gift-cards.html#' + it.slug)); return; }
  const catObj = c.categories.find((x) => x.slug === it.cat);
  const catName = field(catObj, 'title');
  if (!staticSlug) document.title = `${field(it, 'title')} — RUUSA`;
  const crumb = $('[data-crumb-cat]');
  crumb.replaceChildren(el('a', { href: pageUrl('catalog/' + it.cat + '/index.html') }, catName), ' / ',
    el('span', { 'aria-current': 'page' }, field(it, 'title')));
  $('[data-title]').textContent = field(it, 'title') + (itemFn(it) ? '*' : '');
  status.remove();
  $('[data-product-static]')?.remove();

  const priceSlot = el('div');
  const ctaSlot = el('div', { class: 'cta-col' });
  const vol = volumetricKg(it.dims_cm); const ch = chargeableKg(it.weight_kg, it.dims_cm);
  const specs = el('table', { class: 'specs' }, el('caption', { class: 'visually-hidden' }, t('specs')),
    el('tbody', null, ...[
      [t('sp_brand'), it.brand],
      [t('sp_cat'), catName],
      [t('sp_weight'), num(it.weight_kg, 2) + ' ' + t('kg')],
      [t('sp_dims'), it.dims_cm.map((d) => num(d, 1)).join(' × ') + ' ' + t('cm')],
      [t('sp_volume'), num(it.dims_cm[0] * it.dims_cm[1] * it.dims_cm[2] / 1000, 2) + ' ' + t('liters')],
      [t('sp_volumetric'), num(vol, 3) + ' ' + t('kg')],
      [t('sp_chargeable'), num(ch, 3) + ' ' + t('kg')],
      [t('sp_liquid'), it.liquid_ml > 0 ? num(it.liquid_ml, 0) + ' ' + t('ml') : t('no')],
      [t('sp_battery'), t('battery_' + (it.battery || 'none'))],
      [t('sp_trunk'), it.trunk_score != null ? num(it.trunk_score, 1) + ' / 100' : '—'],
      [t('sp_golden'), it.golden_zone ? t('yes') : t('no')],
      it.bundle_qty > 1 ? [t('sp_bundle'), String(it.bundle_qty)] : null,
    ].filter(Boolean).map(([a, b]) => el('tr', null, el('th', { scope: 'row' }, a), el('td', null, b)))));

  const favBtn = el('button', { type: 'button', class: 'btn btn-ghost', 'aria-pressed': favs().includes(it.slug) ? 'true' : 'false' });
  const setFav = () => { favBtn.textContent = favBtn.getAttribute('aria-pressed') === 'true' ? '♥ ' + t('fav_on') : '♡ ' + t('fav_add'); };
  setFav();
  favBtn.addEventListener('click', () => { favBtn.setAttribute('aria-pressed', toggleFav(it.slug) ? 'true' : 'false'); setFav(); });

  const dateBox = el('p', { class: 'date-logic', role: 'status' }, t('date_loading'));
  const know = el('section', { 'aria-labelledby': 'pk-h' }, el('h2', { id: 'pk-h' }, t('know')),
    el('p', null, field(it, 'desc')),
    itemFn(it) && !$('.item-fn') ? el('p', { class: 'small muted item-fn' }, itemFn(it)) : null);

  const left = el('div', null, placeholder(it, { large: true }), suitcase(it));
  const right = el('div', null, el('p', { class: 'brand' }, it.brand), badges(it), priceSlot, ctaSlot, dateBox);
  root.append(el('div', { class: 'product-grid' }, left, right), know,
    el('section', { 'aria-labelledby': 'sp-h' }, el('h2', { id: 'sp-h' }, t('specs')), specs,
      el('p', { class: 'small muted' }, t('chargeable_note'))));

  const leadWhat = () => {
    const q = itemPrice(it);
    return `${it.brand} · ${field(it, 'title')} (${it.slug})` + (q ? ` — ${t('price_from', { r: rub0(Math.round(kToNumber(q.goodsK))) })}` : '');
  };
  const prefill = (scroll) => prefillLead({ what: leadWhat(), category: it.cat, product_slug: it.slug,
    price_usd: it.price_usd_ref != null && !it.price_estimated ? it.price_usd_ref : '', source: 'site_product', scroll });
  function drawPrice() {
    priceSlot.replaceChildren(priceBlock(it));
    ctaSlot.replaceChildren();
    const order = el('a', { class: 'btn btn-primary', href: '#lead', 'data-order': '' }, t('cta_order'));
    order.addEventListener('click', (e) => { e.preventDefault(); prefill(true); });
    const ask = el('button', { type: 'button', class: 'btn btn-ghost', 'data-chat-open': '', 'data-chat-text': t('chat_about', { title: it.brand + ' ' + field(it, 'title') }) }, t('cta_chat'));
    const share = el('button', { type: 'button', class: 'btn btn-ghost', 'data-share': '', 'data-share-title': it.brand + ' ' + field(it, 'title') + ' — RUUSA' }, t('cta_share'));
    ctaSlot.append(order, ask, el('a', { class: 'btn btn-tg', href: tgStart('prod_' + it.slug), rel: 'noopener', 'data-tg': '' }, t('cta_tg')), favBtn, share);
    initShare(ctaSlot);
  }
  prefill(false);
  onFx(drawPrice); drawPrice();

  // Ближайший рейс
  try {
    const f = await apiGet('/flights/next');
    if (f && f.available && /^\d{4}-\d{2}-\d{2}$/.test(f.depart_date)) {
      dateBox.textContent = t('date_logic', { dep: dateFmt(f.depart_date, { day: 'numeric', month: 'long' }) });
    } else dateBox.textContent = t('date_none');
  } catch { dateBox.textContent = t('date_none'); }

  // Похожие в «золотой зоне»
  const sim = c.items.filter((x) => x.cat === it.cat && x.slug !== it.slug && x.golden_zone)
    .sort((a, b) => (b.trunk_score ?? 0) - (a.trunk_score ?? 0)).slice(0, 4);
  if (sim.length) {
    const ul = el('ul', { class: 'grid', 'aria-labelledby': 'sim-h' });
    const drawSim = () => ul.replaceChildren(...sim.map((x) => card(x)));
    onFx(drawSim); drawSim();
    append(root, [el('section', { 'aria-labelledby': 'sim-h' }, el('h2', { id: 'sim-h' }, t('similar')), ul)]);
  }
  void LANG; void pick; void ymdAdd; void append;
}
