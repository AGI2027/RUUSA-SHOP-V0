// RUUSA-SHOP-V0 · содержимое страниц (RU / en-US). Шаблоны — строки; все данные экранируются через L.esc.
// Динамика (каталог, расчёт, заказ, трекинг) добавляется JS-модулями assets/js/pages/*.js.

const CAT_INFO = {
  perfume: {
    h1: ['Парфюмерия из США', 'Fragrance from the US'],
    lead: ['Нишевые ароматы и американские объёмы, которые посредники обычно не отправляют авиапочтой: флаконы летят в багаже по нормам IATA.', 'Niche scents and US-only sizes that package forwarders usually won’t ship by air: bottles travel in checked baggage within IATA limits.'],
    notes: [[['Флакон — не более 0,5 л; на рейс — не более 2 л парфюмерии и аэрозолей', 'Up to 0.5 L per bottle; no more than 2 L of fragrance and aerosols per flight'], 8],
      [['Стекло упаковываем в защитный кейс', 'Glass is packed in a protective case'], null],
      [['Для ввоза на продажу нужны декларации ЕАЭС и маркировка', 'Resale imports need EAEU declarations and labeling'], 5]],
    fn: [8, 5, 3, 10],
  },
  cosmetics: {
    h1: ['Косметика из США', 'Cosmetics from the US'],
    lead: ['Культовые американские бренды, наборы, мини-форматы и оттенки, которых нет в российской рознице.', 'Cult US brands, sets, minis and shades you won’t find in Russian retail.'],
    notes: [[['Аэрозоли и жидкости — с ограничениями авиаперевозки', 'Aerosols and liquids have air-travel limits'], 8],
      [['Декларации ЕАЭС и маркировка «Честный ЗНАК»', 'EAEU declarations and Chestny ZNAK labeling'], 5],
      [['На часть товаров действуют экспортные ограничения США', 'Some items are subject to US export controls'], 3]],
    fn: [5, 8, 3, 10],
  },
  vitamins: {
    h1: ['Витамины и БАДы', 'Vitamins & Supplements'],
    lead: ['Компактные упаковки популярных американских брендов. Честно: большие банки выгоднее везти посредником.', 'Compact packs from popular US brands. Honestly: big tubs are cheaper through a package forwarder.'],
    notes: [[['БАДы и лекарства регулируются отдельно; лекарства в ДЕМО не предлагаются', 'Supplements and medicines are regulated separately; no medicines in this demo'], 9],
      [['Объёмные банки занимают много места в чемодане — индекс чемодана ниже', 'Bulky tubs take a lot of suitcase space, so their suitcase index is lower'], null]],
    fn: [9, 5, 10],
  },
  apparel: {
    h1: ['Одежда и обувь', 'Apparel & Footwear'],
    lead: ['Лимитированные релизы и лёгкие вещи. Кроссовки в коробке тяжёлые для чемодана — это видно по индексу.', 'Limited releases and light items. Boxed sneakers are heavy for a suitcase, and the index shows it.'],
    notes: [[['Размеры — американские, сверяйте по таблице магазина', 'Sizes are US sizes; check the store’s size chart'], null],
      [['Можем везти без коробки по вашей просьбе — так дешевле доставка по РФ', 'We can travel without the box on request, which lowers Russian shipping'], 15],
      [['Ввоз для продажи декларируется', 'Imports for resale are declared'], 4]],
    fn: [4, 10, 15],
  },
  watches: {
    h1: ['Часы и аксессуары', 'Watches & Accessories'],
    lead: ['Компактные вещи с высокой ценностью на килограмм — то, для чего чемодан подходит лучше всего.', 'Compact, high value per kilogram: exactly what a suitcase is best at.'],
    notes: [[['Размер коробки учитывается в загрузке рейса', 'Box size counts toward the flight load'], null],
      [['Подлинность подтверждается документами магазина', 'Authenticity is backed by store documents'], 10],
      [['Экспортные ограничения США на часть часов', 'US export controls on some watches'], 3]],
    fn: [3, 4, 10],
  },
  jewelry: {
    h1: ['Ювелирные изделия', 'Jewelry'],
    lead: ['Подарки и дизайнерское серебро. Почти всё — в «золотой зоне»: лёгкое и компактное.', 'Gifts and designer silver. Nearly everything sits in the “golden zone”: light and compact.'],
    notes: [[['Пробирный надзор и таможня — вопрос для юриста (LEGAL-CHECK)', 'Assay and customs questions are under legal review (LEGAL-CHECK)'], 4],
      [['Документы о подлинности', 'Authenticity documents'], 10]],
    fn: [4, 3, 10],
  },
  gadgets: {
    h1: ['Смартфоны и гаджеты', 'Phones & Gadgets'],
    lead: ['Носимые устройства и аксессуары. Флагманские смартфоны в РФ часто дешевле цены США с нашей работой — мы так и пишем.', 'Wearables and accessories. Flagship phones are often cheaper in Russia than the US price plus our fee, and we say so.'],
    notes: [[['Литий: только устройства со встроенной батареей; внешние аккумуляторы в чемодане не летят', 'Lithium: devices with built-in batteries only; power banks never go in checked bags'], 8],
      [['Экспортные правила США для электроники', 'US export rules for electronics'], 3]],
    fn: [8, 3, 10],
  },
  'gift-cards': {
    h1: ['Подарочные сертификаты RUUSA', 'RUUSA Gift Certificates'],
    lead: ['Только собственные демо-сертификаты RUUSA: получатель сам выберет товар из США. Карты американских магазинов мы не продаём.', 'RUUSA’s own demo certificates only: the recipient picks any US item. We don’t sell US store gift cards.'],
    notes: [[['Демо-сертификаты не являются платёжным средством', 'Demo certificates are not a means of payment'], 14],
      [['Платёж в демо не списывает средства', 'Demo payments don’t charge you'], 13]],
    fn: [14, 13],
  },
  other: {
    h1: ['Другое — по вашей ссылке', 'Anything else — send a link'],
    lead: ['Пришлите ссылку на товар в магазине США — посчитаем цену в рублях. Ниже — примеры заявок, а не товары в наличии.', 'Send a link to any US store item and we’ll price it in rubles. Below are example requests, not stock.'],
    notes: [[['Границы: от $90 до $10 000, до 10 кг, до 75×45×25 см', 'Limits: $90 to $10,000, up to 10 kg, up to 75×45×25 cm'], null],
      [['Цена в примерах оценочная — точная после проверки ссылки', 'Example prices are estimates; exact after we review the link'], 2],
      [['Экспортные ограничения США', 'US export controls'], 3]],
    fn: [3, 4, 10],
  },
  parcel: {
    h1: ['Посылка — услуга (ДЕМО)', 'Parcel service (DEMO)'],
    lead: ['Передача личных вещей и документов в чемодане курьера. Содержимое проверяется при приёме, запечатанные посылки не принимаются.', 'Hand-carrying personal items and documents in the courier’s suitcase. Contents are inspected at drop-off; sealed parcels are not accepted.'],
    notes: [[['Курьер отвечает за содержимое и обязан его проверить', 'The courier is liable for the contents and must inspect them'], 11],
      [['Услуга существует только в ДЕМО', 'The service exists in the demo only'], 11]],
    fn: [11, 8, 4],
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
<span class="check"><input id="f-dry" name="dry" type="checkbox"><label for="f-dry">${T('Без жидкостей', 'No liquids')}</label></span>
<span class="check"><input id="f-fits" name="fits" type="checkbox"><label for="f-fits">${T('Скрыть «не летит в багаже»', 'Hide “can’t fly in checked bags”')}</label></span>
</div>
<button class="btn btn-ghost" type="reset">${T('Сбросить', 'Reset')}</button>
</form>
<p class="small muted">${T('Индекс чемодана (0–100) — сколько ценности позиция везёт на килограмм и литр багажа с поправкой на спрос. Чем выше, тем выгоднее везти в чемодане.', 'Suitcase index (0–100) shows how much value an item carries per kilogram and liter of baggage, adjusted for demand. Higher means a better fit for the suitcase.')}</p>
<p class="results-count" data-count role="status" aria-live="polite"></p>
<p class="compare-bar" data-compare-bar hidden></p>`;
}

function noscriptList(L, items) {
  const { T, esc } = L;
  return `<noscript><p>${T('Без JavaScript показан простой список с ценами по курсу на дату публикации.', 'Without JavaScript, a plain list is shown with prices at the publication-date rate.')}</p><ul class="plain-list">${items.map((it) => {
    const t = esc(L.lang === 'en' ? it.title_en : it.title_ru);
    const price = it.price_rub_ref != null ? ' — ' + Math.round(it.price_rub_ref).toLocaleString(L.lang === 'en' ? 'en-US' : 'ru-RU') + ' ₽' : '';
    const href = it.sale_mode === 'certificate' ? L.href('gift-cards.html') : L.href('product.html?slug=' + it.slug);
    return `<li><a href="${href}">${esc(it.brand)} · ${t}</a>${price}</li>`;
  }).join('')}</ul></noscript>`;
}

const nf = (L, n, d = 0) => Number(n).toLocaleString(L.lang === 'en' ? 'en-US' : 'ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d });

function catPage(slug) {
  const info = CAT_INFO[slug];
  return {
    path: `catalog/${slug}/index.html`, page: 'catalog', nav: 'catalog', cat: slug,
    title: info.h1, fn: [2, ...info.fn, 12, 15],
    body: (L) => {
      const { T, esc } = L;
      const c = L.cat(slug);
      const items = L.items(slug);
      const markup = c.markup_min === c.markup_max ? `${c.markup_min}%` : `${c.markup_min}–${c.markup_max}%`;
      const extra = slug === 'parcel'
        ? `<aside class="callout warn" aria-labelledby="pc-h"><h2 id="pc-h">${T('Важно про посылки', 'Important about parcels')} ${L.fn(11)}</h2><p>${T('Перевозка чужих посылок требует проверки содержимого. Курьер вскрывает и проверяет каждую посылку при приёме; запечатанные посылки не принимаются. Запрещены жидкости сверх норм, литиевые аккумуляторы, лекарства, ценности и деньги. Услуга работает только в ДЕМО.', 'Carrying third-party parcels requires inspecting contents. The courier opens and checks every parcel at drop-off; sealed parcels are not accepted. Prohibited: liquids beyond limits, lithium batteries, medicines, valuables and cash. The service exists in the demo only.')}</p><p><a class="btn" href="${L.href('parcel.html')}">${T('Подробнее об услуге «Посылка»', 'More about the parcel service')}</a></p></aside>`
        : slug === 'gift-cards'
          ? `<p><a class="btn" href="${L.href('gift-cards.html')}">${T('Выпустить демо-сертификат', 'Issue a demo certificate')}</a></p>`
          : '';
      return `<nav class="crumbs" aria-label="${T('Навигация', 'Breadcrumbs')}"><a href="${L.href('index.html')}">${T('Главная', 'Home')}</a> / <a href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a> / <span aria-current="page">${esc(L.lang === 'en' ? c.title_en : c.title_ru)}</span></nav>
<h1>${esc(T(info.h1[0], info.h1[1]))}</h1>
<p class="lead">${esc(T(info.lead[0], info.lead[1]))}</p>
<section class="know" aria-labelledby="know-h"><h2 id="know-h">${T('Что важно знать', 'Good to know')}</h2><ul>
${info.notes.map(([txt, n]) => `<li>${esc(T(txt[0], txt[1]))}${n ? ' ' + L.fn(n) : ''}</li>`).join('\n')}
${slug !== 'gift-cards' ? `<li>${T('Работа RUUSA в этой категории', 'RUUSA service fee in this category')}: ${markup} ${T('к цене в магазине США', 'on top of the US store price')} ${L.fn(2)}</li>` : ''}
</ul></section>
${extra}
${slug === 'gift-cards' ? '' : filterBar(L, { withCat: false })}
<ul class="grid" data-grid aria-label="${T('Товары', 'Items')}"></ul>
${noscriptList(L, items)}
${slug === 'gift-cards' || slug === 'parcel' ? '' : `<aside class="callout" aria-labelledby="nf-h"><h2 id="nf-h">${T('Не нашли? Пришлите ссылку', 'Can’t find it? Send a link')}</h2><p>${T('Любой товар из магазина США в границах $90–10 000 и до 10 кг — посчитаем по курсу ЦБ.', 'Any US store item between $90 and $10,000 and up to 10 kg, priced at the Bank of Russia rate.')}</p><p><a class="btn" href="${L.href('request.html')}">${T('Заказ по ссылке', 'Order by link')}</a></p></aside>`}`;
    },
  };
}

// ------------------------------------------------------------------ pages
export function PAGES(catalog) {
  return [
    {
      path: 'index.html', page: 'home', title: ['Товары из США по предзаказу', 'US goods on preorder'], fn: [2, 12, 13, 15],
      body: (L) => {
        const { T, esc } = L;
        const top = ['perfume', 'cosmetics', 'watches', 'gadgets', 'jewelry'];
        return `<section class="hero" aria-labelledby="h1">
<div class="hero-text">
<p class="eyebrow">${T('Нью-Йорк → Москва · в чемодане курьера', 'New York → Moscow · in the courier’s suitcase')}</p>
<h1 id="h1">${T('Товары из США — с личной доставкой в чемодане', 'US goods, hand-carried in our suitcase')}</h1>
<p class="lead">${T('Предзаказ: вы платите 50%, мы покупаем в США и привозим ближайшим рейсом. Остаток и доставка по России — когда товар в Москве.', 'Preorder: pay 50%, we buy it in the US and bring it on the next flight. Pay the rest and Russian shipping once it’s in Moscow.')} ${L.fn(2)}</p>
<p class="cta-row"><a class="btn btn-primary" href="${L.href('request.html')}">${T('Рассчитать по ссылке', 'Get a price from a link')}</a> <a class="btn" href="${L.href('catalog/index.html')}">${T('Смотреть каталог', 'Browse the catalog')}</a></p>
</div>
<div class="hero-art" aria-hidden="true">${heroSvg(L)}</div>
</section>
<section class="flight-strip" aria-labelledby="fs-h" data-next-flight>
<h2 id="fs-h" class="visually-hidden">${T('Ближайший рейс', 'Next flight')}</h2>
<p data-flight-text>${T('Ближайший рейс: загружаем данные…', 'Next flight: loading…')}</p>
<p><a href="${L.href('flights.html')}">${T('Все рейсы и загрузка чемодана', 'All flights and suitcase load')}</a></p>
</section>
<section aria-labelledby="steps-h"><h2 id="steps-h">${T('Как это работает — 6 шагов', 'How it works in 6 steps')}</h2>
<ol class="steps">
<li><strong>${T('Ссылка или товар', 'A link or a catalog item')}</strong><span>${T('Выберите в каталоге или пришлите ссылку на магазин США.', 'Pick from the catalog or send a US store link.')}</span></li>
<li><strong>${T('Расчёт и предоплата 50%', 'Quote and 50% deposit')}</strong><span>${T('Цена по курсу ЦБ, расчёт держится 48 часов.', 'Priced at the Bank of Russia rate; the quote holds for 48 hours.')} ${L.fn(12)}</span></li>
<li><strong>${T('Покупка в США', 'We buy it in the US')}</strong><span>${T('Покупаем сами — вам не нужна американская карта.', 'We buy it ourselves, so you don’t need a US card.')}</span></li>
<li><strong>${T('Рейс в чемодане', 'Flight in the suitcase')}</strong><span>${T('Обычный пассажирский рейс с пересадкой, 2–4 раза в месяц.', 'A regular passenger flight with a connection, 2–4 times a month.')}</span></li>
<li><strong>${T('Москва: проверка', 'Moscow: inspection')}</strong><span>${T('Сверяем с заказом, фотографируем, упаковываем.', 'We check it against the order, photograph and pack it.')}</span></li>
<li><strong>${T('Доставка по России', 'Shipping in Russia')}</strong><span>${T('СДЭК до пункта выдачи или курьером.', 'CDEK to a pickup point or by courier.')} ${L.fn(15)}</span></li>
</ol></section>
<section aria-labelledby="cats-h"><h2 id="cats-h">${T('Что выгоднее всего везти в чемодане', 'What’s best to carry in a suitcase')}</h2>
<ul class="tiles">${top.map((s) => catTile(L, s)).join('')}</ul>
<p><a href="${L.href('catalog/index.html')}">${T('Все 10 категорий', 'All 10 categories')}</a></p></section>
<section class="why" aria-labelledby="why-h"><h2 id="why-h">${T('Да, мы дороже посредника', 'Yes, we cost more than a package forwarder')}</h2>
<p>${T('Работа RUUSA — 50–100% к цене в магазине США, и мы показываем её отдельной строкой. За это вы получаете покупку без американской карты, перевозку того, что посредники не везут (например, парфюмерию), проверку в Москве и дату рейса вместо «≈14 дней».', 'RUUSA’s service fee is 50–100% on top of the US store price, and we show it as a separate line. In return you get a purchase without a US card, carriage of things forwarders won’t ship (like fragrance), inspection in Moscow, and a flight date instead of “about 14 days”.')} ${L.fn(2)}</p>
<p><a href="${L.href('how-it-works.html')}">${T('За что вы платите и когда выгоднее посредник', 'What you pay for, and when a forwarder is cheaper')}</a></p></section>
<section class="mini-calc" aria-labelledby="mc-h"><h2 id="mc-h">${T('Быстрый расчёт', 'Quick estimate')}</h2>
<form data-mini-calc class="row-form">
<div class="f-field"><label for="mc-usd">${T('Цена в магазине США, $', 'US store price, $')}</label><input id="mc-usd" name="usd" inputmode="decimal" value="200" autocomplete="off"></div>
<div class="f-field"><label for="mc-cat">${T('Категория', 'Category')}</label><select id="mc-cat" name="cat">${L.catalog.categories.filter((c) => c.slug !== 'gift-cards').map((c) => `<option value="${c.slug}"${c.slug === 'perfume' ? ' selected' : ''}>${esc(L.lang === 'en' ? c.title_en : c.title_ru)}</option>`).join('')}</select></div>
</form>
<div data-mini-out role="status" aria-live="polite" class="mini-out"></div>
<p><a href="${L.href('calculator.html')}">${T('Полный калькулятор с весом и фиксацией расчёта', 'Full calculator with weight and quote lock')}</a></p></section>
<section class="bv-band" aria-labelledby="bv-h"><h2 id="bv-h">Beauty Vibe</h2>
<p>${T('Косметика и ароматы — в нашем партнёрском бьюти-магазине Beauty Vibe. Заказы из него оформляются здесь, в RUUSA.', 'Cosmetics and fragrance live in our partner beauty store, Beauty Vibe. Its orders are placed here, at RUUSA.')}</p>
<p><a class="btn" href="https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/${L.lang === 'en' ? 'en/' : ''}">${T('Перейти в Beauty Vibe', 'Visit Beauty Vibe')} →</a></p></section>
<section class="gift-band" aria-labelledby="gb-h"><h2 id="gb-h">${T('Подарите выбор из США', 'Give a choice from the US')}</h2>
<p>${T('Сертификат RUUSA: получатель сам выберет товар, мы привезём. В ДЕМО код не действителен.', 'A RUUSA certificate: the recipient picks the item, we bring it. In the demo the code isn’t valid.')} ${L.fn(14)}</p>
<p><a class="btn" href="${L.href('gift-cards.html')}">${T('Сертификаты RUUSA', 'RUUSA certificates')}</a></p></section>
<section aria-labelledby="faq-h"><h2 id="faq-h">${T('Частые вопросы', 'Common questions')}</h2>
${faqItems(L).slice(0, 5).map(faqHtml).join('\n')}
<p><a href="${L.href('faq.html')}">${T('Все вопросы', 'All questions')}</a></p></section>
<section class="reviews" aria-labelledby="rv-h"><h2 id="rv-h">${T('Отзывы', 'Reviews')}</h2>
<p>${T('Отзывы появятся после первых реальных заказов. Мы не публикуем выдуманные отзывы и счётчики клиентов.', 'Reviews will appear after the first real orders. We don’t publish made-up reviews or customer counters.')}</p></section>`;
      },
    },
    {
      path: 'how-it-works.html', page: 'how', title: ['Как это работает и почему дороже', 'How it works and why we cost more'], fn: [2, 4, 8, 10, 12, 15],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Как это работает', 'How it works')}</h1>
<p class="lead">${T('RUUSA — предзаказ товаров из США. Склада нет: мы покупаем товар после вашей предоплаты и привозим его в чемодане курьера обычным пассажирским рейсом.', 'RUUSA is a preorder service for US goods. There’s no warehouse: we buy the item after your deposit and bring it in the courier’s checked bag on a regular passenger flight.')}</p>
<section aria-labelledby="chain-h"><h2 id="chain-h">${T('Цепочка заказа', 'The order chain')}</h2>
<ol class="steps">
<li><strong>${T('Расчёт', 'Quote')}</strong><span>${T('Цена США × курс ЦБ × (1 + работа RUUSA). Расчёт держится 48 часов.', 'US price × Bank of Russia rate × (1 + RUUSA fee). The quote holds for 48 hours.')} ${L.fn(12)}</span></li>
<li><strong>${T('Предоплата 50%', '50% deposit')}</strong><span>${T('В ДЕМО — имитация, деньги не списываются.', 'In the demo it’s simulated; no money is charged.')} ${L.fn(13)}</span></li>
<li><strong>${T('Покупка в США', 'Purchase in the US')}</strong><span>${T('Сверяем чек с заказом.', 'We match the receipt to the order.')}</span></li>
<li><strong>${T('Рейс', 'Flight')}</strong><span>${T('2 места багажа по 23 кг, 75×50×30 см; полезная загрузка ≈ 41 кг и ≈ 157 л.', '2 checked bags of 23 kg, 75×50×30 cm; usable load ≈ 41 kg and ≈ 157 L.')}</span></li>
<li><strong>${T('Москва', 'Moscow')}</strong><span>${T('Проверка, фото, упаковка, замеры. Оплата остатка.', 'Inspection, photos, packing, measuring. Balance payment.')}</span></li>
<li><strong>${T('Доставка по РФ', 'Shipping in Russia')}</strong><span>${T('СДЭК по расчётному весу; оплачивается отдельно.', 'CDEK by chargeable weight, paid separately.')} ${L.fn(15)}</span></li>
</ol></section>
<section class="why" aria-labelledby="why-h"><h2 id="why-h">${T('Да, мы дороже посредника — вот за что вы платите', 'Yes, we cost more than a package forwarder — here’s what you pay for')}</h2>
<ul class="cards-4">
<li><h3>${T('Мы покупаем за вас', 'We buy it for you')}</h3><p>${T('Не нужны американская карта, адрес в США и аккаунт у посредника. Вы присылаете ссылку и получаете одну цену в рублях.', 'No US card, US address or forwarder account needed. You send a link and get one ruble price.')}</p></li>
<li><h3>${T('Везём то, что посредники не везут', 'We carry what forwarders won’t')}</h3><p>${T('Парфюмерию посредники обычно не отправляют авиапочтой. В багаже пассажира флаконы летят по нормам IATA — до 0,5 л на флакон.', 'Forwarders usually won’t air-ship fragrance. In a passenger’s checked bag, bottles fly within IATA limits, up to 0.5 L each.')} ${L.fn(8)}</p></li>
<li><h3>${T('Проверка в Москве до отправки', 'Inspection in Moscow before shipping')}</h3><p>${T('Так устроен процесс: сверка с заказом, фото, упаковка и замеры. Подлинность подтверждается документами магазина.', 'That’s how the process works: matching the order, photos, packing and measuring. Authenticity is backed by store documents.')} ${L.fn(10)}</p></li>
<li><h3>${T('Дата рейса, а не «≈14 дней»', 'A flight date, not “about 14 days”')}</h3><p>${T('Срок привязан к ближайшему рейсу и дате приёма заказов. Если рейс перенесут, вы выберете: ждать следующий или вернуть предоплату.', 'Timing follows the next flight and its order cutoff. If a flight moves, you choose: wait for the next one or get the deposit back.')}</p></li>
</ul></section>
<section aria-labelledby="ex-h"><h2 id="ex-h">${T('Пример: часы за $200', 'Example: a $200 watch')}</h2>
<p>${T('Иллюстрация с округлёнными цифрами (курс 82,80 ₽/$). Тарифы посредников разные — это типовой порядок величин, а не предложение конкретной компании.', 'An illustration with rounded numbers (rate 82.80 RUB/$). Forwarder rates vary; this is a typical order of magnitude, not any company’s offer.')} ${L.fn(2)}</p>
<div class="table-wrap" tabindex="0" role="region" aria-label="${T('Сравнение маршрутов покупки', 'Comparing purchase routes')}"><table>
<caption>${T('Сравнение маршрутов покупки (ориентир, ДЕМО)', 'Comparing purchase routes (estimate, DEMO)')}</caption>
<thead><tr><th scope="col">${T('Маршрут', 'Route')}</th><th scope="col">${T('Как считается', 'How it’s calculated')}</th><th scope="col">${T('Итого ≈', 'Total ≈')}</th></tr></thead>
<tbody>
<tr><th scope="row">${T('Посредник (комиссия ~7%, авиадоставка ~$24/кг)', 'Forwarder (~7% fee, air ~$24/kg)')}</th><td>(200 + 14 + 24) $ × 82,80</td><td>${T('≈ 19 700 ₽ + ваша покупка в США, карта и время', '≈ RUB 19,700 + your own US purchase, card and time')}</td></tr>
<tr><th scope="row">${T('RUUSA (часы, работа 60%)', 'RUUSA (watches, 60% fee)')}</th><td>200 $ × 82,80 × 1,6</td><td>${T('≈ 26 500 ₽ + СДЭК по России', '≈ RUB 26,500 + CDEK in Russia')} ${L.fn(15)}</td></tr>
</tbody></table></div>
<p>${T('Мы дороже примерно на треть. Если для вас это главное — выбирайте посредника.', 'We cost roughly a third more. If that matters most to you, choose a forwarder.')}</p></section>
<section class="two-col" aria-labelledby="when-h"><h2 id="when-h">${T('Когда выгоднее посредник', 'When a forwarder is the better deal')}</h2>
<div><h3>${T('Посредник подойдёт лучше, если', 'A forwarder fits better if')}</h3><ul>
<li>${T('нужна минимальная цена;', 'you want the lowest price;')}</li>
<li>${T('вещь недорогая и тяжёлая (БАДы в больших банках, обувь в коробках);', 'the item is cheap and heavy (big supplement tubs, boxed shoes);')}</li>
<li>${T('у вас есть американская карта и время разбираться с выкупом.', 'you have a US card and time to handle the purchase yourself.')}</li></ul></div>
<div><h3>${T('RUUSA — если', 'RUUSA fits if')}</h3><ul>
<li>${T('это парфюм или подарок к дате;', 'it’s a fragrance or a gift for a date;')}</li>
<li>${T('вещь редкая или лимитированная;', 'the item is rare or limited;')}</li>
<li>${T('нужна одна цена в рублях «под ключ» и проверка в Москве.', 'you want one all-in ruble price and inspection in Moscow.')}</li></ul></div></section>
<section aria-labelledby="formula-h"><h2 id="formula-h">${T('Как считаем', 'How we calculate')}</h2>
<pre class="formula">${T(`цена в США, ₽   = цена $ × курс ЦБ           (округление до копейки)
цена товара, ₽  = цена в США, ₽ × (1 + наценка)  (наценка 50–100%)
предоплата, ₽   = цена товара × 50%
доставка по РФ  = тариф СДЭК по max(вес, Д×Ш×В/5000) — отдельно`, `US price, RUB   = price $ × Bank of Russia rate   (rounded to the kopeck)
goods price     = US price, RUB × (1 + markup)    (markup 50–100%)
deposit         = goods price × 50%
Russian shipping = CDEK rate on max(weight, L×W×H/5000) — separate`)}</pre>
<p>${T('Не входит в ориентир: доставка по РФ', 'Not included in the estimate: shipping in Russia')} ${L.fn(15)}, ${T('таможенные платежи', 'customs payments')} ${L.fn(4)}, ${T('налог штата США.', 'US sales tax.')}</p>
<p><a class="btn btn-primary" href="${L.href('calculator.html')}">${T('Открыть калькулятор', 'Open the calculator')}</a></p></section>
<section aria-labelledby="no-h"><h2 id="no-h">${T('Чего мы не делаем', 'What we don’t do')}</h2><ul>
<li>${T('Не показываем таймеры «осталось 2 часа» и «осталось 2 шт.». Единственный срок — дата приёма заказов на рейс.', 'No “2 hours left” or “only 2 left” timers. The only deadline is the flight’s order cutoff.')}</li>
<li>${T('Не продаём подарочные карты американских магазинов.', 'We don’t sell US store gift cards.')} ${L.fn(14)}</li>
<li>${T('Не возим внешние аккумуляторы в чемодане и жидкости сверх норм.', 'No power banks in checked bags and no liquids beyond limits.')} ${L.fn(8)}</li>
<li>${T('Не обещаем «≈14 дней» — только дату рейса.', 'We don’t promise “about 14 days”, only a flight date.')}</li></ul></section>`;
      },
    },
    {
      path: 'catalog/index.html', page: 'catalog', nav: 'catalog', title: ['Каталог', 'Catalog'], fn: [2, 3, 8, 10, 12, 15],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Каталог', 'Catalog')}</h1>
<p class="lead">${T(`${catalog.items.length} демо-позиций в 10 категориях. Цены — ориентир по курсу ЦБ, с отдельной строкой «работа RUUSA».`, `${catalog.items.length} demo items in 10 categories. Prices are estimates at the Bank of Russia rate, with RUUSA’s fee on its own line.`)} ${L.fn(2)}</p>
<ul class="tiles">${CATS.map((s) => catTile(L, s)).join('')}</ul>
<h2 id="all-h">${T('Все товары', 'All items')}</h2>
${filterBar(L, { withCat: true })}
<ul class="grid" data-grid aria-labelledby="all-h"></ul>
${noscriptList(L, catalog.items)}`;
      },
    },
    ...CATS.map(catPage),
    {
      path: 'product.html', page: 'product', nav: 'catalog', title: ['Карточка товара', 'Item details'], fn: [2, 3, 4, 5, 8, 10, 12, 15],
      body: (L) => {
        const { T } = L;
        return `<nav class="crumbs" aria-label="${T('Навигация', 'Breadcrumbs')}"><a href="${L.href('index.html')}">${T('Главная', 'Home')}</a> / <a href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a> / <span data-crumb-cat></span></nav>
<article class="product" data-product>
<h1 data-title>${T('Карточка товара', 'Item details')}</h1>
<p data-product-status role="status">${T('Загружаем товар…', 'Loading the item…')}</p>
<noscript><p>${T('Карточка товара работает с JavaScript. Откройте каталог — там есть список товаров.', 'Item details need JavaScript. Open the catalog for a plain list.')} <a href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a></p></noscript>
</article>`;
      },
    },
    {
      path: 'compare.html', page: 'compare', nav: 'catalog', title: ['Сравнение товаров', 'Compare items'], fn: [2, 8, 12, 15],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Сравнение товаров', 'Compare items')}</h1>
<p class="lead">${T('До трёх товаров рядом: цена, работа RUUSA, вес, габариты и индекс чемодана. Отметьте «Сравнить» на карточках каталога.', 'Up to three items side by side: price, RUUSA fee, weight, size and suitcase index. Tick “Compare” on catalog cards.')}</p>
<div data-compare role="region" aria-live="polite" aria-label="${T('Таблица сравнения', 'Comparison table')}"></div>
<noscript><p>${T('Сравнение работает с JavaScript.', 'Comparison needs JavaScript.')}</p></noscript>
<p><a href="${L.href('catalog/index.html')}">${T('Вернуться в каталог', 'Back to the catalog')}</a></p>`;
      },
    },
    {
      path: 'calculator.html', page: 'calculator', title: ['Калькулятор предзаказа', 'Preorder calculator'], fn: [2, 4, 7, 12, 15],
      body: (L) => {
        const { T, esc } = L;
        return `<h1>${T('Калькулятор предзаказа', 'Preorder calculator')}</h1>
<p class="lead">${T('Считаем на вашем устройстве по формулам ядра RUUSA. Кнопка «Зафиксировать» отправляет расчёт на сервер и держит его 48 часов.', 'We calculate on your device using RUUSA’s core formulas. “Lock” sends the quote to the server and holds it for 48 hours.')} ${L.fn(12)}</p>
<div class="calc-layout">
<form class="calc-form" data-calc novalidate>
<div class="f-field"><label for="c-url">${T('Ссылка на товар в магазине США (необязательно)', 'Link to the item in a US store (optional)')}</label>
<input id="c-url" name="url" type="url" inputmode="url" autocomplete="off" placeholder="https://www.example.com/item" aria-describedby="c-url-h">
<p class="hint" id="c-url-h">${T('Ссылку мы не открываем автоматически и цену по ней не подтягиваем. Параметры после «?» отбрасываются.', 'We don’t open the link automatically or pull a price from it. Anything after “?” is dropped.')}</p></div>
<div class="f-field"><label for="c-usd">${T('Цена в магазине США, $', 'US store price, $')}</label>
<input id="c-usd" name="usd" inputmode="decimal" autocomplete="off" value="200" required aria-describedby="c-usd-h c-usd-e">
<p class="hint" id="c-usd-h">${T('От 90 до 10 000 $ — границы демо. Можно с запятой: 199,99. Без налога штата.', 'Between $90 and $10,000 (demo limits). Sales tax not included.')}</p>
<p class="error" id="c-usd-e" data-err="usd" hidden></p></div>
<div class="f-field"><label for="c-cat">${T('Категория', 'Category')}</label>
<select id="c-cat" name="cat" aria-describedby="c-cat-h">${catalog.categories.filter((c) => c.slug !== 'gift-cards').map((c) => `<option value="${c.slug}"${c.slug === 'other' ? ' selected' : ''}>${esc(L.lang === 'en' ? c.title_en : c.title_ru)}</option>`).join('')}</select>
<p class="hint" id="c-cat-h" data-markup-hint></p></div>
<fieldset class="f-dims"><legend>${T('Вес и размеры в упаковке (необязательно)', 'Packed weight and size (optional)')}</legend>
<div class="dims-row">
<div class="f-field"><label for="c-kg">${T('Вес, кг', 'Weight, kg')}</label><input id="c-kg" name="kg" inputmode="decimal" autocomplete="off" value="0.5"></div>
<div class="f-field"><label for="c-l">${T('Длина, см', 'Length, cm')}</label><input id="c-l" name="l" inputmode="decimal" autocomplete="off" value="20"></div>
<div class="f-field"><label for="c-w">${T('Ширина, см', 'Width, cm')}</label><input id="c-w" name="w" inputmode="decimal" autocomplete="off" value="15"></div>
<div class="f-field"><label for="c-h">${T('Высота, см', 'Height, cm')}</label><input id="c-h" name="h" inputmode="decimal" autocomplete="off" value="10"></div>
</div>
<p class="error" data-err="dims" hidden></p>
</fieldset>
</form>
<section class="calc-out" aria-labelledby="co-h">
<h2 id="co-h">${T('Расчёт', 'Estimate')} <span class="tag" data-calc-mode>${T('предварительно', 'preliminary')}</span></h2>
<div data-calc-out role="status" aria-live="polite"></div>
<div class="cta-col">
<button class="btn btn-primary" type="button" data-lock>${T('Зафиксировать на 48 ч', 'Lock for 48 hours')}</button>
<a class="btn" href="${L.href('preorder.html')}" data-to-preorder>${T('Предзаказать по этому расчёту', 'Preorder with this estimate')}</a>
</div>
<div data-lock-out role="status" aria-live="polite"></div>
</section>
</div>
<noscript><p class="callout">${T('Калькулятор работает с JavaScript. Формулы — на странице «Как это работает».', 'The calculator needs JavaScript. The formulas are on “How it works”.')}</p></noscript>`;
      },
    },
    {
      path: 'preorder.html', page: 'preorder', title: ['Оформление предзаказа', 'Place a preorder'], fn: [1, 6, 7, 12, 13, 15],
      body: (L) => {
        const { T } = L;
        return `<p class="partner-note" data-bvs-note hidden>${T('Оформление через RUUSA — партнёра Beauty Vibe', 'Checkout by RUUSA, Beauty Vibe’s partner')}</p>
<h1>${T('Оформление предзаказа', 'Place a preorder')}</h1>
<ol class="progress" aria-label="${T('Шаги оформления', 'Checkout steps')}">
<li data-step-ind="1" aria-current="step">1 · ${T('Расчёт', 'Quote')}</li>
<li data-step-ind="2">2 · ${T('Подтверждение', 'Confirmation')}</li>
<li data-step-ind="3">3 · ${T('Оплата (ДЕМО)', 'Payment (DEMO)')}</li>
</ol>
<p class="callout small">${T('Это демонстрация: заказ и демо-оплата не создают обязательств, деньги не списываются, данные карты и контакты не запрашиваются.', 'This is a demo: the order and demo payment create no obligations, no money is charged, and no card details or contacts are requested.')} ${L.fns(1, 6, 13)}</p>
<section class="step" data-step="1" aria-labelledby="s1-h">
<h2 id="s1-h">${T('Шаг 1. Расчёт', 'Step 1. Quote')}</h2>
<div data-summary></div>
<form data-s1 novalidate>
<div class="f-field"><span class="label" id="alias-l">${T('Как к вам обращаться (демо-псевдоним)', 'How we address you (demo alias)')}</span>
<p class="alias"><output data-alias aria-labelledby="alias-l"></output> <button class="btn btn-ghost btn-sm" type="button" data-alias-new>${T('Другой псевдоним', 'Another alias')}</button></p>
<p class="hint">${T('Псевдоним создаётся автоматически — в ДЕМО не нужны имя, телефон или e-mail.', 'The alias is generated for you; the demo needs no name, phone or email.')} ${L.fn(6)}</p></div>
<div class="hp" aria-hidden="true"><label for="website">Website</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<button class="btn btn-primary" type="submit" data-s1-btn>${T('Получить код заказа (ДЕМО)', 'Get an order code (DEMO)')}</button>
</form>
<div data-s1-out role="status" aria-live="polite"></div>
</section>
<section class="step" data-step="2" aria-labelledby="s2-h" hidden>
<h2 id="s2-h">${T('Шаг 2. Подтверждение', 'Step 2. Confirmation')}</h2>
<form data-s2 novalidate>
<fieldset><legend>${T('Подтвердите условия (все три пункта)', 'Confirm the terms (all three)')}</legend>
<p class="check"><input type="checkbox" id="ok1" name="ok1"><label for="ok1" data-ok1-text>${T('Я понимаю, что это предзаказ: товар будет куплен в США после предоплаты и привезён ближайшим рейсом.', 'I understand this is a preorder: the item is bought in the US after the deposit and brought on the next flight.')}</label></p>
<p class="check"><input type="checkbox" id="ok2" name="ok2"><label for="ok2">${T('Доставка по РФ оплачивается отдельно, когда товар в Москве.', 'Shipping within Russia is paid separately once the item is in Moscow.')} ${L.fn(15)}</label></p>
<p class="check"><input type="checkbox" id="ok3" name="ok3"><label for="ok3">${T('Это ДЕМО: оплата не списывается, обязательств не возникает.', 'This is a DEMO: no payment is charged and no obligations arise.')} ${L.fns(1, 13)}</label></p>
</fieldset>
<button class="btn btn-primary" type="submit" data-s2-btn disabled>${T('Подтвердить расчёт', 'Confirm the quote')}</button>
</form>
<div data-s2-out role="status" aria-live="polite"></div>
</section>
<section class="step" data-step="3" aria-labelledby="s3-h" hidden>
<h2 id="s3-h">${T('Шаг 3. Оплата (ДЕМО)', 'Step 3. Payment (DEMO)')}</h2>
<div class="demo-pay">
<p data-pay-sum></p>
<p class="small">${T('Здесь нет полей карты и логотипов платёжных систем. Кнопка только отмечает предоплату в демо-системе.', 'There are no card fields or payment logos here. The button only marks the deposit in the demo system.')} ${L.fn(13)}</p>
<button class="btn btn-demo" type="button" data-pay-btn>${T('Имитировать оплату (ДЕМО)', 'Simulate payment (DEMO)')}</button>
</div>
<div data-s3-out role="status" aria-live="polite"></div>
</section>
<noscript><p class="callout">${T('Оформление работает с JavaScript. Без него ничего не отправляется.', 'Checkout needs JavaScript. Without it nothing is sent.')}</p></noscript>`;
      },
    },
    {
      path: 'track.html', page: 'track', title: ['Трекинг заказа', 'Order tracking'], fn: [1, 13, 15],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Трекинг заказа', 'Order tracking')}</h1>
<p class="lead">${T('Введите код заказа вида RU-XXXXXX. Статусы ставит ядро RUUSA; в ДЕМО после предоплаты их двигает администратор.', 'Enter an order code like RU-XXXXXX. Statuses come from the RUUSA core; in the demo, an admin moves them after the deposit.')}</p>
<form class="row-form" data-track-form novalidate>
<div class="f-field"><label for="t-code">${T('Код заказа (RU-XXXXXX)', 'Order code (RU-XXXXXX)')}</label>
<input id="t-code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="RU-7KQ4MZ" aria-describedby="t-code-e"></div>
<button class="btn btn-primary" type="submit">${T('Показать', 'Show')}</button>
<p class="error" id="t-code-e" data-err="code" hidden></p>
</form>
<section aria-labelledby="ex-h"><h2 id="ex-h" class="h3">${T('Попробуйте пример (ДЕМО)', 'Try an example (DEMO)')}</h2>
<ul class="chips">
<li><a class="chip" href="#RU-DEMO01">RU-DEMO01 · ${T('В пути (рейс)', 'In transit (flight)')}</a></li>
<li><a class="chip" href="#RU-DEMO02">RU-DEMO02 · ${T('В Москве', 'In Moscow')}</a></li>
<li><a class="chip" href="#RU-DEMO03">RU-DEMO03 · ${T('Вручён', 'Delivered')}</a></li>
</ul>
<p class="small muted">${T('Коды-примеры содержат цифры 0 и 1, которых нет в настоящих кодах, и работают даже без сервера.', 'Example codes contain 0 and 1, which never appear in real codes, and work even without the server.')}</p>
<p data-recent class="small"></p></section>
<section data-track-out aria-live="polite" aria-label="${T('Результат', 'Result')}"></section>
<noscript><p class="callout">${T('Трекинг работает с JavaScript.', 'Tracking needs JavaScript.')}</p></noscript>`;
      },
    },
    {
      path: 'flights.html', page: 'flights', title: ['Рейсы', 'Flights'], fn: [1, 4, 8],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Рейсы', 'Flights')}</h1>
<p class="lead">${T('Мы возим заказы в чемодане обычным пассажирским рейсом с пересадкой, 2–4 раза в месяц. Даты ниже — план; в ДЕМО они условные.', 'We carry orders in checked baggage on regular passenger flights with a connection, 2–4 times a month. Dates below are planned; in the demo they’re fictional.')}</p>
<section class="boarding" aria-labelledby="bp-h" data-flight>
<h2 id="bp-h">${T('Ближайший вылет', 'Next departure')} <span class="tag">${T('условные даты (ДЕМО)', 'fictional dates (DEMO)')}</span></h2>
<div class="bp-card" data-bp><p>${T('Загружаем данные рейса…', 'Loading flight data…')}</p></div>
</section>
<section aria-labelledby="load-h"><h2 id="load-h">${T('Загрузка чемодана', 'Suitcase load')}</h2>
<p class="small muted">${T('2 места по 23 кг: полезная загрузка 41,4 кг (резерв 10% на упаковку), объём 157,5 л (70% заполнения), жидкости и аэрозоли — до 2 л на рейс.', '2 bags of 23 kg: usable load 41.4 kg (10% packing reserve), volume 157.5 L (70% fill), liquids and aerosols up to 2 L per flight.')} ${L.fn(8)}</p>
<div class="meters" data-meters></div></section>
<section aria-labelledby="q-h"><h2 id="q-h">${T('Очередь рейса', 'Flight queue')} <span class="tag">${T('пример', 'example')}</span></h2>
<p class="small muted">${T('Обезличенный пример: без псевдонимов и цен. Предоплаченные заказы грузятся первыми.', 'An anonymized example: no aliases or prices. Prepaid orders load first.')}</p>
<div class="table-wrap" tabindex="0" role="region" aria-label="${T('Пример очереди', 'Example queue')}"><table><caption class="visually-hidden">${T('Пример очереди', 'Example queue')}</caption>
<thead><tr><th scope="col">#</th><th scope="col">${T('Категория', 'Category')}</th><th scope="col">${T('Вес', 'Weight')}</th><th scope="col">${T('Объём', 'Volume')}</th><th scope="col">${T('Статус', 'Status')}</th></tr></thead>
<tbody>
${[['Парфюмерия', 'Fragrance', '0,4', '0.4', '0,7', '0.7', 'предоплачен', 'prepaid'], ['Часы', 'Watches', '0,35', '0.35', '1,2', '1.2', 'предоплачен', 'prepaid'], ['Косметика', 'Cosmetics', '0,8', '0.8', '2,1', '2.1', 'предоплачен', 'prepaid'], ['Гаджеты', 'Gadgets', '0,5', '0.5', '1,8', '1.8', 'принят клиентом', 'accepted'], ['Одежда и обувь', 'Apparel', '1,6', '1.6', '12,0', '12.0', 'рассчитан', 'quoted']].map((r, i) => `<tr><td>${i + 1}</td><td>${T(r[0], r[1])}</td><td>${T(r[2], r[3])} ${T('кг', 'kg')}</td><td>${T(r[4], r[5])} ${T('л', 'L')}</td><td>${T(r[6], r[7])}</td></tr>`).join('\n')}
</tbody></table></div></section>
<section aria-labelledby="up-h"><h2 id="up-h">${T('Следующие рейсы', 'Upcoming flights')} <span class="tag">${T('пример', 'example')}</span></h2>
<ul class="plain-list" data-upcoming></ul></section>
<section aria-labelledby="man-h"><h2 id="man-h">${T('Манифест и лимит 10 000 €', 'Manifest and the €10,000 limit')} <span class="tag">${T('пример', 'example')}</span></h2>
<p>${T('Сумма закупки рейса сверяется с лимитом личного ввоза 10 000 € и 50 кг: в ДЕМО — предупреждение, в рабочей версии — стоп-условие после проверки юристом.', 'Each flight’s purchase total is checked against the €10,000 / 50 kg personal import limit: a warning in the demo, a hard stop in production after legal review.')} ${L.fn(4)}</p>
<div class="meter-row"><label for="m-eur">${T('Закупка рейса (пример)', 'Flight purchase total (example)')}</label><meter id="m-eur" min="0" max="10000" low="8000" high="9999" optimum="0" value="6200">6200</meter><span>${T('6 200 € из 10 000 € (62%)', '€6,200 of €10,000 (62%)')}</span></div></section>
<section aria-labelledby="mv-h"><h2 id="mv-h">${T('Если рейс перенесут', 'If a flight moves')}</h2>
<p>${T('Мы сообщим и предложим следующий рейс или возврат предоплаты. В рабочей версии эти условия войдут в договор (проверка юристом).', 'We’ll let you know and offer the next flight or a deposit refund. In production these terms go into the contract (under legal review).')}</p></section>`;
      },
    },
    {
      path: 'delivery.html', page: 'delivery', title: ['Доставка по России', 'Shipping in Russia'], fn: [2, 15],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Доставка по России', 'Shipping in Russia')}</h1>
<p class="lead">${T('Маршрут — только Москва → вы, после того как товар прибыл в Москву, проверен и упакован. Основной перевозчик — СДЭК: пункт выдачи (ПВЗ) или курьер.', 'Route: Moscow → you only, after the item arrives in Moscow and is checked and packed. Main carrier: CDEK, to a pickup point or by courier.')} ${L.fn(15)}</p>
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
<button class="btn btn-primary" type="submit">${T('Рассчитать (ДЕМО-ориентир)', 'Estimate (DEMO)')}</button>
</form>
<section class="calc-out" aria-labelledby="do-h"><h2 id="do-h">${T('Расчётный вес и стоимость', 'Chargeable weight and cost')}</h2>
<div data-weight-out role="status" aria-live="polite"></div>
<div data-delivery-out role="status" aria-live="polite"></div></section>
</div>
<section aria-labelledby="w-h"><h2 id="w-h">${T('Почему расчётный вес', 'Why chargeable weight')}</h2>
<p>${T('СДЭК берёт больший из двух весов: физический или объёмный (Д×Ш×В / 5000). Расчёт только по физическому весу мы не используем. Максимум отправления: 10 кг и 75×45×25 см — это до 16,875 кг объёмного веса (тарифицируется около 17 кг).', 'CDEK charges the greater of physical or volumetric weight (L×W×H / 5000). We never price by physical weight alone. Max parcel: 10 kg and 75×45×25 cm, up to 16.875 kg volumetric (billed as about 17 kg).')}</p>
<p>${T('Компактная упаковка — дешевле доставка. Хотите без коробки? Отметьте это при заказе.', 'Compact packing means cheaper shipping. Want it without the box? Mention it when ordering.')}</p></section>
<section aria-labelledby="av-h"><h2 id="av-h">${T('Авито Доставка', 'Avito Delivery')}</h2>
<p>${T('Только для заказов, оформленных на Авито, и только после прихода товара в Москву. Схема с предоплатой 50% на сайте с Авито Доставкой не совмещается: Авито принимает полную оплату на своей площадке. Комиссию и тариф показывает кабинет Авито.', 'Only for orders placed on Avito, and only after the item arrives in Moscow. The site’s 50% deposit flow can’t be combined with Avito Delivery, because Avito takes the full payment on its own platform. Avito’s dashboard shows its fee and rate.')} ${L.fn(14)}</p></section>
<section aria-labelledby="dm-h"><h2 id="dm-h">${T('Что в ДЕМО', 'What’s in the demo')}</h2>
<p>${T('Тарифы — ДЕМО-ориентиры по четырём зонам, а не тарифы СДЭК. Пункты выдачи появятся только из виджета СДЭК после договора с перевозчиком.', 'Rates are demo estimates for four zones, not CDEK rates. Pickup points will come from the CDEK widget only after a carrier contract.')} ${L.fns(2, 15)}</p></section>`;
      },
    },
    {
      path: 'gift-cards.html', page: 'gifts', title: ['Подарочные сертификаты RUUSA', 'RUUSA gift certificates'], fn: [1, 13, 14],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Подарочные сертификаты RUUSA', 'RUUSA gift certificates')}</h1>
<p class="lead">${T('Наш собственный сертификат: получатель сам выберет товар из США — мы привезём. В ДЕМО код генерируется на вашем устройстве и не действителен.', 'Our own certificate: the recipient picks any US item and we bring it. In the demo, the code is generated on your device and isn’t valid.')} ${L.fn(14)}</p>
<div class="calc-layout">
<form class="calc-form" data-gift novalidate>
<fieldset><legend>${T('Номинал', 'Amount')}</legend><div class="radio-grid" data-denoms></div></fieldset>
<fieldset><legend>${T('Оформление', 'Design')}</legend>
<p class="check"><input type="radio" name="theme" id="th-ny" value="ny" checked><label for="th-ny">${T('Новый год', 'New Year')}</label></p>
<p class="check"><input type="radio" name="theme" id="th-bd" value="bd"><label for="th-bd">${T('День рождения', 'Birthday')}</label></p>
<p class="check"><input type="radio" name="theme" id="th-nt" value="nt"><label for="th-nt">${T('Нейтральный', 'Neutral')}</label></p>
</fieldset>
<p class="check"><input type="checkbox" id="g-ok" name="ok"><label for="g-ok">${T('Я понимаю: это ДЕМО, сертификат не является платёжным средством, деньги не списываются.', 'I understand: this is a DEMO; the certificate is not a means of payment and no money is charged.')} ${L.fns(13, 14)}</label></p>
<button class="btn btn-demo" type="submit" data-gift-btn disabled>${T('Купить (ДЕМО)', 'Buy (DEMO)')}</button>
</form>
<section class="calc-out" aria-labelledby="gp-h"><h2 id="gp-h">${T('Предпросмотр', 'Preview')}</h2>
<div data-gift-preview></div>
<div data-gift-out role="status" aria-live="polite"></div></section>
</div>
<section aria-labelledby="us-h"><h2 id="us-h">${T('Подарочные карты американских магазинов', 'US store gift cards')}</h2>
<p>${T('Карты магазинов США привязаны к американским аккаунтам, и по условиям многих компаний их нельзя перепродавать. Мы их не продаём и не показываем их логотипы. Подарите сертификат RUUSA — на него можно заказать товар из того же магазина.', 'US store cards are tied to US accounts, and many issuers’ terms prohibit resale. We don’t sell them or show their logos. Give a RUUSA certificate instead; it can be used to order from the same store.')} ${L.fn(14)}</p></section>
<noscript><p class="callout">${T('Демо-покупка сертификата работает с JavaScript.', 'The demo certificate purchase needs JavaScript.')}</p></noscript>`;
      },
    },
    {
      path: 'parcel.html', page: 'parcel', title: ['Посылка — услуга (ДЕМО)', 'Parcel service (DEMO)'], fn: [11, 4, 8, 13],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Посылка — услуга (ДЕМО)', 'Parcel service (DEMO)')}</h1>
<p class="lead">${T('Передача личных вещей и документов в чемодане курьера между США и Москвой. Услуга показана только в демонстрационном режиме.', 'Carrying personal items and documents in the courier’s suitcase between the US and Moscow. The service is shown in demo mode only.')} ${L.fn(11)}</p>
<aside class="callout warn" aria-labelledby="rules-h"><h2 id="rules-h">${T('Правила приёма', 'Drop-off rules')} ${L.fn(11)}</h2><ul>
<li>${T('Содержимое вскрывается и проверяется при приёме. Запечатанные посылки не принимаются.', 'Contents are opened and inspected at drop-off. Sealed parcels are not accepted.')}</li>
<li>${T('Курьер несёт ответственность за содержимое и может отказать без объяснения причин.', 'The courier is liable for the contents and may refuse without giving a reason.')}</li>
<li>${T('Запрещено: литиевые аккумуляторы и power bank, жидкости сверх норм, аэрозоли, лекарства, алкоголь, деньги, ценные бумаги, оружие и всё, что запрещено к перевозке или ввозу.', 'Prohibited: lithium batteries and power banks, liquids beyond limits, aerosols, medicines, alcohol, cash, securities, weapons, and anything banned from carriage or import.')} ${L.fns(8, 4)}</li>
<li>${T('Цена — фиксированная плата за вес и место (ориентир), без наценки на товар.', 'Price: a flat fee by weight and space (estimate), no markup on goods.')}</li>
</ul></aside>
<h2 id="tiers-h">${T('Тарифы (ДЕМО-ориентир)', 'Tiers (DEMO estimate)')}</h2>
<ul class="grid" data-grid aria-labelledby="tiers-h"></ul>
${noscriptList(L, L.items('parcel'))}`;
      },
    },
    {
      path: 'request.html', page: 'request', title: ['Заказ по ссылке', 'Order by link'], fn: [2, 3, 4, 10, 12],
      body: (L) => {
        const { T, esc } = L;
        return `<h1>${T('Заказ по ссылке на магазин США', 'Order by a US store link')}</h1>
<p class="lead">${T('Категория «Другое»: пришлите ссылку на товар — мы проверим его, посчитаем цену и вес. Границы: от $90 до $10 000, до 10 кг, до 75×45×25 см.', 'The “Other” category: send an item link and we’ll check it and confirm price and weight. Limits: $90 to $10,000, up to 10 kg, up to 75×45×25 cm.')}</p>
<form class="calc-form narrow" data-request novalidate>
<div class="f-field"><label for="r-url">${T('Ссылка на товар (https)', 'Item link (https)')}</label>
<input id="r-url" name="url" type="url" inputmode="url" autocomplete="off" required placeholder="https://www.example.com/item" aria-describedby="r-url-h r-url-e">
<p class="hint" id="r-url-h">${T('Только https. Всё после «?» и «#» отбрасывается — там часто бывают метки и личные данные.', 'https only. Anything after “?” or “#” is dropped, since it often holds tracking tags or personal data.')}</p>
<p class="error" id="r-url-e" data-err="url" hidden></p></div>
<div class="f-field"><label for="r-usd">${T('Цена на сайте магазина, $', 'Price on the store site, $')}</label>
<input id="r-usd" name="usd" inputmode="decimal" autocomplete="off" required aria-describedby="r-usd-e"><p class="error" id="r-usd-e" data-err="usd" hidden></p></div>
<div class="f-field"><label for="r-cat">${T('Категория', 'Category')}</label><select id="r-cat" name="cat">${catalog.categories.filter((c) => !['gift-cards', 'parcel'].includes(c.slug)).map((c) => `<option value="${c.slug}"${c.slug === 'other' ? ' selected' : ''}>${esc(L.lang === 'en' ? c.title_en : c.title_ru)}</option>`).join('')}</select></div>
<p data-request-out role="status" aria-live="polite"></p>
<button class="btn btn-primary" type="submit">${T('Перейти к оформлению', 'Continue to checkout')}</button>
</form>
<h2 id="ex-h">${T('Примеры заявок', 'Example requests')}</h2>
<p class="small muted">${T('Это примеры типовых заявок, а не товары в наличии. Цены в них оценочные.', 'These are typical request examples, not stock. Their prices are estimates.')} ${L.fn(2)}</p>
<ul class="grid" data-grid aria-labelledby="ex-h"></ul>
${noscriptList(L, L.items('other'))}`;
      },
    },
    {
      path: 'faq.html', page: 'faq', title: ['Вопросы и ответы', 'FAQ'], fn: [2, 8, 10, 12, 13, 15],
      body: (L) => {
        const { T } = L;
        const items = faqItems(L);
        const groups = [...new Set(items.map((i) => i.g))];
        return `<h1>${T('Вопросы и ответы', 'Frequently asked questions')}</h1>
<form class="row-form" data-faq-filter role="search"><div class="f-field"><label for="faq-q">${T('Найти вопрос', 'Find a question')}</label><input id="faq-q" type="search" autocomplete="off"></div></form>
<p data-faq-count class="small muted" role="status" aria-live="polite"></p>
${groups.map((g) => `<section class="faq-group" aria-label="${L.esc(g)}"><h2>${L.esc(g)}</h2>${items.filter((i) => i.g === g).map(faqHtml).join('\n')}</section>`).join('\n')}`;
      },
    },
    {
      path: 'legal.html', page: 'legal', title: ['Правовой статус демо-версии', 'Legal status of this demo'], fn: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
      body: (L) => legalBody(L),
    },
    {
      path: 'favorites.html', page: 'favorites', title: ['Избранное', 'Saved items'], fn: [2, 12],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Избранное', 'Saved items')}</h1>
<p class="lead">${T('Список хранится только в этом браузере (localStorage) и никуда не отправляется. Его видит и Beauty Vibe — у нас общий адрес сайта.', 'The list is stored only in this browser (localStorage) and is never sent anywhere. Beauty Vibe sees it too, since we share a site address.')} ${L.fn(6)}</p>
<p class="results-count" data-count role="status" aria-live="polite"></p>
<ul class="grid" data-grid aria-label="${T('Избранные товары', 'Saved items')}"></ul>
<p><button class="btn btn-ghost" type="button" data-clear hidden>${T('Очистить избранное', 'Clear saved items')}</button> <a href="${L.href('catalog/index.html')}">${T('В каталог', 'To the catalog')}</a></p>
<noscript><p>${T('Избранное работает с JavaScript.', 'Saved items need JavaScript.')}</p></noscript>`;
      },
    },
    {
      path: '404.html', page: 'notfound', title: ['Страница не найдена', 'Page not found'], fn: [1],
      body: (L) => {
        const { T } = L;
        return `<h1>${T('Страница не найдена', 'Page not found')}</h1>
<p class="lead">${T('Такой страницы нет. Возможно, ссылка устарела.', 'This page doesn’t exist. The link may be out of date.')}</p>
<p class="cta-row"><a class="btn btn-primary" href="${L.href('index.html')}">${T('На главную', 'Go home')}</a> <a class="btn" href="${L.href('catalog/index.html')}">${T('Каталог', 'Catalog')}</a> <a class="btn" href="${L.href('track.html')}">${T('Трекинг', 'Tracking')}</a></p>`;
      },
    },
  ];
}

function catTile(L, slug) {
  const { T, esc } = L;
  const c = L.cat(slug);
  const n = L.items(slug).length;
  const m = c.markup_min === c.markup_max ? `${c.markup_min}%` : `${c.markup_min}–${c.markup_max}%`;
  return `<li class="tile tile-${slug}"><a href="${L.href('catalog/' + slug + '/index.html')}"><span class="tile-title">${esc(L.lang === 'en' ? c.title_en : c.title_ru)}</span><span class="tile-meta">${n} ${T('позиций', 'items')}${slug === 'gift-cards' ? '' : ' · ' + T('работа', 'fee') + ' ' + m}</span></a></li>`;
}

function faqHtml(i) { return `<details class="faq"><summary>${i.q}</summary><div class="faq-a">${i.a}</div></details>`; }

function faqItems(L) {
  const { T } = L;
  const g1 = T('Цена и оплата', 'Price and payment'); const g2 = T('Сроки и рейсы', 'Timing and flights');
  const g3 = T('Подлинность и проверка', 'Authenticity and inspection'); const g4 = T('Что не возим', 'What we don’t carry');
  const g5 = T('Доставка по России', 'Shipping in Russia'); const g6 = T('Отказ и возврат', 'Cancellations and refunds');
  const g7 = T('О демо-версии', 'About the demo');
  return [
    { g: g1, q: T('Почему у вас дороже, чем у посредника?', 'Why do you cost more than a forwarder?'), a: `<p>${T('Мы покупаем товар сами, везём то, что посредники не отправляют (например, парфюмерию), проверяем в Москве и даём дату рейса. Работа RUUSA — 50–100% и показана отдельной строкой.', 'We buy the item ourselves, carry what forwarders won’t ship (like fragrance), inspect it in Moscow and give you a flight date. RUUSA’s fee is 50–100% and is shown as a separate line.')} <a href="${L.href('how-it-works.html')}">${T('Подробно', 'Details')}</a></p>` },
    { g: g1, q: T('Что входит в цену?', 'What’s included in the price?'), a: `<p>${T('Цена товара в магазине США по курсу ЦБ и работа RUUSA (выкуп, рейс, проверка, упаковка). Не входят: доставка по РФ, таможенные платежи и налог штата США.', 'The US store price at the Bank of Russia rate plus RUUSA’s fee (purchase, flight, inspection, packing). Not included: shipping in Russia, customs payments and US sales tax.')} ${L.fns(2, 4, 15)}</p>` },
    { g: g1, q: T('Когда платить остаток?', 'When do I pay the balance?'), a: `<p>${T('Предоплата 50% — при заказе, остаток 50% и доставка по РФ — когда товар в Москве и проверен.', 'A 50% deposit when ordering; the other 50% and Russian shipping once the item is in Moscow and checked.')}</p>` },
    { g: g1, q: T('Что если курс изменится?', 'What if the exchange rate changes?'), a: `<p>${T('Расчёт фиксируется на 48 часов. После — пересчёт по курсу ЦБ на новую дату.', 'A quote is locked for 48 hours. After that it’s recalculated at the new Bank of Russia rate.')} ${L.fn(12)}</p>` },
    { g: g2, q: T('Как часто рейсы?', 'How often are flights?'), a: `<p>${T('2–4 раза в месяц. Приём заказов на рейс закрывается за 3 дня до вылета (допущение ДЕМО).', '2–4 times a month. Orders for a flight close 3 days before departure (a demo assumption).')} <a href="${L.href('flights.html')}">${T('Рейсы', 'Flights')}</a></p>` },
    { g: g2, q: T('Что если рейс перенесут?', 'What if a flight is moved?'), a: `<p>${T('Вы выберете: ждать следующий рейс или вернуть предоплату. В рабочей версии это будет в договоре (проверка юристом).', 'You choose: wait for the next flight or get the deposit back. In production this goes into the contract (under legal review).')}</p>` },
    { g: g3, q: T('Как вы проверяете подлинность?', 'How do you check authenticity?'), a: `<p>${T('Покупаем только в магазинах США, сверяем чек с заказом, фотографируем товар в Москве. Подлинность подтверждается документами магазина.', 'We buy only from US stores, match the receipt to the order and photograph the item in Moscow. Authenticity is backed by store documents.')} ${L.fn(10)}</p>` },
    { g: g4, q: T('Что нельзя заказать?', 'What can’t I order?'), a: `<p>${T('Внешние аккумуляторы (power bank) — их нельзя везти в багаже; флаконы больше 0,5 л; лекарства; алкоголь; товары дороже $10 000 или тяжелее 10 кг.', 'Power banks (not allowed in checked bags); bottles over 0.5 L; medicines; alcohol; items over $10,000 or 10 kg.')} ${L.fns(8, 9)}</p>` },
    { g: g4, q: T('Почему вы не продаёте подарочные карты магазинов США?', 'Why don’t you sell US store gift cards?'), a: `<p>${T('Условия эмитентов запрещают их перепродажу. Вместо этого есть собственный сертификат RUUSA.', 'Issuers’ terms prohibit resale. We offer RUUSA’s own certificate instead.')} ${L.fn(14)} <a href="${L.href('gift-cards.html')}">${T('Сертификаты', 'Certificates')}</a></p>` },
    { g: g5, q: T('Как считается доставка по России?', 'How is Russian shipping priced?'), a: `<p>${T('СДЭК берёт больший из весов: физический или объёмный (Д×Ш×В/5000). В ДЕМО — ориентиры по зонам.', 'CDEK charges the greater of physical or volumetric weight (L×W×H/5000). The demo shows zone estimates.')} ${L.fn(15)} <a href="${L.href('delivery.html')}">${T('Доставка', 'Shipping')}</a></p>` },
    { g: g6, q: T('Можно ли отказаться от предзаказа?', 'Can I cancel a preorder?'), a: `<p>${T('До выкупа в США — да. Порядок возврата предоплаты в рабочей версии определит договор (LEGAL-CHECK). В ДЕМО денег нет, отказ ничего не стоит.', 'Yes, before we buy in the US. The refund procedure will be set by the contract in production (LEGAL-CHECK). In the demo no money moves, so canceling costs nothing.')}</p>` },
    { g: g7, q: T('Это настоящий магазин?', 'Is this a real store?'), a: `<p>${T('Нет. Это демонстрация: заказы и оплата не создают обязательств, деньги не списываются, данные не собираются.', 'No. It’s a demo: orders and payments create no obligations, no money is charged and no data is collected.')} ${L.fns(1, 6, 13)}</p>` },
    { g: g7, q: T('Какие данные вы сохраняете?', 'What data do you store?'), a: `<p>${T('Сервер хранит демо-заказ с автоматическим псевдонимом «Гость-XXXX». В браузере — только избранное, последние коды заказов и курс. Имя, телефон, e-mail и данные карт сайт не запрашивает.', 'The server keeps the demo order with an auto alias like “Guest-XXXX”. Your browser keeps only saved items, recent order codes and the rate. The site never asks for your name, phone, email or card details.')} ${L.fn(6)}</p>` },
  ];
}

function legalBody(L) {
  const { T, esc } = L;
  const EXPL = {
    1: ['Кнопки заказа и демо-оплаты не создают обязательств. Продавец (ИП или ООО) в ДЕМО не определён, договор не заключается.', 'Order and demo-payment buttons create no obligations. No seller entity exists in this demo, and no contract is formed.'],
    2: ['Ориентир = цена в магазине США × курс ЦБ РФ × (1 + наценка 50–100%). Не включает доставку по РФ, таможенные платежи и налог штата США.', 'Estimate = US store price × Bank of Russia rate × (1 + 50–100% markup). It excludes shipping in Russia, customs payments and US sales tax.'],
    3: ['Ограничения затрагивают парфюмерию, косметику, электронику, часы, сумки и ювелирные изделия. Статус курьера для экспортных правил определяет юрист.', 'Restrictions cover fragrance, cosmetics, electronics, watches, handbags and jewelry. A lawyer determines the courier’s status under export rules.'],
    4: ['Таможенные платежи в ориентир не включены. Сумма закупки рейса сверяется с лимитом 10 000 € и 50 кг на человека.', 'Customs payments aren’t included in estimates. Each flight’s purchase total is checked against the €10,000 and 50 kg per-person limit.'],
    5: ['Касается парфюмерии, косметики и БАДов, которые ввозятся для продажи.', 'Applies to fragrance, cosmetics and supplements imported for resale.'],
    6: ['Не вводите имя, телефон, e-mail или адрес. Демо-псевдоним создаётся автоматически. В рабочей версии данные будут храниться в России.', 'Don’t enter your name, phone, email or address. A demo alias is generated for you. In production, data will be stored in Russia.'],
    7: ['И второй чек при передаче товара. В ДЕМО чеки не формируются, потому что платежей нет.', 'Plus a second receipt at handover. No receipts are issued in the demo, since no payment happens.'],
    8: ['Не более 0,5 л на флакон и 2 кг / 2 л парфюмерии и аэрозолей на пассажира. Запасные литиевые батареи и power bank в багаже не летят.', 'Up to 0.5 L per bottle and 2 kg / 2 L of fragrance and aerosols per passenger. Spare lithium batteries and power banks never go in checked bags.'],
    9: ['Лекарства в ДЕМО не предлагаются.', 'No medicines are offered in the demo.'],
    10: ['Названия брендов приведены для описания товара. Изображения — условные сгенерированные заглушки, логотипов и фото нет.', 'Brand names are descriptive only. Images are generic generated placeholders, with no logos or photos.'],
    11: ['Курьер несёт ответственность за содержимое; запечатанные посылки не принимаются. Услуга «Посылка» — только ДЕМО.', 'The courier is liable for the contents; sealed parcels are not accepted. The parcel service is demo-only.'],
    12: ['Если сервер недоступен, показан сохранённый курс с его датой или курс на дату публикации сайта.', 'If the server is unavailable, a saved rate is shown with its date, or the rate as of site publication.'],
    13: ['Не вводите данные банковских карт — сайт их не запрашивает. Кнопка «Имитировать оплату (ДЕМО)» только меняет статус демо-заказа.', 'Never enter card details; this site never asks for them. “Simulate payment (DEMO)” only changes the demo order’s status.'],
    14: ['Перепродажа подарочных карт Apple запрещена их условиями, поэтому их нет в каталоге. Демо-сертификаты RUUSA не являются платёжным средством.', 'Apple’s terms prohibit reselling Apple gift cards, so they’re not in the catalog. RUUSA demo certificates are not a means of payment.'],
    15: ['В ДЕМО тарифы — ориентиры, а не тарифы СДЭК. Авито Доставка — только для заказов на Авито после прихода товара в Москву.', 'Demo rates are estimates, not CDEK rates. Avito Delivery is only for Avito orders after the item reaches Moscow.'],
  };
  return `<h1>${T('Правовой статус демо-версии', 'Legal status of this demo')}</h1>
<p class="lead">${T('Этот сайт — демонстрация витрины RUUSA. Он не продаёт товары, не принимает деньги и не собирает персональные данные. Тексты сносок проходят проверку юристом (LEGAL-CHECK).', 'This site demonstrates the RUUSA storefront. It doesn’t sell goods, take money or collect personal data. Footnote texts are under legal review (LEGAL-CHECK).')}</p>
<section aria-labelledby="what-h"><h2 id="what-h">${T('Что это за сайт', 'What this site is')}</h2><ul>
<li>${T('Все материалы демонстрационные и не являются публичной офертой.', 'All content is for demonstration only and is not a public offer.')} ${L.fn(1)}</li>
<li>${T('Оплата имитируется и не списывает средства.', 'Payment is simulated and charges nothing.')} ${L.fn(13)}</li>
<li>${T('Реальные персональные данные не собираются.', 'No real personal data is collected.')} ${L.fn(6)}</li>
<li>${T('Сайт размещён на GitHub Pages, условия которых не допускают электронную коммерцию; поэтому здесь только витрина-демо. Рабочая версия будет размещена в России.', 'The site is hosted on GitHub Pages, whose terms don’t allow e-commerce, so this is a demo showcase only. Production will be hosted in Russia.')}</li>
<li>${T('Страницы закрыты от индексации (meta robots noindex). GitHub Pages не позволяет задавать заголовки, поэтому защита от встраивания во фреймы недоступна — это принятое ограничение ДЕМО.', 'Pages are excluded from indexing (meta robots noindex). GitHub Pages doesn’t allow custom headers, so frame-embedding protection isn’t available; this is an accepted demo limitation.')}</li>
</ul></section>
<section aria-labelledby="fns-h"><h2 id="fns-h">${T('Все сноски с пояснениями', 'All footnotes explained')}</h2>
<div class="table-wrap" tabindex="0" role="region" aria-label="${T('Сноски *1–*15', 'Footnotes *1–*15')}"><table class="fn-table">
<caption class="visually-hidden">${T('Сноски *1–*15', 'Footnotes *1–*15')}</caption>
<thead><tr><th scope="col">№</th><th scope="col">${T('Сноска', 'Footnote')}</th><th scope="col">${T('Пояснение', 'Explanation')}</th></tr></thead>
<tbody>
${L.catalog.footnotes.map((f) => `<tr id="legal-fn${f.n}"><th scope="row">*${f.n}</th><td>${esc(f[L.lang])}</td><td>${esc(T(EXPL[f.n][0], EXPL[f.n][1]))}</td></tr>`).join('\n')}
</tbody></table></div></section>
<section aria-labelledby="no-h"><h2 id="no-h">${T('Чего у нас пока нет', 'What we don’t have yet')}</h2><ul>
<li>${T('Юридического лица продавца (ИП или ООО) — в ДЕМО продавец не определён.', 'A seller legal entity (sole proprietor or LLC); the demo has none.')}</li>
<li>${T('Онлайн-кассы и кассовых чеков.', 'An online cash register and fiscal receipts.')} ${L.fn(7)}</li>
<li>${T('Договора со СДЭК и боевых ключей перевозчика.', 'A CDEK contract and live carrier keys.')} ${L.fn(15)}</li>
<li>${T('Платёжного провайдера — поэтому нет полей карты и логотипов платёжных систем.', 'A payment provider, so there are no card fields or payment logos.')} ${L.fn(13)}</li>
<li>${T('Деклараций ЕАЭС и маркировки для товаров на продажу.', 'EAEU declarations and labeling for goods for resale.')} ${L.fn(5)}</li>
<li>${T('Реальных отзывов — они появятся после первых заказов.', 'Real reviews; they’ll appear after the first orders.')}</li>
<li>${T('Хостинга в России для персональных данных.', 'Russian hosting for personal data.')} ${L.fn(6)}</li>
</ul></section>
<section aria-labelledby="need-h"><h2 id="need-h">${T('Что потребуется до реальных продаж', 'What’s needed before real sales')}</h2><ol>
<li>${T('Заключение юриста по экспортному контролю США и статусу курьера.', 'A legal opinion on US export controls and the courier’s status.')} ${L.fn(3)}</li>
<li>${T('Порядок декларирования и уплаты таможенных платежей.', 'A customs declaration and payment procedure.')} ${L.fn(4)}</li>
<li>${T('Договор-оферта, условия возврата и переноса рейса.', 'Terms of sale, refund and flight-change rules.')} ${L.fn(1)}</li>
<li>${T('Касса, чеки и платёжный провайдер.', 'A cash register, receipts and a payment provider.')} ${L.fn(7)}</li>
<li>${T('Политика обработки персональных данных и хранение в России.', 'A personal data policy and storage in Russia.')} ${L.fn(6)}</li>
<li>${T('Права на изображения и подтверждение подлинности.', 'Image rights and proof of authenticity.')} ${L.fn(10)}</li>
</ol></section>
<p class="small muted">${T('Последнее обновление: 10 декабря 2026 года.', 'Last updated: December 10, 2026.')}</p>`;
}

function heroSvg(L) {
  const demo = L.T('ДЕМО', 'DEMO');
  return `<svg viewBox="0 0 320 200" class="hero-svg" focusable="false"><rect x="0" y="0" width="320" height="200" rx="14" fill="#0E1B2C"/>
<path d="M40 150 Q160 20 280 150" fill="none" stroke="#F2B705" stroke-width="2" stroke-dasharray="6 6"/>
<text x="30" y="178" fill="#F6F3EC" font-size="18" font-family="ui-monospace, Menlo, Consolas, monospace" font-weight="700">JFK</text>
<text x="246" y="178" fill="#F6F3EC" font-size="18" font-family="ui-monospace, Menlo, Consolas, monospace" font-weight="700">MOW</text>
<path d="M152 64 l16 6 l-16 6 l4 -6 z" fill="#F2B705"/>
<rect x="112" y="96" width="96" height="62" rx="8" fill="#C2401F"/><rect x="140" y="84" width="40" height="14" rx="4" fill="none" stroke="#C2401F" stroke-width="5"/>
<rect x="124" y="108" width="40" height="22" rx="2" fill="#F6F3EC"/><text x="144" y="123" fill="#0E1B2C" font-size="10" text-anchor="middle" font-family="ui-monospace, Menlo, Consolas, monospace">RUUSA</text>
<rect x="250" y="14" width="56" height="20" rx="3" fill="#C2401F"/><text x="278" y="28" fill="#FFFFFF" font-size="12" font-weight="700" text-anchor="middle" font-family="system-ui, sans-serif">${demo}</text></svg>`;
}
