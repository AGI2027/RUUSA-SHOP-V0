// RUUSA · точка входа. Общие функции всех страниц + модуль страницы по <body data-page>.
import { $, $$, VERSION, initFx, updateFavCount, renderCoreStatus, t } from './core.js';
import { initLead } from './lead.js';

document.documentElement.classList.add('js'); // дублирует early.js на случай, если он не загрузился
// Меню на узких экранах обслуживает early.js (делегирование клика, до загрузки модулей — без сдвига шапки).

// Переключатель языка сохраняет параметры и якорь текущей страницы.
for (const a of $$('[data-lang-switch]')) {
  a.addEventListener('click', () => {
    const u = new URL(a.href);
    u.search = location.search; u.hash = location.hash;
    a.href = u.href;
  });
}

updateFavCount();
initLead();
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
