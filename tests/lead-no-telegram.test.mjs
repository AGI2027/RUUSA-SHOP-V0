// S4: заявка без Telegram — достаточно WhatsApp, MAX или телефона; honeypot-поле `website` всегда уходит в теле.
import { test } from 'node:test';
import assert from 'node:assert/strict';
// Минимальная среда браузера: модуль формы читает язык страницы при импорте (DOM-обработчики не запускаются).
const noop = () => null;
globalThis.document ??= { documentElement: { lang: 'ru', dataset: {} }, body: { dataset: {} }, readyState: 'loading', cookie: '',
  querySelector: noop, querySelectorAll: () => [], getElementById: noop, addEventListener: noop };
globalThis.localStorage ??= { getItem: noop, setItem: noop, removeItem: noop };
globalThis.location ??= { pathname: '/', search: '', hash: '', href: 'https://example.org/' };
const { buildLead } = await import('../assets/js/lead.js');

test('lead works without Telegram; honeypot "website" is sent; vk optional', () => {
  for (const c of [{ whatsapp: '+7 900 000-00-00' }, { max: 'ivan_max' }, { phone: '+7 900 000-00-00' }]) {
    const r = buildLead({ what: 'https://www.sephora.com/product/x', ...c });
    assert.ok(r.body, JSON.stringify(c));
    assert.equal(r.body.telegram, undefined);
    assert.equal(r.body.website, '');
    assert.equal(r.body.consent, true);
  }
  const bot = buildLead({ what: 'Nike Pegasus US 9', phone: '+7 900 000-00-00', website: 'spam.example', vk: 'vk.com/ivan' });
  assert.equal(bot.body.website, 'spam.example');
  assert.equal(bot.body.vk, 'vk.com/ivan');
  assert.ok(buildLead({ what: 'Nike Pegasus US 9', email: 'a@b.ru', vk: 'vk.com/ivan' }).errors, 'email/VK alone are not enough');
});
