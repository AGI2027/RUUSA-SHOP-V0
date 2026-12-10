#!/usr/bin/env bash
# Lint & test для сайта RUUSA: демо-ярлык, noindex, CSP, SEO-мета, форма заявки с согласием, отсутствие внутренних данных,
# актуальность сборки и sitemap, unit-тесты расчёта, наполненность каталога, безопасный DOM.
set -euo pipefail
fail=0
err() { echo "FAIL: $*"; fail=1; }

for f in README.md SECURITY.md NOTICE .gitignore .github/CODEOWNERS index.html en/index.html 404.html robots.txt \
  sitemap.xml assets/img/og.png assets/js/lead.js scripts/build.mjs scripts/pages.mjs data/catalog.json data/demo-tracks.json tests/pricing.test.mjs; do
  [ -e "$f" ] || err "MISSING: $f"
done

# 1. Каждая HTML-страница: один демо-ярлык, noindex, CSP, canonical/OG/twitter, один h1, верный lang, без «ДЕМО ·»
while IFS= read -r f; do
  n=$(grep -o 'data-demo-label' "$f" | wc -l); [ "$n" = 1 ] || err "DEMO LABEL COUNT $n: $f"
  grep -q 'noindex' "$f" || err "NO noindex: $f"
  grep -Eq 'ДЕМО ·|DEMO ·|class="demo-banner' "$f" && err "DEMO BANNER/PREFIX: $f"
  grep -Eq 'class="fnref|data-footnotes' "$f" && err "FOOTNOTE MARKERS ON STOREFRONT: $f"
  grep -q '<link rel="canonical" href="https://agi2027.github.io/RUUSA-SHOP-V0/' "$f" || err "NO CANONICAL: $f"
  for m in 'og:title' 'og:description' 'og:url' 'og:image' 'twitter:card'; do grep -q "$m" "$f" || err "NO $m: $f"; done
  grep -q 'https://t.me/ruusa_bot?start=site_' "$f" || err "NO TELEGRAM CTA: $f"
  grep -q 'connect-src[^;]*https://ruusa-bot.pplx.app' "$f" || err "CSP connect-src lacks ruusa-bot: $f"
  grep -q '<meta name="robots" content="noindex, nofollow, noarchive">' "$f" || err "ROBOTS META: $f"
  grep -q 'http-equiv="Content-Security-Policy"' "$f" || err "NO CSP: $f"
  grep -Eq '<title>[^<]*(ДЕМО|DEMO)' "$f" && err "DEMO IN TITLE: $f"
  n=$(grep -o '<h1[ >]' "$f" | wc -l); [ "$n" = 1 ] || err "H1 COUNT $n: $f"
  case "$f" in
    en/*) grep -q '<html lang="en-US"' "$f" || err "LANG en-US: $f" ;;
    *) grep -q '<html lang="ru"' "$f" || err "LANG ru: $f" ;;
  esac
  # без инлайн-скриптов и стилей (CSP), без полей персональных данных
  if grep -Eq '<script( [^>]*)?>' "$f" && grep -E '<script' "$f" | grep -vq 'src='; then err "INLINE SCRIPT: $f"; fi
  grep -Eq '<style|[[:space:]]style="' "$f" && err "INLINE STYLE: $f"
  grep -Eqi 'type="(email|password)"|autocomplete="(email|cc-)' "$f" && err "PII FIELD: $f"
  # поля контакта — только в форме заявки с обязательным согласием и ссылкой на legal.html#pd
  if grep -q 'name="contact"' "$f"; then
    grep -q 'name="consent" required' "$f" || err "LEAD FORM WITHOUT CONSENT: $f"
    grep -q 'legal.html#pd' "$f" || err "LEAD FORM WITHOUT PD LINK: $f"
  fi
  grep -q 'serviceWorker' "$f" && err "SERVICE WORKER: $f"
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
grep -q "credentials: 'omit'" assets/js/lead.js || err "lead fetch must use credentials:'omit'"
grep -q 'Sitemap: https://agi2027.github.io/RUUSA-SHOP-V0/sitemap.xml' robots.txt || err "robots.txt lacks Sitemap"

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
