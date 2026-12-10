// RUUSA · расчёт цены (зеркало ruusa_core/pricing.py): half-up до копейки, три шага.
// cost = round(usd × fx, 2); goods = round(cost × (1 + m), 2); prepay = round(goods × 0.5, 2).
// Все суммы — целые копейки (BigInt внутри), без плавающей точки.

export const PRICE_USD_MIN = 90;
export const PRICE_USD_MAX = 10000;
export const MAX_WEIGHT_KG = 10;
export const MAX_DIMS_CM = [75, 45, 25];
export const GOLDEN_MAX_KG = 2;
export const GOLDEN_MAX_DIMS = [30, 20, 10];
export const VOLUMETRIC_DIVISOR = 5000;
export const PREPAY_SHARE_PCT = 50;

/** Десятичная строка/число → BigInt в единицах 10^-scale. Принимает «199,99» и «199.99». */
export function toScaled(value, scale) {
  let s = String(value).trim().replace(',', '.').replace(/\s+/g, '');
  if (!/^\d+(\.\d+)?$/.test(s)) throw new RangeError('not a positive decimal: ' + value);
  let [i, f = ''] = s.split('.');
  if (f.length > scale) {
    // округление half-up лишних знаков
    const keep = f.slice(0, scale);
    const next = Number(f[scale]);
    let n = BigInt(i + keep.padEnd(scale, '0'));
    if (next >= 5) n += 1n;
    return n;
  }
  return BigInt(i + f.padEnd(scale, '0'));
}

/** Деление неотрицательных BigInt с округлением half-up. */
export function divHalfUp(num, den) {
  if (num < 0n || den <= 0n) throw new RangeError('divHalfUp expects num>=0, den>0');
  return (num * 2n + den) / (2n * den);
}

/**
 * Расчёт по формулам MASTER-CONTEXT 3.3.
 * @param {string|number} priceUsd  цена в магазине США, $
 * @param {string|number} fxUsdRub  курс ЦБ, ₽ за $ (до 4 знаков)
 * @param {number} markupPct        наценка, % (50–100)
 * @returns {{usdInRubK: bigint, goodsK: bigint, serviceK: bigint, prepayK: bigint, balanceK: bigint}}
 */
export function quote(priceUsd, fxUsdRub, markupPct) {
  const cents = toScaled(priceUsd, 2);        // 10^-2 $
  const fx4 = toScaled(fxUsdRub, 4);          // 10^-4 ₽/$
  const m = toScaled(markupPct, 2);           // 10^-2 %
  const usdInRubK = divHalfUp(cents * fx4, 10000n);           // копейки
  const goodsK = divHalfUp(usdInRubK * (10000n + m), 10000n); // (100% + m%) / 100%
  const prepayK = divHalfUp(goodsK * BigInt(PREPAY_SHARE_PCT), 100n);
  return { usdInRubK, goodsK, serviceK: goodsK - usdInRubK, prepayK, balanceK: goodsK - prepayK };
}

/** Копейки (BigInt) → строка «28978.64». */
export function kToFixed(k) {
  const neg = k < 0n; if (neg) k = -k;
  const r = (k / 100n).toString();
  const c = (k % 100n).toString().padStart(2, '0');
  return (neg ? '-' : '') + r + '.' + c;
}

export function kToNumber(k) { return Number(k) / 100; }

/** Объёмный вес СДЭК, кг (3 знака), и расчётный вес = max(физический, объёмный). */
export function volumetricKg(dims) {
  const [l, w, h] = dims.map(Number);
  return Math.round((l * w * h / VOLUMETRIC_DIVISOR) * 1000) / 1000;
}
export function chargeableKg(weightKg, dims) {
  return Math.max(Number(weightKg), volumetricKg(dims));
}

/** Проверка границ позиции (зеркало check_item_bounds). Возвращает список кодов нарушений. */
export function boundsErrors({ priceUsd, weightKg, dims }) {
  const errs = [];
  if (priceUsd != null) {
    const p = Number(String(priceUsd).replace(',', '.'));
    if (!(p >= PRICE_USD_MIN && p <= PRICE_USD_MAX)) errs.push('price');
  }
  if (weightKg != null) {
    const w = Number(weightKg);
    if (!(w > 0 && w <= MAX_WEIGHT_KG)) errs.push('weight');
  }
  if (dims) {
    const d = dims.map(Number);
    if (d.some((x) => !(x > 0))) errs.push('dims');
    else {
      const s = [...d].sort((a, b) => b - a);
      if (s.some((x, i) => x > MAX_DIMS_CM[i])) errs.push('dims');
    }
  }
  return errs;
}

export function isGolden(weightKg, dims) {
  if (!(Number(weightKg) <= GOLDEN_MAX_KG)) return false;
  const s = dims.map(Number).sort((a, b) => b - a);
  return s.every((x, i) => x <= GOLDEN_MAX_DIMS[i]);
}

/** ДЕМО-ориентиры доставки по РФ (зеркало ruusa_core/delivery.py, НЕ тарифы СДЭК). */
export const DEMO_BANDS = [1, 3, 5, 10, 17];
export const DEMO_PVZ_RUB = {
  moscow: [390, 490, 590, 790, 1090],
  central: [490, 690, 890, 1290, 1790],
  ural_siberia: [690, 990, 1290, 1890, 2690],
  far_east: [890, 1390, 1890, 2790, 3890],
};
export const COURIER_EXTRA_RUB = 250;
export function demoDelivery(weightKg, dims, zone) {
  const vol = volumetricKg(dims);
  const ch = chargeableKg(weightKg, dims);
  const billed = Math.ceil(ch);
  const i = DEMO_BANDS.findIndex((b) => ch <= b);
  const table = DEMO_PVZ_RUB[zone];
  if (i < 0 || !table) return { vol, ch, billed, pvz: null, courier: null };
  return { vol, ch, billed, pvz: table[i], courier: table[i] + COURIER_EXTRA_RUB };
}
