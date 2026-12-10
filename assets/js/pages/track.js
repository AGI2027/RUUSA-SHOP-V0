// Трекинг: живой API для настоящих кодов, статические примеры RU-DEMO01..03 из data/demo-tracks.json.
import { $, el, t, pick, api, apiErrorText, loadJson, normCode, FLOW, store, mskFmt, pageUrl, fnRef, append } from '../core.js';

const DEMO_RE = /^RU-DEMO0[1-3]$/;

function stepper(status, names) {
  const idx = FLOW.indexOf(status);
  const ol = el('ol', { class: 'stepper', 'aria-label': t('tr_steps') });
  FLOW.forEach((s, i) => {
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
  const title = pick(d.status_ru, d.status_en) || names[status] || status;
  const tl = el('ol', { class: 'timeline' });
  for (const ev of [...(d.timeline || [])].reverse()) {
    tl.append(el('li', null,
      el('time', ev.at ? { datetime: String(ev.at) } : null, ev.at ? mskFmt(ev.at) : '—'),
      el('p', null, el('strong', null, pick(ev.text_ru, ev.text_en) || names[ev.code] || String(ev.code || ''))),
      pick(ev.note_ru, ev.note_en) ? el('p', { class: 'small muted' }, pick(ev.note_ru, ev.note_en)) : null));
  }
  const parts = [
    el('h2', { tabindex: '-1' }, t('tr_order', { code: d.code }), ' ', el('span', { class: 'tag' }, demo ? t('tr_example') : pick('ДЕМО', 'DEMO'))),
    el('p', { class: 'lead' }, t('tr_status'), ' ', el('strong', null, title)),
    label ? el('p', { class: 'small muted' }, label) : null,
    stepper(status, names),
  ];
  if (status === 'in_moscow') parts.push(el('p', { class: 'callout' }, t('tr_in_moscow'), ' ', fnRef(15), ' ', el('a', { href: pageUrl('delivery.html') }, t('tr_to_delivery'))));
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
    const list = store.get('orders', []).filter((c) => /^RU-[A-Z0-9]{6}$/.test(c));
    recent.replaceChildren();
    if (!list.length) return;
    append(recent, [t('tr_recent'), ' ', list.flatMap((c, i) => [i ? ', ' : '', el('a', { href: '#' + c }, c)])]);
  }
  drawRecent();

  let inflight = false;
  async function show(raw) {
    const code = normCode(raw);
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
      const d = await api('/track/' + encodeURIComponent(code));
      if (!d || !FLOW.includes(d.status)) throw new Error('shape');
      render(out, d, { demo: false, names, label: typeof d.label === 'string' && !/^(ДЕМО|DEMO)$/.test(d.label) ? d.label : '' });
    } catch (e) {
      const msg = e && e.kind === 'notfound' ? t('tr_not_found') : apiErrorText(e);
      out.replaceChildren(el('p', { class: 'msg-err' }, msg), el('p', { class: 'small' }, t('tr_try_demo')));
    } finally { inflight = false; }
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = normCode(input.value);
    if (code && location.hash !== '#' + code) location.hash = code; else show(input.value);
  });
  window.addEventListener('hashchange', () => { if (location.hash.length > 1) show(decodeURIComponent(location.hash.slice(1))); });
  if (location.hash.length > 1) show(decodeURIComponent(location.hash.slice(1)));
}
