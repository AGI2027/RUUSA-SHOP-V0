// Посылка: тарифы-услуги из каталога (категория parcel).
import { $, loadCatalog, onFx, card } from '../core.js';

export default async function () {
  const c = await loadCatalog();
  const grid = $('[data-grid]');
  const list = c.items.filter((i) => i.cat === 'parcel').sort((a, b) => a.weight_kg - b.weight_kg);
  const draw = () => grid.replaceChildren(...list.map((it) => card(it)));
  onFx(draw); draw();
}
