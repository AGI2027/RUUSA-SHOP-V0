// Избранное (localStorage, префикс ruusa:v0:).
import { $, el, t, loadCatalog, onFx, favs, store, card, updateFavCount, pageUrl } from '../core.js';

export default async function () {
  const c = await loadCatalog();
  const grid = $('[data-grid]'); const count = $('[data-count]'); const clear = $('[data-clear]');
  function draw() {
    const set = favs(); const list = c.items.filter((i) => set.includes(i.slug));
    grid.replaceChildren(...list.map((it) => card(it)));
    count.textContent = list.length ? t('fav_count', { n: list.length }) : '';
    if (!list.length) grid.append(el('li', { class: 'callout' }, t('fav_empty'), ' ', el('a', { href: pageUrl('catalog/index.html') }, t('to_catalog'))));
    clear.hidden = !list.length;
  }
  clear.addEventListener('click', () => { store.set('favs', []); updateFavCount(); draw(); });
  grid.addEventListener('click', (e) => { if (e.target.closest('button[aria-pressed]')) setTimeout(draw, 0); });
  onFx(draw); draw();
}
