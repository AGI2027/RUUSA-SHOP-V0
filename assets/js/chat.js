// Руслан — ИИ-менеджер RUUSA · виджет чата сайта (демо-версия).
// ОДИН исходник: RUUSA-SHOP-V0/assets/js/chat.js; в BEAUTY-VIBE-SHOP-V0 — копия без правок (тема — в chat.css/site.css).
// Без зависимостей. DOM — только createElement/textContent. Контракт: RUUSA-ADMIN-V0/docs/RUSLAN-CONTRACT.md.
//   POST {RUSLAN}/start    {channel, name?, page?}                    → {conversation_id, visitor_token, status, messages}
//   POST {RUSLAN}/message  {conversation_id, visitor_token, text}     → {messages, status, quick_replies, action}
//   GET  {RUSLAN}/history  ?conversation_id&visitor_token&after       → {messages, status}   (опрос каждые 4–5 с)
//   POST {RUSLAN}/contacts {conversation_id, visitor_token, …каналы}  → {lead_code, ok}
import { RUSLAN_API, CHAT_CHANNEL, TIMEOUT_MS, POLL_MS, LINKS } from './config.js';
import { validateContacts, CONTACT_ERR, REQUIRED_CHANNELS } from './contacts.js';

const LANG = document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'ru';
const S = {
  ru: {
    launcher: 'Чат с Русланом', launcherSub: 'ИИ-менеджер', title: 'Руслан — ИИ-менеджер RUUSA',
    close: 'Свернуть чат', log: 'Сообщения чата', input: 'Ваше сообщение', placeholder: 'Напишите вопрос…', send: 'Отправить',
    typing: 'Руслан печатает', you: 'Вы', ruslan: 'Руслан', manager: 'Менеджер', system: 'RUUSA',
    st_bot: 'ИИ-менеджер · отвечает сразу', st_handoff: 'Подключаю менеджера…', st_human: 'На связи менеджер',
    st_closed: 'Диалог завершён', st_offline: 'Ждём связь с сервером', st_connecting: 'Подключаемся…',
    handoff_note: 'Подключаю менеджера — он ответит здесь же, в этом окне.', new_chat: 'Начать новый диалог',
    offline: 'Чат переподключается. Попробуйте ещё раз через минуту — или напишите нам в другом канале. Можно также оставить заявку на этой странице.',
    retry: 'Повторить', lead_page: 'Оставить заявку', unread: 'Новое сообщение',
    hello_local: 'Здравствуйте! Я Руслан, ИИ-менеджер RUUSA. Помогу подобрать товар из США, рассчитать стоимость и оформить заявку. Все подробности уточняйте у менеджера.',
    qr: ['Рассчитать стоимость', 'Ближайший рейс', 'Статус заказа', 'Позвать менеджера'],
    form_title: 'Как с вами связаться', form_req: 'нужен хотя бы один способ', name: 'Имя (по желанию)', what: 'Что нужно (по желанию)',
    tg: 'Telegram', wa: 'WhatsApp*¹', max: 'MAX', phone: 'Телефон', email: 'Email (по желанию)', vk: 'ВКонтакте (по желанию)',
    form_send: 'Отправить контакты', form_sending: 'Отправляем…', privacy: 'Заботимся о вашей конфиденциальности. Ваши данные используем только для связи по заявке и вашего заказа*². ✅',
    form_fn: '*¹ WhatsApp — сервис компании Meta Platforms Inc.; см. п. 9.3 · *² см. п. 10.3',
    lead_ok: 'Заявка {code} принята — менеджер свяжется с вами.', track: 'Отследить', err_send: 'Сообщение ждёт отправки. Проверьте связь и нажмите ещё раз.',
    channels: 'Другие каналы', soon: 'скоро', channel: 'Канал RUUSA',
  },
  en: {
    launcher: 'Chat with Ruslan', launcherSub: 'AI manager', title: 'Ruslan, RUUSA’s AI manager',
    close: 'Minimize chat', log: 'Chat messages', input: 'Your message', placeholder: 'Type a question…', send: 'Send',
    typing: 'Ruslan is typing', you: 'You', ruslan: 'Ruslan', manager: 'Manager', system: 'RUUSA',
    st_bot: 'AI manager · replies right away', st_handoff: 'Connecting a manager…', st_human: 'A manager is here',
    st_closed: 'Chat ended', st_offline: 'Waiting for the server', st_connecting: 'Connecting…',
    handoff_note: 'Connecting a manager, who will reply right here in this window.', new_chat: 'Start a new chat',
    offline: 'The chat is reconnecting. Try again in a minute, or message us on another channel. You can also send a request on this page.',
    retry: 'Try again', lead_page: 'Send a request', unread: 'New message',
    hello_local: 'Hello! I’m Ruslan, RUUSA’s AI manager. I can help you pick a US item, estimate the cost and place a request. Your manager will share all the details.',
    qr: ['Estimate the cost', 'Next flight', 'Order status', 'Talk to a manager'],
    form_title: 'How to reach you', form_req: 'at least one is needed', name: 'Name (optional)', what: 'What you need (optional)',
    tg: 'Telegram', wa: 'WhatsApp*¹', max: 'MAX', phone: 'Phone', email: 'Email (optional)', vk: 'VK (optional)',
    form_send: 'Send contacts', form_sending: 'Sending…', privacy: 'We care about your privacy. We use your data only to contact you about your request and fulfil your order*². ✅',
    form_fn: '*¹ WhatsApp is a service of Meta Platforms Inc.; see section 9.3 · *² see section 10.3',
    lead_ok: 'Request {code} received — a manager will get in touch.', track: 'Track', err_send: 'Your message is waiting to be sent. Check your connection and try again.',
    channels: 'Other channels', soon: 'soon', channel: 'RUUSA channel',
  },
}[LANG];

// ---------------------------------------------------------------- utils
function h(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false || /^on/i.test(k)) continue;
    if (k === 'class') n.className = v; else n.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids.flat()) if (c != null && c !== false) n.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return n;
}
const KEY = 'ruslan:v1:'; // + канал: ruslan:v1:site_ruusa / ruslan:v1:site_beauty
const load = () => { try { return JSON.parse(localStorage.getItem(KEY + CHAT_CHANNEL) || 'null'); } catch { return null; } };
const save = (s) => { try { localStorage.setItem(KEY + CHAT_CHANNEL, JSON.stringify(s)); } catch { /* приватный режим */ } };
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (k in o ? o[k] : ''));

class ChatError extends Error { constructor(kind, status) { super(kind); this.kind = kind; this.status = status; } }
export async function call(path, { method = 'GET', body, query, timeout = TIMEOUT_MS } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  const url = RUSLAN_API + path + (query ? '?' + new URLSearchParams(query) : '');
  let res;
  try {
    res = await fetch(url, { method, credentials: 'omit', mode: 'cors', cache: 'no-store', referrerPolicy: 'strict-origin-when-cross-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, signal: ctrl.signal });
  } catch (e) { throw new ChatError(e && e.name === 'AbortError' ? 'timeout' : 'network', 0); } finally { clearTimeout(timer); }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok) throw new ChatError(res.status === 422 ? 'invalid' : res.status === 429 ? 'rate' : res.status === 401 || res.status === 403 || res.status === 404 ? 'gone' : 'server', res.status);
  return data || {};
}

/** Текст → узлы: ссылки https://… и коды RU-XXXXXX / L-XXXXXX становятся ссылками (трекинг — на сайте). */
function richText(text, trackUrl) {
  const out = []; const re = /(https:\/\/[^\s<>"')]+)|\b((?:RU|L)-[A-Z0-9]{6})\b/g;
  let last = 0; let m;
  const s = String(text || '');
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    if (m[1]) out.push(h('a', { href: m[1], rel: 'noopener', target: '_blank' }, m[1]));
    else out.push(trackUrl ? h('a', { href: trackUrl + '?code=' + encodeURIComponent(m[2]) }, m[2]) : m[2]);
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/** Кнопки запасных каналов: Telegram, VK, OK (если заданы в config.js), MAX — «скоро». */
export function channelButtons(start = '') {
  const box = h('p', { class: 'rc-channels' });
  if (LINKS.telegram) box.append(h('a', { class: 'rc-ch rc-ch-tg', href: LINKS.telegram + (start ? '?start=' + encodeURIComponent(start) : ''), rel: 'noopener' }, 'Telegram'));
  if (LINKS.channel) box.append(h('a', { class: 'rc-ch rc-ch-tg', href: LINKS.channel, rel: 'noopener' }, S.channel));
  if (LINKS.vk) box.append(h('a', { class: 'rc-ch rc-ch-vk', href: LINKS.vk, rel: 'noopener' }, 'VK'));
  if (LINKS.ok) box.append(h('a', { class: 'rc-ch rc-ch-ok', href: LINKS.ok, rel: 'noopener' }, 'OK'));
  if (LINKS.max) box.append(h('a', { class: 'rc-ch rc-ch-max', href: LINKS.max, rel: 'noopener' }, 'MAX'));
  else box.append(h('span', { class: 'rc-ch rc-ch-soon', 'aria-disabled': 'true' }, 'MAX · ' + S.soon));
  return box;
}

// ---------------------------------------------------------------- widget
let W = null; // единственный экземпляр

export function initChat(opts = {}) {
  if (W) return W;
  const mount = document.querySelector('[data-ruslan]');
  if (!mount) return null;
  const trackUrl = opts.trackUrl || mount.dataset.trackHref || '';
  const leadAnchor = document.getElementById('lead') ? '#lead' : (mount.dataset.leadHref || '');
  let st = load() || {};
  if (!Array.isArray(st.msgs)) st.msgs = [];
  st.last = Number(st.last) || 0;
  let open = false; let busy = false; let pollTimer = null; let offline = false; let formShown = false;

  const uid = 'rc-' + Math.random().toString(36).slice(2, 8);
  const badge = h('span', { class: 'rc-badge', hidden: true, 'aria-hidden': 'true' });
  const launcher = h('button', { type: 'button', class: 'rc-launcher', 'aria-expanded': 'false', 'aria-controls': uid, 'data-chat-launcher': '' },
    h('span', { class: 'rc-avatar', 'aria-hidden': 'true' }, 'Р'),
    h('span', { class: 'rc-launcher-text' }, h('strong', null, S.launcher), h('span', null, S.launcherSub)), badge,
    h('span', { class: 'rc-sr', 'data-unread-sr': '' }));
  const status = h('p', { class: 'rc-status', id: uid + '-st' }, S.st_bot);
  const closeBtn = h('button', { type: 'button', class: 'rc-close', 'aria-label': S.close }, '×');
  const log = h('div', { class: 'rc-log', role: 'log', 'aria-live': 'polite', 'aria-label': S.log, tabindex: '0' });
  const typing = h('p', { class: 'rc-typing', hidden: true, role: 'status' }, h('span', { class: 'rc-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), h('span', { class: 'rc-sr' }, S.typing));
  const qrBox = h('div', { class: 'rc-qr', role: 'group', 'aria-label': LANG === 'en' ? 'Suggested replies' : 'Быстрые ответы' });
  const note = h('div', { class: 'rc-note', hidden: true });
  const input = h('textarea', { class: 'rc-input', rows: '1', maxlength: '1000', 'aria-label': S.input, placeholder: S.placeholder, enterkeyhint: 'send' });
  const sendBtn = h('button', { type: 'submit', class: 'rc-send' }, S.send);
  const form = h('form', { class: 'rc-form', novalidate: true }, input, sendBtn);
  const panel = h('section', { class: 'rc-panel', id: uid, role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': uid + '-t', 'aria-describedby': uid + '-st', hidden: true },
    h('header', { class: 'rc-head' }, h('span', { class: 'rc-avatar', 'aria-hidden': 'true' }, 'Р'),
      h('div', { class: 'rc-head-text' }, h('h2', { class: 'rc-title', id: uid + '-t' }, S.title), status), closeBtn),
    log, typing, note, qrBox, form,
    h('p', { class: 'rc-foot' }, h('span', { class: 'rc-demo' }, LANG === 'en' ? 'Demo version' : 'Демо-версия')));
  mount.replaceChildren(launcher, panel);
  mount.classList.add('rc-ready');

  // ---- render
  const roleName = (m) => (m.role === 'user' ? S.you : m.role === 'human' ? (m.author || S.manager) : m.role === 'system' ? S.system : S.ruslan);
  function bubble(m) {
    const time = m.created_at ? new Date(m.created_at) : null;
    return h('div', { class: 'rc-msg rc-' + (['user', 'human', 'system'].includes(m.role) ? m.role : 'ruslan'), 'data-id': m.id ?? '' },
      h('p', { class: 'rc-who' }, roleName(m), time && !isNaN(time) ? h('time', { datetime: time.toISOString() }, ' · ' + time.toLocaleTimeString(LANG === 'en' ? 'en-US' : 'ru-RU', { hour: '2-digit', minute: '2-digit' })) : null),
      h('p', { class: 'rc-text' }, richText(m.text, trackUrl)));
  }
  function renderAll() {
    log.replaceChildren(...st.msgs.map(bubble));
    if (!st.msgs.length) log.append(bubble({ role: 'ruslan', text: S.hello_local }));
    renderQr(st.qr && st.qr.length ? st.qr : (st.msgs.length <= 1 ? S.qr : []));
    renderStatus();
    scrollDown();
  }
  function scrollDown() { log.scrollTop = log.scrollHeight; }
  function renderQr(list) {
    qrBox.replaceChildren(...(list || []).slice(0, 6).map((q) => {
      const b = h('button', { type: 'button', class: 'rc-qr-btn' }, String(q).slice(0, 60));
      b.addEventListener('click', () => send(String(q)));
      return b;
    }));
    qrBox.hidden = !qrBox.childElementCount;
  }
  function renderStatus() {
    const s = offline ? 'offline' : busy && !st.cid ? 'connecting' : st.status || 'bot';
    status.textContent = S['st_' + s] || S.st_bot;
    panel.dataset.status = s;
    if (s === 'closed') {
      const b = h('button', { type: 'button', class: 'rc-btn' }, S.new_chat);
      b.addEventListener('click', () => { st = { msgs: [], last: 0 }; save(st); renderAll(); note.hidden = true; ensureStarted(); });
      note.replaceChildren(b); note.hidden = false;
    } else if (s === 'handoff') { note.replaceChildren(h('p', null, S.handoff_note)); note.hidden = false; }
    else if (!offline) { note.hidden = true; }
  }
  function showOffline(retry) {
    offline = true; renderStatus();
    const r = h('button', { type: 'button', class: 'rc-btn' }, S.retry);
    r.addEventListener('click', () => { offline = false; note.hidden = true; renderStatus(); retry(); });
    const kids = [h('p', null, S.offline), h('p', { class: 'rc-row' }, r,
      leadAnchor ? h('a', { class: 'rc-btn rc-btn-ghost', href: leadAnchor, 'data-rc-lead': '' }, S.lead_page) : null), channelButtons(CHAT_CHANNEL)];
    note.replaceChildren(...kids); note.hidden = false;
    const la = note.querySelector('[data-rc-lead]');
    if (la && leadAnchor.startsWith('#')) la.addEventListener('click', () => { if (window.matchMedia('(max-width: 560px)').matches) toggle(false); });
  }
  function addMessages(list) {
    let added = 0;
    for (const m of list || []) {
      if (!m || typeof m.text !== 'string') continue;
      const id = m.id;
      if (id != null && st.msgs.some((x) => x.id === id)) continue;
      st.msgs.push({ id, role: m.role, author: m.author, text: m.text.slice(0, 4000), created_at: m.created_at });
      if (Number(id) > st.last) st.last = Number(id);
      if (m.role !== 'user') added++;
      if (Array.isArray(m.quick_replies) && m.quick_replies.length) st.qr = m.quick_replies.map(String);
    }
    st.msgs = st.msgs.slice(-120);
    save(st);
    return added;
  }

  // ---- network
  async function ensureStarted() {
    if (st.cid && st.token) return true;
    busy = true; renderStatus();
    try {
      const d = await call('/start', { method: 'POST', body: { channel: CHAT_CHANNEL, page: (location.pathname + location.search).slice(0, 200) } });
      if (!d.conversation_id || !d.visitor_token) throw new ChatError('server', 200);
      st = { cid: d.conversation_id, token: d.visitor_token, status: d.status || 'bot', msgs: [], last: 0, qr: null };
      addMessages(d.messages);
      offline = false; renderAll(); schedulePoll();
      return true;
    } catch {
      showOffline(() => ensureStarted());
      return false;
    } finally { busy = false; renderStatus(); }
  }

  async function send(text, retried = false) {
    text = String(text || '').trim().slice(0, 1000);
    if (!text || busy) return;
    if (!(await ensureStarted())) { input.value = text; return; }
    busy = true; sendBtn.disabled = true; qrBox.hidden = true;
    let again = false;
    const tmp = { id: null, role: 'user', text, created_at: new Date().toISOString(), pending: true };
    log.append(bubble(tmp)); scrollDown();
    input.value = ''; autoGrow();
    typing.hidden = false;
    try {
      const d = await call('/message', { method: 'POST', body: { conversation_id: st.cid, visitor_token: st.token, text } });
      st.msgs.push({ id: null, role: 'user', text, created_at: tmp.created_at });
      st.qr = Array.isArray(d.quick_replies) ? d.quick_replies.map(String) : [];
      addMessages((d.messages || []).filter((m) => m && m.role !== 'user'));
      for (const m of d.messages || []) if (m && Number(m.id) > st.last) st.last = Number(m.id);
      if (d.status) st.status = d.status;
      save(st); offline = false;
      renderAll();
      if (d.action === 'lead_form') showContactForm();
      if (d.action === 'handoff') { st.status = st.status === 'bot' ? 'handoff' : st.status; save(st); renderStatus(); }
      schedulePoll();
    } catch (e) {
      log.lastChild && log.lastChild.remove();
      if (e.kind === 'gone' && !retried) { st = { msgs: st.msgs, last: 0 }; save(st); again = true; } // диалог истёк — новый
      else { input.value = text; showOffline(() => send(input.value)); }
    } finally { busy = false; typing.hidden = true; sendBtn.disabled = false; renderStatus(); }
    if (again) return send(text, true);
  }

  async function poll() {
    if (!st.cid || !st.token || busy || document.hidden) return;
    try {
      const d = await call('/history', { query: { conversation_id: st.cid, visitor_token: st.token, after: String(st.last || 0) }, timeout: 8000 });
      const fresh = addMessages(d.messages);
      if (d.status && d.status !== st.status) { st.status = d.status; save(st); renderStatus(); }
      if (fresh) {
        renderAll();
        if (!open) { badge.hidden = false; badge.textContent = String(fresh); launcher.querySelector('[data-unread-sr]').textContent = ' — ' + S.unread; }
      }
      if (offline) { offline = false; note.hidden = true; renderStatus(); }
    } catch (e) {
      if (e.kind === 'gone') { st = { msgs: st.msgs, last: 0 }; save(st); }
    }
  }
  function schedulePoll() {
    clearInterval(pollTimer);
    if (!st.cid) return;
    // Открыт чат — каждые 4–5 с; свёрнут, но ждём менеджера — реже, чтобы показать значок нового сообщения.
    const live = open || ['handoff', 'human'].includes(st.status);
    if (live) pollTimer = setInterval(poll, open ? POLL_MS : POLL_MS * 3);
  }

  // ---- contact form inside chat (action = lead_form)
  function showContactForm(prefill = {}) {
    if (formShown) return;
    formShown = true;
    const fid = uid + '-f';
    const field = (name, label, attrs = {}) => h('div', { class: 'rc-field' }, h('label', { for: fid + '-' + name }, label),
      h('input', { id: fid + '-' + name, name, maxlength: '120', autocomplete: 'off', ...attrs }));
    const err = h('p', { class: 'rc-err', role: 'alert', hidden: true });
    const btn = h('button', { type: 'submit', class: 'rc-btn' }, S.form_send);
    const f = h('form', { class: 'rc-lead', novalidate: true, 'data-rc-contacts': '' },
      field('name', S.name, { autocomplete: 'given-name', maxlength: '60' }),
      h('fieldset', { class: 'rc-group' }, h('legend', null, S.form_title, ' ', h('span', { class: 'req', 'aria-hidden': 'true' }, '*'), h('span', { class: 'rc-sr' }, ' (' + S.form_req + ')')),
        field('telegram', S.tg, { placeholder: '@username', spellcheck: 'false' }),
        field('whatsapp', S.wa, { inputmode: 'tel', placeholder: '+7 900 000-00-00' }),
        field('max', S.max, { placeholder: LANG === 'en' ? 'phone or username' : 'телефон или ник' }),
        field('phone', S.phone, { type: 'tel', inputmode: 'tel', autocomplete: 'tel', placeholder: '+7 900 000-00-00' })),
      field('email', S.email, { type: 'email', inputmode: 'email', autocomplete: 'email' }),
      field('vk', S.vk, { spellcheck: 'false', placeholder: 'vk.com/…', maxlength: '64' }),
      field('what', S.what, { maxlength: '1000', value: prefill.what || '' }),
      err, h('p', { class: 'rc-row' }, btn), h('p', { class: 'rc-privacy' }, S.privacy), h('p', { class: 'rc-privacy' }, S.form_fn));
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = Object.fromEntries(['name', 'telegram', 'whatsapp', 'max', 'phone', 'email', 'vk', 'what'].map((k) => [k, f.elements[k].value]));
      const r = validateContacts(v);
      for (const k of [...REQUIRED_CHANNELS, 'email', 'vk']) f.elements[k].setAttribute('aria-invalid', r.errors[k] ? 'true' : 'false');
      if (!r.ok) {
        const k = r.errors.group ? 'group' : Object.keys(r.errors)[0];
        err.textContent = CONTACT_ERR[LANG][k]; err.hidden = false;
        (r.errors.group ? f.elements.telegram : f.elements[k]).focus();
        return;
      }
      err.hidden = true; btn.disabled = true; btn.textContent = S.form_sending;
      try {
        if (!(await ensureStarted())) throw new ChatError('network', 0);
        const body = { conversation_id: st.cid, visitor_token: st.token, ...r.contacts };
        if (v.name.trim()) body.name = v.name.trim().slice(0, 60);
        if (v.what.trim()) body.what = v.what.trim().slice(0, 1000);
        const d = await call('/contacts', { method: 'POST', body });
        f.remove(); formShown = false; input.focus();
        const code = d.lead_code && /^L-[A-Z0-9]{4,12}$/.test(d.lead_code) ? d.lead_code : '';
        const msg = { id: null, role: 'system', text: code ? fill(S.lead_ok, { code }) : (LANG === 'en' ? 'Contacts received — a manager will get in touch.' : 'Контакты получены — менеджер свяжется с вами.'), created_at: new Date().toISOString() };
        st.msgs.push(msg); save(st); renderAll();
        if (code && trackUrl) log.append(h('p', { class: 'rc-row' }, h('a', { class: 'rc-btn', href: trackUrl + '?code=' + encodeURIComponent(code) }, S.track + ' ' + code)));
        scrollDown(); poll();
      } catch (e2) {
        btn.disabled = false; btn.textContent = S.form_send;
        err.textContent = e2.kind === 'invalid' ? CONTACT_ERR[LANG].group : S.err_send; err.hidden = false;
      }
    });
    log.append(f); scrollDown();
    setTimeout(() => f.elements.name.focus(), 50);
  }

  // ---- open / close
  function toggle(on, { focus = true } = {}) {
    open = on;
    panel.hidden = !on;
    launcher.setAttribute('aria-expanded', on ? 'true' : 'false');
    mount.classList.toggle('rc-open', on);
    document.documentElement.classList.toggle('rc-chat-open', on);
    if (on) {
      badge.hidden = true; launcher.querySelector('[data-unread-sr]').textContent = '';
      renderAll();
      if (focus) setTimeout(() => input.focus(), 30);
      if (st.cid) poll(); else ensureStarted();
    } else if (focus) launcher.focus();
    schedulePoll();
  }
  function autoGrow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 140) + 'px'; }

  launcher.addEventListener('click', () => toggle(!open));
  closeBtn.addEventListener('click', () => toggle(false));
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); toggle(false); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden && (document.activeElement === document.body || !document.activeElement)) toggle(false); });
  form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(input.value); } });
  input.addEventListener('input', autoGrow);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && open) poll(); });
  // Любая кнопка/ссылка с data-chat-open открывает чат (data-chat-text — сразу отправить сообщение).
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('[data-chat-open]');
    if (!a) return;
    e.preventDefault();
    W.open(a.getAttribute('data-chat-text') || '');
  });

  renderStatus();
  if (st.cid && ['handoff', 'human'].includes(st.status)) schedulePoll();
  W = {
    open(text = '') { toggle(true); if (text) send(text); },
    close() { toggle(false); },
    showContactForm,
    get state() { return { ...st }; },
  };
  return W;
}

export const openChat = (text) => { (W || initChat())?.open(text); };
