# Аудит: Lighthouse, axe-core, сдвиги макета

Скрипты для ручного прогона по опубликованному сайту (в CI не подключены). Результаты (JSON) не коммитить.

```bash
npm i --no-save lighthouse axe-core                     # или любой каталог с node_modules
CHROME_PATH=/path/to/chrome PAGES="https://agi2027.github.io/RUUSA-SHOP-V0/ https://agi2027.github.io/RUUSA-SHOP-V0/catalog/index.html" \
  LH="npx lighthouse" OUT=lh bash tests/audit/lighthouse.sh   # mobile + desktop → lh/summary.tsv
AXE_JS=node_modules/axe-core/axe.min.js python3 tests/audit/axe_scan.py <url> <url> …   # 375 и 1280 px; код 1 при serious/critical
python3 tests/audit/cls_check.py https://agi2027.github.io/RUUSA-SHOP-V0/ index.html catalog/index.html
LOCAL_ROOT=. python3 tests/audit/cls_check.py https://agi2027.github.io/RUUSA-SHOP-V0/ index.html   # локальные файлы вместо живых
```

SEO в Lighthouse ниже 100 ожидаемо: на всех страницах `noindex` (решение O6, ДЕМО), аудит `is-crawlable` всегда красный.
Для axe контекст открывается с `bypass_csp: true` — иначе CSP страницы блокирует инжект `axe.min.js`.
