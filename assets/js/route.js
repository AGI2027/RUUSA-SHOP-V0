// RUUSA · автовыбор маршрута «курьер / посылка» и распознавание магазина по ссылке.
// Модель: BZ/40-LOGISTICS/UNIT-ECONOMICS-ROUTES.md (11.12.2026). Все параметры — в data/route-config.json,
// код только считает. Модуль без DOM и сети: одинаков для RUUSA и Beauty Vibe, покрыт тестами (tests/route.test.mjs).

export const LB_KG = 0.45359237;
export const VOLUMETRIC_DIV = 5000; // см³ → кг, как у СДЭК и форвардеров
export const ROUTE_CATS = ['general', 'electronics_li', 'power_bank', 'perfume', 'aerosol', 'alcohol', 'oversize', 'marked'];

const num = (v) => {
  if (v === null || v === undefined || v === '') return NaN;
  return Number(String(v).trim().replace(',', '.').replace(/\s+/g, ''));
};
const r2 = (x) => Math.round(x * 100) / 100;

/** Вес в килограммах: unit = 'kg' | 'lb'. Неверное значение → NaN. */
export function toKg(value, unit = 'kg') {
  const v = num(value);
  if (!Number.isFinite(v) || v <= 0) return NaN;
  return unit === 'lb' ? v * LB_KG : v;
}

/** Расчётный вес = max(физический, Д×Ш×В / 5000). Без габаритов — физический. */
export function chargeableWeight(kg, dims) {
  const w = Number(kg);
  if (!Array.isArray(dims) || dims.length !== 3) return w;
  const d = dims.map(num);
  if (!d.every((x) => Number.isFinite(x) && x > 0)) return w;
  return Math.max(w, (d[0] * d[1] * d[2]) / VOLUMETRIC_DIV);
}

const eurPerUsd = (cfg) => cfg.fx.usd_rub / cfg.fx.eur_rub; // $1 в евро (82,7717 / 90,0556)

/** Таможенные платежи посылки, $. mode '2026' | '2027'. */
export function parcelDutyUsd(priceUsd, w, mode, cfg) {
  const pEur = priceUsd * eurPerUsd(cfg);
  const toUsd = (eur) => eur / eurPerUsd(cfg);
  if (String(mode) === '2027') {
    const c = cfg.customs['2027'];
    if (pEur <= c.threshold_eur) return toUsd(c.vat * pEur);
    const duty = Math.max(c.duty_rate * pEur, c.min_eur_per_kg * w);
    return toUsd(duty + c.vat * (pEur + duty));
  }
  const c = cfg.customs['2026'];
  const eur = Math.max(c.rate * Math.max(0, pEur - c.threshold_eur), c.min_eur_per_kg_over * Math.max(0, w - c.weight_kg));
  return toUsd(eur);
}

export function parcelInsuranceUsd(priceUsd, cfg) {
  for (const [lim, fee] of cfg.parcel.insurance_tiers) if (priceUsd <= lim) return fee;
  return cfg.parcel.insurance_tiers[cfg.parcel.insurance_tiers.length - 1][1];
}

/** C_parcel = F(w) + ins_p(P) + duty_parcel(P, w, mode), $. */
export function parcelCostUsd(priceUsd, w, cfg, mode = cfg.mode) {
  const p = cfg.parcel;
  const freight = Math.max(p.min_usd, p.base_usd + p.per_kg_usd * w);
  return freight + parcelInsuranceUsd(priceUsd, cfg) + parcelDutyUsd(priceUsd, w, mode, cfg);
}

/** Ставка курьера, $/кг: 'slot' (доля билета), 'extra' (докупка места) или 'auto' (по свободному весу рейса). */
export function courierRate(w, cfg) {
  const c = cfg.courier;
  if (c.rate_mode === 'extra') return c.r_extra_usd_per_kg;
  if (c.rate_mode === 'auto') return w <= (Number(c.free_kg) || 0) ? c.r_slot_usd_per_kg : c.r_extra_usd_per_kg;
  return c.r_slot_usd_per_kg;
}

/** C_courier = r_c × w + ins_c × P + D_dom × w + duty_courier, $. */
export function courierCostUsd(priceUsd, w, cfg) {
  const c = cfg.courier;
  return courierRate(w, cfg) * w + c.insurance_pct * priceUsd + (Number(c.d_dom_usd_per_kg) || 0) * w + (Number(c.duty_courier_usd) || 0);
}

/**
 * Жёсткие ограничения категории (раздел 3 модели). Возвращает { courier, parcel } со значениями
 * 'yes' | 'no' | 'manual' и коды причин.
 * input: { cat, w, qty, wh, litersPerUnit, maxSideCm }
 */
export function routeLimits(input, cfg) {
  const cat = ROUTE_CATS.includes(input.cat) ? input.cat : 'general';
  const rule = (cfg.categories && cfg.categories[cat]) || { courier: 'yes', parcel: 'yes' };
  const c = cfg.courier; const p = cfg.parcel;
  const w = Number(input.w); const qty = Math.max(1, Math.floor(Number(input.qty) || 1));
  const wh = num(input.wh); const side = num(input.maxSideCm);
  let courier = rule.courier; let parcel = rule.parcel;
  const why = [];
  if (courier === 'limits') {
    courier = 'yes';
    if (cat === 'power_bank') {
      if (qty > c.power_bank_max_qty) { courier = 'no'; why.push('pb_qty'); }
      if (Number.isFinite(wh) && wh > c.power_bank_max_wh) { courier = 'no'; why.push('pb_wh'); }
    } else if (cat === 'electronics_li') {
      if (Number.isFinite(wh) && wh > c.li_ban_wh) { courier = 'no'; why.push('li_wh'); }
      else if (Number.isFinite(wh) && wh > c.li_max_wh) { courier = 'manual'; why.push('li_wh'); }
    } else if (cat === 'perfume' || cat === 'aerosol') {
      const l = Number.isFinite(num(input.litersPerUnit)) ? num(input.litersPerUnit) : c.perfume_default_l_per_unit;
      if (l > c.perfume_max_l_per_unit) { courier = 'no'; why.push('liquid_unit'); }
      if (l * qty > c.perfume_max_l_per_trip) { courier = 'no'; why.push('liquid_total'); }
    } else if (cat === 'oversize') {
      if (Number.isFinite(side) && side > c.max_side_cm) { courier = 'manual'; why.push('side'); }
    }
  }
  if (parcel === 'limits') {
    parcel = 'yes';
    if (cat === 'oversize' && Number.isFinite(side) && side > p.max_side_cm) { parcel = 'manual'; why.push('side'); }
  }
  // общие ограничения веса места
  if (courier === 'yes' && w > c.piece_max_kg) { courier = 'no'; why.push('piece_kg'); }
  if (parcel === 'yes' && Number.isFinite(p.max_kg) && w > p.max_kg) { parcel = 'no'; why.push('parcel_kg'); }
  return { courier, parcel, why, cat };
}

/**
 * Правило автовыбора (раздел 4 модели).
 * input: { priceUsd, weightKg, unit?, dims?, cat, qty?, wh?, litersPerUnit?, maxSideCm?, mode?, usdRub? }
 * → { route: 'courier' | 'parcel' | 'manager', reason, limits, courier: {allowed, usd, rub, days}, parcel: {...}, w }
 * reason: 'cheaper' | 'faster' (разница < tie_break_pct) | 'only' (второй маршрут закрыт ограничениями) | 'manual' | 'bad_input'
 */
export function chooseRoute(input, cfg) {
  const P = num(input.priceUsd);
  const kg = toKg(input.weightKg, input.unit || 'kg');
  if (!Number.isFinite(P) || P <= 0 || !Number.isFinite(kg)) return { route: 'manager', reason: 'bad_input' };
  const w = chargeableWeight(kg, input.dims);
  const mode = input.mode || cfg.mode || '2026';
  const fx = Number(input.usdRub) > 0 ? Number(input.usdRub) : cfg.fx.usd_rub;
  const lim = routeLimits({ ...input, w }, cfg);
  const rub = (usd) => { const step = cfg.round_rub || 10; return Math.round((usd * fx) / step) * step; };
  const daysC = cfg.courier.next_trip_days + cfg.courier.last_mile_days + (Number(cfg.courier.t_cdek_days) || 0);
  const [t1, t2] = cfg.parcel.transit_days;
  const daysP = cfg.parcel.warehouse_days + Math.round((t1 + t2) / 2);
  const cUsd = r2(courierCostUsd(P, w, cfg)); const pUsd = r2(parcelCostUsd(P, w, cfg, mode));
  const courier = { allowed: lim.courier === 'yes', status: lim.courier, usd: cUsd, rub: rub(cUsd), days: daysC };
  const parcel = { allowed: lim.parcel === 'yes', status: lim.parcel, usd: pUsd, rub: rub(pUsd), days: daysP };
  const base = { limits: lim, courier, parcel, w: r2(w), mode };
  if (!courier.allowed && !parcel.allowed) return { ...base, route: 'manager', reason: 'manual' };
  if (courier.allowed !== parcel.allowed) return { ...base, route: courier.allowed ? 'courier' : 'parcel', reason: 'only' };
  const diff = Math.abs(cUsd - pUsd) / Math.min(cUsd, pUsd);
  if (diff < cfg.tie_break_pct) return { ...base, route: daysC <= daysP ? 'courier' : 'parcel', reason: 'faster' };
  return { ...base, route: cUsd <= pUsd ? 'courier' : 'parcel', reason: 'cheaper' };
}

/** Хост ссылки без www./m./smile. и т. п. или '' для неверной ссылки. */
export function urlHost(raw) {
  try {
    const u = new URL(String(raw || '').trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return u.hostname.toLowerCase().replace(/^(www\d?|m|smile|shop|store|us|en)\./, '');
  } catch { return ''; }
}

/** Распознать магазин США по домену ссылки: → { key, name, cat, routeCat, weightKg, host } | null. */
export function detectStore(raw, cfg) {
  const host = urlHost(raw);
  if (!host) return null;
  for (const s of cfg.stores || []) {
    for (const d of s.domains) {
      if (host === d || host.endsWith('.' + d)) {
        return { key: s.key, name: s.name, cat: s.cat, routeCat: s.route_cat || 'general', weightKg: s.weight_kg, host };
      }
    }
  }
  return null;
}

/** Категория сайта → категория маршрута (по конфигу; по умолчанию general). */
export function routeCatFor(siteCat, cfg) {
  const m = cfg.site_categories || {};
  return ROUTE_CATS.includes(m[siteCat]) ? m[siteCat] : 'general';
}

/** Проверка конфига: список ошибок (пустой — конфиг пригоден). */
export function validateRouteConfig(cfg) {
  const e = [];
  const pos = (v, n) => { if (!(Number(v) > 0)) e.push(n); };
  if (!cfg || typeof cfg !== 'object') return ['config'];
  pos(cfg.fx && cfg.fx.usd_rub, 'fx.usd_rub'); pos(cfg.fx && cfg.fx.eur_rub, 'fx.eur_rub');
  const c = cfg.courier || {}; const p = cfg.parcel || {};
  for (const k of ['r_extra_usd_per_kg', 'r_slot_usd_per_kg', 'piece_max_kg', 'power_bank_max_qty', 'power_bank_max_wh', 'li_max_wh', 'li_ban_wh',
    'perfume_max_l_per_unit', 'perfume_max_l_per_trip', 'perfume_default_l_per_unit', 'max_side_cm', 'next_trip_days', 'last_mile_days']) pos(c[k], 'courier.' + k);
  if (!(c.insurance_pct >= 0 && c.insurance_pct < 1)) e.push('courier.insurance_pct');
  for (const k of ['base_usd', 'per_kg_usd', 'min_usd', 'max_side_cm', 'warehouse_days']) pos(p[k], 'parcel.' + k);
  if (!Array.isArray(p.insurance_tiers) || !p.insurance_tiers.length) e.push('parcel.insurance_tiers');
  if (!Array.isArray(p.transit_days) || p.transit_days.length !== 2) e.push('parcel.transit_days');
  if (!cfg.customs || !cfg.customs['2026'] || !cfg.customs['2027']) e.push('customs');
  if (!['2026', '2027'].includes(String(cfg.mode))) e.push('mode');
  if (!(cfg.tie_break_pct >= 0 && cfg.tie_break_pct < 1)) e.push('tie_break_pct');
  for (const k of ROUTE_CATS) {
    const r = cfg.categories && cfg.categories[k];
    if (!r || !['yes', 'no', 'manual', 'limits'].includes(r.courier) || !['yes', 'no', 'manual', 'limits'].includes(r.parcel)) e.push('categories.' + k);
  }
  for (const s of cfg.stores || []) if (!s.key || !s.name || !Array.isArray(s.domains) || !s.domains.length || !(s.weight_kg > 0)) e.push('stores.' + (s.key || '?'));
  return e;
}

/**
 * Параметры перехода «ссылка → калькулятор»: { url, cat?, kg? } или null для неверной ссылки.
 * Ссылка очищается от меток после «?» и «#» (приватность клиента), протокол — только https.
 */
export function linkCalcQuery(raw, cfg) {
  let u;
  try { u = new URL(String(raw || '').trim()); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const q = { url: 'https://' + u.host + u.pathname };
  const st = cfg ? detectStore(q.url, cfg) : null;
  if (st) { if (st.cat) q.cat = st.cat; q.kg = String(st.weightKg); }
  return q;
}
