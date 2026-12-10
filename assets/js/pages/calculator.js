// Калькулятор: локальный расчёт (half-up до копейки), фиксация на 48 ч через POST /quote.
import {
  $, el, t, loadCatalog, onFx, fxState, canFix, rub, usd, fxFmt, dateFmt, num, fnRef, api, apiErrorText, mskFmt,
  pageUrl, field, append,
} from '../core.js';
import { quote, boundsErrors, isGolden, volumetricKg, chargeableKg, kToFixed } from '../money.js';

export function cleanUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return { url: '', host: '' };
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:') return { error: 'url_https' };
    return { url: u.origin + u.pathname, host: u.hostname };
  } catch { return { error: 'url_bad' }; }
}
export const parseNum = (v) => {
  const s = String(v ?? '').trim().replace(',', '.').replace(/\s+/g, '');
  return /^\d+(\.\d+)?$/.test(s) ? s : null;
};

export function outList(rows) {
  const dl = el('dl', { class: 'out-dl' });
  let sep = false; // разделитель — рамкой у следующей пары dt/dd (в <dl> допустимы только dt/dd/div-группы)
  for (const r of rows) {
    if (r === 'sep') { sep = true; continue; }
    const [a, b, cls] = r;
    const c = [cls, sep ? 'sep-top' : ''].filter(Boolean).join(' ');
    sep = false;
    dl.append(el('dt', c ? { class: c } : null, a), el('dd', c ? { class: c } : null, b));
  }
  return dl;
}

export default async function () {
  const form = $('[data-calc]');
  const out = $('[data-calc-out]');
  const lockOut = $('[data-lock-out]');
  const lockBtn = $('[data-lock]');
  const toPre = $('[data-to-preorder]');
  const mode = $('[data-calc-mode]');
  const hint = $('[data-markup-hint]');
  const c = await loadCatalog();
  const f = form.elements;

  // предзаполнение из адресной строки (?usd=&cat=&url=)
  const qp = new URLSearchParams(location.search);
  if (qp.get('usd')) f.usd.value = qp.get('usd');
  if (qp.get('cat') && [...f.cat.options].some((o) => o.value === qp.get('cat'))) f.cat.value = qp.get('cat');
  if (qp.get('url')) f.url.value = qp.get('url');

  let current = null;
  function setErr(name, msg) {
    const e = form.querySelector(`[data-err="${name}"]`);
    const inp = name === 'usd' ? f.usd : null;
    if (e) { e.hidden = !msg; e.textContent = msg || ''; }
    if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function compute() {
    const cat = c.categories.find((x) => x.slug === f.cat.value);
    const m = cat.markup_default;
    hint.textContent = t('markup_hint', { m, range: cat.markup_min === cat.markup_max ? cat.markup_min + '%' : `${cat.markup_min}–${cat.markup_max}%` });
    const usdS = parseNum(f.usd.value);
    out.replaceChildren(); current = null;
    mode.textContent = t('preliminary'); mode.classList.remove('locked');
    $('.calc-out').classList.remove('locked');
    if (!usdS || boundsErrors({ priceUsd: usdS }).length) {
      setErr('usd', t('err_usd_bounds'));
      lockBtn.disabled = true; toPre.setAttribute('aria-disabled', 'true'); toPre.removeAttribute('href');
      return;
    }
    setErr('usd', '');
    const u = cleanUrl(f.url.value);
    if (!fxState.usd_rub) { out.append(el('p', null, t('fx_none'))); lockBtn.disabled = true; return; }
    const q = quote(usdS, fxState.usd_rub, m);
    current = { usd: usdS, cat: cat.slug, m, q };
    const rows = [
      [t('o_usd'), usd(usdS)],
      [[t('o_fx', { date: dateFmt(fxState.date) }), ' ', fnRef(12)], fxFmt(fxState.usd_rub) + ' ₽/$'],
      [t('o_us_rub'), rub(q.usdInRubK)],
      [t('o_work', { m, cat: field(cat, 'title') }), rub(q.serviceK)],
      'sep',
      [[t('o_total'), ' ', fnRef(2)], rub(q.goodsK), 'strong'],
      [t('o_prepay'), rub(q.prepayK), 'strong'],
      [t('o_balance'), rub(q.balanceK)],
      [[t('o_delivery'), ' ', fnRef(15)], t('o_delivery_v')],
    ];
    out.append(outList(rows));
    out.append(el('p', { class: 'small' }, t('excl_a'), ' ', fnRef(15), t('excl_b'), ' ', fnRef(4), t('excl_c')));
    if (u.error) out.append(el('p', { class: 'error' }, t(u.error)));
    else if (u.host) out.append(el('p', { class: 'small' }, t('url_host', { host: u.host })));

    // вес и размеры → границы, золотая зона, расчётный вес
    const kg = parseNum(f.kg.value); const dims = [f.l.value, f.w.value, f.h.value].map(parseNum);
    const dimErr = form.querySelector('[data-err="dims"]');
    if (kg && dims.every(Boolean)) {
      const errs = boundsErrors({ weightKg: kg, dims });
      dimErr.hidden = !errs.length;
      dimErr.textContent = errs.length ? t('err_dims_bounds') : '';
      const fitTxt = errs.length ? t('fit_no') : t('fit_yes');
      const gold = !errs.length && isGolden(kg, dims);
      out.append(outList([
        [t('o_fit'), fitTxt],
        [t('o_golden'), gold ? t('yes') + ' ★' : t('no')],
        [t('o_volumetric'), num(volumetricKg(dims), 3) + ' ' + t('kg')],
        [t('o_chargeable'), num(chargeableKg(kg, dims), 3) + ' ' + t('kg')],
      ]));
    } else { dimErr.hidden = true; }

    lockBtn.disabled = !canFix();
    if (!canFix()) out.append(el('p', { class: 'small' }, t('lock_unavailable')));
    const p = new URLSearchParams({ cat: cat.slug, usd: usdS });
    if (u.url) p.set('url', u.url);
    toPre.href = pageUrl('preorder.html?' + p.toString());
    toPre.removeAttribute('aria-disabled');
  }

  let timer;
  form.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { compute(); lockOut.replaceChildren(); }, 300); });
  form.addEventListener('change', () => { compute(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  onFx(compute);
  compute();

  lockBtn.addEventListener('click', async () => {
    if (!current || lockBtn.disabled) return;
    lockBtn.disabled = true;
    lockOut.replaceChildren(el('p', null, t('locking')));
    try {
      const r = await api('/quote', { method: 'POST', body: { price_usd: current.usd, category: current.cat, markup_pct: current.m } });
      if (!r || typeof r.goods_price_rub !== 'string') throw new Error('shape');
      const box = el('div', { class: 'lockbox' });
      append(box, [
        el('p', null, el('strong', null, '🔒 ' + t('locked_title')), ' ', el('span', { class: 'small' }, t('locked_id', { id: String(r.id || '').slice(0, 8) }))),
        outList([
          [t('o_total'), rub(r.goods_price_rub), 'strong'],
          [t('o_prepay'), rub(r.prepay_rub)],
          [t('o_balance'), rub(r.balance_rub)],
          [t('o_fx_short'), fxFmt(r.fx_usd_rub) + ' ₽/$ · ' + dateFmt(r.fx_effective_date)],
        ]),
        el('p', null, t('locked_until', { until: mskFmt(r.expires_at) }), ' ', fnRef(12)),
        r.fx_stale_warning ? el('p', { class: 'error' }, t('fx_stale')) : null,
        kToFixed(current.q.goodsK) !== r.goods_price_rub ? el('p', { class: 'small' }, t('locked_diff')) : null,
        el('p', { class: 'small' }, t('locked_next')),
      ]);
      lockOut.replaceChildren(box);
      mode.textContent = t('locked'); mode.classList.add('locked');
      $('.calc-out').classList.add('locked');
    } catch (e) {
      lockOut.replaceChildren(el('p', { class: 'msg-err' }, t('lock_failed'), ' ', apiErrorText(e)));
    } finally { lockBtn.disabled = !canFix(); }
  });
}
