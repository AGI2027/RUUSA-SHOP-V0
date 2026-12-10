// Рейсы: ближайший вылет (API), загрузка чемодана (meter + текст), пример следующих рейсов.
import { $, el, t, apiGet, dateFmt, ymdAdd, num, append, fnRef } from '../core.js';
import { CUTOFF_DAYS } from './product.js';

const CAP = { kg: 41.4, l: 157.5, ml: 2000 };

function meterRow(id, label, pct, cap, unit, digits) {
  const p = Math.max(0, Math.min(100, Number(pct) || 0));
  const used = cap * p / 100;
  return el('div', { class: 'meter-row' },
    el('label', { for: id }, label),
    el('meter', { id, min: 0, max: 100, low: 70, high: 90, optimum: 0, value: p }, num(p, 0) + '%'),
    el('span', null, t('fl_meter', { used: num(used, digits), cap: num(cap, digits), unit, p: num(p, 0) })));
}

export default async function () {
  const bp = $('[data-bp]'); const meters = $('[data-meters]'); const up = $('[data-upcoming]');
  let f = null; let live = false;
  try {
    const r = await apiGet('/flights/next');
    if (r && r.available && /^\d{4}-\d{2}-\d{2}$/.test(r.depart_date)) { f = r; live = true; }
  } catch { /* деградация ниже */ }
  if (!f) {
    const d = new Date(); d.setUTCDate(d.getUTCDate() + 6);
    f = { depart_date: d.toISOString().slice(0, 10), route: 'JFK → (пересадка) → MOW', load_kg_pct: 35, load_l_pct: 30, liquids_pct: 40 };
  }
  const D = (ymd) => dateFmt(ymd, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  const cut = ymdAdd(f.depart_date, -CUTOFF_DAYS); const msk = ymdAdd(f.depart_date, 2);
  const route = t('fl_route');
  bp.replaceChildren();
  append(bp, [
    el('p', { class: 'bp-route' }, route),
    el('dl', { class: 'bp-grid' },
      el('dt', null, t('fl_depart')), el('dd', null, D(f.depart_date), ' ', el('span', { class: 'tag' }, t('fl_cond'))),
      el('dt', null, t('fl_cutoff')), el('dd', null, D(cut), ' ', el('span', { class: 'tag' }, t('fl_assumption'))),
      el('dt', null, t('fl_moscow')), el('dd', null, '≈ ' + D(msk)),
      el('dt', null, t('fl_cdek')), el('dd', null, t('fl_cdek_v'), ' ', fnRef(15))),
    el('p', { class: 'small muted' }, live ? t('fl_live') : t('fl_fallback')),
  ]);
  meters.replaceChildren(
    meterRow('m-kg', t('fl_m_kg'), f.load_kg_pct, CAP.kg, t('kg'), 1),
    meterRow('m-l', t('fl_m_l'), f.load_l_pct, CAP.l, t('liters'), 1),
    meterRow('m-ml', t('fl_m_ml'), f.liquids_pct, CAP.ml, t('ml'), 0));
  up.replaceChildren(...[14, 28].map((d) => el('li', null, D(ymdAdd(f.depart_date, d)), ' — ', t('fl_upcoming_v'), ' ',
    el('span', { class: 'tag' }, t('fl_cond')))));
}
