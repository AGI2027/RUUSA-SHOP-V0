// RUUSA · ранний (блокирующий, крошечный) скрипт: класс .js до первой отрисовки и меню на узких экранах.
// Нужен, чтобы шапка не «прыгала» после загрузки модуля (CLS). Без JS меню просто раскрыто.
document.documentElement.classList.add('js');
document.addEventListener('click', (e) => {
  const btn = e.target instanceof Element ? e.target.closest('[data-menu-toggle]') : null;
  if (!btn) return;
  const nav = document.getElementById(btn.getAttribute('aria-controls') || 'site-nav');
  const open = btn.getAttribute('aria-expanded') !== 'true';
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (nav) nav.classList.toggle('open', open);
});
document.addEventListener('DOMContentLoaded', () => {
  for (const b of document.querySelectorAll('[data-menu-toggle]')) b.hidden = false;
});
