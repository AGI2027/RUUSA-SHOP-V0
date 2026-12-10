#!/usr/bin/env bash
# Lint & test для сайта RUUSA: демо-ярлык, открыт для индексации, CSP, SEO-мета, форма заявки со строкой согласия, отсутствие внутренних данных,
# актуальность сборки и sitemap, unit-тесты расчёта, наполненность каталога, безопасный DOM.
set -euo pipefail
fail=0
err() { echo "FAIL: $*"; fail=1; }

# Хост API заявок — единственная константа LEADS_API в assets/js/lead.js
API_URL=$(grep -oE "^export const LEADS_API = '[^']+'" assets/js/lead.js | cut -d"'" -f2)
API_ORIGIN=$(echo "$API_URL" | grep -oE '^https://[^/]+')
[ -n "$API_ORIGIN" ] || err "LEADS_API constant not found in assets/js/lead.js"

for f in README.md SECURITY.md NOTICE .gitignore .github/CODEOWNERS index.html en/index.html 404.html robots.txt \
  sitemap.xml assets/img/og.png assets/js/lead.js scripts/build.mjs scripts/pages.mjs data/catalog.json data/demo-tracks.json tests/pricing.test.mjs; do
  [ -e "$f" ] || err "MISSING: $f"
done

# 1. Каждая HTML-страница: один демо-ярлык, без noindex, CSP, canonical/OG/twitter, один h1, верный lang, без «ДЕМО ·»
while IFS= read -r f; do
  n=$(grep -o 'data-demo-label' "$f" | wc -l); [ "$n" = 1 ] || err "DEMO LABEL COUNT $n: $f"
  grep -q 'noindex' "$f" && err "noindex PRESENT: $f"
  grep -q '<meta name="description" content="[^"]\{20,\}"' "$f" || err "NO META DESCRIPTION: $f"
  grep -Eq 'ДЕМО ·|DEMO ·|class="demo-banner' "$f" && err "DEMO BANNER/PREFIX: $f"
  grep -Eq 'class="fnref|data-footnotes' "$f" && err "FOOTNOTE MARKERS ON STOREFRONT: $f"
  grep -q '<link rel="canonical" href="https://agi2027.github.io/RUUSA-SHOP-V0/' "$f" || err "NO CANONICAL: $f"
  for m in 'og:title' 'og:description' 'og:url' 'og:image' 'twitter:card'; do grep -q "$m" "$f" || err "NO $m: $f"; done
  grep -q 'https://t.me/ruusa_bot?start=site_' "$f" || err "NO TELEGRAM CTA: $f"
  grep -q "connect-src[^;]*$API_ORIGIN" "$f" || err "CSP connect-src lacks $API_ORIGIN: $f"
  grep -q '<meta name="robots" content="index, follow">' "$f" || err "ROBOTS META: $f"
  grep -q 'http-equiv="Content-Security-Policy"' "$f" || err "NO CSP: $f"
  grep -Eq '<title>[^<]*(ДЕМО|DEMO)' "$f" && err "DEMO IN TITLE: $f"
  n=$(grep -o '<h1[ >]' "$f" | wc -l); [ "$n" = 1 ] || err "H1 COUNT $n: $f"
  case "$f" in
    en/*) grep -q '<html lang="en-US"' "$f" || err "LANG en-US: $f" ;;
    *) grep -q '<html lang="ru"' "$f" || err "LANG ru: $f" ;;
  esac
  # без инлайн-скриптов и стилей (CSP), без полей персональных данных
  if grep -Eq '<script( [^>]*)?>' "$f" && grep -E '<script' "$f" | grep -v 'type="application/ld+json"' | grep -vq 'src='; then err "INLINE SCRIPT: $f"; fi
  grep -Eq '<style|[[:space:]]style="' "$f" && err "INLINE STYLE: $f"
  grep -Eqi 'type="(email|password)"|autocomplete="(email|cc-)' "$f" && err "PII FIELD: $f"
  # поля контакта — только в форме заявки со строкой согласия (без чекбокса) и ссылкой на legal.html#pd
  if grep -q 'name="contact"' "$f"; then
    grep -q 'name="consent"' "$f" && err "CONSENT CHECKBOX PRESENT: $f"
    grep -q 'class="consent-note"><span aria-hidden="true">✅</span>' "$f" || err "LEAD FORM WITHOUT CONSENT NOTE: $f"
    grep -q 'legal.html#pd' "$f" || err "LEAD FORM WITHOUT PD LINK: $f"
  fi
  # service worker регистрируется только из assets/js/app.js, не из HTML
  grep -q 'serviceWorker' "$f" && err "SERVICE WORKER IN HTML: $f"
  grep -q '<link rel="manifest"' "$f" || err "NO MANIFEST LINK: $f"
  case "$f" in catalog/item/*|en/catalog/item/*)
    grep -q '"@type":"Product"' "$f" || err "NO PRODUCT JSON-LD: $f"
    grep -q '"@type":"BreadcrumbList"' "$f" || err "NO BREADCRUMBS JSON-LD: $f"
    grep -q 'ruusa_bot?start=prod_' "$f" || err "NO PRODUCT DEEP LINK: $f" ;;
  esac
  true
done < <(git ls-files '*.html')

# 2. public: не допускаются закупочные цены/внутренние поля
if git ls-files | grep -v '^scripts/' | xargs grep -l -E 'cost_rub|purchase_price|price_usd_cost' 2>/dev/null; then
  err "INTERNAL PRICING FIELDS IN PUBLIC REPO"
fi
if git ls-files | grep -E '(^|/)\.env($|\.)|\.pem$|\.key$|\.sqlite3?$'; then err "FORBIDDEN FILES"; fi

# 3. JS: только безопасный DOM, без eval и внешних CDN
if grep -rnE 'innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function\(' assets/js; then err "UNSAFE DOM/EVAL IN assets/js"; fi
if git ls-files '*.html' '*.css' '*.js' | xargs grep -lE '(src|href)="https?://(cdn|fonts|unpkg|ajax)' 2>/dev/null; then err "EXTERNAL CDN"; fi
grep -q "credentials: 'omit'" assets/js/core.js || err "fetch must use credentials:'omit'"
for f in assets/js/pages/track.js assets/js/pages/calculator.js; do
  grep -q "credentials: 'omit'" "$f" || err "fetch must use credentials:'omit': $f"
done
# 4. PWA: sw.js собран из шаблона, network-first для HTML, без кеширования чужих доменов
[ -f sw.js ] && [ -f manifest.webmanifest ] || err "PWA FILES MISSING"
grep -q 'networkFirst' sw.js && grep -q 'url.origin !== self.location.origin' sw.js || err "SW MUST BE NETWORK-FIRST AND SAME-ORIGIN"
[ "$(grep -rl 'serviceWorker.register' assets/js | wc -l)" = 1 ] || err "SW REGISTER MUST BE ONLY IN app.js"
grep -q "credentials: 'omit'" assets/js/lead.js || err "lead fetch must use credentials:'omit'"
grep -q 'Sitemap: https://agi2027.github.io/RUUSA-SHOP-V0/sitemap.xml' robots.txt || err "robots.txt lacks Sitemap"
grep -q '^Allow: /$' robots.txt || err "robots.txt lacks Allow: /"
grep -q '^Disallow: /' robots.txt && err "robots.txt Disallow present"
echo "$API_URL" | grep -Eq '^https://[a-z0-9.-]+/port/8000/api/app/leads$' || err "LEAD API URL: $API_URL"
[ "$(grep -rl '/api/app/leads' assets/js scripts/build.mjs scripts/pages.mjs | wc -l)" = 1 ] || err "API URL must be defined once (assets/js/lead.js)"
[ "$(grep -c '<url>' sitemap.xml)" = "$(grep -c '<lastmod>' sitemap.xml)" ] || err "SITEMAP lastmod missing"
grep -q '"@type":"Organization"' index.html en/index.html || err "NO JSON-LD Organization"
for f in index.html en/index.html; do grep -q '"@type":"WebSite"' "$f" || err "NO JSON-LD WebSite: $f"; done

# 4. Сборка актуальна (сгенерированные страницы закоммичены)
node scripts/build.mjs --check || err "BUILD OUTPUT OUT OF DATE: run node scripts/build.mjs"

# 5. Unit-тесты: расчёт half-up, allow/deny-лист каталога, ≥10 позиций на категорию
node --test tests/ || err "NODE TESTS"

# 6. Каталог: ≥10 позиций в каждой категории (дублирует тест, чтобы ошибка была видна явно)
node -e '
const c = require("./data/catalog.json");
let bad = 0;
for (const cat of c.categories) {
  const n = c.items.filter((i) => i.cat === cat.slug).length;
  if (n < 10) { console.log("CATEGORY " + cat.slug + " has " + n + " < 10"); bad = 1; }
}
process.exit(bad);' || err "CATALOG FILL"

[ "$fail" = 0 ] && echo "OK: site check passed"
exit $fail
