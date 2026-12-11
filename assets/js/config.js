// RUUSA · единственное место с адресами бэкенда и внешних каналов (демо-версия).
// Хост сервиса меняется только здесь: SERVICE_ORIGIN. Сборка (scripts/build.mjs) берёт его же для CSP connect-src.
export const SERVICE_ORIGIN = 'https://ru-usa.pplx.app';
export const SERVICE = SERVICE_ORIGIN + '/port/8000';
/** Публичный API: fx, products, quote, preorders, track, flights/next, delivery/estimate, ruslan/*. */
export const PUBLIC_API = SERVICE + '/api/public';
/** Бот-хаб (смонтирован под /hub): заявки L-…, трекинг, расчёт. */
export const HUB_API = SERVICE + '/hub/api/app';
export const LEADS_API = HUB_API + '/leads';
/** Руслан — ИИ-менеджер: start / message / history / contacts. */
export const RUSLAN_API = PUBLIC_API + '/ruslan';
/** Канал виджета чата для этого сайта. */
export const CHAT_CHANNEL = 'site_ruusa';
/** Таймаут запросов, мс. При недоступности бэкенда сайт показывает понятное сообщение и запасные каналы. */
export const TIMEOUT_MS = 12000;
/** Интервал опроса истории чата (ответы живого менеджера), мс. */
export const POLL_MS = 4500;

// Дополнительные каналы связи. Пустое значение — кнопка скрыта (адреса сообществ VK/OK задаёт владелец).
export const LINKS = {
  telegram: 'https://t.me/ruusa_bot',
  channel: 'https://t.me/ruusashop', // канал RUUSA в Telegram
  vk: '',
  ok: '',
  max: '', // MAX — «скоро»: пока пусто, показывается пометка без ссылки
};
