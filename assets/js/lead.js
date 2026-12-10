// RUUSA · общий компонент «Оставить заявку»: проверка, отправка в бэкенд заявок, экран успеха с кодом L-….
// POST без автоматических повторов. DOM — только через el()/textContent.
import { $, $$, el, t, append } from './core.js';

export const LEADS_API = 'https://ruusa-bot.pplx.app/port/8000/api/app/leads';
export const TG_BOT = 'https://t.me/ruusa_bot';
export const CATS = ['cosmetics', 'perfume', 'vitamins', 'apparel', 'watches', 'jewelry', 'gadgets', 'gift-cards', 'other', 'parcel'];
export const tgStart = (p) => TG_BOT + '?start=' + encodeURIComponent(String(p).slice(0, 64));

/** Телефон РФ → +7XXXXXXXXXX или null. */
export function normPhone(s) {
  let d = String(s || '').replace(/[^\d+]/g, '');
  if (/^8\d{10}$/.test(d)) d = '+7' + d.slice(1);
  else if (/^7\d{10}$/.test(d)) d = '+' + d;
  else if (/^9\d{9}$/.test(d)) d = '+7' + d;
  return /^\+7\d{10}$/.test(d) ? d : null;
}
/** Telegram @username → «@name» или null. Пустое значение допустимо (контакт придёт из Telegram). */
export function normTg(s) {
  const x = String(s || '').trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@?/, '@');
  return /^@[A-Za-z0-9_]{5,32}$/.test(x) ? x : null;
}

/** Проверка и сборка тела заявки. Возвращает { body } или { errors: {field: msg} }. */
export function buildLead(v) {
  const errors = {};
  const what = String(v.what || '').trim();
  if (what.length < 3 || what.length > 1000) errors.what = t('err_what');
  const method = v.contact_method === 'phone' ? 'phone' : 'telegram';
  let contact = String(v.contact || '').trim();
  if (method === 'phone') {
    const p = normPhone(contact);
    if (!p) errors.contact = t('err_contact_phone'); else contact = p;
  } else if (contact) {
    const u = normTg(contact);
    if (!u) errors.contact = t('err_contact_tg'); else contact = u;
  }
  if (!v.consent) errors.consent = t('err_consent');
  if (Object.keys(errors).length) return { errors };
  const body = { what, contact_method: method, consent: true, source: String(v.source || 'site_home').slice(0, 64), website: String(v.website || '') };
  if (contact) body.contact = contact;
  const name = String(v.name || '').trim().slice(0, 80);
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
  const inp = name === 'consent' ? form.elements.consent : form.elements[name];
  if (inp && inp.setAttribute) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

function syncMethod(form) {
  const phone = form.elements.contact_method.value === 'phone';
  const inp = form.elements.contact;
  const lab = form.querySelector('[data-contact-label]');
  const hint = form.querySelector('[data-contact-hint]');
  lab.textContent = phone ? t('lead_phone_label') : t('lead_tg_label');
  hint.textContent = phone ? t('lead_phone_hint') : t('lead_tg_hint');
  inp.placeholder = phone ? '+7 900 000-00-00' : '@username';
  inp.inputMode = phone ? 'tel' : 'text';
  inp.autocomplete = phone ? 'tel' : 'off';
  inp.required = phone;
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
  out.replaceChildren();
  append(out, [el('div', { class: 'lead-ok' },
    el('p', { class: 'lead-ok-title' }, duplicate ? t('lead_dup_title') : t('lead_ok_title')),
    el('p', null, t('lead_code'), ' ', el('strong', { class: 'code', 'data-lead-code': '' }, code)),
    el('p', null, duplicate ? t('lead_dup') : t('lead_mgr')),
    el('p', { class: 'cta-row' }, el('a', { class: 'btn btn-tg', href: tgStart(code), rel: 'noopener', 'data-lead-tg': '' }, t('lead_tg'))))]);
}

function errorView(out, r, start) {
  const msg = r.kind === 'network' || r.kind === 'timeout' ? t('lead_err_network')
    : r.kind === 'rate' ? t('lead_err_rate') : r.kind === 'server' ? t('lead_err_server')
      : t('lead_err_invalid') + (r.detail ? ' (' + r.detail + ')' : '');
  out.replaceChildren(el('div', { class: 'lead-err' }, el('p', null, msg),
    el('p', { class: 'cta-row' }, el('a', { class: 'btn btn-tg btn-sm', href: tgStart(start), rel: 'noopener' }, t('lead_tg_write')))));
}

export function initLead() {
  for (const a of $$('[data-lead-open]')) a.addEventListener('click', (e) => { if ($('#lead')) { e.preventDefault(); openLead(); } });
  for (const form of $$('[data-lead]')) {
    const box = form.closest('.lead-box');
    const out = $('[data-lead-out]', box);
    const btn = $('[data-lead-btn]', form);
    syncMethod(form);
    for (const r of form.elements.contact_method) r.addEventListener('change', () => { syncMethod(form); setErr(form, 'contact', ''); });
    form.addEventListener('input', (e) => { if (e.target.name) setErr(form, e.target.name === 'consent' ? 'consent' : e.target.name, ''); });
    let sending = false;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return;
      const f = form.elements;
      const v = { what: f.what.value, contact_method: f.contact_method.value, contact: f.contact.value, name: f.name.value,
        consent: f.consent.checked, website: f.website.value, source: form.dataset.source,
        category: f.category.value, product_slug: f.product_slug.value, price_usd: f.price_usd.value };
      const { body, errors } = buildLead(v);
      for (const k of ['what', 'contact', 'consent']) setErr(form, k, errors && errors[k]);
      if (errors) { const first = ['what', 'contact', 'consent'].find((k) => errors[k]); (first === 'consent' ? f.consent : f[first]).focus(); return; }
      sending = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true');
      out.replaceChildren(el('p', null, t('lead_sending')));
      const r = await sendLead(body);
      sending = false; btn.disabled = false; btn.setAttribute('aria-busy', 'false');
      if (r.ok) { successView(out, r.code, r.duplicate); form.hidden = true; out.setAttribute('tabindex', '-1'); out.focus(); }
      else errorView(out, r, form.dataset.source || 'site_home');
    });
  }
}
