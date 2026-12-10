# RUUSA-SHOP-V0 — демо-витрина RUUSA

**ДЕМО.** Материалы демонстрационные и не являются публичной офертой (*1). Цены — ориентир (*2), оплата — без списания (*13).

RUUSA — предзаказ товаров из США с доставкой по России: покупаем в магазине США, везём в чемодане курьера рейсом Нью-Йорк → Москва, дальше СДЭК.

- Публикация: GitHub Pages из ветки `main` (корень) → https://agi2027.github.io/RUUSA-SHOP-V0/ (EN: `/en/`).
- Сайт открыт для поисковых систем: `<meta name="robots" content="index, follow">` на каждой странице, `robots.txt` — `Allow: /` и ссылка на `sitemap.xml` (все страницы RU/EN с `<lastmod>`), на главной JSON-LD Organization/WebSite.
- Public-репозиторий: без внутренних данных, секретов, закупочных цен и ссылок-источников.
- Живое ядро (ДЕМО): `https://ruusashop.pplx.app/port/8000/api/public` — курс ЦБ, расчёт, предзаказ, демо-оплата, трекинг, рейсы, доставка. Если ядро недоступно, сайт работает в деградированном режиме по встроенному курсу.

## Страницы (RU в корне, EN в `/en/` с теми же именами)

| Файл | Что на странице |
|---|---|
| `index.html` | Главная: рейс, 6 шагов, категории, «да, мы дороже посредника», быстрый расчёт, Beauty Vibe, сертификаты, FAQ |
| `how-it-works.html` | Как это работает, за что вы платите, когда выгоднее посредник, формулы |
| `catalog/index.html` | Каталог: поиск, фильтры (категория, золотая зона, без жидкостей, цена), сортировка, сравнение, избранное; состояние в `#cat=&q=&sort=` |
| `catalog/<slug>/index.html` | 10 категорий: perfume, cosmetics, vitamins, apparel, watches, jewelry, gadgets, gift-cards, other, parcel |
| `product.html?slug=` | Карточка товара: честная разбивка цены, схема чемодана, характеристики, даты по ближайшему рейсу, похожие |
| `compare.html` | Сравнение до 3 товаров |
| `calculator.html` | Калькулятор (half-up до копейки, как в ядре) + «Зафиксировать на 48 ч» (POST /quote) |
| `preorder.html` | Оформление в 3 шага: расчёт и псевдоним → 3 подтверждения → «Имитировать оплату (ДЕМО)». Параметры: `?slug=`, `?cat=&usd=&url=`, `&from=bvs` (Beauty Vibe) |
| `track.html` | Трекинг: живые коды `RU-XXXXXX` и примеры `RU-DEMO01..03` (работают без сервера) |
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

## Безопасность и доступность

- CSP в мета-теге: `default-src 'self'`, `connect-src 'self' https://ruusashop.pplx.app`, `img-src 'self' data:`; без инлайн-скриптов и стилей.
- DOM — только `createElement`/`textContent`; `innerHTML` и `eval` запрещены проверкой CI.
- Нет полей e-mail/телефона/имени/карты; псевдоним «Гость-XXXX» создаётся автоматически; скрытое поле-ловушка `website`.
- WCAG 2.2 AA: skip-link, один `h1`, подписи полей, `:focus-visible`, контраст, индикаторы с текстом; ширина 375 px без горизонтальной прокрутки.

## CI

`.github/workflows/ci.yml`: `lint-test` (scripts/check.sh), `secret-scan` (gitleaks), `links` (lychee, только локальные ссылки).
