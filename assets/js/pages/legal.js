// Правовая страница статична; модуль раскрывает сноску из #fnN, если она в <details>.
export default function () {
  const id = location.hash.slice(1);
  if (!id) return;
  const n = document.getElementById(id);
  if (n && n.tagName === 'DETAILS') n.open = true;
}
