// Заказ по ссылке: проверка ссылки и цены, переход к оформлению; примеры заявок («Другое»).
import { $, el, t, loadCatalog, onFx, card, pageUrl } from '../core.js';
import { boundsErrors } from '../money.js';
import { cleanUrl, parseNum } from './calculator.js';

export default async function () {
  const c = await loadCatalog();
  const grid = $('[data-grid]');
  const ex = c.items.filter((i) => i.cat === 'other');
  const draw = () => grid.replaceChildren(...ex.map((it) => card(it)));
  onFx(draw); draw();
  const form = $('[data-request]'); const out = $('[data-request-out]');
  const setErr = (name, msg) => {
    const e = form.querySelector(`[data-err="${name}"]`); e.hidden = !msg; e.textContent = msg || '';
    form.elements[name].setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = cleanUrl(form.elements.url.value);
    const usd = parseNum(form.elements.usd.value);
    const urlErr = !form.elements.url.value.trim() ? t('url_required') : u.error ? t(u.error) : '';
    const usdErr = !usd || boundsErrors({ priceUsd: usd }).length ? t('err_usd_bounds') : '';
    setErr('url', urlErr); setErr('usd', usdErr);
    out.textContent = '';
    if (urlErr || usdErr) { form.querySelector(urlErr ? '#r-url' : '#r-usd').focus(); return; }
    out.textContent = t('req_clean', { url: u.url });
    location.href = pageUrl('preorder.html?' + new URLSearchParams({ cat: form.elements.cat.value, usd, url: u.url }));
  });
  void el;
}
