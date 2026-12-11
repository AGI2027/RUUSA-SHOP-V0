// RUUSA · общие мелочи витрин (RUUSA и Beauty Vibe, одинаковый файл): «Поделиться», блок каналов связи.
import { channelButtons } from './chat.js';

const EN = document.documentElement.lang.toLowerCase().startsWith('en');

/** [data-share] — системное меню «Поделиться» или копирование ссылки. data-share-title — заголовок. */
export function initShare(root = document) {
  for (const b of root.querySelectorAll('[data-share]')) {
    if (b.dataset.shareReady) continue;
    b.dataset.shareReady = '1';
    const label = b.textContent;
    b.addEventListener('click', async () => {
      const url = b.getAttribute('data-share-url') || location.href.split('#')[0];
      const title = b.getAttribute('data-share-title') || document.title;
      try {
        if (navigator.share) { await navigator.share({ title, url }); return; }
        await navigator.clipboard.writeText(url);
        b.textContent = EN ? 'Link copied' : 'Ссылка скопирована';
      } catch (e) {
        if (e && e.name === 'AbortError') return;
        b.textContent = url;
      }
      setTimeout(() => { b.textContent = label; }, 2500);
    });
  }
}

/** [data-channels] — кнопки запасных каналов (Telegram, VK, OK — если заданы в config.js; MAX — «скоро») и чат с Русланом. */
export function initChannels(root = document) {
  for (const box of root.querySelectorAll('[data-channels]')) {
    const chat = document.createElement('button');
    chat.type = 'button'; chat.className = 'rc-ch rc-ch-chat'; chat.setAttribute('data-chat-open', '');
    chat.textContent = EN ? 'Chat with Ruslan' : 'Чат с Русланом';
    const row = channelButtons(box.getAttribute('data-channels') || '');
    row.prepend(chat);
    box.replaceChildren(row);
  }
}
