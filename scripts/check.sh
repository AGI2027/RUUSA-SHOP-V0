#!/usr/bin/env bash
# Lint & test для демо-сайтов: ДЕМО-метка, сноски, noindex, отсутствие внутренних данных.
set -euo pipefail
fail=0
for f in README.md SECURITY.md NOTICE .gitignore .github/CODEOWNERS index.html; do
  [ -e "$f" ] || { echo "MISSING: $f"; fail=1; }
done
while IFS= read -r f; do
  grep -q 'ДЕМО' "$f" || { echo "NO DEMO LABEL: $f"; fail=1; }
  grep -q 'noindex' "$f" || { echo "NO noindex: $f"; fail=1; }
  grep -q 'data-footnotes' "$f" || { echo "NO FOOTNOTES: $f"; fail=1; }
done < <(git ls-files '*.html')
# public: не допускаются закупочные цены/внутренние поля
if git ls-files | grep -v '^scripts/' | xargs grep -l -E 'cost_rub|purchase_price|price_usd_cost' 2>/dev/null; then
  echo "INTERNAL PRICING FIELDS IN PUBLIC REPO"; fail=1
fi
if git ls-files | grep -E '(^|/)\.env($|\.)|\.pem$|\.key$|\.sqlite3?$'; then echo "FORBIDDEN FILES"; fail=1; fi
[ "$fail" = 0 ] && echo "OK: site check passed"
exit $fail
