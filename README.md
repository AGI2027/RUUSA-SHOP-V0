# RUUSA-SHOP-V0 — демо-витрина RUUSA

**Демо-версия.** Цены — ориентир, «цена по запросу»; все подробности уточняйте у менеджера.

RUUSA — предзаказ товаров из США с доставкой по России: покупаем в магазине США, везём в чемодане курьера рейсом Нью-Йорк → Москва, дальше СДЭК.

- Публикация: GitHub Pages из ветки `main` (корень) → https://agi2027.github.io/RUUSA-SHOP-V0/ (EN: `/en/`).
- Сайт открыт для поисковых систем: `<meta name="robots" content="index, follow">` на каждой странице, `robots.txt` — `Allow: /` и ссылка на `sitemap.xml` (все страницы RU/EN с `<lastmod>`), на главной JSON-LD Organization/WebSite.
- Public-репозиторий: без внутренних данных, секретов, закупочных цен и ссылок-источников.
- Бэкенд (демо-версия): один сервис `https://ru-usa.pplx.app` — публичный API `/port/8000/api/public/...` (курс, товары, расчёт, предзаказ, трекинг, рейсы, доставка, `ruslan/*`), бот-хаб `/port/8000/hub/api/app/...` (заявки `L-…`, трекинг, расчёт). Адрес — одна константа `SERVICE_ORIGIN` в `assets/js/config.js`; там же `LINKS` (Telegram, VK, OK, MAX: пустое значение — кнопка скрыта, MAX — «скоро»).
- Сайт самодостаточен: заявка, расчёт, трекинг, рейсы, избранное, сравнение и чат «Руслан — ИИ-менеджер» работают прямо на сайте. Telegram-бот, VK и OK — дополнительные каналы. Если бэкенд недоступен — таймаут 12 с, понятное сообщение, кнопки запасных каналов, расчёт по встроенному курсу.

## Чат «Руслан — ИИ-менеджер»

`assets/js/chat.js` (единственный исходник; в BEAUTY-VIBE-SHOP-V0 — копия без правок) + `assets/css/chat.css` (тема — переменные `--rc-theme-*` в `site.css`). Плавающая кнопка на всех страницах (`<div data-ruslan data-channel="site_ruusa">`), панель-диалог, история и `visitor_token` в localStorage (`ruslan:v1:site_ruusa`), опрос `history` раз в 4,5 с (ответы живого менеджера; свёрнутый чат в статусе handoff/human — значок нового сообщения), быстрые ответы, «Руслан печатает», статус «Подключаю менеджера», форма контактов в чате при `action=lead_form`, Esc/Enter/фокус, полноэкранный режим на телефоне. Контракт: `RUUSA-ADMIN-V0/docs/RUSLAN-CONTRACT.md`. Любой элемент с `data-chat-open` (и `data-chat-text`) открывает чат.

## Заявка: каналы связи

Группа «Как с вами связаться *» — Telegram, WhatsApp, MAX, телефон: нужен хотя бы один (проверка `assets/js/contacts.js`, номера России и США). Email — отдельное необязательное поле. Согласие — строка «Заботимся о вашей конфиденциальности…» без чекбокса. Тело: `telegram/whatsapp/max/phone/email` + совместимые `contact_method/contact`. После успеха — код `L-…`, «Отследить» (`track.html?code=`), «Продолжить в чате с Русланом».

## Страницы (RU в корне, EN в `/en/` с теми же именами)

| Файл | Что на странице |
|---|---|
| `index.html` | Главная: рейс, 6 шагов, категории, «да, мы дороже посредника», быстрый расчёт, Beauty Vibe, сертификаты, FAQ |
| `how-it-works.html` | Как это работает, за что вы платите, когда выгоднее посредник, формулы |
| `catalog/index.html` | Каталог: поиск, фильтры (категория, золотая зона, без жидкостей, цена), сортировка, сравнение, избранное; состояние в `#cat=&q=&sort=` |
| `catalog/<slug>/index.html` | 10 категорий: perfume, cosmetics, vitamins, apparel, watches, jewelry, gadgets, gift-cards, other, parcel |
| `catalog/item/<slug>.html` | Статическая карточка товара (110 шт., кроме сертификатов): заголовок, описание, ориентир цены, JSON-LD Product + BreadcrumbList, кнопка `t.me/ruusa_bot?start=prod_<slug>`; JS дорисовывает интерактив |
| `product.html?slug=` | Старый адрес карточки: перенаправляет на `catalog/item/<slug>.html`; сертификаты остаются здесь. Карточка товара: честная разбивка цены, схема чемодана, характеристики, даты по ближайшему рейсу, похожие |
| `compare.html` | Сравнение до 3 товаров |
| `calculator.html` | Калькулятор: мгновенный локальный расчёт (half-up до копейки) + подтверждение сервером `POST {HUB_API}/quote` (через 0,8 с, без ошибок для пользователя при недоступности) |
| `preorder.html` | Оформление в 3 шага: расчёт и псевдоним → 3 подтверждения → «Имитировать оплату (ДЕМО)». Параметры: `?slug=`, `?cat=&usd=&url=`, `&from=bvs` (Beauty Vibe) |
| `track.html` | Трекинг: `GET {HUB_API}/track/{code}` для кодов заявок `L-XXXXXX` и заказов `RU-XXXXXX` (шкала статусов, история, ссылка перевозчика `track_link`), резерв — публичный API для `RU-`; примеры `RU-DEMO01..03` работают без сервера |
| `flights.html` | Ближайший рейс (даты условные), приём заказов = вылет − 3 дня (допущение), загрузка кг/л/жидкости, пример очереди |
| `delivery.html` | Доставка по РФ: расчётный вес max(физ., Д×Ш×В/5000), ориентир СДЭК ПВЗ/курьер, Авито Доставка |
| `gift-cards.html` | Собственные демо-сертификаты RUUSA (код `RUUSA-GIFT-XXXX-XXXX`, «ДЕМО — не действителен») |
| `parcel.html` | Посылка — услуга (ДЕМО), правила приёма *11 |
| `request.html` | Заказ по ссылке на магазин США («Другое») |
| `faq.html`, `legal.html` | Вопросы и ответы; правовой статус и все сноски *1–*15 |
| `favorites.html` | Избранное (localStorage, префикс `ruusa:v0:`) |
| `404.html` | Страница не найдена |

## Структура

```
assets/css/site.css        стили (системные шрифты, без CDN)
assets/js/config.js        ЕДИНСТВЕННОЕ место с адресом бэкенда и ссылками каналов
assets/js/chat.js          виджет «Руслан — ИИ-менеджер»
assets/js/contacts.js      проверка каналов связи (без DOM)
assets/js/extras.js        «Поделиться», блок запасных каналов
assets/css/chat.css        стили виджета
assets/js/app.js           точка входа: меню, переключатель языка, курс, модуль страницы
assets/js/core.js          API (fetch credentials:'omit', таймаут 12 с, без автоповторов POST), курс, хранилище, безопасный DOM
assets/js/money.js         расчёт цены (BigInt, half-up до копейки), объёмный вес, границы, ДЕМО-доставка
assets/js/i18n.js          строки интерфейса RU / EN (American English)
assets/js/pages/*.js       модули страниц
data/catalog.json          123 демо-позиции (только публичные поля), встроенный курс, сноски
data/demo-tracks.json      примеры трекинга RU-DEMO01..03
scripts/pages.mjs          шаблоны страниц RU/EN
scripts/build.mjs          генератор HTML без зависимостей (--check — проверка, что сборка актуальна)
scripts/check.sh           проверки CI
tests/pricing.test.mjs     node --test: эталонные векторы расчёта, allow/deny-лист данных, наполненность каталога
tests/seo-consent.test.mjs индексация, robots/sitemap, согласие, хост API
tests/product-pwa.test.mjs карточки товара + JSON-LD, deep links prod_<slug>, трекинг/расчёт через HUB_API, PWA
tests/chat-contacts.test.mjs виджет на всех страницах, валидация каналов, API в одном месте, нет старых доменов
```

## Сборка и проверка

Нужен Node.js 20+, без `npm install`.

```bash
node scripts/build.mjs          # пересобрать все страницы (RU + EN); результат коммитится
node --test tests/              # unit-тесты
bash scripts/check.sh           # все проверки CI (включая build --check)
python3 -m http.server -d ..    # локально: http://localhost:8000/RUUSA-SHOP-V0/
```

E2E по живому стенду и аудит (Lighthouse, axe-core, CLS) — вручную, вне CI: `tests/e2e/README.md`, `tests/audit/README.md`. Отчёт Pass 5 — `docs/QA-REPORT-PASS5.md`.

Правки текстов — в `scripts/pages.mjs` (HTML) и `assets/js/i18n.js` (интерфейс JS), затем `node scripts/build.mjs`.
Данные каталога меняются только скриптами, которые сохраняют allowlist публичных полей.

## SEO, PWA, Telegram

- Все страницы: canonical, hreflang `ru` / `en-US` / `x-default`, Open Graph + Twitter (картинка `assets/img/og.png` 1200×630), `sitemap.xml` с `lastmod`.
- JSON-LD: Organization + WebSite (главная), BreadcrumbList (каталог, категории, карточки), Product с Offer (`RUB`, ориентир `price`, `availability: PreOrder`) на карточках.
- Хост API — одна константа `SERVICE_ORIGIN` в `assets/js/config.js`; `PUBLIC_API`, `HUB_API`, `LEADS_API`, `RUSLAN_API` выводятся из неё, CSP `connect-src` собирается из неё же.
- PWA: `manifest.webmanifest` и `sw.js` генерирует `scripts/build.mjs` (шаблон `scripts/sw.template.js`, версия кеша = хеш ассетов). HTML и JSON — network-first с офлайн-резервом из кеша, ассеты `?v=` — cache-first, запросы к API и другим доменам не перехватываются. Регистрация — только в `assets/js/app.js`.
- Глубокие ссылки: `https://t.me/ruusa_bot?start=prod_<slug>` — бот (`client_bot.py`, `start()`) открывает карточку товара по `prod_`.

## Безопасность и доступность

- CSP в мета-теге: `default-src 'self'`, `connect-src 'self' https://ru-usa.pplx.app`, `worker-src 'self'`, `manifest-src 'self'`, `img-src 'self' data:`; без инлайн-скриптов и стилей.
- DOM — только `createElement`/`textContent`; `innerHTML` и `eval` запрещены проверкой CI.
- Контактные поля — только в форме заявки и в чате (группа каналов + необязательный email); полей карты нет; скрытое поле-ловушка `website`.
- WCAG 2.2 AA: skip-link, один `h1`, подписи полей, `:focus-visible`, контраст, индикаторы с текстом; ширина 375 px без горизонтальной прокрутки.

## CI

`.github/workflows/ci.yml`: `lint-test` (scripts/check.sh), `secret-scan` (gitleaks), `links` (lychee, только локальные ссылки).

## Отчёт S4

- **Адрес бэкенда** — одна константа `SERVICE_ORIGIN = 'https://ru-usa.pplx.app'` в `assets/js/config.js` (API `…/port/8000/…`, бот-хаб `…/port/8000/hub/…`); `scripts/build.mjs` берёт её же для CSP `connect-src`. Старый адрес бэкенда удалён отовсюду, ссылок на админку на сайте нет.
- **Маршрут «курьер / посылка»** — `assets/js/route.js` (чистые функции) + `data/route-config.json` (ставки, курсы, пороги пошлины 2026/2027, ограничения категорий, список магазинов; меняется без кода, `validateRouteConfig` проверяет файл). Модель — `BZ/40-LOGISTICS/UNIT-ECONOMICS-ROUTES.md`: \(C_{courier} = r_c w + ins_c P + D_{dom} w + duty_c\), \(C_{parcel} = F(w) + ins_p(P) + duty_p(P, w)\); вес — max(физический, объёмный /5000), фунты → кг; разница меньше `tie_break_pct` → быстрее (курьер); категории-ограничения (парфюм/аэрозоль — только курьер в пределах объёма, пауэрбанки ≤2 шт и ≤100 Вт·ч, Li-ion >100 Вт·ч — менеджер, >160 — нет, алкоголь и маркировка — менеджер, место >32 кг — только посылка, сторона >150 см — менеджер). Калькулятор показывает рекомендованный маршрут, короткое объяснение и сравнение двух вариантов в ₽; «точный расчёт — у менеджера». Прежний расчёт цены (курс ЦБ × наценка, 50/50) не изменён.
- **«Вставь ссылку — получи расчёт»** — магазин распознаётся по домену (`detectStore`, ~45 магазинов США в конфиге), подставляются категория и типичный вес; ссылка очищается от меток после `?`/`#` и передаётся в форму заявки кнопкой «Оформить заявку».
- **FAQ** — дополнен частыми вопросами из `BZ/80-OPERATIONS/CUSTOMER-FAQ-CORPUS.md` (без цифр, кроме предоплаты 50%), поиск по FAQ на клиенте, разметка Schema.org `FAQPage` (JSON-LD) на RU и EN.
- **Без Telegram** — заявка и чат с Русланом работают на сайте: нужен хотя бы один из Telegram / WhatsApp / MAX / телефон, email и ВКонтакте (`vk`) — по желанию. Honeypot-поле формы заявки — `website` (скрыто, `tabindex="-1"`, всегда уходит в теле запроса). Чат хранит `conversation_id` и `visitor_token` в localStorage — диалог продолжается после перезагрузки. В футере и fallback-блоках — бот @ruusa_bot и канал @ruusashop.
- **Тесты** — `tests/route.test.mjs` (контрольные точки модели, порог цены, tie-break, категории, фунты/объёмный вес, магазины, очистка ссылки, правило контактов) и `tests/lead-no-telegram.test.mjs` (заявка без Telegram, honeypot `website`).
- **Открыто** — `duty_courier_usd = 0` (LEGAL-CHECK, задаёт владелец); `next_trip_days` в конфиге фиксирован, а не из API рейсов; `D_dom = 0` (Москва); маршрут — ориентир по доставке, отдельно от расчёта цены товара; у формы контактов в чате нет honeypot (не добавлял, чтобы не ломать API хаба). Новых страниц нет — sitemap без изменений.
