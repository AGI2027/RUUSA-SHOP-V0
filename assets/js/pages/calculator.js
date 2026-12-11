// Калькулятор: локальный расчёт (half-up до копейки) + автовыбор маршрута «курьер / посылка» (data/route-config.json)
// + «вставь ссылку — получи расчёт» → кнопка «Оформить заявку» с price_usd, категорией и ссылкой.
import { $, el, t, loadCatalog, loadJson, onFx, fxState, rub, rub0, usd, fxFmt, dateFmt, num, field } from '../core.js';
import { quote, boundsErrors, isGolden, volumetricKg, chargeableKg, kToNumber } from '../money.js';
import { prefillLead } from '../lead.js';
import { chooseRoute, detectStore, routeCatFor } from '../route.js';
import { HUB_API } from '../config.js';

/** Подтверждение расчёта сервером (POST {HUB}/quote). Любая ошибка → null, остаётся локальная формула. */
export async function serverQuote(priceUsd, category, { timeout = 8000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(HUB_API + '/quote', { method: 'POST', credentials: 'omit', mode: 'cors', cache: 'no-store',
      referrerPolicy: 'no-referrer', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ price_usd: Number(priceUsd), category }) });
    if (!res.ok) return null;
    const d = await res.json();
    const n = (k) => Number(d && d[k]);
    if (![n('goods_price_rub'), n('prepay_rub'), n('balance_rub')].every((x) => Number.isFinite(x) && x > 0)) return null;
    return { goods: n('goods_price_rub'), prepay: n('prepay_rub'), balance: n('balance_rub'),
      fx: Number.isFinite(n('fx_usd_rub')) ? n('fx_usd_rub') : null, date: typeof d.fx_effective_date === 'string' ? d.fx_effective_date.slice(0, 10) : '' };
  } catch { return null; } finally { clearTimeout(timer); }
}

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
  const leadBtn = $('[data-calc-lead]');
  const mode = $('[data-calc-mode]');
  const hint = $('[data-markup-hint]');
  const c = await loadCatalog();
  const f = form.elements;
  const routeOut = $('[data-route-out]'); const storeHint = $('[data-store-hint]');
  let cfg = null;
  try { cfg = await loadJson('data/route-config.json'); } catch { cfg = null; }
  const setRcat = (v) => { if (f.rcat && [...f.rcat.options].some((o) => o.value === v)) f.rcat.value = v; };
  // ссылка на магазин США → категория, тип товара и типичный вес
  function applyStore() {
    const raw = f.url.value.trim();
    if (!raw) { storeHint.textContent = ''; return; }
    const st = cfg ? detectStore(raw, cfg) : null;
    if (st) {
      if ([...f.cat.options].some((o) => o.value === st.cat)) f.cat.value = st.cat;
      setRcat(st.routeCat);
      f.kg.value = String(st.weightKg); f.unit.value = 'kg';
      const cat = c.categories.find((x) => x.slug === f.cat.value);
      storeHint.textContent = t('st_found', { name: st.name, cat: cat ? field(cat, 'title') : '', kg: num(st.weightKg, 1) });
    } else {
      const u = cleanUrl(raw);
      storeHint.textContent = u.host ? t('st_unknown', { host: u.host }) : '';
    }
  }
  f.url.addEventListener('change', () => { applyStore(); compute(); });
  f.url.addEventListener('paste', () => setTimeout(() => { applyStore(); compute(); }, 0));
  f.cat.addEventListener('change', () => { if (cfg) setRcat(routeCatFor(f.cat.value, cfg)); });

  // предзаполнение из адресной строки (?usd=&cat=&url=)
  const qp = new URLSearchParams(location.search);
  if (qp.get('usd')) f.usd.value = qp.get('usd');
  if (qp.get('cat') && [...f.cat.options].some((o) => o.value === qp.get('cat'))) f.cat.value = qp.get('cat');
  if (qp.get('url')) f.url.value = qp.get('url');
  if (cfg) setRcat(routeCatFor(f.cat.value, cfg));
  if (qp.get('url')) applyStore();
  if (qp.get('kg') && parseNum(qp.get('kg'))) f.kg.value = qp.get('kg');

  let current = null;
  function setErr(name, msg) {
    const e = form.querySelector(`[data-err="${name}"]`);
    const inp = name === 'usd' ? f.usd : null;
    if (e) { e.hidden = !msg; e.textContent = msg || ''; }
    if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  // Ключ входных данных: та же сумма/категория/ссылка/вес/курс → без перерисовки.
  // Иначе change по blur пересобирает блок расчёта, кнопка «Оставить заявку» сдвигается и клик теряется.
  let lastKey = '';
  function compute(force = false) {
    const key = [f.usd.value, f.cat.value, f.url.value, f.kg.value, f.unit.value, f.rcat.value, f.qty.value, f.l.value, f.w.value, f.h.value, fxState.usd_rub, fxState.date].join('|');
    if (!force && key === lastKey) return;
    lastKey = key;
    const cat = c.categories.find((x) => x.slug === f.cat.value);
    const m = cat.markup_default;
    hint.textContent = t('markup_hint', { m, range: cat.markup_min === cat.markup_max ? cat.markup_min + '%' : `${cat.markup_min}–${cat.markup_max}%` });
    const usdS = parseNum(f.usd.value);
    out.replaceChildren(); current = null;
    const route = renderRoute(usdS);
    mode.textContent = t('preliminary');
    if (!usdS || boundsErrors({ priceUsd: usdS }).length) {
      setErr('usd', t('err_usd_bounds'));
      lastKey = ''; // при ошибке повторный клик/blur снова покажет подсказку
      return;
    }
    setErr('usd', '');
    const u = cleanUrl(f.url.value);
    if (!fxState.usd_rub) { out.append(el('p', null, t('fx_none'))); current = { usd: usdS, cat: cat.slug, m, q: null, url: u.url || '', route }; return; }
    const q = quote(usdS, fxState.usd_rub, m);
    current = { usd: usdS, cat: cat.slug, m, q, url: u.url || '', route };
    const rows = [
      [t('o_usd'), usd(usdS)],
      [t('o_fx', { date: dateFmt(fxState.date) }), fxFmt(fxState.usd_rub) + ' ₽/$'],
      [t('o_us_rub'), rub(q.usdInRubK)],
      [t('o_work', { m, cat: field(cat, 'title') }), rub(q.serviceK)],
      'sep',
      [t('o_total'), t('price_from', { r: rub0(Math.round(kToNumber(q.goodsK))) }), 'strong'],
      [t('o_prepay'), rub(q.prepayK)],
      [t('o_balance'), rub(q.balanceK)],
      [t('o_delivery'), t('o_delivery_v')],
    ];
    out.append(outList(rows));
    out.append(el('p', { class: 'small' }, t('price_exact')));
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
    askServer(usdS, cat.slug);
  }

  // Маршрут «курьер / посылка»: рекомендация, короткое объяснение и сравнение двух вариантов в рублях.
  function renderRoute(usdS) {
    routeOut.replaceChildren();
    if (!cfg) { routeOut.append(el('p', { class: 'small' }, t('r_cfg_none'))); return null; }
    const kg = parseNum(f.kg.value);
    if (!usdS || !kg) { routeOut.append(el('p', { class: 'small' }, t('r_bad'))); return null; }
    const dims = [f.l.value, f.w.value, f.h.value].map(parseNum);
    const r = chooseRoute({ priceUsd: usdS, weightKg: kg, unit: f.unit.value, dims: dims.every(Boolean) ? dims : null,
      cat: f.rcat.value, qty: parseNum(f.qty.value) || 1, usdRub: fxState.usd_rub }, cfg);
    if (r.reason === 'bad_input') { routeOut.append(el('p', { class: 'small' }, t('r_bad'))); return null; }
    const why = r.reason === 'manual' ? t('r_why_manual') : r.reason === 'faster' ? t('r_why_faster')
      : r.reason === 'only' ? t('r_why_only_' + r.route) : t('r_why_cheaper_' + r.route);
    const val = (x, name) => (x.allowed ? t('r_val', { r: rub0(x.rub) }) + (r.route === name ? ' · ' + t('r_chosen') : '') : t('r_ask'));
    routeOut.append(
      el('p', { class: 'route-pick', 'data-route': r.route }, el('strong', null, t('r_pick_' + r.route))),
      el('p', null, why),
      outList([[t('r_courier'), val(r.courier, 'courier'), r.route === 'courier' ? 'strong' : ''], [t('r_parcel'), val(r.parcel, 'parcel'), r.route === 'parcel' ? 'strong' : '']]),
      el('p', { class: 'small muted' }, t('r_weight', { w: num(r.w, 2) }) + '. ' + t('r_note')));
    return r;
  }

  // Сервер подтверждает сумму по курсу дня; устаревшие ответы отбрасываются, ошибки — тихо (локальный расчёт уже показан).
  let srvTimer; let seq = 0; const box = el('div', { class: 'server-quote', 'aria-live': 'polite' });
  function askServer(usdS, cat) {
    clearTimeout(srvTimer);
    const my = ++seq;
    srvTimer = setTimeout(async () => {
      const r = await serverQuote(usdS, cat);
      if (my !== seq || !r) return;
      box.replaceChildren(el('p', { class: 'small' }, t('srv_quote', { date: r.date ? dateFmt(r.date) : '—' })),
        outList([[t('o_total'), rub0(Math.round(r.goods)), 'strong'], [t('o_prepay'), rub0(Math.round(r.prepay))], [t('o_balance'), rub0(Math.round(r.balance))]]));
      out.append(box);
      if (current && !current.q) current.srv = r;
      mode.textContent = t('confirmed');
    }, 800);
  }

  let timer;
  form.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(compute, 300); });
  form.addEventListener('change', () => { compute(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  onFx(() => compute());
  compute(true);

  leadBtn.addEventListener('click', (e) => {
    e.preventDefault();
    clearTimeout(timer); compute();
    if (!current) { f.usd.focus(); return; }
    const cat = c.categories.find((x) => x.slug === current.cat);
    const r = current.q ? t('price_from', { r: rub0(Math.round(kToNumber(current.q.goodsK))) })
      : current.srv ? t('price_from', { r: rub0(Math.round(current.srv.goods)) }) : '—';
    const rt = current.route && current.route.route !== 'manager' ? t('calc_lead_route', { route: t('r_' + current.route.route).toLowerCase() }) : '';
    prefillLead({ what: t('calc_lead_what', { usd: usd(current.usd), cat: field(cat, 'title'), url: current.url ? ', ' + current.url : '', r }) + rt,
      category: current.cat, price_usd: current.usd, source: 'site_calculator' });
  });
}
