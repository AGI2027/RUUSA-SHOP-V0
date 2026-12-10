// Каталог: хаб (все товары, фильтр по категории, состояние в #hash) и страницы категорий.
import { $, el, t, field, loadCatalog, onFx, fxState, itemPrice, card, compareList, pageUrl, append } from '../core.js';

export function renderCompareBar(list = compareList()) {
  const bar = $('[data-compare-bar]');
  if (!bar) return;
  bar.hidden = list.length === 0;
  bar.replaceChildren();
  if (list.length) append(bar, [t('compare_bar', { n: list.length }), ' ', el('a', { href: pageUrl('compare.html') }, t('compare_go'))]);
}

export default async function () {
  const grid = $('[data-grid]');
  const form = $('[data-filters]');
  const count = $('[data-count]');
  const cat = document.body.dataset.cat || '';
  const c = await loadCatalog();
  const base = cat ? c.items.filter((i) => i.cat === cat) : c.items;
  const isHub = !cat;

  if (!form) { // категория без фильтров (сертификаты)
    const draw = () => grid.replaceChildren(...base.map((it) => card(it)));
    onFxChange(draw);
    return;
  }

  // состояние из #hash на хабе: #cat=perfume&q=…&sort=…
  if (isHub && location.hash.length > 1) {
    const p = new URLSearchParams(location.hash.slice(1));
    for (const [k, v] of p) {
      const f = form.elements[k];
      if (!f) continue;
      if (f.type === 'checkbox') f.checked = v === '1'; else f.value = v;
    }
  }

  function state() {
    const f = form.elements;
    return { q: f.q.value.trim().toLowerCase(), cat: f.cat ? f.cat.value : '', min: Number(f.min.value) || 0,
      max: Number(f.max.value) || 0, sort: f.sort.value, golden: f.golden.checked, dry: f.dry.checked, fits: f.fits.checked };
  }
  const priceOf = (it) => {
    if (it.sale_mode === 'certificate') return it.price_rub_ref;
    const q = itemPrice(it); return q ? Number(q.goodsK) / 100 : it.price_rub_ref;
  };

  function draw() {
    const s = state();
    let list = base.filter((it) => {
      if (s.cat && it.cat !== s.cat) return false;
      if (s.golden && !it.golden_zone) return false;
      if (s.dry && it.liquid_ml > 0) return false;
      if (s.fits && it.not_in_trunk) return false;
      const p = priceOf(it);
      if (s.min && !(p >= s.min)) return false;
      if (s.max && !(p <= s.max)) return false;
      if (s.q) {
        const hay = [it.brand, field(it, 'title'), field(it, 'desc'), it.title_ru, it.title_en].join(' ').toLowerCase();
        if (!s.q.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    const by = {
      trunk: (a, b) => (b.trunk_score ?? -1) - (a.trunk_score ?? -1) || a.slug.localeCompare(b.slug),
      'price-asc': (a, b) => priceOf(a) - priceOf(b),
      'price-desc': (a, b) => priceOf(b) - priceOf(a),
      weight: (a, b) => a.weight_kg - b.weight_kg,
    };
    list = list.sort(by[s.sort] || by.trunk);
    grid.replaceChildren(...list.map((it) => card(it, { onCompare: renderCompareBar })));
    if (!list.length) grid.append(el('li', { class: 'callout' }, t('empty_filters')));
    count.textContent = t('found', { n: list.length, total: base.length });
    if (isHub) {
      const p = new URLSearchParams();
      for (const [k, v] of Object.entries(s)) if (v && !(k === 'sort' && v === 'trunk')) p.set(k, v === true ? '1' : v);
      const h = p.toString();
      history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
    }
  }
  let timer;
  form.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(draw, 250); });
  form.addEventListener('change', draw);
  form.addEventListener('submit', (e) => { e.preventDefault(); draw(); });
  form.addEventListener('reset', () => setTimeout(draw, 0));
  onFxChange(draw);
  renderCompareBar();
}

// Перерисовка сетки только при смене курса (а не на каждое обновление статуса курса) и один раз при старте:
// раньше сетка из ~120 карточек строилась 2–3 раза подряд (TBT на мобильных).
function onFxChange(draw) {
  let last;
  onFx((s) => { if (s.usd_rub !== last) { last = s.usd_rub; draw(); } });
  if (last === undefined) { last = fxState.usd_rub; draw(); }
}
