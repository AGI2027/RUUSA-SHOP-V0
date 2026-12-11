// RUUSA · общий компонент «Оставить заявку»: проверка, отправка в бэкенд заявок, экран успеха с кодом L-….
// POST без автоматических повторов. DOM — только через el()/textContent.
import { $, $$, el, t, append, LANG, pageUrl, rememberOrder } from './core.js';
import { LEADS_API, LINKS } from './config.js';
import { validateContacts, legacyContact, CONTACT_ERR, REQUIRED_CHANNELS } from './contacts.js';
import { initChannels } from './extras.js';

// Адреса — только в config.js (одна константа SERVICE_ORIGIN).
export { LEADS_API, HUB_API } from './config.js';
export const TG_BOT = LINKS.telegram;
export const CATS = ['cosmetics', 'perfume', 'vitamins', 'apparel', 'watches', 'jewelry', 'gadgets', 'gift-cards', 'other', 'parcel'];
export const tgStart = (p) => TG_BOT + '?start=' + encodeURIComponent(String(p).slice(0, 64));
export { normPhone } from './contacts.js';

/** Проверка и сборка тела заявки. Возвращает { body } или { errors: {what?, contacts?, email?} }. */
export function buildLead(v) {
  const errors = {};
  const what = String(v.what || '').trim();
  if (what.length < 3 || what.length > 1000) errors.what = t('err_what');
  const c = validateContacts(v);
  const E = CONTACT_ERR[LANG];
  if (c.errors.group) errors.contacts = E.group;
  else { const bad = REQUIRED_CHANNELS.find((k) => c.errors[k]); if (bad) { errors.contacts = E[bad]; errors.field = bad; } }
  if (c.errors.email) errors.email = E.email;
  if (c.errors.vk) errors.vk = E.vk;
  if (errors.what || errors.contacts || errors.email || errors.vk) return { errors };
  const body = { what, ...c.contacts, ...legacyContact(c.contacts), consent: true, source: String(v.source || 'site_home').slice(0, 64), website: String(v.website || '') };
  const name = String(v.name || '').trim().slice(0, 60);
  if (name) body.name = name;
  if (v.category && CATS.includes(v.category)) body.category = v.category;
  if (v.product_slug) body.product_slug = String(v.product_slug).slice(0, 80);
  const usd = Number(String(v.price_usd || '').replace(',', '.'));
  if (Number.isFinite(usd) && usd > 0) body.price_usd = Math.round(usd * 100) / 100;
  return { body };
}

export async function sendLead(body, { timeout = 15000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  let res;
  try {
    res = await fetch(LEADS_API, {
      method: 'POST', credentials: 'omit', mode: 'cors', cache: 'no-store', referrerPolicy: 'strict-origin-when-cross-origin',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal,
    });
  } catch (e) {
    return { ok: false, kind: e.name === 'AbortError' ? 'timeout' : 'network' };
  } finally { clearTimeout(timer); }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (res.ok && data && /^L-[A-Z0-9]{4,12}$/.test(String(data.code))) return { ok: true, code: data.code, duplicate: !!data.duplicate };
  const d = data && data.detail;
  const detail = typeof d === 'string' ? d.slice(0, 200) : Array.isArray(d) ? d.map((x) => (x && x.msg) || '').filter(Boolean).join('; ').slice(0, 200) : '';
  return { ok: false, kind: res.status === 429 ? 'rate' : res.status >= 500 ? 'server' : 'invalid', status: res.status, detail };
}

function setErr(form, name, msg) {
  const e = form.querySelector(`[data-err="${name}"]`);
  if (e) { e.hidden = !msg; e.textContent = msg || ''; }
  const inp = form.elements[name];
  if (inp && inp.setAttribute) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

/** Предзаполнение формы (карточка товара, калькулятор, сертификаты, предзаказ). */
export function prefillLead({ what, category, product_slug, price_usd, source, scroll = true } = {}) {
  const box = $('#lead'); const form = box && $('[data-lead]', box);
  if (!form) return null;
  if (what != null) form.elements.what.value = what;
  if (category != null) form.elements.category.value = CATS.includes(category) ? category : '';
  if (product_slug != null) form.elements.product_slug.value = product_slug;
  if (price_usd != null) form.elements.price_usd.value = String(price_usd);
  if (source) form.dataset.source = source;
  if (scroll) openLead();
  return form;
}
export function openLead() {
  const box = $('#lead'); if (!box) return;
  box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  const f = $('#ld-what'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 250);
}

function successView(out, code, duplicate) {
  rememberOrder(code);
  out.replaceChildren();
  append(out, [el('div', { class: 'lead-ok' },
    el('p', { class: 'lead-ok-title' }, duplicate ? t('lead_dup_title') : t('lead_ok_title')),
    el('p', null, t('lead_code'), ' ', el('strong', { class: 'code', 'data-lead-code': '' }, code)),
    el('p', null, duplicate ? t('lead_dup') : t('lead_mgr')),
    el('p', { class: 'cta-row' },
      el('a', { class: 'btn btn-primary', href: pageUrl('track.html') + '?code=' + encodeURIComponent(code), 'data-lead-track': '' }, t('lead_track')), ' ',
      el('button', { type: 'button', class: 'btn btn-ghost', 'data-chat-open': '', 'data-chat-text': t('lead_chat_text', { code }) }, t('lead_chat')), ' ',
      el('a', { class: 'btn btn-tg', href: tgStart(code), rel: 'noopener', 'data-lead-tg': '' }, t('lead_tg'))),
    el('p', { class: 'small muted' }, t('lead_chat_hint')))]);
}

function errorView(out, r, start) {
  const msg = r.kind === 'network' || r.kind === 'timeout' ? t('lead_err_network')
    : r.kind === 'rate' ? t('lead_err_rate') : r.kind === 'server' ? t('lead_err_server')
      : /contact|channel|telegram|phone/i.test(String(r.detail || '')) ? CONTACT_ERR[LANG].group : t('lead_err_invalid');
  out.replaceChildren(el('div', { class: 'lead-err' }, el('p', null, msg), el('div', { 'data-channels': start })));
  initChannels(out);
}

const FIELDS = ['what', 'name', 'telegram', 'whatsapp', 'max', 'phone', 'email', 'vk', 'website', 'category', 'product_slug', 'price_usd'];

export function initLead() {
  for (const a of $$('[data-lead-open]')) a.addEventListener('click', (e) => { if ($('#lead')) { e.preventDefault(); openLead(); } });
  for (const form of $$('[data-lead]')) {
    const box = form.closest('.lead-box');
    const out = $('[data-lead-out]', box);
    const btn = $('[data-lead-btn]', form);
    form.addEventListener('input', (e) => {
      const n = e.target.name;
      if (n === 'what' || n === 'email' || n === 'vk') setErr(form, n, '');
      if (REQUIRED_CHANNELS.includes(n)) { setErr(form, 'contacts', ''); for (const k of REQUIRED_CHANNELS) form.elements[k].setAttribute('aria-invalid', 'false'); }
    });
    let sending = false;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return;
      const f = form.elements;
      const v = Object.fromEntries(FIELDS.map((k) => [k, f[k] ? f[k].value : '']));
      v.source = form.dataset.source;
      const { body, errors } = buildLead(v);
      setErr(form, 'what', errors && errors.what);
      setErr(form, 'email', errors && errors.email);
      setErr(form, 'vk', errors && errors.vk);
      setErr(form, 'contacts', errors && errors.contacts);
      for (const k of REQUIRED_CHANNELS) f[k].setAttribute('aria-invalid', errors && errors.contacts && (!errors.field || errors.field === k) ? 'true' : 'false');
      if (errors) {
        if (errors.what) f.what.focus(); else if (errors.contacts) f[errors.field || 'telegram'].focus(); else if (errors.email) f.email.focus(); else f.vk.focus();
        return;
      }
      sending = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true');
      out.replaceChildren(el('p', null, t('lead_sending')));
      const r = await sendLead(body);
      sending = false; btn.disabled = false; btn.setAttribute('aria-busy', 'false');
      if (r.ok) { successView(out, r.code, r.duplicate); form.hidden = true; out.setAttribute('tabindex', '-1'); out.focus(); }
      else errorView(out, r, form.dataset.source || 'site_home');
    });
  }
}
