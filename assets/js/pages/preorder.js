// Оформление предзаказа в 3 шага: расчёт + псевдоним → три подтверждения → демо-оплата.
// POST без автоматических повторов: при ошибке пользователь сам решает, нажать ли снова.
import {
  $, $$, el, t, field, loadCatalog, onFx, fxState, rub, usd, fxFmt, dateFmt, mskFmt, fnRef, api, apiErrorText,
  guestAlias, rememberOrder, pageUrl, append, store,
} from '../core.js';
import { quote, boundsErrors } from '../money.js';
import { cleanUrl, parseNum, outList } from './calculator.js';

export default async function () {
  const qp = new URLSearchParams(location.search);
  const fromBvs = qp.get('from') === 'bvs';
  if (fromBvs) $('[data-bvs-note]').hidden = false;
  const c = await loadCatalog();
  const summary = $('[data-summary]');
  const s1 = $('[data-s1]'); const s1Btn = $('[data-s1-btn]'); const s1Out = $('[data-s1-out]');
  const s2 = $('[data-s2]'); const s2Btn = $('[data-s2-btn]'); const s2Out = $('[data-s2-out]');
  const payBtn = $('[data-pay-btn]'); const s3Out = $('[data-s3-out]');

  // ---- что заказываем
  let order = null; // {cat, usd, slug?, url?, title, kind, markup}
  let problem = null;
  const slug = qp.get('slug');
  if (slug) {
    const it = c.items.find((i) => i.slug === slug);
    if (!it) problem = t('po_no_item');
    else if (it.sale_mode === 'certificate') { location.replace(pageUrl('gift-cards.html')); return; }
    else if (it.not_in_trunk) problem = t('po_not_in_trunk');
    else if (it.cat === 'other' && it.sale_mode === 'service') problem = t('po_use_request');
    else order = { cat: it.cat, usd: String(it.price_usd_ref), slug: it.slug, title: field(it, 'title'), brand: it.brand,
      kind: it.cat === 'parcel' ? 'parcel' : 'preorder', markup: it.markup_pct, item: it };
  } else if (qp.get('cat') && qp.get('usd')) {
    const cat = c.categories.find((x) => x.slug === qp.get('cat') && !['gift-cards'].includes(x.slug));
    const u = parseNum(qp.get('usd'));
    const link = cleanUrl(qp.get('url'));
    if (!cat || !u || boundsErrors({ priceUsd: u }).length) problem = t('po_bad_params');
    else if (link.error) problem = t(link.error);
    else order = { cat: cat.slug, usd: u, url: link.url || undefined, host: link.host, title: link.host ? t('po_by_link', { host: link.host }) : field(cat, 'title'),
      kind: cat.slug === 'parcel' ? 'parcel' : 'preorder', markup: cat.markup_default };
  } else problem = t('po_empty');

  if (!order) {
    summary.replaceChildren(el('p', { class: 'callout warn' }, problem, ' ',
      el('a', { href: pageUrl('catalog/index.html') }, t('to_catalog')), ' · ',
      el('a', { href: pageUrl('calculator.html') }, t('to_calculator'))));
    s1Btn.disabled = true; s1.hidden = true;
    return;
  }
  if (order.kind === 'parcel') $('[data-ok1-text]').textContent = t('po_ok1_parcel');

  function drawSummary() {
    const cat = c.categories.find((x) => x.slug === order.cat);
    const rows = [[t('po_what'), [order.brand ? order.brand + ' · ' : '', order.title]], [t('sp_cat'), field(cat, 'title')],
      [t('o_usd'), usd(order.usd)]];
    if (fxState.usd_rub) {
      const q = quote(order.usd, fxState.usd_rub, order.markup);
      rows.push([[t('o_fx', { date: dateFmt(fxState.date) }), ' ', fnRef(12)], fxFmt(fxState.usd_rub) + ' ₽/$'],
        [t('o_us_rub'), rub(q.usdInRubK)], [t(order.kind === 'parcel' ? 'o_work_parcel' : 'o_work', { m: order.markup, cat: field(cat, 'title') }), rub(q.serviceK)],
        'sep', [[t('o_total'), ' ', fnRef(2)], rub(q.goodsK), 'strong'], [t('o_prepay'), rub(q.prepayK), 'strong'], [t('o_balance'), rub(q.balanceK)]);
    }
    summary.replaceChildren(outList(rows),
      el('p', { class: 'small' }, t('po_prelim'), ' ', t('excl_a'), ' ', fnRef(15), t('excl_b'), ' ', fnRef(4), t('excl_c')));
  }
  onFx(drawSummary); drawSummary();

  // ---- псевдоним
  const aliasOut = $('[data-alias]');
  let alias = store.get('alias', null);
  if (typeof alias !== 'string' || !/^(Гость|Guest)-[A-Z0-9]{4}$/.test(alias)) { alias = guestAlias(); store.set('alias', alias); }
  aliasOut.textContent = alias;
  $('[data-alias-new]').addEventListener('click', () => { alias = guestAlias(); store.set('alias', alias); aliasOut.textContent = alias; });

  let code = null; let q = null;
  const go = (n) => {
    for (const s of $$('[data-step]')) s.hidden = Number(s.dataset.step) > n;
    for (const li of $$('[data-step-ind]')) {
      const k = Number(li.dataset.stepInd);
      if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.classList.toggle('done', k < n);
    }
    const target = $(`[data-step="${n}"] h2`);
    if (target) { target.setAttribute('tabindex', '-1'); target.focus(); }
  };
  const busy = (btn, on) => { btn.disabled = on; btn.setAttribute('aria-busy', on ? 'true' : 'false'); };
  const errBox = (e) => el('p', { class: 'msg-err' }, apiErrorText(e, 'post'),
    e && e.kind === 'timeout' || e && e.kind === 'network' ? [' ', el('a', { href: pageUrl('track.html') }, t('po_check_track'))] : null);

  // ---- шаг 1: заказ и расчёт
  s1.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (code || s1Btn.disabled) return;
    busy(s1Btn, true); s1Out.replaceChildren(el('p', null, t('po_sending')));
    const body = { category: order.cat, price_usd: order.usd, customer_alias: alias, kind: order.kind,
      website: s1.elements.website.value };
    if (order.slug) body.product_slug = order.slug;
    if (order.url) body.source_url = order.url;
    try {
      const r = await api('/preorders', { method: 'POST', body });
      if (!r || !/^RU-[A-Z0-9]{6}$/.test(r.code) || !r.quote) throw new Error('shape');
      code = r.code; q = r.quote;
      rememberOrder(code);
      const box = el('div', { class: 'lockbox' });
      append(box, [
        el('p', null, t('po_code'), ' ', el('strong', { class: 'code' }, code)),
        outList([
          [t('o_fx_short'), fxFmt(q.fx_usd_rub) + ' ₽/$ · ' + dateFmt(q.fx_effective_date)],
          [t('o_total'), rub(q.goods_price_rub), 'strong'],
          [t('o_prepay'), rub(q.prepay_rub), 'strong'],
          [t('o_balance'), rub(q.balance_rub)],
        ]),
        el('p', { class: 'small' }, t('locked_until', { until: mskFmt(q.expires_at) }), ' ', fnRef(12)),
        q.fx_stale_warning ? el('p', { class: 'error' }, t('fx_stale')) : null,
      ]);
      s1Out.replaceChildren(box);
      s1Btn.hidden = true; $('[data-alias-new]').disabled = true;
      $('[data-pay-sum]').textContent = t('po_pay_sum', { p: rub(q.prepay_rub), code });
      go(2);
    } catch (err) {
      s1Out.replaceChildren(err instanceof Error && err.message === 'shape' ? el('p', { class: 'msg-err' }, t('err_server')) : errBox(err));
      busy(s1Btn, false);
    }
  });

  // ---- шаг 2: три подтверждения
  const boxes = ['ok1', 'ok2', 'ok3'].map((id) => s2.elements[id]);
  const sync = () => { s2Btn.disabled = !boxes.every((b) => b.checked); };
  boxes.forEach((b) => b.addEventListener('change', sync)); sync();
  let accepted = false;
  s2.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!code || accepted || !boxes.every((b) => b.checked)) return;
    busy(s2Btn, true); s2Out.replaceChildren(el('p', null, t('po_sending')));
    try {
      await api('/orders/' + encodeURIComponent(code) + '/accept', { method: 'POST' });
      accepted = true;
    } catch (err) {
      if (err && err.kind === 'conflict') accepted = true; // уже принят — идём дальше
      else { s2Out.replaceChildren(errBox(err)); busy(s2Btn, false); return; }
    }
    s2Out.replaceChildren(el('p', { class: 'msg-ok' }, t('po_accepted')));
    boxes.forEach((b) => { b.disabled = true; }); s2Btn.hidden = true;
    go(3);
  });

  // ---- шаг 3: демо-оплата
  let paid = false;
  payBtn.addEventListener('click', async () => {
    if (!accepted || paid) return;
    busy(payBtn, true); s3Out.replaceChildren(el('p', null, t('po_sending')));
    try {
      const r = await api('/orders/' + encodeURIComponent(code) + '/demo-pay', { method: 'POST' });
      paid = true;
      payBtn.hidden = true;
      s3Out.replaceChildren(el('div', { class: 'lockbox' },
        el('p', null, el('strong', null, t('po_paid'))),
        el('p', null, t('po_paid_note', { charged: r && r.charged === false ? t('po_not_charged') : '' }), ' ', fnRef(13)),
        el('p', null, el('a', { class: 'btn btn-primary', href: pageUrl('track.html#' + code) }, t('po_track', { code })))));
      for (const li of $$('[data-step-ind]')) li.classList.add('done');
    } catch (err) {
      if (err && err.kind === 'conflict') {
        s3Out.replaceChildren(el('p', null, t('po_already_paid'), ' ', el('a', { href: pageUrl('track.html#' + code) }, t('po_track', { code }))));
      } else { s3Out.replaceChildren(errBox(err)); busy(payBtn, false); }
    }
  });
}
