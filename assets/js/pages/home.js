// Главная: строка ближайшего рейса и быстрый расчёт.
import { $, el, t, apiGet, dateFmt, ymdAdd, onFx, fxState, rub, rub0, loadCatalog, loadJson, pageUrl, append } from '../core.js';
import { detectStore, linkCalcQuery } from '../route.js';
import { quote, boundsErrors, kToNumber } from '../money.js';
import { parseNum } from './calculator.js';
import { CUTOFF_DAYS } from './product.js';

export default async function () {
  const c = await loadCatalog();
  const form = $('[data-mini-calc]'); const out = $('[data-mini-out]');
  function calc() {
    const u = parseNum(form.elements.usd.value);
    const cat = c.categories.find((x) => x.slug === form.elements.cat.value);
    out.replaceChildren();
    if (!u || boundsErrors({ priceUsd: u }).length) { out.append(el('p', { class: 'error' }, t('err_usd_bounds'))); return; }
    if (!fxState.usd_rub) { out.append(el('p', null, t('fx_none'))); return; }
    const q = quote(u, fxState.usd_rub, cat.markup_default);
    append(out, [
      el('p', { class: 'mini-total' }, t('mini_total', { r: rub0(Math.round(kToNumber(q.goodsK))) })),
      el('p', null, t('mini_split', { us: rub(q.usdInRubK), m: cat.markup_default, w: rub(q.serviceK), p: rub(q.prepayK) })),
      el('p', { class: 'small' }, t('price_exact')),
      el('p', null, el('a', { href: pageUrl('calculator.html?' + new URLSearchParams({ cat: cat.slug, usd: u })) }, t('mini_more'))),
    ]);
  }
  form.addEventListener('input', calc); form.addEventListener('submit', (e) => { e.preventDefault(); calc(); });
  onFx(calc); calc();

  // «Вставьте ссылку — получите расчёт»: магазин по домену → калькулятор с категорией, весом и ссылкой.
  const lf = $('[data-link-calc]'); const lh = $('[data-link-hint]');
  if (lf) {
    let cfg = null;
    loadJson('data/route-config.json').then((x) => { cfg = x; }).catch(() => {});
    lf.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = linkCalcQuery(lf.elements.url.value, cfg);
      if (!q) { lh.textContent = t('lc_bad'); lf.elements.url.setAttribute('aria-invalid', 'true'); lf.elements.url.focus(); return; }
      lf.elements.url.setAttribute('aria-invalid', 'false');
      const st = cfg && detectStore(lf.elements.url.value, cfg);
      if (st) lh.textContent = t('lc_found', { name: st.name });
      location.href = pageUrl('calculator.html?' + new URLSearchParams(q));
    });
  }

  const ft = $('[data-flight-text]');
  try {
    const f = await apiGet('/flights/next');
    if (f && f.available && /^\d{4}-\d{2}-\d{2}$/.test(f.depart_date)) {
      ft.textContent = t('home_flight', { dep: dateFmt(f.depart_date, { day: 'numeric', month: 'long' }) });
    } else ft.textContent = t('home_flight_none');
  } catch { ft.textContent = t('home_flight_none'); }
}
