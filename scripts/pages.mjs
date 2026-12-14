// RUUSA-SHOP-V0 · содержимое страниц (RU / en-US). Шаблоны — строки; все данные экранируются через L.esc.
// Динамика (каталог, расчёт, заявка, трекинг) добавляется JS-модулями assets/js/pages/*.js и assets/js/lead.js.
// Правила текстов (PROMPT Z): только выгоды, утвердительные формулировки; условия — «Все подробности уточняйте у менеджера»;
// юридические формулировки — только на legal.html («Информация для клиентов»).

const CAT_INFO = {
  perfume: {
    h1: ['Парфюмерия из США', 'Fragrance from the US'],
    lead: ['Нишевые ароматы и американские объёмы — привозим флаконы в багаже курьера, бережно упакованными.', 'Niche scents and US-only sizes, hand-carried in our courier’s baggage and carefully packed.'],
    perks: [['Оригинальные ароматы из магазинов США', 'Original fragrances from US stores'],
      ['Защитный кейс для каждого флакона', 'A protective case for every bottle'],
      ['Менеджер подскажет удобный объём для перевозки', 'Your manager will suggest the best size to carry']],
  },
  cosmetics: {
    h1: ['Косметика из США', 'Cosmetics from the US'],
    lead: ['Культовые американские бренды, наборы, мини-форматы и редкие оттенки.', 'Cult US brands, sets, minis and hard-to-find shades.'],
    perks: [['Наборы и лимитированные коллекции', 'Sets and limited collections'],
      ['Оттенки и форматы по вашему выбору', 'Shades and sizes of your choice'],
      ['Проверка заказа в Москве перед отправкой', 'Order check in Moscow before dispatch']],
  },
  vitamins: {
    h1: ['Витамины и БАДы', 'Vitamins & Supplements'],
    lead: ['Популярные американские бренды в компактных упаковках — удобно для перевозки в чемодане.', 'Popular US brands in compact packs that travel well in a suitcase.'],
    perks: [['Проверенные бренды из США', 'Trusted US brands'],
      ['Выгодные наборы из нескольких банок', 'Value sets of several bottles'],
      ['Менеджер подберёт удобный формат упаковки', 'Your manager will pick a convenient pack size']],
  },
  apparel: {
    h1: ['Одежда и обувь', 'Apparel & Footwear'],
    lead: ['Лимитированные релизы, любимые американские бренды и лёгкие вещи для чемодана.', 'Limited releases, favorite US brands and light items that suit a suitcase.'],
    perks: [['Американские размеры — менеджер поможет сверить таблицу', 'US sizes — your manager will help check the size chart'],
      ['По вашей просьбе — компактная мягкая упаковка вместо коробки', 'On request: compact soft packaging instead of the box'],
      ['Свежие релизы и коллаборации', 'Fresh drops and collaborations']],
  },
  watches: {
    h1: ['Часы и аксессуары', 'Watches & Accessories'],
    lead: ['Компактные вещи с высокой ценностью — идеально подходят для перевозки в чемодане.', 'Compact, high-value items that are perfect for carrying in a suitcase.'],
    perks: [['Покупка в официальных магазинах США', 'Bought from official US stores'],
      ['Документы магазина вместе с товаром', 'Store documents come with the item'],
      ['Аккуратная упаковка и фото перед отправкой', 'Careful packing and photos before dispatch']],
  },
  jewelry: {
    h1: ['Ювелирные изделия', 'Jewelry'],
    lead: ['Подарки и дизайнерское серебро — лёгкие и компактные, почти всё в «золотой зоне».', 'Gifts and designer silver: light and compact, nearly all in the “golden zone”.'],
    perks: [['Дизайнерские бренды из США', 'Designer brands from the US'],
      ['Подарочная упаковка по вашей просьбе', 'Gift wrapping on request'],
      ['Документы магазина вместе с изделием', 'Store documents come with the piece']],
  },
  gadgets: {
    h1: ['Смартфоны и гаджеты', 'Phones & Gadgets'],
    lead: ['Носимые устройства, аудио и аксессуары из американских магазинов.', 'Wearables, audio and accessories from US stores.'],
    perks: [['Новинки американского рынка', 'The latest from the US market'],
      ['Устройства со встроенным аккумулятором летят в багаже', 'Devices with built-in batteries travel in checked baggage'],
      ['Менеджер проверит модель и комплектацию до покупки', 'Your manager checks the model and bundle before buying']],
  },
  'gift-cards': {
    h1: ['Подарочные сертификаты и карты', 'Gift certificates and cards'],
    lead: ['Сертификаты RUUSA на любой товар из США, а также подарочные карты Apple и магазинов США: Amazon, Nike, Sephora и других.', 'RUUSA certificates for any US item, plus Apple and US store gift cards: Amazon, Nike, Sephora and more.'],
    perks: [['Сертификаты RUUSA — от 5 000 до 100 000 ₽, три варианта оформления', 'RUUSA certificates from RUB 5,000 to RUB 100,000 in three designs'],
      ['Apple Gift Card*¹ — номиналы $100 и $200', 'Apple Gift Card*¹ in $100 and $200 amounts'],
      ['Карты магазинов США*² — Amazon, Nike, Sephora, Ulta Beauty, Steam, PlayStation, Xbox, Google Play', 'US store cards*² — Amazon, Nike, Sephora, Ulta Beauty, Steam, PlayStation, Xbox, Google Play']],
    fn: ['*¹ см. п. 11.3 · *² см. п. 11.4', '*¹ see section 11.3 · *² see section 11.4'],
  },
  other: {
    h1: ['Другое — по вашей ссылке', 'Anything else — send a link'],
    lead: ['Пришлите ссылку на товар в магазине США — менеджер рассчитает цену в рублях. Ниже — примеры популярных заявок.', 'Send a link to any US store item and a manager will price it in rubles. Below are popular request examples.'],
    perks: [['Любые магазины США: Amazon, Target, Best Buy и другие', 'Any US store: Amazon, Target, Best Buy and more'],
      ['Удобный формат: от $90 до $10 000 и до 10 кг', 'Best fit: $90 to $10,000 and up to 10 kg'],
      ['Менеджер проверит ссылку и рассчитает точно', 'Your manager checks the link and gives an exact quote']],
  },
  parcel: {
    h1: ['Посылка из США и в США', 'Parcels between the US and Russia'],
    lead: ['Передадим личные вещи и документы в чемодане курьера между США и Москвой.', 'We hand-carry personal items and documents in the courier’s suitcase between the US and Moscow.'],
    perks: [['Конверты, папки, подарки и личные вещи', 'Envelopes, folders, gifts and personal items'],
      ['Менеджер примет посылку лично и поможет с упаковкой', 'A manager receives the parcel in person and helps with packing'],
      ['Фиксированная плата за вес и место', 'A flat fee by weight and space']],
  },
};
export const CATS = Object.keys(CAT_INFO);

function filterBar(L, { withCat }) {
  const { T } = L;
  const cats = withCat ? `<div class="f-field"><label for="f-cat">${T('Категория', 'Category')}</label>
<select id="f-cat" name="cat"><option value="">${T('Все категории', 'All categories')}</option>${L.catalog.categories.map((c) => `<option value="${c.slug}">${L.esc(L.lang === 'en' ? c.title_en : c.title_ru)}</option>`).join('')}</select></div>` : '';
  return `<form class="filters" data-filters aria-label="${T('Поиск и фильтры', 'Search and filters')}">
<div class="f-field f-q"><label for="f-q">${T('Поиск', 'Search')}</label><input id="f-q" name="q" type="search" autocomplete="off" placeholder="${T('бренд или товар', 'brand or item')}"></div>
${cats}
<div class="f-field"><label for="f-min">${T('Цена от, ₽', 'Price from, RUB')}</label><input id="f-min" name="min" type="number" min="0" step="1000" inputmode="numeric"></div>
<div class="f-field"><label for="f-max">${T('Цена до, ₽', 'Price to, RUB')}</label><input id="f-max" name="max" type="number" min="0" step="1000" inputmode="numeric"></div>
<div class="f-field"><label for="f-sort">${T('Сортировка', 'Sort by')}</label><select id="f-sort" name="sort">
<option value="trunk">${T('Индекс чемодана', 'Suitcase index')}</option>
<option value="price-asc">${T('Цена: по возрастанию', 'Price: low to high')}</option>
<option value="price-desc">${T('Цена: по убыванию', 'Price: high to low')}</option>
<option value="weight">${T('Вес: сначала лёгкие', 'Weight: lightest first')}</option>
</select></div>
<div class="f-checks">
<span class="check"><input id="f-golden" name="golden" type="checkbox"><label for="f-golden">${T('Только «золотая зона»', '“Golden zone” only')}</label></span>
<span class="check"><input id="f-dry" name="dry" type="checkbox"><label for="f-dry">${T('Только сухие товары', 'Dry items only')}</label></span>
</div>
<button class="btn btn-ghost" type="reset">${T('Сбросить', 'Reset')}</button>
</form>
<p class="small muted">${T('Индекс чемодана (0–100) показывает, сколько ценности позиция везёт на килограмм и литр багажа с поправкой на спрос. Чем выше, тем лучше позиция подходит для чемодана.', 'Suitcase index (0–100) shows how much value an item carries per kilogram and liter of baggage, adjusted for demand. Higher means a better fit for the suitcase.')}</p>
<p class="results-count" data-count role="status" aria-live="polite"></p>
<p class="compare-bar" data-compare-bar hidden></p>`;
}

function noscriptList(L, items) {
  const { T, esc } = L;
  return `<noscript><p>${T('Список товаров с ориентиром цены:', 'Item list with estimated prices:')}</p><ul class="plain-list">${items.map((it) => {
    const t = esc(L.lang === 'en' ? it.title_en : it.title_ru);
    const price = it.price_rub_ref != null ? ' — ' + T('от ', 'from ') + Math.round(it.price_rub_ref).toLocaleString(L.lang === 'en' ? 'en-US' : 'ru-RU') + ' ₽' : '';
    const href = it.sale_mode === 'certificate' ? L.href('gift-cards.html') : L.href(itemPath(it));
    return `<li><a href="${href}">${esc(it.brand)} · ${t}</a>${price}</li>`;
  }).join('')}</ul></noscript>`;
}

const perksHtml = (L, list) => `<ul class="perks">${list.map((p) => `<li>${L.esc(L.T(p[0], p[1]))}</li>`).join('')}</ul>`;

function catPage(slug) {
  const info = CAT_INFO[slug];
  const key = 'cat_' + slug.replace(/-/g, '_');
  return {
    path: `catalog/${slug}/index.html`, page: 'catalog', nav: 'catalog', cat: slug,
    crumbs: [['Каталог', 'Catalog', 'catalog/index.html'], [info.h1[0], info.h1[1], `catalog/${slug}/index.html`]],
    title: info.h1, desc: [`${info.h1[0]} под ваш заказ: ${info.lead[0]}`, `${info.h1[1]} bought for your order: ${info.lead[1]}`],
    body: (L) => {
      const { T, esc } = L;
      const c = L.cat(slug);
      const items = L.items(slug);
      const markup = c.markup_min === c.markup_max ? `${c.markup_min}%` : `${c.markup_min}–${c.markup_max}%`;
      const extra = slug === 'parcel'
        ? `<p><a class="btn" href="${L.href('parcel.html')}">${T('Подробнее об услуге «Посылка»', 'More about the parcel service')}</a></p>`
        : slug === 'gift-cards'
          ? `<p><a class="btn" href="${L.href('gift-cards.html')}">${T('Выбрать сертификат', 'Choose a certificate')}</a></p>`
          : '';
      return `<nav class="crumbs" aria-label="${T('Навигация', 'Breadcrumbs')}"><a href="${L.href('index.html')}">${T('Главная', 'Home')}</a> / <a href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a> / <span aria-current="page">${esc(L.lang === 'en' ? c.title_en : c.title_ru)}</span></nav>
<h1>${esc(T(info.h1[0], info.h1[1]))}</h1>
<p class="lead">${esc(T(info.lead[0], info.lead[1]))}</p>
<section class="know" aria-labelledby="know-h"><h2 id="know-h">${T('Что вы получаете', 'What you get')}</h2>
${perksHtml(L, [...info.perks, ...(slug !== 'gift-cards' ? [[`Работа RUUSA в этой категории: ${markup} к цене магазина США — выкуп, рейс, проверка и упаковка`, `RUUSA service in this category: ${markup} on top of the US store price — purchase, flight, check and packing`]] : [])])}
${L.askManager('site_' + key)}
</section>
${extra}
${slug === 'gift-cards' ? '' : filterBar(L, { withCat: false })}
<ul class="grid" data-grid aria-label="${T('Товары', 'Items')}"></ul>
${noscriptList(L, items)}${info.fn ? `\n<p class="small muted cat-fn">${esc(T(info.fn[0], info.fn[1]))}</p>` : ''}`;
    },
  };
}

// ------------------------------------------------------------------ pages
export function PAGES(catalog) {
  return [
    {
      path: 'index.html', page: 'home', title: ['Товары из США под ваш заказ', 'US goods bought for your order'],
      desc: ['RUUSA выкупает оригинальные товары в США под ваш заказ, привозит в Россию и передаёт через СДЭК или Авито Доставку. Оставьте заявку или напишите в Telegram.',
        'RUUSA buys original US goods for your order, brings them to Russia and hands them over via CDEK or Avito Delivery. Send a request or message us on Telegram.'],
      body: (L) => {
        const { T, esc } = L;
        const top = ['perfume', 'cosmetics', 'watches', 'gadgets', 'jewelry'];
        return `<section class="hero" aria-labelledby="h1">
<div class="hero-text">
<p class="eyebrow">${T('США → Россия · личная доставка в чемодане', 'US → Russia · hand-carried in our suitcase')}</p>
<h1 id="h1">${T('Оригинальные товары из США — под ваш заказ', 'Original US goods, bought for your order')}</h1>
<p class="lead">${T('Выкупаем товар в американском магазине, привозим в Москву и передаём вам через СДЭК или Авито Доставку. Менеджер рассчитает стоимость и проведёт заказ от ссылки до получения.', 'We buy the item from a US store, bring it to Moscow and hand it over via CDEK or Avito Delivery. A manager prices it and guides your order from link to delivery.')}</p>
<p class="cta-row"><a class="btn btn-primary" href="#lead" data-lead-open>${T('Оставить заявку', 'Send a request')}</a> ${L.tgBtn('site_home')}</p>
<p class="small hero-terms">${T('Оплата в два этапа: 50% при заказе, 50% при получении.', 'Pay in two steps: 50% when you order, 50% on delivery.')}</p>
</div>
<div class="hero-art" aria-hidden="true">${heroSvg()}</div>
</section>
<section class="flight-strip" aria-labelledby="fs-h" data-next-flight>
<h2 id="fs-h" class="visually-hidden">${T('Ближайший рейс', 'Next flight')}</h2>
<p data-flight-text>${T('Рейсы 2–4 раза в месяц', 'Flights 2–4 times a month')}</p>
<p><a href="${L.href('flights.html')}">${T('Все рейсы и загрузка чемодана', 'All flights and suitcase load')}</a></p>
</section>
<section aria-labelledby="steps-h"><h2 id="steps-h">${T('Как это работает — 6 шагов', 'How it works in 6 steps')}</h2>
<ol class="steps">
<li><strong>${T('Ссылка или товар', 'A link or a catalog item')}</strong><span>${T('Выберите в каталоге или пришлите ссылку на магазин США.', 'Pick from the catalog or send a US store link.')}</span></li>
<li><strong>${T('Расчёт и 50% при заказе', 'Quote and 50% to order')}</strong><span>${T('Менеджер рассчитает цену по курсу ЦБ.', 'A manager prices it at the Bank of Russia rate.')}</span></li>
<li><strong>${T('Покупка в США', 'We buy it in the US')}</strong><span>${T('Выкупаем товар на себя — вы оплачиваете картой РФ.', 'We buy it for you, and you pay with a Russian card.')}</span></li>
<li><strong>${T('Рейс в чемодане', 'Flight in the suitcase')}</strong><span>${T('Пассажирский рейс 2–4 раза в месяц.', 'A passenger flight 2–4 times a month.')}</span></li>
<li><strong>${T('Москва: проверка', 'Moscow: check')}</strong><span>${T('Сверяем с заказом, фотографируем, упаковываем.', 'We match it to the order, photograph and pack it.')}</span></li>
<li><strong>${T('Получение и 50%', 'Delivery and 50%')}</strong><span>${T('СДЭК или Авито Доставка — до пункта выдачи или курьером.', 'CDEK or Avito Delivery, to a pickup point or by courier.')}</span></li>
</ol></section>
<section aria-labelledby="cats-h"><h2 id="cats-h">${T('Популярное для чемодана', 'Suitcase favorites')}</h2>
<ul class="tiles">${top.map((s) => catTile(L, s)).join('')}</ul>
<p><a href="${L.href('catalog/index.html')}">${T('Все 10 категорий', 'All 10 categories')}</a></p></section>
<section class="why" aria-labelledby="why-h"><h2 id="why-h">${T('Что входит в работу RUUSA', 'What RUUSA takes care of')}</h2>
<ul class="cards-4">
<li><h3>${T('Выкуп в США', 'Purchase in the US')}</h3><p>${T('Покупаем сами — от вас только ссылка.', 'We buy it ourselves; all you send is a link.')}</p></li>
<li><h3>${T('Личная перевозка', 'Hand-carried')}</h3><p>${T('Товар летит в багаже курьера, в том числе парфюмерия.', 'Items travel in the courier’s baggage, fragrance included.')}</p></li>
<li><h3>${T('Проверка в Москве', 'Check in Moscow')}</h3><p>${T('Сверка с заказом, фото и бережная упаковка.', 'Order match, photos and careful packing.')}</p></li>
<li><h3>${T('Дата рейса', 'A flight date')}</h3><p>${T('Менеджер назовёт ближайший рейс для вашего заказа.', 'Your manager names the next flight for your order.')}</p></li>
</ul>
<p><a href="${L.href('how-it-works.html')}">${T('Подробнее о том, как мы работаем', 'More about how we work')}</a></p></section>
<section class="mini-calc" aria-labelledby="mc-h"><h2 id="mc-h">${T('Быстрый расчёт', 'Quick estimate')}</h2>
<form data-mini-calc class="row-form">
<div class="f-field"><label for="mc-usd">${T('Цена в магазине США, $', 'US store price, $')}</label><input id="mc-usd" name="usd" inputmode="decimal" value="200" autocomplete="off"></div>
<div class="f-field"><label for="mc-cat">${T('Категория', 'Category')}</label><select id="mc-cat" name="cat">${L.catalog.categories.filter((c) => c.slug !== 'gift-cards').map((c) => `<option value="${c.slug}"${c.slug === 'perfume' ? ' selected' : ''}>${esc(L.lang === 'en' ? c.title_en : c.title_ru)}</option>`).join('')}</select></div>
</form>
<div data-mini-out role="status" aria-live="polite" class="mini-out"></div>
<form class="row-form link-calc" data-link-calc novalidate><div class="f-field"><label for="lc-url">${T('Вставьте ссылку — получите расчёт', 'Paste a link, get an estimate')}</label>
<input id="lc-url" name="url" type="url" inputmode="url" autocomplete="off" placeholder="https://www.amazon.com/…" aria-describedby="lc-h"></div>
<p class="cta-row"><button class="btn btn-primary" type="submit">${T('Рассчитать', 'Estimate')}</button></p>
<p class="hint" id="lc-h" data-link-hint role="status" aria-live="polite">${T('Amazon, Sephora, Nike, Apple и другие магазины США — подставим категорию и вес.', 'Amazon, Sephora, Nike, Apple and other US stores: we fill in the category and weight.')}</p></form>
<p><a href="${L.href('calculator.html')}">${T('Полный калькулятор с весом и размерами', 'Full calculator with weight and size')}</a></p></section>
<section class="bv-band" aria-labelledby="bv-h"><h2 id="bv-h">Beauty Vibe</h2>
<p>${T('Косметика и ароматы — в нашем партнёрском бьюти-магазине Beauty Vibe. Заказы из него оформляются здесь, в RUUSA.', 'Cosmetics and fragrance live in our partner beauty store, Beauty Vibe. Its orders are placed here, at RUUSA.')}</p>
<p><a class="btn" href="https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/${L.lang === 'en' ? 'en/' : ''}">${T('Перейти в Beauty Vibe', 'Visit Beauty Vibe')} →</a></p></section>
<section class="gift-band" aria-labelledby="gb-h"><h2 id="gb-h">${T('Подарите выбор из США', 'Give a choice from the US')}</h2>
<p>${T('Сертификат RUUSA: получатель сам выберет товар, а мы привезём.', 'A RUUSA certificate: the recipient picks the item, and we bring it.')}</p>
<p><a class="btn" href="${L.href('gift-cards.html')}">${T('Сертификаты RUUSA', 'RUUSA certificates')}</a></p></section>
<section aria-labelledby="faq-h"><h2 id="faq-h">${T('Частые вопросы', 'Common questions')}</h2>
${faqItems(L).slice(0, 5).map(faqHtml).join('\n')}
<p><a href="${L.href('faq.html')}">${T('Все вопросы', 'All questions')}</a></p></section>`;
      },
    },
    {
      path: 'how-it-works.html', page: 'how', title: ['Как это работает', 'How it works'],
      desc: ['Как RUUSA выкупает товары в США под ваш заказ, привозит в Россию и передаёт через СДЭК или Авито Доставку.', 'How RUUSA buys US goods for your order, brings them to Russia and hands them over via CDEK or Avito Delivery.'],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Как это работает', 'How it works')}</h1>
<p class="lead">${T('RUUSA выкупает товары в США под ваш заказ и привозит их в чемодане курьера пассажирским рейсом. Вы получаете товар через СДЭК или Авито Доставку.', 'RUUSA buys US goods for your order and brings them in the courier’s checked bag on a passenger flight. You receive the item via CDEK or Avito Delivery.')}</p>
<section aria-labelledby="chain-h"><h2 id="chain-h">${T('Путь заказа', 'The order journey')}</h2>
<ol class="steps">
<li><strong>${T('Заявка', 'Request')}</strong><span>${T('Ссылка или описание товара — в форме или в Telegram.', 'A link or description, via the form or Telegram.')}</span></li>
<li><strong>${T('Расчёт', 'Quote')}</strong><span>${T('Цена США × курс ЦБ × (1 + работа RUUSA). Менеджер рассчитает точно.', 'US price × Bank of Russia rate × (1 + RUUSA fee). Your manager gives the exact figure.')}</span></li>
<li><strong>${T('50% при заказе', '50% to order')}</strong><span>${T('Первая часть оплаты — и мы выкупаем товар под вас.', 'The first payment, and we buy the item for you.')}</span></li>
<li><strong>${T('Рейс', 'Flight')}</strong><span>${T('2 места багажа по 23 кг: около 41 кг и 157 л полезной загрузки.', '2 checked bags of 23 kg: about 41 kg and 157 L of usable load.')}</span></li>
<li><strong>${T('Москва', 'Moscow')}</strong><span>${T('Проверка, фото, упаковка, замеры.', 'Check, photos, packing, measuring.')}</span></li>
<li><strong>${T('Получение и 50%', 'Delivery and 50%')}</strong><span>${T('Вторая часть оплаты и доставка по РФ — СДЭК или Авито Доставка, оплачивается отдельно.', 'The second payment and shipping in Russia via CDEK or Avito Delivery, paid separately.')}</span></li>
</ol></section>
<section class="why" aria-labelledby="why-h"><h2 id="why-h">${T('Что входит в работу RUUSA', 'What RUUSA takes care of')}</h2>
<ul class="cards-4">
<li><h3>${T('Мы покупаем за вас', 'We buy it for you')}</h3><p>${T('Вы присылаете ссылку и получаете одну цену в рублях. Оплата — картой РФ.', 'You send a link and get one ruble price. Pay with a Russian card.')}</p></li>
<li><h3>${T('Везём лично', 'Hand-carried')}</h3><p>${T('Флаконы и деликатные вещи летят в багаже курьера, бережно упакованными.', 'Bottles and delicate items fly in the courier’s baggage, carefully packed.')}</p></li>
<li><h3>${T('Проверка в Москве', 'Check in Moscow')}</h3><p>${T('Сверка с заказом, фото, упаковка и замеры перед отправкой.', 'Order match, photos, packing and measuring before dispatch.')}</p></li>
<li><h3>${T('Дата рейса', 'A flight date')}</h3><p>${T('Менеджер назовёт ближайший рейс и будет на связи до получения.', 'Your manager names the next flight and stays in touch until delivery.')}</p></li>
</ul></section>
<section aria-labelledby="ex-h"><h2 id="ex-h">${T('Пример: часы за $200', 'Example: a $200 watch')}</h2>
<p>${T('Ориентир с округлёнными цифрами (курс 82,80 ₽/$, работа RUUSA 60%): 200 $ × 82,80 × 1,6 ≈ 26 500 ₽. При заказе — 50%, при получении — 50%. Менеджер рассчитает точно.', 'An estimate with rounded numbers (rate 82.80 RUB/$, 60% RUUSA fee): $200 × 82.80 × 1.6 ≈ RUB 26,500. 50% when you order, 50% on delivery. Your manager gives the exact figure.')}</p></section>
<section aria-labelledby="formula-h"><h2 id="formula-h">${T('Как считаем', 'How we calculate')}</h2>
<pre class="formula">${T(`цена в США, ₽   = цена $ × курс ЦБ
цена товара, ₽  = цена в США, ₽ × (1 + работа RUUSA 50–100%)
при заказе      = цена товара × 50%
при получении   = цена товара × 50%
доставка по РФ  = тариф СДЭК или Авито Доставки, отдельно`, `US price, RUB    = price $ × Bank of Russia rate
goods price      = US price, RUB × (1 + RUUSA fee 50–100%)
when you order   = goods price × 50%
on delivery      = goods price × 50%
Russian shipping = CDEK or Avito Delivery rate, separate`)}</pre>
<p class="cta-row"><a class="btn btn-primary" href="${L.href('calculator.html')}">${T('Открыть калькулятор', 'Open the calculator')}</a></p></section>
<section aria-labelledby="det-h"><h2 id="det-h">${T('Сроки, документы и условия', 'Timing, documents and terms')}</h2>
${L.askManager('site_how')}</section>`;
      },
    },
    {
      path: 'catalog/index.html', page: 'catalog', nav: 'catalog', crumbs: [['Каталог', 'Catalog', 'catalog/index.html']], title: ['Каталог товаров из США', 'Catalog of US goods'],
      desc: ['Каталог RUUSA: парфюмерия, косметика, витамины, одежда, часы, украшения и гаджеты из США с ориентиром цены в рублях.', 'RUUSA catalog: fragrance, cosmetics, vitamins, apparel, watches, jewelry and gadgets from the US with estimated ruble prices.'],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Каталог', 'Catalog')}</h1>
<p class="lead">${T(`${catalog.items.length} позиций в 10 категориях. Цены — ориентир по курсу ЦБ, работа RUUSA показана отдельной строкой; менеджер рассчитает точно.`, `${catalog.items.length} items in 10 categories. Prices are estimates at the Bank of Russia rate, with RUUSA’s fee on its own line; your manager gives the exact figure.`)}</p>
<ul class="tiles">${CATS.map((s) => catTile(L, s)).join('')}</ul>
<h2 id="all-h">${T('Все товары', 'All items')}</h2>
${filterBar(L, { withCat: true })}
<ul class="grid" data-grid aria-labelledby="all-h"></ul>
${noscriptList(L, catalog.items)}`;
      },
    },
    ...CATS.map(catPage),
    {
      path: 'product.html', page: 'product', nav: 'catalog', title: ['Карточка товара', 'Item details'],
      body: (L) => {
        const { T } = L;
        return `<nav class="crumbs" aria-label="${T('Навигация', 'Breadcrumbs')}"><a href="${L.href('index.html')}">${T('Главная', 'Home')}</a> / <a href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a> / <span data-crumb-cat></span></nav>
<article class="product" data-product>
<h1 data-title>${T('Карточка товара', 'Item details')}</h1>
<p data-product-status role="status">${T('Загружаем товар…', 'Loading the item…')}</p>
<noscript><p>${T('Включите JavaScript, чтобы открыть карточку, или посмотрите список товаров в каталоге.', 'Turn on JavaScript to open the item, or browse the list in the catalog.')} <a href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a></p></noscript>
</article>`;
      },
    },
    {
      path: 'compare.html', page: 'compare', nav: 'catalog', title: ['Сравнение товаров', 'Compare items'],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Сравнение товаров', 'Compare items')}</h1>
<p class="lead">${T('До трёх товаров рядом: цена, работа RUUSA, вес, габариты и индекс чемодана. Отметьте «Сравнить» на карточках каталога.', 'Up to three items side by side: price, RUUSA fee, weight, size and suitcase index. Tick “Compare” on catalog cards.')}</p>
<div data-compare role="region" aria-live="polite" aria-label="${T('Таблица сравнения', 'Comparison table')}"></div>
<noscript><p>${T('Сравнение работает с включённым JavaScript.', 'Comparison works with JavaScript turned on.')}</p></noscript>
<p><a href="${L.href('catalog/index.html')}">${T('Вернуться в каталог', 'Back to the catalog')}</a></p>`;
      },
    },
    {
      path: 'calculator.html', page: 'calculator', title: ['Калькулятор стоимости', 'Price calculator'],
      desc: ['Рассчитайте ориентир цены товара из США в рублях и оставьте заявку — менеджер рассчитает точно.', 'Estimate the ruble price of a US item and send a request; a manager gives the exact figure.'],
      body: (L) => {
        const { T, esc } = L;
        return `<h1>${T('Калькулятор стоимости', 'Price calculator')}</h1>
<p class="lead">${T('Ориентир цены по курсу ЦБ за пару секунд. Оставьте заявку по расчёту — менеджер рассчитает точно.', 'An estimate at the Bank of Russia rate in seconds. Send a request with it, and a manager gives the exact figure.')}</p>
<div class="calc-layout">
<form class="calc-form" data-calc novalidate>
<div class="f-field"><label for="c-url">${T('Ссылка на товар в магазине США (по желанию)', 'Link to the item in a US store (optional)')}</label>
<input id="c-url" name="url" type="url" inputmode="url" autocomplete="off" placeholder="https://www.example.com/item" aria-describedby="c-url-h">
<p class="hint" id="c-url-h">${T('Вставьте ссылку — мы узнаем магазин и подставим категорию и типичный вес. Метки после «?» убираем для вашей приватности.', 'Paste a link and we will recognise the store and fill in the category and a typical weight. We strip tags after “?” for your privacy.')}</p>
<p class="small" data-store-hint role="status" aria-live="polite"></p></div>
<div class="f-field"><label for="c-usd">${T('Цена в магазине США, $', 'US store price, $')}</label>
<input id="c-usd" name="usd" inputmode="decimal" autocomplete="off" value="200" required aria-describedby="c-usd-h c-usd-e">
<p class="hint" id="c-usd-h">${T('От 90 до 10 000 $. Можно с запятой: 199,99.', 'From $90 to $10,000, e.g. 199.99.')}</p>
<p class="error" id="c-usd-e" data-err="usd" hidden></p></div>
<div class="f-field"><label for="c-cat">${T('Категория', 'Category')}</label>
<select id="c-cat" name="cat" aria-describedby="c-cat-h">${catalog.categories.filter((c) => c.slug !== 'gift-cards').map((c) => `<option value="${c.slug}"${c.slug === 'other' ? ' selected' : ''}>${esc(L.lang === 'en' ? c.title_en : c.title_ru)}</option>`).join('')}</select>
<p class="hint" id="c-cat-h" data-markup-hint></p></div>
<div class="dims-row">
<div class="f-field"><label for="c-rcat">${T('Тип товара для доставки', 'Item type for shipping')}</label>
<select id="c-rcat" name="rcat">${[['general', 'Обычный товар', 'Regular item'], ['electronics_li', 'Техника с аккумулятором', 'Device with a battery'], ['power_bank', 'Пауэрбанк', 'Power bank'], ['perfume', 'Парфюм', 'Fragrance'], ['aerosol', 'Аэрозоль, спрей', 'Aerosol, spray'], ['oversize', 'Крупный предмет', 'Large item'], ['alcohol', 'Алкоголь', 'Alcohol']].map(([v, ru, en]) => `<option value="${v}">${T(ru, en)}</option>`).join('')}</select></div>
<div class="f-field"><label for="c-qty">${T('Количество, шт.', 'Quantity')}</label><input id="c-qty" name="qty" inputmode="numeric" autocomplete="off" value="1"></div>
</div>
<fieldset class="f-dims"><legend>${T('Вес и размеры в упаковке (по желанию)', 'Packed weight and size (optional)')}</legend>
<div class="dims-row">
<div class="f-field"><label for="c-kg">${T('Вес', 'Weight')}</label><input id="c-kg" name="kg" inputmode="decimal" autocomplete="off" value="0.5"></div>
<div class="f-field"><label for="c-unit">${T('Единица', 'Unit')}</label><select id="c-unit" name="unit"><option value="kg">${T('кг', 'kg')}</option><option value="lb">${T('фунты', 'lb')}</option></select></div>
<div class="f-field"><label for="c-l">${T('Длина, см', 'Length, cm')}</label><input id="c-l" name="l" inputmode="decimal" autocomplete="off" value="20"></div>
<div class="f-field"><label for="c-w">${T('Ширина, см', 'Width, cm')}</label><input id="c-w" name="w" inputmode="decimal" autocomplete="off" value="15"></div>
<div class="f-field"><label for="c-h">${T('Высота, см', 'Height, cm')}</label><input id="c-h" name="h" inputmode="decimal" autocomplete="off" value="10"></div>
</div>
<p class="error" data-err="dims" hidden></p>
</fieldset>
</form>
<section class="calc-out" aria-labelledby="co-h">
<h2 id="co-h">${T('Расчёт', 'Estimate')} <span class="tag" data-calc-mode>${T('ориентир', 'estimate')}</span></h2>
<div data-calc-out role="status" aria-live="polite"></div>
<section class="route-out" aria-labelledby="ro-h"><h3 id="ro-h">${T('Маршрут доставки из США', 'Shipping route from the US')}</h3>
<div data-route-out role="status" aria-live="polite"></div></section>
<div class="cta-col">
<a class="btn btn-primary" href="#lead" data-calc-lead>${T('Оформить заявку', 'Place a request')}</a>
${L.tgBtn('site_calculator')}
</div>
</section>
</div>
<noscript><p class="callout">${T('Калькулятор работает с включённым JavaScript. Формулы — на странице «Как это работает».', 'The calculator works with JavaScript turned on. The formulas are on “How it works”.')}</p></noscript>`;
      },
    },
    {
      path: 'preorder.html', page: 'preorder', title: ['Оформление заказа', 'Place an order'], leadInline: true,
      body: (L) => {
        const { T } = L;
        return `<p class="partner-note" data-bvs-note hidden>${T('Оформление через RUUSA — партнёра Beauty Vibe', 'Checkout by RUUSA, Beauty Vibe’s partner')}</p>
<h1>${T('Оформление заказа', 'Place an order')}</h1>
<section class="step" aria-labelledby="s1-h">
<h2 id="s1-h">${T('Ваш заказ', 'Your order')}</h2>
<div data-summary><p>${T('Выберите товар в каталоге или опишите его в заявке ниже.', 'Pick an item in the catalog or describe it in the request below.')}</p></div>
</section>
<section class="step" aria-labelledby="s2-h">
<h2 id="s2-h">${T('Ключевые условия', 'Key terms')}</h2>
${L.terms()}
<p class="small"><a href="${L.href('legal.html')}">${T('Информация для клиентов', 'Customer information')}</a> · <span class="demo-tag">${T('Демо-версия: оплата показана как пример*', 'Demo version: payment is shown as an example*')}</span></p>
<p class="small muted">${T('* см. п. 15.1', '* see section 15.1')}</p>
</section>
${L.leadForm({ source: 'site_preorder', title: T('Оставить заявку на заказ', 'Send an order request'), cta: T('Отправить заявку', 'Send request') })}
<noscript><p class="callout">${T('Включите JavaScript для отправки заявки — или напишите нам в Telegram.', 'Turn on JavaScript to send the request, or message us on Telegram.')} <a href="${L.TG.start('site_preorder')}">@ruusa_bot</a></p></noscript>`;
      },
    },
    {
      path: 'track.html', page: 'track', title: ['Трекинг заказа', 'Order tracking'],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Трекинг заказа', 'Order tracking')}</h1>
<p class="lead">${T('Введите код заказа RU-XXXXXX или код заявки L-XXXXXX — покажем статус, путь заказа и следующий шаг.', 'Enter an order code RU-XXXXXX or a request code L-XXXXXX to see the status, your order’s journey and the next step.')}</p>
<form class="row-form" data-track-form novalidate>
<div class="f-field"><label for="t-code">${T('Код заказа или заявки (RU-… / L-…)', 'Order or request code (RU-… / L-…)')}</label>
<input id="t-code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="RU-7KQ4MZ" aria-describedby="t-code-e"></div>
<button class="btn btn-primary" type="submit">${T('Показать', 'Show')}</button>
<p class="error" id="t-code-e" data-err="code" hidden></p>
</form>
<section aria-labelledby="ex-h"><h2 id="ex-h" class="h3">${T('Примеры статусов', 'Status examples')}</h2>
<ul class="chips">
<li><a class="chip" href="#RU-DEMO01">RU-DEMO01 · ${T('В пути (рейс)', 'In transit (flight)')}</a></li>
<li><a class="chip" href="#RU-DEMO02">RU-DEMO02 · ${T('В Москве', 'In Moscow')}</a></li>
<li><a class="chip" href="#RU-DEMO03">RU-DEMO03 · ${T('Вручён', 'Delivered')}</a></li>
</ul>
<p data-recent class="small"></p></section>
<section data-track-out aria-live="polite" aria-label="${T('Результат', 'Result')}"></section>
<noscript><p class="callout">${T('Трекинг работает с включённым JavaScript.', 'Tracking works with JavaScript turned on.')}</p></noscript>`;
      },
    },
    {
      path: 'flights.html', page: 'flights', title: ['Рейсы', 'Flights'],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Рейсы', 'Flights')}</h1>
<p class="lead">${T('Возим заказы в чемодане курьера пассажирским рейсом 2–4 раза в месяц. Даты ниже — ориентир; ближайший рейс для вашего заказа назовёт менеджер.', 'We carry orders in the courier’s checked baggage on passenger flights 2–4 times a month. Dates below are a guide; your manager names the next flight for your order.')}</p>
<section class="boarding" aria-labelledby="bp-h" data-flight>
<h2 id="bp-h">${T('Ближайший вылет', 'Next departure')} <span class="tag">${T('ориентир', 'guide')}</span></h2>
<div class="bp-card" data-bp><p>${T('Загружаем данные рейса…', 'Loading flight data…')}</p></div>
</section>
<section aria-labelledby="load-h"><h2 id="load-h">${T('Загрузка чемодана', 'Suitcase load')}</h2>
<p class="small muted">${T('2 места по 23 кг: полезная загрузка 41,4 кг, объём 157,5 л, жидкости и аэрозоли — до 2 л на рейс.', '2 bags of 23 kg: usable load 41.4 kg, volume 157.5 L, liquids and aerosols up to 2 L per flight.')}</p>
<div class="meters" data-meters></div></section>
<section aria-labelledby="q-h"><h2 id="q-h">${T('Очередь рейса', 'Flight queue')} <span class="tag">${T('пример', 'example')}</span></h2>
<p class="small muted">${T('Обезличенный пример. Оплаченные заказы грузятся первыми.', 'An anonymized example. Paid orders load first.')}</p>
<div class="table-wrap" tabindex="0" role="region" aria-label="${T('Пример очереди', 'Example queue')}"><table><caption class="visually-hidden">${T('Пример очереди', 'Example queue')}</caption>
<thead><tr><th scope="col">#</th><th scope="col">${T('Категория', 'Category')}</th><th scope="col">${T('Вес', 'Weight')}</th><th scope="col">${T('Объём', 'Volume')}</th><th scope="col">${T('Статус', 'Status')}</th></tr></thead>
<tbody>
${[['Парфюмерия', 'Fragrance', '0,4', '0.4', '0,7', '0.7', 'оплачено 50%', '50% paid'], ['Часы', 'Watches', '0,35', '0.35', '1,2', '1.2', 'оплачено 50%', '50% paid'], ['Косметика', 'Cosmetics', '0,8', '0.8', '2,1', '2.1', 'оплачено 50%', '50% paid'], ['Гаджеты', 'Gadgets', '0,5', '0.5', '1,8', '1.8', 'принят клиентом', 'accepted'], ['Одежда и обувь', 'Apparel', '1,6', '1.6', '12,0', '12.0', 'рассчитан', 'quoted']].map((r, i) => `<tr><td>${i + 1}</td><td>${T(r[0], r[1])}</td><td>${T(r[2], r[3])} ${T('кг', 'kg')}</td><td>${T(r[4], r[5])} ${T('л', 'L')}</td><td>${T(r[6], r[7])}</td></tr>`).join('\n')}
</tbody></table></div></section>
<section aria-labelledby="up-h"><h2 id="up-h">${T('Следующие рейсы', 'Upcoming flights')} <span class="tag">${T('ориентир', 'guide')}</span></h2>
<ul class="plain-list" data-upcoming></ul></section>
<section aria-labelledby="mv-h"><h2 id="mv-h">${T('Сроки для вашего заказа', 'Timing for your order')}</h2>
${L.askManager('site_flights')}</section>`;
      },
    },
    {
      path: 'delivery.html', page: 'delivery', title: ['Доставка по России', 'Shipping in Russia'],
      desc: ['Доставка по России из Москвы через СДЭК или Авито Доставку: пункт выдачи или курьер. Ориентир стоимости по весу и размерам.', 'Shipping across Russia from Moscow via CDEK or Avito Delivery: pickup point or courier. Cost estimate by weight and size.'],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Доставка по России', 'Shipping in Russia')}</h1>
<p class="lead">${T('Когда товар прибыл в Москву, проверен и упакован, отправляем его вам: СДЭК — до пункта выдачи или курьером, либо Авито Доставка. Доставка оплачивается отдельно.', 'Once the item reaches Moscow and is checked and packed, we send it to you: CDEK to a pickup point or by courier, or Avito Delivery. Shipping is paid separately.')}</p>
<div class="calc-layout">
<form class="calc-form" data-delivery novalidate>
<fieldset><legend>${T('Размер отправления', 'Parcel size')}</legend>
<div class="dims-row">
<div class="f-field"><label for="d-kg">${T('Вес, кг', 'Weight, kg')}</label><input id="d-kg" name="kg" inputmode="decimal" value="1.2" autocomplete="off"></div>
<div class="f-field"><label for="d-l">${T('Длина, см', 'Length, cm')}</label><input id="d-l" name="l" inputmode="decimal" value="40" autocomplete="off"></div>
<div class="f-field"><label for="d-w">${T('Ширина, см', 'Width, cm')}</label><input id="d-w" name="w" inputmode="decimal" value="30" autocomplete="off"></div>
<div class="f-field"><label for="d-h">${T('Высота, см', 'Height, cm')}</label><input id="d-h" name="h" inputmode="decimal" value="20" autocomplete="off"></div>
</div></fieldset>
<div class="f-field"><label for="d-zone">${T('Регион получения', 'Destination region')}</label>
<select id="d-zone" name="zone">
<option value="moscow">${T('Москва и область', 'Moscow and region')}</option>
<option value="central" selected>${T('Центральная Россия', 'Central Russia')}</option>
<option value="ural_siberia">${T('Урал и Сибирь', 'Urals and Siberia')}</option>
<option value="far_east">${T('Дальний Восток', 'Far East')}</option>
</select></div>
<p class="error" data-err="dims" hidden></p>
<button class="btn btn-primary" type="submit">${T('Рассчитать ориентир', 'Get an estimate')}</button>
</form>
<section class="calc-out" aria-labelledby="do-h"><h2 id="do-h">${T('Расчётный вес и стоимость', 'Chargeable weight and cost')}</h2>
<div data-weight-out role="status" aria-live="polite"></div>
<div data-delivery-out role="status" aria-live="polite"></div></section>
</div>
<section aria-labelledby="w-h"><h2 id="w-h">${T('Как считается вес', 'How weight is counted')}</h2>
<p>${T('СДЭК берёт больший из двух весов: физический или объёмный (Д×Ш×В / 5000). По вашей просьбе упакуем товар компактно, в мягкую упаковку вместо коробки — скажите об этом менеджеру при заказе.', 'CDEK charges the greater of physical or volumetric weight (L×W×H / 5000). On request we pack the item compactly in soft packaging instead of the box; just tell your manager when ordering.')}</p></section>
<section aria-labelledby="av-h"><h2 id="av-h">${T('Авито Доставка', 'Avito Delivery')}</h2>
<p>${T('Удобна для заказов, оформленных на Авито: тариф и оплату показывает ваш кабинет Авито.', 'Handy for orders placed on Avito: your Avito account shows the rate and payment.')}</p>
${L.askManager('site_delivery')}</section>`;
      },
    },
    {
      path: 'gift-cards.html', page: 'gifts', title: ['Подарочные сертификаты RUUSA', 'RUUSA gift certificates'], leadInline: true,
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Подарочные сертификаты RUUSA', 'RUUSA gift certificates')}</h1>
<p class="lead">${T('Наш собственный сертификат: получатель сам выберет товар из США, а мы привезём. Выберите номинал и оформление — менеджер оформит сертификат.', 'Our own certificate: the recipient picks any US item, and we bring it. Choose the amount and design, and a manager issues the certificate.')}</p>
<div class="calc-layout">
<form class="calc-form" data-gift novalidate>
<fieldset><legend>${T('Номинал', 'Amount')}</legend><div class="radio-grid" data-denoms></div></fieldset>
<fieldset><legend>${T('Оформление', 'Design')}</legend>
<p class="check"><input type="radio" name="theme" id="th-ny" value="ny" checked><label for="th-ny">${T('Новый год', 'New Year')}</label></p>
<p class="check"><input type="radio" name="theme" id="th-bd" value="bd"><label for="th-bd">${T('День рождения', 'Birthday')}</label></p>
<p class="check"><input type="radio" name="theme" id="th-nt" value="nt"><label for="th-nt">${T('Нейтральный', 'Neutral')}</label></p>
</fieldset>
<p><a class="btn btn-primary" href="#lead" data-gift-lead>${T('Оформить сертификат', 'Order the certificate')}</a></p>
</form>
<section class="calc-out" aria-labelledby="gp-h"><h2 id="gp-h">${T('Предпросмотр', 'Preview')}</h2>
<div data-gift-preview></div></section>
</div>
${L.leadForm({ source: 'site_gifts', category: 'gift-cards', title: T('Заявка на сертификат', 'Certificate request'), whatLabel: T('Сертификат: номинал и пожелания', 'Certificate: amount and wishes') })}`;
      },
    },
    {
      path: 'parcel.html', page: 'parcel', title: ['Посылка', 'Parcel service'], leadInline: true,
      desc: ['Передадим личные вещи и документы в чемодане курьера между США и Москвой. Оставьте заявку — менеджер подскажет детали.', 'We hand-carry personal items and documents between the US and Moscow. Send a request and a manager will share the details.'],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Посылка', 'Parcel service')}</h1>
<p class="lead">${T('Передадим личные вещи и документы в чемодане курьера между США и Москвой. Менеджер примет посылку лично и поможет с упаковкой.', 'We hand-carry personal items and documents in the courier’s suitcase between the US and Moscow. A manager receives the parcel in person and helps with packing.')}</p>
<section class="know" aria-labelledby="rules-h"><h2 id="rules-h">${T('Что удобно передать', 'What’s easy to send')}</h2>
${perksHtml(L, [['Документы в конверте, папке или тубусе', 'Documents in an envelope, folder or tube'], ['Подарки и личные вещи до 10 кг', 'Gifts and personal items up to 10 kg'], ['Личный ноутбук или чемодан формата ручной клади', 'A personal laptop or a carry-on-size suitcase'], ['Фиксированная плата за вес и место', 'A flat fee by weight and space']])}
${L.askManager('site_parcel')}</section>
<h2 id="tiers-h">${T('Тарифы (ориентир)', 'Tiers (estimate)')}</h2>
<ul class="grid" data-grid aria-labelledby="tiers-h"></ul>
${noscriptList(L, L.items('parcel'))}
${L.leadForm({ source: 'site_parcel', category: 'parcel', title: T('Заявка на посылку', 'Parcel request'), whatLabel: T('Что передать: вес, откуда и куда', 'What to send: weight, from and to'), whatPlaceholder: T('Например: папка с документами 1 кг, Нью-Йорк → Москва', 'E.g. a 1 kg document folder, New York → Moscow') })}`;
      },
    },
    {
      path: 'request.html', page: 'request', title: ['Заказ по ссылке', 'Order by link'], leadInline: true,
      desc: ['Пришлите ссылку на товар в магазине США — менеджер рассчитает цену в рублях и свяжется с вами.', 'Send a link to any US store item, and a manager will price it in rubles and get in touch.'],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Заказ по ссылке на магазин США', 'Order by a US store link')}</h1>
<p class="lead">${T('Пришлите ссылку на товар — менеджер проверит его, рассчитает цену и вес и свяжется с вами. Удобный формат: от $90 до $10 000 и до 10 кг.', 'Send an item link, and a manager checks it, confirms price and weight and gets in touch. Best fit: $90 to $10,000 and up to 10 kg.')}</p>
${L.leadForm({ source: 'site_request', category: 'other', title: T('Заявка по ссылке', 'Request by link'), whatLabel: T('Ссылка на товар или описание (можно с ценой и размером)', 'Item link or description (add price and size if you like)'), whatPlaceholder: 'https://www.example.com/item' })}
<h2 id="ex-h">${T('Популярные заявки', 'Popular requests')}</h2>
<p class="small muted">${T('Примеры того, что чаще всего заказывают по ссылке. Цены — ориентир.', 'Examples of what people order by link most often. Prices are estimates.')}</p>
<ul class="grid" data-grid aria-labelledby="ex-h"></ul>
${noscriptList(L, L.items('other'))}`;
      },
    },
    {
      path: 'faq.html', page: 'faq', title: ['Вопросы и ответы', 'FAQ'],
      faq: true,
      body: (L) => {
        const { T } = L;
        const items = faqItems(L);
        const groups = [...new Set(items.map((i) => i.g))];
        return `<h1>${T('Вопросы и ответы', 'Frequently asked questions')}</h1>
<form class="row-form" data-faq-filter role="search"><div class="f-field"><label for="faq-q">${T('Найти вопрос', 'Find a question')}</label><input id="faq-q" type="search" autocomplete="off"></div></form>
<p data-faq-count class="small muted" role="status" aria-live="polite"></p>
${groups.map((g) => `<section class="faq-group" aria-label="${L.esc(g)}"><h2>${L.esc(g)}</h2>${items.filter((i) => i.g === g).map(faqHtml).join('\n')}</section>`).join('\n')}
${L.askManager('site_faq')}`;
      },
    },
    {
      path: 'legal.html', page: 'legal', title: ['Информация для клиентов', 'Customer information'],
      body: (L) => legalBody(L),
    },
    {
      path: 'favorites.html', page: 'favorites', title: ['Избранное', 'Saved items'],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Избранное', 'Saved items')}</h1>
<p class="lead">${T('Список хранится в этом браузере — возвращайтесь к нему в любое время. Он общий с Beauty Vibe.', 'The list lives in this browser, so you can come back to it anytime. It’s shared with Beauty Vibe.')}</p>
<p class="results-count" data-count role="status" aria-live="polite"></p>
<ul class="grid" data-grid aria-label="${T('Избранные товары', 'Saved items')}"></ul>
<p><button class="btn btn-ghost" type="button" data-clear hidden>${T('Очистить избранное', 'Clear saved items')}</button> <a href="${L.href('catalog/index.html')}">${T('В каталог', 'To the catalog')}</a></p>
<noscript><p>${T('Избранное работает с включённым JavaScript.', 'Saved items work with JavaScript turned on.')}</p></noscript>`;
      },
    },
    {
      path: '404.html', page: 'notfound', title: ['Страница переехала', 'This page has moved'],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Эта страница переехала', 'This page has moved')}</h1>
<p class="lead">${T('Начните с главной или каталога — или оставьте заявку, и менеджер поможет найти нужный товар.', 'Start from the home page or the catalog, or send a request and a manager will help you find the item.')}</p>
<p class="cta-row"><a class="btn btn-primary" href="${L.href('index.html')}">${T('На главную', 'Go home')}</a> <a class="btn" href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a> <a class="btn" href="${L.href('track.html')}">${T('Трекинг', 'Tracking')}</a></p>`;
      },
    },
    ...catalog.items.filter((it) => it.sale_mode !== 'certificate').map((it) => itemPage(catalog, it)),
  ];
}

// Статическая карточка товара (SEO): catalog/item/<slug>.html — заголовок, описание, ориентир цены и JSON-LD
// уже в HTML; assets/js/pages/product.js дорисовывает интерактив (схема чемодана, рейс, похожие).
export const itemPath = (it) => `catalog/item/${it.slug}.html`;
// Сноска карточки: знак * у названия и строка «* см. п. N.M»; для товаров Meta — формулировка п. 9.3 (как в assets/js/core.js).
export function itemFn(lang, it) {
  const see = lang === 'en' ? 'see section' : 'см. п.';
  const meta = it.footnotes.includes('9.3')
    ? (lang === 'en' ? 'Meta Platforms Inc. is designated an extremist organization; its activities are banned in Russia; ' : 'Meta Platforms Inc. признана экстремистской организацией, её деятельность в РФ запрещена; ')
    : '';
  return `* ${meta}${see} ${it.footnotes.join(', ')}`;
}
const rubTxt = (lang, n) => Math.round(n).toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU').replace(/,/g, lang === 'en' ? ',' : '\u00a0') + ' ₽';

function itemPage(catalog, it) {
  const cat = catalog.categories.find((c) => c.slug === it.cat);
  const price = (lang) => (it.price_rub_ref != null ? (lang === 'en' ? 'from ' : 'от ') + rubTxt(lang, it.price_rub_ref) : '');
  const descOf = (lang) => {
    const d = lang === 'en' ? it.desc_en : it.desc_ru;
    const p = price(lang);
    return lang === 'en'
      ? `${it.brand} ${it.title_en}. ${d}${p ? ` Estimated price ${p}` : ''} — bought in the US for your order, shipped across Russia.`
      : `${it.brand} ${it.title_ru}. ${d}${p ? ` Ориентир цены ${p}` : ''} — выкупим в США под ваш заказ и доставим по России.`;
  };
  return {
    path: itemPath(it), page: 'product', nav: 'catalog', item: it,
    title: [`${it.brand} ${it.title_ru}`, `${it.brand} ${it.title_en}`],
    desc: [descOf('ru'), descOf('en')],
    crumbs: [['Каталог', 'Catalog', 'catalog/index.html'], [cat.title_ru, cat.title_en, `catalog/${cat.slug}/index.html`],
      [it.title_ru, it.title_en, itemPath(it)]],
    body: (L) => {
      const { T, esc } = L;
      const title = esc(T(it.title_ru, it.title_en));
      const p = price(L.lang);
      return `<nav class="crumbs" aria-label="${T('Навигация', 'Breadcrumbs')}"><a href="${L.href('index.html')}">${T('Главная', 'Home')}</a> / <a href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a> / <span data-crumb-cat><a href="${L.href(`catalog/${cat.slug}/index.html`)}">${esc(T(cat.title_ru, cat.title_en))}</a> / <span aria-current="page">${title}</span></span></nav>
<article class="product" data-product data-slug="${esc(it.slug)}">
<h1 data-title>${title}${it.footnotes.length ? '*' : ''}</h1>
<div class="product-static" data-product-static>
<p class="brand">${esc(it.brand)}</p>
<p>${esc(T(it.desc_ru, it.desc_en))}</p>
${p ? `<p class="price-ref"><strong>${T('Ориентир цены', 'Estimated price')}: ${p}</strong> · ${T('точную сумму назовёт менеджер', 'your manager confirms the exact total')}</p>` : ''}
<p class="cta-row"><a class="btn btn-primary" href="#lead" data-lead-open>${T('Заказать', 'Order')}</a> <button class="btn btn-ghost" type="button" data-chat-open>${T('Спросить Руслана', 'Ask Ruslan')}</button> ${L.tgBtn('prod_' + it.slug, T('Заказать в Telegram', 'Order on Telegram'))} <button class="btn btn-ghost" type="button" data-share data-share-title="${esc(it.brand)} ${title} — RUUSA">${T('Поделиться', 'Share')}</button></p>
</div>
<p data-product-status role="status" class="small muted">${T('Загружаем расчёт по текущему курсу…', 'Loading the quote at the current rate…')}</p>
</article>${it.footnotes.length ? `\n<p class="small muted item-fn">${esc(itemFn(L.lang, it))}</p>` : ''}`;
    },
  };
}

function catTile(L, slug) {
  const { T, esc } = L;
  const c = L.cat(slug);
  const n = L.items(slug).length;
  const m = c.markup_min === c.markup_max ? `${c.markup_min}%` : `${c.markup_min}–${c.markup_max}%`;
  return `<li class="tile tile-${slug}"><a href="${L.href('catalog/' + slug + '/index.html')}"><span class="tile-title">${esc(L.lang === 'en' ? c.title_en : c.title_ru)}</span><span class="tile-meta">${n} ${T('позиций', 'items')}${slug === 'gift-cards' ? '' : ' · ' + T('работа', 'fee') + ' ' + m}</span></a></li>`;
}

function faqHtml(i) { return `<details class="faq"${i.id ? ` id="${i.id}"` : ''}><summary>${i.q}</summary><div class="faq-a">${i.a}</div></details>`; }

// Вопросы клиентов: 10 базовых + частые вопросы из корпуса BZ/80-OPERATIONS/CUSTOMER-FAQ-CORPUS.md (S4).
// Правила: позитивно, коротко, без цифр (кроме предоплаты 50%), страны — только Россия и США.
// [группа, вопрос RU, вопрос EN, ответ RU, ответ EN, ссылка?: [страница, RU, EN], менеджер?: true]
const FAQ_DATA = [
  ['price', 'Что входит в работу RUUSA?', 'What does RUUSA take care of?', 'Покупаем товар сами, везём в багаже курьера, проверяем и упаковываем в Москве, называем дату рейса. Работа RUUSA показана в расчёте отдельной строкой.', 'We buy the item ourselves, carry it in the courier’s baggage, check and pack it in Moscow and name the flight date. RUUSA’s fee is shown as a separate line in the estimate.', ['how-it-works.html', 'Подробно', 'Details']],
  ['price', 'Сколько будет стоить товар с доставкой?', 'How much will the item cost with delivery?', 'Пришлите ссылку — посчитаем итоговую сумму в рублях с выкупом и доставкой, всё заранее.', 'Send us a link and we will work out the total in rubles, including the purchase and delivery, in advance.', ['calculator.html', 'Калькулятор', 'Calculator']],
  ['price', 'Как считается цена?', 'How is the price calculated?', 'Цена магазина США по курсу ЦБ плюс работа RUUSA. Калькулятор покажет ориентир*, менеджер рассчитает точно.', 'The US store price at the Bank of Russia rate plus RUUSA’s fee. The calculator gives an estimate*; your manager gives the exact figure.', ['calculator.html', 'Калькулятор', 'Calculator'], null, false, ['8.3']],
  ['price', 'Есть ли скрытые платежи?', 'Are there any hidden fees?', 'Итоговую сумму мы называем до оплаты, и она остаётся неизменной; изменить её можно только с вашего согласия.', 'We name the total before you pay, and it stays the same; it changes only with your consent.'],
  ['price', 'Сколько стоит доставка за килограмм?', 'How much is delivery per kilogram?', 'Мы сразу считаем итоговую цену товара с доставкой. Калькулятор сам сравнит курьера и посылку и предложит лучший вариант.', 'We price the item together with delivery straight away. The calculator compares courier and parcel and suggests the better option.', ['calculator.html', 'Калькулятор', 'Calculator']],
  ['pay', 'Как платить?', 'How do I pay?', 'Оплата в два этапа: 50% при заказе, 50% при получении. Доставка по России оплачивается отдельно — по тарифу СДЭК или Авито Доставки.', 'Pay in two steps: 50% when you order, 50% on delivery. Shipping in Russia is paid separately at the CDEK or Avito Delivery rate.'],
  ['pay', 'Нужно платить всё сразу?', 'Do I have to pay everything at once?', 'Достаточно предоплаты 50%* — и мы выкупаем товар именно для вас, вторая часть — при получении.', 'A 50% prepayment* is enough: we buy the item just for you, and the rest is paid on delivery.', null, false, ['8.4']],
  ['time', 'Сколько идёт заказ?', 'How long does an order take?', 'Обычно несколько недель от выкупа до получения — точный срок подскажем по вашему заказу.', 'Usually a few weeks from purchase to delivery; we will tell you the exact timing for your order.'],
  ['time', 'Как часто рейсы?', 'How often are flights?', 'Курьеры летают регулярно — ближайшую дату показываем на странице рейсов.', 'Our couriers fly regularly; the next date is on the flights page.', ['flights.html', 'Рейсы', 'Flights']],
  ['time', 'Успеете к празднику или дню рождения?', 'Will it arrive in time for a holiday or birthday?', 'Напишите дату — проверим ближайший рейс и честно скажем, успеваем ли.', 'Tell us the date, and we will check the next flight and tell you honestly whether we can make it.'],
  ['trust', 'Как убедиться, что вам можно доверять?', 'How can I be sure you are trustworthy?', 'Мы работаем открыто: показываем чек магазина и держим вас в курсе на каждом этапе.', 'We work openly: we show the store receipt and keep you updated at every stage.'],
  ['trust', 'Какие гарантии, что товар приедет?', 'What guarantees are there that the item will arrive?', 'Мы присылаем подтверждение покупки и статусы по пути, а менеджер всегда на связи.', 'We send a purchase confirmation and status updates along the way, and your manager is always available.'],
  ['trust', 'Это оригинал?', 'Is it the original?', 'Да, мы покупаем только на официальных сайтах брендов и в крупных магазинах США*.', 'Yes, we only buy from official brand websites and major US stores*.', null, false, ['7.10']],
  ['trust', 'Как вы проверяете товар?', 'How do you check the item?', 'Покупаем в магазинах США, сверяем чек с заказом, фотографируем товар в Москве и передаём документы магазина вместе с ним.', 'We buy from US stores, match the receipt to the order, photograph the item in Moscow and pass on the store documents with it.'],
  ['trust', 'Пришлёте чек из магазина?', 'Will you send the store receipt?', 'Да, по запросу пришлём чек или подтверждение заказа из магазина.', 'Yes, on request we send the receipt or the store’s order confirmation.'],
  ['trust', 'Если товар пришёл бракованный?', 'What if the item arrives faulty?', 'Пришлите фото — разберёмся вместе и предложим решение.', 'Send us a photo, and we will sort it out together and suggest a solution.'],
  ['what', 'Что можно заказать?', 'What can I order?', 'Парфюмерию, косметику, витамины, одежду, часы, украшения, гаджеты и почти любой товар по ссылке.', 'Fragrance, cosmetics, vitamins, apparel, watches, jewelry, gadgets and almost any item by link.', null, true],
  ['what', 'Где вы покупаете?', 'Where do you buy?', 'На официальных сайтах брендов и в больших магазинах США: Amazon, Nike, Sephora и других.', 'On official brand websites and at major US stores such as Amazon, Nike, Sephora and others.'],
  ['what', 'Из каких магазинов можно заказать?', 'Which stores can I order from?', 'Почти из любого магазина США — пришлите ссылку. Калькулятор узнаёт популярные магазины и сам подставит категорию и вес.', 'Almost any US store: just send a link. The calculator recognises popular stores and fills in the category and weight.', ['calculator.html', 'Вставить ссылку', 'Paste a link']],
  ['what', 'Можно ли привезти духи?', 'Can you bring perfume?', 'Пришлите ссылку на конкретный аромат — проверим, сможем ли привезти.', 'Send a link to the exact fragrance, and we will check whether we can bring it.'],
  ['what', 'А технику с аккумулятором или пауэрбанк?', 'What about devices with batteries or power banks?', 'Технику с аккумуляторами проверяем по каждой модели — пришлите ссылку.', 'We check devices with batteries model by model, so send us a link.'],
  ['what', 'Можно алкоголь или еду?', 'Can you bring alcohol or food?', 'Пришлите ссылку — менеджер проверит товар по правилам перевозки и ввоза* и предложит удобный вариант.', 'Send a link, and your manager will check the item against carriage and import rules* and suggest a convenient option.', null, false, ['5.1']],
  ['what', 'Какой размер взять?', 'Which size should I choose?', 'Пришлите свои мерки в сантиметрах — подберём размер по таблице бренда.', 'Send your measurements in centimeters, and we will pick the size from the brand’s chart.'],
  ['what', 'Есть ли подарочные сертификаты?', 'Can I give a RUUSA gift certificate?', 'Да — собственные сертификаты RUUSA на любой товар из США.', 'Yes — RUUSA’s own certificates for any item from the US.', ['gift-cards.html', 'Сертификаты', 'Certificates']],
  ['what', 'Можно отправить подарок другому человеку?', 'Can I send a gift to someone else?', 'Да, укажите получателя и город — доставим ему.', 'Yes, tell us the recipient and city, and we will deliver to them.'],
  ['ship', 'Доставляете в мой город?', 'Do you deliver to my city?', 'Да, по всей России — через СДЭК или Авито Доставку.', 'Yes, all over Russia, via CDEK or Avito Delivery.'],
  ['ship', 'Как приходит заказ?', 'How does my order arrive?', 'Из Москвы — СДЭК до пункта выдачи или курьером, либо Авито Доставка. СДЭК считает больший из весов: физический или объёмный.', 'From Moscow via CDEK to a pickup point or by courier, or via Avito Delivery. CDEK charges the greater of physical or volumetric weight.', ['delivery.html', 'Доставка', 'Shipping']],
  ['ship', 'Где мой заказ?', 'Where is my order?', 'Введите код заявки на странице статуса — или спросите Руслана в чате, он проверит и напишет.', 'Enter your request code on the status page, or ask Ruslan in chat and he will check.', ['track.html', 'Статус заказа', 'Order status']],
  ['ship', 'Есть трек-номер?', 'Is there a tracking number?', 'Да, трек будет, когда посылка поедет по России, — пришлём сразу.', 'Yes, you get a tracking number once the parcel is on its way within Russia, and we send it right away.'],
  ['change', 'Как изменить или отменить заказ?', 'How do I change or cancel an order?', 'Пока товар ждёт выкупа в США, напишите нам — отменим или изменим заказ.', 'While the item is waiting to be bought in the US, message us and we will cancel or change the order.', null, true],
  ['change', 'Как оформить возврат?', 'How do I return an item?', 'Если сообщите до отправки из США, постараемся вернуть в магазин. Поэтому мы заранее помогаем с выбором.', 'If you tell us before it leaves the US, we will try to return it to the store. That is why we help you choose in advance.'],
  ['change', 'Что будет, если товар закончится в магазине?', 'What if the item sells out at the store?', 'Вернём деньги или предложим замену — как вам удобнее.', 'We refund you or suggest a replacement, whichever suits you.'],
  ['change', 'Какие документы я получу?', 'What documents will I get?', '', '', null, true],
  ['contact', 'Как с вами связаться?', 'How can I reach you?', 'Пишите Руслану в чат на сайте, в Telegram или оставьте заявку с WhatsApp*, MAX или телефоном — ответим там, где вам удобно.', 'Message Ruslan in the site chat or on Telegram, or send a request with WhatsApp*, MAX or a phone number, and we reply wherever suits you.', null, false, ['9.3', 'WhatsApp']],
  ['contact', 'Руслан — бот или живой человек?', 'Is Ruslan a bot or a real person?', 'Руслан — ИИ-помощник RUUSA*. Если вопрос сложный, он подключит менеджера.', 'Ruslan is RUUSA’s AI assistant*. If a question is complex, he brings in a manager.', null, false, ['10.12']],
];
const FAQ_GROUPS = { price: ['Цена и расчёт', 'Price and estimates'], pay: ['Оплата', 'Payment'], time: ['Сроки и рейсы', 'Timing and flights'],
  trust: ['Подлинность и доверие', 'Authenticity and trust'], what: ['Что можно заказать', 'What you can order'], ship: ['Доставка и статус', 'Delivery and status'],
  change: ['Изменения заказа', 'Order changes'], contact: ['Связь с нами', 'Getting in touch'] };

/** Плоские вопросы и ответы (текст) — для JSON-LD FAQPage и тестов. */
export function faqPlain(lang) {
  const T = (ru, en) => (lang === 'en' ? en : ru);
  return FAQ_DATA.map(([g, qr, qe, ar, ae, , mgr, fn]) => ({ g, q: T(qr, qe),
    a: [T(ar, ae), mgr ? T('Все подробности уточняйте у менеджера.', 'Ask your manager for all the details.') : '', faqFn(lang, fn)].filter(Boolean).join(' ') }));
}

// Сноска ответа: знак * в тексте, строка «* см. п. N.M» под ответом (обычный текст).
function faqFn(lang, fn) {
  if (!fn) return '';
  const see = lang === 'en' ? 'see section' : 'см. п.';
  if (fn[1] === 'WhatsApp') return lang === 'en' ? `* WhatsApp is a service of Meta Platforms Inc.; ${see} ${fn[0]}` : `* WhatsApp — сервис компании Meta Platforms Inc.; ${see} ${fn[0]}`;
  return `* ${see} ${fn[0]}`;
}

function faqItems(L) {
  const { T } = L;
  const ask = (start) => `<p>${T('Все подробности уточняйте у менеджера', 'Ask your manager for all the details')}</p><p class="cta-row"><a class="btn btn-primary btn-sm" href="#lead" data-lead-open>${T('Оставить заявку', 'Send a request')}</a> ${L.tgBtn(start, 'Telegram', 'btn btn-tg btn-sm')}</p>`;
  return FAQ_DATA.map(([g, qr, qe, ar, ae, link, mgr, fn], i) => {
    const txt = T(ar, ae);
    const a = (txt ? `<p>${L.esc(txt)}${link ? ` <a href="${L.href(link[0])}">${T(link[1], link[2])}</a>` : ''}</p>` : '') + (mgr ? ask('site_faq') : '')
      + (fn ? `<p class="small muted">${L.esc(faqFn(L.lang, fn))}</p>` : '');
    return { id: 'q' + (i + 1), g: T(...FAQ_GROUPS[g]), q: L.esc(T(qr, qe)), a };
  });
}

function legalBody(L) {
  const { T, esc } = L;
  const fn = (ru, en) => `<p class="small muted">${esc(T(ru, en))}</p>`;
  return `<h1>${T('Информация для клиентов', 'Customer information')}</h1>
<p class="lead">${T('Здесь собраны условия заказа, правила обработки персональных данных и пояснения к сноскам витрины RUUSA.', 'This page gathers the order terms, personal data rules and the notes behind the RUUSA storefront footnotes.')}</p>
<section aria-labelledby="terms-h"><h2 id="terms-h">${T('Ключевые условия заказа', 'Key order terms')}</h2><ul>
<li>${T('Продавец выкупает товар в США под заказ клиента после первой части оплаты.', 'The seller buys the item in the US for the customer’s order after the first payment.')}</li>
<li>${T('Предоплата 50% при оформлении заказа, остаток 50% — при получении товара*¹.', 'A 50% prepayment when the order is placed; the remaining 50% on receipt of the goods*¹.')}</li>
<li>${T('Доставка по РФ (СДЭК или Авито Доставка) оплачивается по тарифу перевозчика*².', 'Shipping in Russia (CDEK or Avito Delivery) is paid at the carrier’s rate*².')}</li>
<li>${T('Цены на сайте — ориентир по курсу ЦБ РФ на дату расчёта*³; точную стоимость и её состав менеджер сообщает до предоплаты. Доставку по РФ, налог штата США и ввозные платежи, если они есть, менеджер включает в полную сумму до оплаты*⁴.', 'Site prices are estimates at the Bank of Russia rate on the quote date*³; the manager confirms the exact cost and its breakdown before prepayment. Russian shipping, US sales tax and any import charges are included in the full amount your manager names before payment*⁴.')}</li>
<li>${T('Сроки привязаны к ближайшему рейсу и сообщаются как ориентир. Если рейс переносится, клиент выбирает: следующий рейс или возврат предоплаты.', 'Timing follows the next flight and is given as a guide. If a flight moves, the customer chooses: the next flight or a refund of the prepayment.')}</li>
<li>${T('Пока товар ждёт выкупа в США, заказ можно отменить и вернуть предоплату; порядок после выкупа описан в договоре*⁵.', 'While the item is waiting to be bought in the US, the order can be cancelled with a prepayment refund; the steps after purchase are set out in the contract*⁵.')}</li>
</ul>
${fn('*¹ см. п. 8.4 · *² см. п. 12.7 · *³ см. п. 8.3 · *⁴ см. п. 5.1 · *⁵ см. п. 8.1', '*¹ see section 8.4 · *² see section 12.7 · *³ see section 8.3 · *⁴ see section 5.1 · *⁵ see section 8.1')}</section>
<section id="pd" aria-labelledby="pd-h"><h2 id="pd-h">${T('Согласие на обработку персональных данных', 'Consent to personal data processing')}</h2>
<p>${T('Продолжая пользоваться сайтом, ботом или Mini App RUUSA и отправляя заявку, вы даёте RUUSA согласие на обработку ваших данных (имя, контакт в Telegram или телефон, текст заявки) для связи по заявке и выполнения заказа, включая передачу службе доставки. ' + L.privacy.ru + ' ✅', 'By continuing to use the RUUSA website, bot or Mini App and sending a request, you give RUUSA consent to process your data (name, Telegram contact or phone, request text) to contact you about the request and fulfil the order, including sharing it with the delivery service. ' + L.privacy.en + ' ✅').replace('*²', '*')}</p>
${fn('* см. п. 10.3', '* see section 10.3')}</section>
<section aria-labelledby="demo-h"><h2 id="demo-h">${T('Об ознакомительном режиме', 'About preview mode')}</h2><ul>
<li>${T('Сайт работает в ознакомительном режиме*¹: условия заказа подтверждает менеджер, а оплата показана как пример — деньги остаются на вашей карте.', 'The site runs in preview mode*¹: your manager confirms the order terms, and payment is shown as an example, so the money stays on your card.')}</li>
<li>${T('Иллюстрации нарисованы для витрины; названия брендов указаны, чтобы описать товар*².', 'Illustrations are drawn for the storefront; brand names are given to describe the goods*².')}</li>
<li>${T('Страницы открыты для поисковых систем и перечислены в sitemap.xml.', 'Pages are open to search engines and listed in sitemap.xml.')}</li>
</ul>
${fn('*¹ см. п. 15.1 · *² см. п. 7.11, 7.12', '*¹ see section 15.1 · *² see sections 7.11, 7.12')}</section>
<section aria-labelledby="rules-h"><h2 id="rules-h">${T('Как мы везём', 'How we carry goods')}</h2><ul>
<li>${T('Жидкости и парфюмерию везём до 0,5 л на единицу и до 2 л на рейс; запасные аккумуляторы и пауэрбанки путешествуют только в ручной клади*¹.', 'Liquids and fragrance travel at up to 0.5 L per item and 2 L per flight; spare batteries and power banks travel in carry-on only*¹.')}</li>
<li>${T('Удобный формат заказа — от $90 до $10 000 и до 10 кг. Лекарства, БАДы, алкоголь и крупные покупки менеджер проверит по правилам перевозки и ввоза до оплаты*².', 'The best fit is $90 to $10,000 and up to 10 kg. Your manager checks medicines, supplements, alcohol and large purchases against carriage and import rules before payment*².')}</li>
<li>${T('Посылку принимаем после проверки и описи содержимого вместе с менеджером*³.', 'We accept a parcel after checking and listing its contents together with a manager*³.')}</li>
<li>${T('Подарочные карты Apple*⁴ и магазинов США*⁵ — Amazon, Nike, Sephora и других — оформляем по правилам компании, которая выпустила карту. Сертификат RUUSA применяется к любому заказу RUUSA*⁶.', 'Apple*⁴ and US store*⁵ gift cards (Amazon, Nike, Sephora and others) are issued under the rules of the company behind the card. A RUUSA certificate applies to any RUUSA order*⁶.')}</li>
<li>${T('Авито Доставка применяется к заказам, оформленным на Авито, после прибытия товара в Москву; оплату принимает Авито.', 'Avito Delivery applies to orders placed on Avito after the item reaches Moscow; Avito takes the payment.')}</li>
</ul>
${fn('*¹ см. п. 4.3 · *² см. п. 7.4, 5.1 · *³ см. п. 2.5 · *⁴ см. п. 11.3 · *⁵ см. п. 11.4 · *⁶ см. п. 11.1', '*¹ see section 4.3 · *² see sections 7.4, 5.1 · *³ see section 2.5 · *⁴ see section 11.3 · *⁵ see section 11.4 · *⁶ see section 11.1')}</section>
<section id="clauses" aria-labelledby="cl-h"><h2 id="cl-h">${T('Пояснения к сноскам', 'Footnote notes')}</h2>
<p>${T('Знак * в тексте витрины ведёт к пункту из списка ниже.', 'A * in the storefront text points to a section in the list below.')}</p>
<ul class="legal-list">
${L.clauses.map((c) => `<li id="p${c.n.replace('.', '-')}"><strong>${T('п.', 'Section')} ${c.n}.</strong> ${esc(c[L.lang])}</li>`).join('\n')}
</ul></section>
<p class="small muted">${T('Последнее обновление: 15 декабря 2026 года.', 'Last updated: December 15, 2026.')}</p>`;
}

function heroSvg() {
  return `<svg viewBox="0 0 320 200" class="hero-svg" focusable="false"><rect x="0" y="0" width="320" height="200" rx="14" fill="#0E1B2C"/>
<path d="M40 150 Q160 20 280 150" fill="none" stroke="#F2B705" stroke-width="2" stroke-dasharray="6 6"/>
<text x="30" y="178" fill="#F6F3EC" font-size="18" font-family="ui-monospace, Menlo, Consolas, monospace" font-weight="700">USA</text>
<text x="246" y="178" fill="#F6F3EC" font-size="18" font-family="ui-monospace, Menlo, Consolas, monospace" font-weight="700">MOW</text>
<path d="M152 64 l16 6 l-16 6 l4 -6 z" fill="#F2B705"/>
<rect x="112" y="96" width="96" height="62" rx="8" fill="#C2401F"/><rect x="140" y="84" width="40" height="14" rx="4" fill="none" stroke="#C2401F" stroke-width="5"/>
<rect x="124" y="108" width="40" height="22" rx="2" fill="#F6F3EC"/><text x="144" y="123" fill="#0E1B2C" font-size="10" text-anchor="middle" font-family="ui-monospace, Menlo, Consolas, monospace">RUUSA</text></svg>`;
}
