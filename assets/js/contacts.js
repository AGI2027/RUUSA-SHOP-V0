// RUUSA · каналы связи клиента (общий модуль сайтов RUUSA и Beauty Vibe; без DOM — тестируется в node).
// Правило: нужен хотя бы один из Telegram, WhatsApp, MAX, телефон. Email и ВКонтакте — необязательные.
export const REQUIRED_CHANNELS = ['telegram', 'whatsapp', 'max', 'phone'];
export const OPTIONAL_CHANNELS = ['email', 'vk'];
export const CONTACT_FIELDS = [...REQUIRED_CHANNELS, ...OPTIONAL_CHANNELS];

/** Телефон России (+7) или США (+1) → «+7XXXXXXXXXX» / «+1XXXXXXXXXX», иначе null. */
export function normPhone(s) {
  const raw = String(s ?? '').trim();
  if (!raw || /[^\d\s+()\-.]/.test(raw)) return null;
  let d = raw.replace(/[^\d+]/g, '');
  if (d.indexOf('+') > 0) return null;
  const plus = d.startsWith('+');
  d = d.replace(/\+/g, '');
  if (/^8\d{10}$/.test(d) && !plus) d = '7' + d.slice(1);
  else if (/^9\d{9}$/.test(d) && !plus) d = '7' + d;
  if (/^7\d{10}$/.test(d)) return '+' + d;
  if (/^1[2-9]\d{9}$/.test(d)) return '+' + d;
  return null;
}

/** Telegram: @username (5–32 символа: буквы, цифры, _), ссылка t.me/… или номер телефона. */
export function normTelegram(s) {
  const raw = String(s ?? '').trim();
  if (!raw) return null;
  const x = raw.replace(/^(https?:\/\/)?(www\.)?(t|telegram)\.me\//i, '').replace(/^@/, '').replace(/\/$/, '');
  if (/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(x)) return '@' + x;
  return normPhone(raw);
}

/** WhatsApp — номер телефона. */
export const normWhatsapp = (s) => normPhone(s);

/** MAX: номер телефона или ник (3–64 символа: буквы, цифры, _ . -). */
export function normMax(s) {
  const raw = String(s ?? '').trim();
  if (!raw) return null;
  const p = normPhone(raw);
  if (p) return p;
  const x = raw.replace(/^@/, '');
  return /^[\p{L}\d_.-]{3,64}$/u.test(x) ? '@' + x : null;
}

export function normEmail(s) {
  const x = String(s ?? '').trim();
  return x.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x) ? x.toLowerCase() : null;
}

/** ВКонтакте (необязательно): ссылка vk.com/…, @ник или id123 → «vk.com/<ник>», иначе null. */
export function normVk(s) {
  const raw = String(s ?? '').trim();
  if (!raw) return null;
  const x = raw.replace(/^(https?:\/\/)?(m\.)?(vk\.com|vk\.ru)\//i, '').replace(/^@/, '').replace(/\/$/, '');
  return /^[A-Za-z0-9_.]{2,32}$/.test(x) ? 'vk.com/' + x.toLowerCase() : null;
}

const NORM = { telegram: normTelegram, whatsapp: normWhatsapp, max: normMax, phone: normPhone, email: normEmail, vk: normVk };

/**
 * Проверка группы «Как с вами связаться».
 * Возвращает { ok, contacts, errors } — errors: { field: 'format' } и errors.group = 'required', если не заполнен ни один
 * из Telegram / WhatsApp / MAX / телефон. Email и ВКонтакте проверяются только по формату (необязательные).
 */
export function validateContacts(v = {}) {
  const contacts = {}; const errors = {};
  for (const f of CONTACT_FIELDS) {
    const raw = String(v[f] ?? '').trim();
    if (!raw) continue;
    const n = NORM[f](raw);
    if (n) contacts[f] = n; else errors[f] = 'format';
  }
  const filled = REQUIRED_CHANNELS.some((f) => String(v[f] ?? '').trim());
  if (!filled) errors.group = 'required';
  return { ok: Object.keys(errors).length === 0, contacts, errors };
}

/** Совместимость со старыми полями API (contact_method + contact). */
export function legacyContact(c = {}) {
  if (c.telegram) return { contact_method: c.telegram.startsWith('@') ? 'telegram' : 'phone', contact: c.telegram };
  if (c.phone) return { contact_method: 'phone', contact: c.phone };
  if (c.whatsapp) return { contact_method: 'phone', contact: c.whatsapp };
  if (c.max) return c.max.startsWith('+') ? { contact_method: 'phone', contact: c.max } : { contact_method: 'telegram', contact: ('MAX ' + c.max).slice(0, 60) };
  return null;
}

/** Тексты ошибок группы контактов (RU / EN). */
export const CONTACT_ERR = {
  ru: {
    group: 'Укажите хотя бы один способ связи: Telegram, WhatsApp, MAX или телефон.',
    telegram: 'Telegram: @username (от 5 символов) или номер телефона.',
    whatsapp: 'WhatsApp: номер в формате +7 900 000-00-00 или +1 212 000-0000.',
    max: 'MAX: номер телефона или ник.',
    phone: 'Телефон в формате +7 900 000-00-00 или +1 212 000-0000.',
    email: 'Проверьте email — или оставьте поле пустым, оно необязательное.',
    vk: 'ВКонтакте: ссылка vk.com/… или ник — или оставьте поле пустым.',
  },
  en: {
    group: 'Add at least one way to reach you: Telegram, WhatsApp, MAX or phone.',
    telegram: 'Telegram: an @username (5+ characters) or a phone number.',
    whatsapp: 'WhatsApp: a number like +7 900 000-00-00 or +1 212 000-0000.',
    max: 'MAX: a phone number or a username.',
    phone: 'Phone like +7 900 000-00-00 or +1 212 000-0000.',
    email: 'Check the email, or leave it blank — it’s optional.',
    vk: 'VK: a vk.com/… link or a username, or leave it blank.',
  },
};
