// Оформление заказа: сводка выбранного товара (?slug= или ?cat=&usd=&url=, в т.ч. из Beauty Vibe ?from=bvs)
// + общая форма заявки с предзаполнением. Оплата в два этапа обсуждается с менеджером.
import { $, el, t, field, loadCatalog, onFx, fxState, rub, rub0, usd, fxFmt, dateFmt, pageUrl } from '../core.js';
import { quote, boundsErrors, kToNumber } from '../money.js';
import { cleanUrl, parseNum, outList } from './calculator.js';
import { prefillLead } from '../lead.js';

export default async function () {
  const qp = new URLSearchParams(location.search);
  const fromBvs = qp.get('from') === 'bvs';
  if (fromBvs) $('[data-bvs-note]').hidden = false;
  const source = fromBvs ? 'site_bvs' : 'site_preorder';
  const c = await loadCatalog();
  const summary = $('[data-summary]');

  let order = null; // {cat, usd, slug?, url?, title, brand?, markup}
  const slug = qp.get('slug');
  if (slug) {
    const it = c.items.find((i) => i.slug === slug);
    if (it && it.sale_mode === 'certificate') { location.replace(pageUrl('gift-cards.html')); return; }
    if (it) order = { cat: it.cat, usd: String(it.price_usd_ref), slug: it.slug, title: field(it, 'title'), brand: it.brand, markup: it.markup_pct };
  } else if (qp.get('cat') && qp.get('usd')) {
    const cat = c.categories.find((x) => x.slug === qp.get('cat') && x.slug !== 'gift-cards');
    const u = parseNum(qp.get('usd'));
    const link = cleanUrl(qp.get('url'));
    if (cat && u && !boundsErrors({ priceUsd: u }).length && !link.error) {
      order = { cat: cat.slug, usd: u, url: link.url || undefined, host: link.host,
        title: link.host ? t('po_by_link', { host: link.host }) : field(cat, 'title'), markup: cat.markup_default };
    }
  }

  if (!order) {
    summary.replaceChildren(el('p', null, t('po_pick'), ' ',
      el('a', { href: pageUrl('catalog/index.html') }, t('to_catalog')), ' · ',
      el('a', { href: pageUrl('calculator.html') }, t('to_calculator'))));
    prefillLead({ source, scroll: false });
    return;
  }

  function drawSummary() {
    const cat = c.categories.find((x) => x.slug === order.cat);
    const rows = [[t('po_what'), [order.brand ? order.brand + ' · ' : '', order.title]], [t('sp_cat'), field(cat, 'title')],
      [t('o_usd'), usd(order.usd)]];
    let est = '';
    if (fxState.usd_rub) {
      const q = quote(order.usd, fxState.usd_rub, order.markup);
      est = t('price_from', { r: rub0(Math.round(kToNumber(q.goodsK))) });
      rows.push([t('o_fx', { date: dateFmt(fxState.date) }), fxFmt(fxState.usd_rub) + ' ₽/$'],
        [t('o_us_rub'), rub(q.usdInRubK)], [t(order.cat === 'parcel' ? 'o_work_parcel' : 'o_work', { m: order.markup, cat: field(cat, 'title') }), rub(q.serviceK)],
        'sep', [t('o_total'), est, 'strong'], [t('o_prepay'), rub(q.prepayK)], [t('o_balance'), rub(q.balanceK)]);
    }
    summary.replaceChildren(outList(rows), el('p', { class: 'small' }, t('price_exact')));
    const what = (order.url ? t('po_lead_url', { url: order.url, usd: usd(order.usd) })
      : t('po_lead_what', { title: (order.brand ? order.brand + ' · ' : '') + order.title + (order.slug ? ' (' + order.slug + ')' : ''), usd: usd(order.usd) }))
      + (est ? ' ' + t('o_total') + ': ' + est + '.' : '');
    prefillLead({ what, category: order.cat, product_slug: order.slug || '', price_usd: order.usd, source, scroll: false });
  }
  onFx(drawSummary); drawSummary();
}
