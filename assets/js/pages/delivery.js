// Доставка по РФ: расчётный вес и ориентир СДЭК (ПВЗ/курьер) через /delivery/estimate, локальный запасной расчёт.
import { $, el, t, num, rub0, api, apiErrorText, append, fnRef } from '../core.js';
import { volumetricKg, chargeableKg, demoDelivery } from '../money.js';
import { parseNum, outList } from './calculator.js';

export default function () {
  const form = $('[data-delivery]'); const wOut = $('[data-weight-out]'); const dOut = $('[data-delivery-out]');
  const err = form.querySelector('[data-err="dims"]');
  const f = form.elements;
  function read() {
    const kg = parseNum(f.kg.value); const dims = [f.l.value, f.w.value, f.h.value].map(parseNum);
    if (!kg || !dims.every(Boolean)) return { error: t('err_dims_fill') };
    const kgN = Number(kg); const d = dims.map(Number); const s = [...d].sort((a, b) => b - a);
    if (kgN <= 0 || kgN > 10 || s[0] > 75 || s[1] > 45 || s[2] > 25 || d.some((x) => x <= 0)) return { error: t('err_delivery_bounds') };
    return { kg: kgN, dims: d };
  }
  function weights() {
    const r = read();
    err.hidden = !r.error; err.textContent = r.error || '';
    wOut.replaceChildren();
    if (r.error) return null;
    const vol = volumetricKg(r.dims); const ch = chargeableKg(r.kg, r.dims);
    wOut.append(outList([[t('d_physical'), num(r.kg, 3) + ' ' + t('kg')], [t('d_volumetric'), num(vol, 3) + ' ' + t('kg')],
      [t('d_chargeable'), num(ch, 3) + ' ' + t('kg'), 'strong']]),
    el('p', { class: 'small muted' }, t('d_formula')));
    return r;
  }
  function options(list, source) {
    const ul = el('ul', { class: 'options' });
    for (const o of list) {
      ul.append(el('li', null, el('strong', null, (o.service === 'courier' ? t('d_courier') : t('d_pvz'))),
        ' — ', rub0(o.price_rub), ' · ', t('d_days')));
    }
    ul.append(el('li', null, el('strong', null, t('d_avito')), ' — ', t('d_avito_v'), ' ', fnRef(14)));
    dOut.replaceChildren(ul, el('p', { class: 'small' }, source, ' ', fnRef(15)));
  }
  form.addEventListener('input', weights);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = weights(); if (!r) return;
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    dOut.replaceChildren(el('p', null, t('d_loading')));
    try {
      const res = await api('/delivery/estimate', { method: 'POST', body: { weight_kg: r.kg, dims_cm: r.dims, zone: f.zone.value } });
      if (!res || !Array.isArray(res.options)) throw new Error('shape');
      const cdek = res.options.filter((o) => o.carrier === 'cdek' && Number.isFinite(o.price_rub));
      if (!cdek.length) throw new Error('shape');
      options(cdek.map((o) => ({ service: /courier|курьер|двер/i.test(String(o.service)) ? 'courier' : 'pvz', price_rub: o.price_rub })),
        t('d_src_api', { billed: num(res.billed_kg ?? res.chargeable_kg, 1) }));
    } catch (e2) {
      const local = demoDelivery(r.kg, r.dims, f.zone.value);
      options(local.pvz == null ? [] : [{ service: 'pvz', price_rub: local.pvz }, { service: 'courier', price_rub: local.courier }], t('d_src_local') + ' ' + (e2 instanceof Error && e2.message === 'shape' ? '' : apiErrorText(e2)));
    } finally { btn.disabled = false; }
  });
  weights();
  void append;
}
