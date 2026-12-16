// Проход S2 (2026-12-11): сайт самодостаточен — виджет «Руслан — ИИ-менеджер» на всех страницах, каналы связи в заявке,
// адрес бэкенда в одном месте (assets/js/config.js), старых доменов нет.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateContacts, legacyContact, normPhone, normTelegram, normMax, normEmail } from '../assets/js/contacts.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const walk = (d) => readdirSync(join(ROOT, d)).flatMap((n) => {
  const p = d ? d + '/' + n : n;
  if (['.git', 'node_modules', 'docs'].includes(n)) return [];
  return statSync(join(ROOT, p)).isDirectory() ? walk(p) : [p];
});
const files = walk('');
const html = files.filter((f) => f.endsWith('.html'));

test('contacts: at least one of Telegram / WhatsApp / MAX / phone; email optional', () => {
  assert.equal(validateContacts({}).errors.group, 'required');
  assert.equal(validateContacts({ email: 'a@b.ru' }).errors.group, 'required', 'email alone is not enough');
  for (const v of [{ telegram: '@ruusa_client' }, { whatsapp: '+7 900 123-45-67' }, { max: 'ivan_petrov' }, { phone: '89001234567' }]) {
    const r = validateContacts(v);
    assert.ok(r.ok, JSON.stringify(v));
  }
  const r = validateContacts({ phone: '8 (900) 123-45-67', telegram: 't.me/ruusa_client', email: 'Ivan@Mail.RU' });
  assert.deepEqual(r.contacts, { telegram: '@ruusa_client', phone: '+79001234567', email: 'ivan@mail.ru' });
  assert.equal(validateContacts({ phone: '123' }).errors.phone, 'format');
  assert.equal(validateContacts({ telegram: '@ab' }).errors.telegram, 'format');
  assert.equal(validateContacts({ phone: '+79001234567', email: 'bad' }).errors.email, 'format');
  assert.equal(normPhone('+1 (212) 555-0100'), '+12125550100');
  assert.equal(normPhone('9001234567'), '+79001234567');
  assert.equal(normPhone('+44 20 7946 0000'), null, 'only Russia and USA numbers');
  assert.equal(normTelegram('+7 900 123 45 67'), '+79001234567');
  assert.equal(normMax('+7 900 123 45 67'), '+79001234567');
  assert.equal(normEmail(''), null);
  assert.deepEqual(legacyContact({ whatsapp: '+79001234567' }), { contact_method: 'phone', contact: '+79001234567' });
  assert.deepEqual(legacyContact({ telegram: '@ruusa_client', phone: '+79001234567' }), { contact_method: 'telegram', contact: '@ruusa_client' });
});

test('chat widget mount + styles on every page; one widget source', () => {
  assert.ok(html.length > 100);
  for (const f of html) {
    const h = read(f);
    assert.equal((h.match(/data-ruslan /g) || []).length, 1, f);
    assert.ok(h.includes('data-channel="site_ruusa"'), f);
    assert.match(h, /<link rel="stylesheet" href="[^"]*assets\/css\/chat\.css\?v=/, f);
  }
  const chat = read('assets/js/chat.js');
  for (const p of ["'/start'", "'/message'", "'/history'", "'/contacts'", 'visitor_token', "'lead_form'", "'handoff'", 'aria-live', "role: 'dialog'", 'localStorage', 'Escape']) {
    assert.ok(chat.includes(p), p);
  }
  assert.match(read('assets/js/config.js'), /export const CHAT_CHANNEL = 'site_ruusa';/);
  assert.match(read('assets/js/config.js'), /export const POLL_MS = (4\d{3}|5000);/);
  assert.ok(read('assets/js/app.js').includes('initChat()'));
});

test('lead form: 4 fields (what · contact method · username or number · name) + privacy note, red asterisk', () => {
  for (const f of ['index.html', 'en/index.html', 'request.html', 'preorder.html', 'catalog/item/la-mer-creme-30.html']) {
    const h = read(f);
    const form = h.match(/<form class="lead-form"[\s\S]*?<\/form>/)[0];
    const visible = [...form.matchAll(/<(?:input|select|textarea) [^>]*name="([^"]+)"[^>]*/g)]
      .filter((m) => !/type="hidden"/.test(m[0]) && m[1] !== 'website').map((m) => m[1]).sort();
    assert.deepEqual(visible, ['channel', 'contact', 'name', 'what'], f);
    assert.match(form, /<p class="f-label" id="ld-contacts-l">[^<]+ <span class="req" aria-hidden="true">\*<\/span>/, f);
    for (const n of ['telegram', 'whatsapp', 'max', 'phone']) assert.ok(form.includes(`<option value="${n}">`), f + ' ' + n);
    assert.ok(!/name="(email|vk|telegram)"/.test(form), f);
    assert.ok(form.includes('href="https://t.me/ruusa_bot?start=site_ruusa_lead"'), f + ' manager button');
  }
});

test('contactFromPair maps the method select to the channel field', async () => {
  const src = read('assets/js/lead.js');
  assert.match(src, /export function contactFromPair\(channel, contact\)/);
  assert.match(src, /REQUIRED_CHANNELS\.includes\(channel\) \? channel : 'telegram'/);
});

test('API base lives only in assets/js/config.js; no old hosts anywhere', () => {
  for (const f of files.filter((x) => /\.(html|js|mjs|css|json|md|sh|py|txt|xml|webmanifest)$/.test(x))) {
    const s = read(f);
    assert.ok(!/ruusa-hub\.pplx\.app|ruusashop\.pplx\.app/.test(s), 'old host in ' + f);
    if (/^assets\/js\/|^scripts\//.test(f) && f !== 'assets/js/config.js') assert.ok(!s.includes('pplx.app'), 'hard-coded host in ' + f);
  }
  const cfg = read('assets/js/config.js');
  assert.equal((cfg.match(/https:\/\/[a-z0-9.-]+\.pplx\.app/g) || []).length, 1);
  assert.match(cfg, /export const PUBLIC_API = SERVICE \+ '\/api\/public';/);
  assert.match(cfg, /export const RUSLAN_API = PUBLIC_API \+ '\/ruslan';/);
});

test('backup channels: VK/OK hidden when empty, MAX marked «скоро», Telegram optional', () => {
  const chat = read('assets/js/chat.js');
  assert.ok(chat.includes('if (LINKS.vk)') && chat.includes('if (LINKS.ok)'));
  assert.ok(chat.includes("S.soon"));
  for (const f of ['index.html', 'en/index.html']) assert.ok(read(f).includes('data-channels="site_home"'), f);
  assert.ok(read('assets/js/extras.js').includes('navigator.share'));
});

test('calculator: blur/change does not re-render unchanged input (button click is not lost)', () => {
  const s = readFileSync(new URL('../assets/js/pages/calculator.js', import.meta.url), 'utf8');
  assert.match(s, /if \(!force && key === lastKey\) return;/);
  assert.match(s, /form\.addEventListener\('change', \(\) => \{ compute\(\); \}\);/);
});
