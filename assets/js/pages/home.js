// Главная: строка ближайшего рейса и быстрый расчёт.
import { $, el, t, apiGet, dateFmt, ymdAdd, onFx, fxState, rub, loadCatalog, fnRef, pageUrl, append } from '../core.js';
import { quote, boundsErrors } from '../money.js';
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
      el('p', { class: 'mini-total' }, t('mini_total', { r: rub(q.goodsK) }), ' ', fnRef(2)),
      el('p', null, t('mini_split', { us: rub(q.usdInRubK), m: cat.markup_default, w: rub(q.serviceK), p: rub(q.prepayK) })),
      el('p', { class: 'small' }, t('excl_a'), ' ', fnRef(15), t('excl_b'), ' ', fnRef(4), t('excl_c')),
      el('p', null, el('a', { href: pageUrl('calculator.html?' + new URLSearchParams({ cat: cat.slug, usd: u })) }, t('mini_more'))),
    ]);
  }
  form.addEventListener('input', calc); form.addEventListener('submit', (e) => { e.preventDefault(); calc(); });
  onFx(calc); calc();

  const ft = $('[data-flight-text]');
  try {
    const f = await apiGet('/flights/next');
    if (f && f.available && /^\d{4}-\d{2}-\d{2}$/.test(f.depart_date)) {
      ft.textContent = t('home_flight', { dep: dateFmt(f.depart_date, { day: 'numeric', month: 'long' }),
        cut: dateFmt(ymdAdd(f.depart_date, -CUTOFF_DAYS), { day: 'numeric', month: 'long' }) });
    } else ft.textContent = t('home_flight_none');
  } catch { ft.textContent = t('home_flight_none'); }
}
