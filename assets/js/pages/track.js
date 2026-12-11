// Трекинг: бот-хаб RUUSA (GET {HUB}/track/{code}, коды L-XXXXXX заявок и RU-XXXXXX заказов) → резерв: публичный API
// витрины для RU-кодов; статические примеры RU-DEMO01..03 из data/demo-tracks.json.
import { $, el, t, pick, api, apiErrorText, loadJson, normCode, FLOW, store, mskFmt, pageUrl, append, safeUrl, ApiError } from '../core.js';
import { HUB_API } from '../config.js';
import { initChannels } from '../extras.js';

// Этапы заявки/заказа в бот-хабе (bot_hub/server/core.py STATUSES); lost/duplicate — без шкалы.
export const LEAD_FLOW = ['new', 'taken', 'contacted', 'quoted', 'won', 'paid', 'bought', 'shipped', 'arrived', 'sent_ru', 'done'];
const LEAD_NAMES = {
  ru: { new: 'Новая', taken: 'В работе у менеджера', contacted: 'Менеджер на связи', quoted: 'Расчёт отправлен', won: 'Оформлен заказ',
    paid: 'Предоплата получена', bought: 'Товар выкуплен в США', shipped: 'В пути из США в Россию', arrived: 'Прибыл в Россию',
    sent_ru: 'Передан в СДЭК', done: 'Получен клиентом', lost: 'Закрыта', duplicate: 'Объединена с другой заявкой' },
  en: { new: 'New', taken: 'With a manager', contacted: 'Manager in touch', quoted: 'Quote sent', won: 'Order placed',
    paid: 'Prepayment received', bought: 'Purchased in the US', shipped: 'On the way from the US to Russia', arrived: 'Arrived in Russia',
    sent_ru: 'Handed to CDEK', done: 'Delivered', lost: 'Closed', duplicate: 'Merged with another request' },
};
export const normTrack = (s) => {
  const x = String(s || '').trim().toUpperCase().replace(/\s+/g, '').replace(/^L(?!-)/, 'L-');
  return /^L-[A-Z0-9]{6}$/.test(x) ? x : normCode(s);
};

/** GET трекинга из бот-хаба; при сетевой/серверной ошибке для RU-кодов — резервный публичный API. */
export async function fetchTrack(code, { timeout = 12000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(HUB_API + '/track/' + encodeURIComponent(code), {
      credentials: 'omit', mode: 'cors', cache: 'no-store', referrerPolicy: 'no-referrer', signal: ctrl.signal });
    if (res.status === 404) throw new ApiError('notfound', 404);
    if (res.status === 429) throw new ApiError('rate', 429);
    if (!res.ok) throw new ApiError('server', res.status);
    const d = await res.json();
    if (!d || typeof d !== 'object' || typeof d.status !== 'string') throw new ApiError('server', 200);
    return d;
  } catch (e) {
    if (e instanceof ApiError && (e.kind === 'notfound' || e.kind === 'rate')) throw e;
    if (code.startsWith('RU-')) return api('/track/' + encodeURIComponent(code));
    throw e instanceof ApiError ? e : new ApiError(e && e.name === 'AbortError' ? 'timeout' : 'network', 0);
  } finally { clearTimeout(timer); }
}

const DEMO_RE = /^RU-DEMO0[1-3]$/;

function stepper(status, names, flow = FLOW) {
  const idx = flow.indexOf(status);
  const ol = el('ol', { class: 'stepper', 'aria-label': t('tr_steps') });
  flow.forEach((s, i) => {
    const state = i < idx ? 'done' : i === idx ? 'current' : 'todo';
    const li = el('li', { class: state }, el('span', { class: 'n', 'aria-hidden': 'true' }, i < idx ? '✓' : String(i + 1)),
      el('span', null, names[s] || s), el('span', { class: 'visually-hidden' }, ' — ' + t('tr_' + state)));
    if (state === 'current') li.setAttribute('aria-current', 'step');
    ol.append(li);
  });
  return ol;
}

function render(out, d, { demo, names, label }) {
  const status = String(d.status || '');
  const leadNames = LEAD_NAMES[pick('ru', 'en')];
  const flow = FLOW.includes(status) ? FLOW : LEAD_FLOW.includes(status) ? LEAD_FLOW : null;
  const stepNames = flow === LEAD_FLOW ? leadNames : names;
  const title = pick(d.status_ru, d.status_en) || stepNames[status] || leadNames[status] || status;
  const tl = el('ol', { class: 'timeline' });
  for (const ev of [...(d.timeline || [])].reverse()) {
    tl.append(el('li', null,
      el('time', ev.at ? { datetime: String(ev.at) } : null, ev.at ? mskFmt(ev.at) : '—'),
      el('p', null, el('strong', null, pick(ev.text_ru, ev.text_en) || names[ev.code] || String(ev.code || ''))),
      pick(ev.note_ru, ev.note_en) ? el('p', { class: 'small muted' }, pick(ev.note_ru, ev.note_en)) : null));
  }
  const parts = [
    el('h2', { tabindex: '-1' }, t('tr_order', { code: d.code }), ' ', demo ? el('span', { class: 'tag' }, t('tr_example')) : null),
    el('p', { class: 'lead' }, t('tr_status'), ' ', el('strong', null, title)),
    label ? el('p', { class: 'small muted' }, label) : null,
    flow ? stepper(status, stepNames, flow) : null,
  ];
  const rawLink = [d.track_link, d.track_url].find((x) => typeof x === 'string');
  const link = rawLink && /^https:\/\//i.test(rawLink) && safeUrl(rawLink) ? rawLink : null;
  if (link) parts.push(el('p', null, el('a', { class: 'btn', href: link, rel: 'noopener noreferrer', target: '_blank' }, t('tr_carrier'))));
  if (d.order_code && d.order_code !== d.code && /^RU-[A-Z0-9]{6}$/.test(d.order_code)) {
    parts.push(el('p', null, t('tr_order_code'), ' ', el('a', { href: '#' + d.order_code }, d.order_code)));
  }
  if (status === 'in_moscow') parts.push(el('p', { class: 'callout' }, t('tr_in_moscow'), ' ', el('a', { href: pageUrl('delivery.html') }, t('tr_to_delivery'))));
  if (status === 'quoted' || status === 'new') parts.push(el('p', { class: 'callout' }, t('tr_quoted'), ' ', el('a', { href: pageUrl('preorder.html') }, t('tr_new_order'))));
  parts.push(el('h3', null, t('tr_history')), tl);
  out.replaceChildren(...parts.filter(Boolean));
  out.querySelector('h2').focus();
}

export default async function () {
  const form = $('[data-track-form]'); const input = $('#t-code'); const err = $('[data-err="code"]');
  const out = $('[data-track-out]'); const recent = $('[data-recent]');
  const demo = await loadJson('data/demo-tracks.json').catch(() => null);
  const names = {};
  if (demo) for (const s of demo.flow) names[s] = pick(demo.status_ru[s], demo.status_en[s]);

  function drawRecent() {
    const list = store.get('orders', []).filter((c) => /^(RU|L)-[A-Z0-9]{6}$/.test(c));
    recent.replaceChildren();
    if (!list.length) return;
    append(recent, [t('tr_recent'), ' ', list.flatMap((c, i) => [i ? ', ' : '', el('a', { href: '#' + c }, c)])]);
  }
  drawRecent();

  let inflight = false;
  async function show(raw) {
    const code = normTrack(raw);
    err.hidden = !!code; err.textContent = code ? '' : t('tr_bad_code');
    input.setAttribute('aria-invalid', code ? 'false' : 'true');
    if (!code) { input.focus(); return; }
    input.value = code;
    if (DEMO_RE.test(code)) {
      const d = demo && demo.tracks.find((x) => x.code === code);
      if (d) render(out, d, { demo: true, names, label: pick(demo.note_ru, demo.note_en) });
      else out.replaceChildren(el('p', { class: 'msg-err' }, t('err_generic')));
      return;
    }
    if (inflight) return;
    inflight = true;
    out.replaceChildren(el('p', null, t('tr_loading')));
    try {
      const d = await fetchTrack(code);
      if (!d || typeof d.status !== 'string') throw new Error('shape');
      render(out, d, { demo: false, names, label: typeof d.label === 'string' && !/^(ДЕМО|DEMO|Пример|Example)$/.test(d.label) ? d.label : '' });
    } catch (e) {
      const msg = e && e.kind === 'notfound' ? t('tr_not_found') : apiErrorText(e);
      const fb = el('div', { 'data-channels': 'track_' + code });
      out.replaceChildren(el('p', { class: 'msg-err' }, msg), el('p', { class: 'small' }, t('tr_try_demo')), fb);
      initChannels(out);
    } finally { inflight = false; }
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = normTrack(input.value);
    if (code && location.hash !== '#' + code) location.hash = code; else show(input.value);
  });
  window.addEventListener('hashchange', () => { if (location.hash.length > 1) show(decodeURIComponent(location.hash.slice(1))); });
  const qcode = new URLSearchParams(location.search).get('code');
  if (location.hash.length > 1) show(decodeURIComponent(location.hash.slice(1)));
  else if (qcode) show(qcode);
}
