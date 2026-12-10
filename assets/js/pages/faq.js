// FAQ: фильтр по тексту вопросов/ответов.
import { $, $$, t } from '../core.js';

export default function () {
  const input = $('#faq-q'); const count = $('[data-faq-count]');
  const items = $$('details.faq'); const groups = $$('.faq-group');
  $('[data-faq-filter]').addEventListener('submit', (e) => e.preventDefault());
  function apply() {
    const q = input.value.trim().toLowerCase();
    let n = 0;
    for (const d of items) {
      const hit = !q || d.textContent.toLowerCase().includes(q);
      d.hidden = !hit; if (hit) n++;
      if (q && hit) d.open = true;
    }
    for (const g of groups) g.hidden = !g.querySelector('details.faq:not([hidden])');
    count.textContent = t('faq_count', { n, total: items.length });
  }
  input.addEventListener('input', apply);
  if (location.hash.length > 1) { const d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') d.open = true; }
  apply();
}
