// Сертификаты RUUSA: выбор номинала и оформления, предпросмотр, заявка менеджеру.
import { $, el, t, field, loadCatalog, rub0, svgEl } from '../core.js';
import { prefillLead } from '../lead.js';

const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function giftCode() {
  const b = new Uint8Array(8); crypto.getRandomValues(b);
  const s = [...b].map((x) => A[x % A.length]).join('');
  return 'RUUSA-GIFT-' + s.slice(0, 4) + '-' + s.slice(4);
}

export default async function () {
  const c = await loadCatalog();
  const certs = c.items.filter((i) => i.sale_mode === 'certificate').sort((a, b) => a.price_rub_ref - b.price_rub_ref);
  const form = $('[data-gift]'); const denoms = $('[data-denoms]'); const btn = $('[data-gift-lead]');
  const prev = $('[data-gift-preview]');
  const pre = location.hash.slice(1);
  certs.forEach((it, i) => {
    const id = 'gd-' + it.slug;
    const inp = el('input', { type: 'radio', name: 'denom', id, value: it.slug, checked: pre ? pre === it.slug : i === 1 });
    denoms.append(el('p', { class: 'check' }, inp, el('label', { for: id }, rub0(it.price_rub_ref))));
  });
  const THEMES = { ny: ['#0E1B2C', '#F6F3EC'], bd: ['#C2401F', '#FFFFFF'], nt: ['#F6F3EC', '#0E1B2C'] };
  function draw(code) {
    const it = certs.find((x) => x.slug === (form.elements.denom.value || certs[0].slug)) || certs[0];
    const [bg, fg] = THEMES[form.elements.theme.value] || THEMES.nt;
    const svg = svgEl('svg', { viewBox: '0 0 320 190', class: 'gift-card', role: 'img', 'aria-label': t('g_alt', { n: rub0(it.price_rub_ref) }) },
      svgEl('rect', { width: 320, height: 190, rx: 14, fill: bg, stroke: '#0E1B2C', 'stroke-width': 2 }),
      svgEl('text', { x: 20, y: 40, 'font-size': 22, 'font-weight': 700, fill: fg, 'font-family': 'system-ui, sans-serif' }, 'RUUSA'),
      svgEl('text', { x: 20, y: 64, 'font-size': 12, fill: fg, 'font-family': 'system-ui, sans-serif' }, t('g_card_sub')),
      svgEl('text', { x: 20, y: 112, 'font-size': 30, 'font-weight': 700, fill: fg, 'font-family': 'system-ui, sans-serif' }, rub0(it.price_rub_ref)),
      svgEl('text', { x: 20, y: 150, 'font-size': 13, fill: fg, 'font-family': 'ui-monospace, monospace' }, code || 'RUUSA-GIFT-XXXX-XXXX'),
      svgEl('text', { x: 20, y: 176, 'font-size': 11, fill: fg, 'font-family': 'system-ui, sans-serif' }, t('g_sample')));
    prev.replaceChildren(svg, el('p', { class: 'small' }, field(it, 'desc')));
    return it;
  }
  const fill = (scroll) => {
    const it = certs.find((x) => x.slug === form.elements.denom.value) || certs[0];
    prefillLead({ what: t('g_lead_what', { n: rub0(it.price_rub_ref), theme: t('th_' + form.elements.theme.value) }),
      category: 'gift-cards', product_slug: it.slug, source: 'site_gifts', scroll });
  };
  form.addEventListener('change', () => { draw(); fill(false); });
  form.addEventListener('submit', (e) => { e.preventDefault(); fill(true); });
  btn.addEventListener('click', (e) => { e.preventDefault(); fill(true); });
  draw(); fill(false);
}
