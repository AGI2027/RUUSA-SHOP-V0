// Сравнение до 3 товаров.
import { $, el, t, field, loadCatalog, onFx, compareList, store, itemPrice, rub, num, productHref, pageUrl } from '../core.js';
import { chargeableKg } from '../money.js';

export default async function () {
  const c = await loadCatalog();
  const box = $('[data-compare]');
  function draw() {
    const list = compareList().map((s) => c.items.find((i) => i.slug === s)).filter(Boolean);
    box.replaceChildren();
    if (!list.length) { box.append(el('p', { class: 'callout' }, t('cmp_empty'), ' ', el('a', { href: pageUrl('catalog/index.html') }, t('to_catalog')))); return; }
    const rows = [
      [t('sp_brand'), (it) => it.brand],
      [t('o_total'), (it) => { const q = itemPrice(it); return q ? rub(q.goodsK) : '—'; }],
      [t('o_prepay'), (it) => { const q = itemPrice(it); return q ? rub(q.prepayK) : '—'; }],
      [t('price_work_short'), (it) => it.markup_pct + '%'],
      [t('sp_weight'), (it) => num(it.weight_kg, 2) + ' ' + t('kg')],
      [t('sp_dims'), (it) => it.dims_cm.map((d) => num(d, 1)).join(' × ') + ' ' + t('cm')],
      [t('sp_chargeable'), (it) => num(chargeableKg(it.weight_kg, it.dims_cm), 3) + ' ' + t('kg')],
      [t('sp_liquid'), (it) => (it.liquid_ml > 0 ? num(it.liquid_ml, 0) + ' ' + t('ml') : t('no'))],
      [t('sp_battery'), (it) => t('battery_' + it.battery)],
      [t('sp_trunk'), (it) => (it.trunk_score != null ? num(it.trunk_score, 1) : '—')],
      [t('sp_golden'), (it) => (it.golden_zone ? t('yes') : t('no'))],
      [t('sp_fits'), (it) => (it.not_in_trunk ? t('no') : t('yes'))],
    ];
    const rm = (slug) => { store.set('compare', compareList().filter((s) => s !== slug)); draw(); };
    const head = el('tr', null, el('th', { scope: 'col' }, t('cmp_param')), ...list.map((it) => el('th', { scope: 'col' },
      el('a', { href: productHref(it) }, field(it, 'title')), ' ',
      (() => { const b = el('button', { type: 'button', class: 'btn-icon', 'aria-label': t('cmp_remove_a', { x: field(it, 'title') }) }, '✕'); b.addEventListener('click', () => rm(it.slug)); return b; })())));
    const table = el('table', { class: 'compare' }, el('caption', { class: 'visually-hidden' }, t('cmp_caption')),
      el('thead', null, head),
      el('tbody', null, ...rows.map(([name, fn]) => el('tr', null, el('th', { scope: 'row' }, name), ...list.map((it) => el('td', null, fn(it)))))));
    box.append(el('div', { class: 'table-wrap' }, table));
  }
  onFx(draw); draw();
}
