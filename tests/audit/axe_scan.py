#!/usr/bin/env python3
"""axe-core по страницам (Playwright, 375 и 1280 px). CSP страницы блокирует инжект скрипта,
поэтому контекст открывается с bypass_csp=True (только для аудита).
  AXE_JS   — путь к axe.min.js (npm i axe-core)
  AXE_OUT  — JSON-результат (по умолчанию axe-result.json)
  аргументы — URL страниц
"""
import asyncio
import json
import os
import sys
from pathlib import Path

from playwright.async_api import async_playwright

AXE = Path(os.environ["AXE_JS"]).read_text(encoding="utf-8")
OUT = os.environ.get("AXE_OUT", "axe-result.json")


async def main(urls):
    res = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w in (375, 1280):
            ctx = await b.new_context(viewport={"width": w, "height": 900}, bypass_csp=True)
            pg = await ctx.new_page()
            for u in urls:
                await pg.goto(u, wait_until="networkidle", timeout=45000)
                await pg.wait_for_timeout(800)
                await pg.add_script_tag(content=AXE)
                r = await pg.evaluate("""async () => { const r = await axe.run(document, {resultTypes: ['violations'],
                    runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
                    return r.violations.map(v => ({id: v.id, impact: v.impact, help: v.help, n: v.nodes.length,
                      targets: v.nodes.slice(0, 5).map(n => n.target.join(' ')), summary: (v.nodes[0]||{}).failureSummary}))}""")
                res.append({"url": u, "width": w, "violations": r})
                bad = [v for v in r if v["impact"] in ("serious", "critical")]
                print(f"{w}px {u}: всего {len(r)}, serious/critical {len(bad)} " + ", ".join(f"{v['id']}({v['impact']},{v['n']})" for v in r))
            await ctx.close()
        await b.close()
    Path(OUT).write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    return 1 if any(v["impact"] in ("serious", "critical") for x in res for v in x["violations"]) else 0

if __name__ == "__main__":
    sys.exit(asyncio.run(main(sys.argv[1:])))
