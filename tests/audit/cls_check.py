#!/usr/bin/env python3
"""Быстрая проверка сдвигов макета (CLS) и горизонтальной прокрутки на 375/1280 px.
LOCAL_ROOT=<каталог репозитория> — подменить живой сайт локальными файлами (тот же origin, API работает).
  python3 tests/audit/cls_check.py https://agi2027.github.io/RUUSA-SHOP-V0/ index.html catalog/index.html ...
"""
import asyncio
import mimetypes
import os
import sys
from pathlib import Path

from playwright.async_api import async_playwright

BASE, PAGES = sys.argv[1], sys.argv[2:]
ROOT = os.environ.get("LOCAL_ROOT")
INIT = """window.__cls=0;window.__src=[];new PerformanceObserver(l=>{for(const e of l.getEntries()){if(!e.hadRecentInput){window.__cls+=e.value;
for(const s of e.sources||[]){const n=s.node;window.__src.push((n&&n.nodeType===1?(n.tagName+'.'+(n.className||'')+'#'+(n.id||'')):'?')+' '+e.value.toFixed(3))}}}}).observe({type:'layout-shift',buffered:true});"""


async def route(r):
    path = r.request.url.split(BASE, 1)[1].split("?")[0].split("#")[0] or "index.html"
    f = Path(ROOT) / path
    if f.is_dir():
        f = f / "index.html"
    if f.exists():
        await r.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or "text/html")
    else:
        await r.fulfill(status=404, body=b"nf")


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w in (375, 1280):
            ctx = await b.new_context(viewport={"width": w, "height": 800})
            if ROOT:
                await ctx.route(BASE + "**", route)
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page()
            for u in PAGES:
                await pg.goto(BASE + u, wait_until="networkidle"); await pg.wait_for_timeout(1500)
                cls, src = await pg.evaluate("[window.__cls, window.__src.slice(0,4)]")
                hs = await pg.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth + 1")
                print(f"{w}px CLS={cls:.3f} hscroll={hs} {u} {src if cls > 0.02 else ''}")
            await ctx.close()
        await b.close()

asyncio.run(main())
