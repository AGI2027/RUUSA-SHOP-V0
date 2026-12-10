#!/usr/bin/env bash
# Lighthouse по ключевым страницам (mobile + desktop). Нужны Node 20+, Chrome/Chromium (CHROME_PATH).
# Использование: OUT=lh PAGES="url1 url2" bash tests/audit/lighthouse.sh  → OUT/summary.tsv
set -euo pipefail
OUT="${OUT:-lh}"; mkdir -p "$OUT"
: "${CHROME_PATH:?укажите CHROME_PATH (путь к chrome/chromium)}"
LH="${LH:-npx --yes lighthouse@12}"
printf 'form\tperf\ta11y\tbest\tseo\tLCP_ms\tCLS\tTBT_ms\turl\n' > "$OUT/summary.tsv"
i=0
for url in $PAGES; do
  i=$((i+1))
  for form in mobile desktop; do
    f="$OUT/$i-$form.json"
    extra=(); [ "$form" = desktop ] && extra=(--preset=desktop)
    $LH "$url" --quiet --output=json --output-path="$f" --only-categories=performance,accessibility,best-practices,seo \
      --chrome-flags="--headless=new --no-sandbox" "${extra[@]}" >/dev/null 2>&1 || { echo "LH FAIL $form $url"; continue; }
    node -e '
      const r = require(process.argv[1]); const c = r.categories, a = r.audits;
      const s = (k) => Math.round((c[k].score || 0) * 100);
      console.log([process.argv[2], s("performance"), s("accessibility"), s("best-practices"), s("seo"),
        Math.round(a["largest-contentful-paint"].numericValue), a["cumulative-layout-shift"].numericValue.toFixed(3),
        Math.round(a["total-blocking-time"].numericValue), r.finalDisplayedUrl].join("\t"));' "$PWD/$f" "$form" >> "$OUT/summary.tsv"
  done
done
cat "$OUT/summary.tsv"
