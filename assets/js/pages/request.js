// Заказ по ссылке: общая форма заявки (в what уходит ссылка/описание, цена $ и категория — отдельными полями).
// Ниже — примеры популярных заявок («Другое»).
import { $, loadCatalog, onFx, card } from '../core.js';

export default async function () {
  const c = await loadCatalog();
  const grid = $('[data-grid]');
  const ex = c.items.filter((i) => i.cat === 'other');
  const draw = () => grid.replaceChildren(...ex.map((it) => card(it)));
  onFx(draw); draw();
  const qp = new URLSearchParams(location.search);
  const form = $('[data-lead]');
  if (form && qp.get('url')) form.elements.what.value = qp.get('url') + (qp.get('usd') ? ' — $' + qp.get('usd') : '');
  if (form && qp.get('usd')) form.elements.price_usd.value = qp.get('usd');
}
