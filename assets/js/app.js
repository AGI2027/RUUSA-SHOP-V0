// RUUSA · точка входа. Общие функции всех страниц + модуль страницы по <body data-page>.
import { $, $$, VERSION, initFx, updateFavCount, renderCoreStatus, t } from './core.js';

document.documentElement.classList.add('js');

// Меню на узких экранах (без JS меню просто раскрыто).
const btn = $('[data-menu-toggle]');
const nav = $('#site-nav');
if (btn && nav) {
  btn.hidden = false;
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('open', open);
  });
}

// Переключатель языка сохраняет параметры и якорь текущей страницы.
for (const a of $$('[data-lang-switch]')) {
  a.addEventListener('click', () => {
    const u = new URL(a.href);
    u.search = location.search; u.hash = location.hash;
    a.href = u.href;
  });
}

updateFavCount();
renderCoreStatus();
initFx();

const page = document.body.dataset.page;
const MODULES = ['home', 'catalog', 'product', 'calculator', 'preorder', 'track', 'flights', 'delivery', 'gifts',
  'favorites', 'compare', 'faq', 'request', 'parcel', 'legal'];
if (MODULES.includes(page)) {
  import('./pages/' + page + '.js?v=' + VERSION).then((m) => m.default()).catch((e) => {
    const box = $('[data-js-error]');
    if (box) { box.hidden = false; box.textContent = t('err_js'); }
    console.error(e);
  });
}
