#!/usr/bin/env python3
"""Сквозной E2E по живому демо-стенду RUUSA (ДЕМО).

Сценарий (для каждой пары язык × ширина): каталог → карточка → калькулятор (+ фиксация 48 ч)
→ предзаказ (3 шага, демо-оплата) → трекинг → доставка по РФ (UI + публичный API)
→ админка (только чтение: вход токеном, поиск созданных заказов) → Beauty Vibe (витрина, курс, переход from=bvs).

Адреса и токен — только из переменных окружения, токен в лог не выводится.
  RUUSA_SITE   (по умолчанию https://agi2027.github.io/RUUSA-SHOP-V0/)
  BVS_SITE     (по умолчанию https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/)
  RUUSA_API    (по умолчанию https://adminruusa.pplx.app/port/8000/api)
  ADMIN_URL    (по умолчанию https://adminruusa.pplx.app/)
  ADMIN_TOKEN  — токен admin (необязательно; без него шаг админки пропускается)
  E2E_SLUG     — товар для предзаказа (по умолчанию rare-beauty-blush-set)
  E2E_OUT      — куда записать JSON-результат (по умолчанию e2e-result.json)
  E2E_MATRIX   — например "ru:375,ru:1280,en:375,en:1280" (по умолчанию все четыре)
  LOCAL_ROOT   — подменить страницы RUUSA_SITE локальными файлами (проверка до push; origin тот же, API живой)
  E2E_ONLY     — какие блоки запускать: "ruusa,api,bvs,admin" (по умолчанию все)
Код выхода: 0 — все шаги прошли, 1 — есть провалы.
"""
import asyncio
import json
import mimetypes
import os
import re
import sys
import time
import urllib.request
from pathlib import Path

from playwright.async_api import async_playwright

SITE = os.environ.get("RUUSA_SITE", "https://agi2027.github.io/RUUSA-SHOP-V0/").rstrip("/") + "/"
BVS = os.environ.get("BVS_SITE", "https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/").rstrip("/") + "/"
API = os.environ.get("RUUSA_API", "https://adminruusa.pplx.app/port/8000/api").rstrip("/")
ADMIN = os.environ.get("ADMIN_URL", "https://adminruusa.pplx.app/").rstrip("/") + "/"
TOKEN = os.environ.get("ADMIN_TOKEN", "")
SLUG = os.environ.get("E2E_SLUG", "rare-beauty-blush-set")
OUT = os.environ.get("E2E_OUT", "e2e-result.json")
MATRIX = [tuple(x.split(":")) for x in os.environ.get("E2E_MATRIX", "ru:375,ru:1280,en:375,en:1280").split(",")]
LOCAL_ROOT = os.environ.get("LOCAL_ROOT")
ONLY = set(os.environ.get("E2E_ONLY", "ruusa,api,bvs,admin").split(","))
CODE_RE = re.compile(r"RU-[A-Z0-9]{6}")
MONEY_RE = re.compile(r"₽|RUB")
T = 30000

results = {"started": time.strftime("%Y-%m-%dT%H:%M:%S%z"), "site": SITE, "bvs": BVS, "api": API, "runs": [], "orders": []}


def http(method, url, body=None, token=None):
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body is not None else None)
    req.add_header("Content-Type", "application/json")
    req.add_header("User-Agent", "Mozilla/5.0 (RUUSA-QA-E2E)")  # urllib UA блокируется WAF (1010)
    if token:
        req.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read() or b"null")
    except urllib.error.HTTPError as e:
        return e.code, (e.read() or b"")[:300].decode("utf-8", "replace")


class Run:
    def __init__(self, name):
        self.r = {"name": name, "steps": [], "console_errors": [], "http_errors": []}

    def step(self, name, ok, info=""):
        self.r["steps"].append({"step": name, "ok": bool(ok), "info": str(info)[:300]})
        print(("  OK  " if ok else "  FAIL") + f" {name} {info}"[:240], flush=True)

    def watch(self, page):
        page.on("console", lambda m: self.r["console_errors"].append(m.text[:300]) if m.type == "error" else None)
        page.on("pageerror", lambda e: self.r["console_errors"].append("pageerror: " + str(e)[:300]))
        page.on("response", lambda resp: self.r["http_errors"].append(f"{resp.status} {resp.request.method} {resp.url[:160]}")
                if resp.status >= 400 else None)
        page.on("requestfailed", lambda rq: self.r["http_errors"].append(f"FAILED {rq.method} {rq.url[:160]} {rq.failure}"))


async def local_route(r):
    path = r.request.url.split(SITE, 1)[1].split("?")[0].split("#")[0] or "index.html"
    f = Path(LOCAL_ROOT) / path
    if f.is_dir():
        f = f / "index.html"
    if f.is_file():
        await r.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or "text/html")
    else:
        await r.fulfill(status=404, body=b"not found")


async def new_ctx(browser, **kw):
    ctx = await browser.new_context(**kw)
    if LOCAL_ROOT:
        await ctx.route(SITE + "**", local_route)
    return ctx


async def guarded(run, name, coro):
    try:
        await coro
    except Exception as e:  # noqa: BLE001 — фиксируем любой сбой шага и идём дальше
        run.step(name, False, f"{type(e).__name__}: {e}".splitlines()[0])


async def no_hscroll(page):
    return await page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1")


async def ruusa_flow(browser, lang, width):
    run = Run(f"RUUSA {lang} {width}px")
    print(run.r["name"], flush=True)
    ctx = await new_ctx(browser, viewport={"width": int(width), "height": 900}, locale="ru-RU" if lang == "ru" else "en-US")
    page = await ctx.new_page(); run.watch(page)
    base = SITE + ("en/" if lang == "en" else "")

    async def catalog():
        await page.goto(base + "catalog/index.html", wait_until="networkidle", timeout=T)
        await page.wait_for_selector('a[href*="product.html?slug="]', timeout=T)
        n = await page.locator('a[href*="product.html?slug="]').count()
        if int(width) < 861:  # меню на узком экране: свёрнуто, открывается кнопкой
            nav = page.locator("#site-nav")
            hidden0 = not await nav.is_visible()
            await page.click("[data-menu-toggle]")
            run.step("меню 375: свёрнуто → открывается", hidden0 and await nav.is_visible())
            await page.click("[data-menu-toggle]")
        run.step("catalog: карточки", n >= 10, f"ссылок на товары: {n}; без гориз. прокрутки: {await no_hscroll(page)}")
        await page.goto(base + "product.html?slug=" + SLUG, wait_until="networkidle", timeout=T)
        cta = page.locator('a[href*="preorder.html?slug="]').first
        await cta.wait_for(timeout=T)
        run.step("product: кнопка предзаказа", True, await cta.get_attribute("href"))

    async def calculator():
        await page.goto(base + "calculator.html", wait_until="networkidle", timeout=T)
        await page.fill("#c-usd", "250"); await page.select_option("#c-cat", "cosmetics")
        await page.locator("[data-calc-out]", has_text=MONEY_RE).wait_for(timeout=T)
        await page.click("[data-lock]")
        await page.locator("[data-lock-out]", has_text=MONEY_RE).wait_for(timeout=T)
        txt = (await page.inner_text("[data-lock-out]")).replace("\n", " ")
        run.step("calculator: расчёт + фиксация 48 ч", bool(MONEY_RE.search(txt)), txt[:160])

    code = None

    async def preorder():
        nonlocal code
        await page.goto(base + "preorder.html?slug=" + SLUG, wait_until="networkidle", timeout=T)
        await page.click("[data-s1-btn]")
        await page.locator("[data-s1-out]", has_text=CODE_RE).wait_for(timeout=T)
        code = CODE_RE.search(await page.inner_text("[data-s1-out]")).group(0)
        run.step("preorder шаг 1: код заказа", True, code)
        for i in ("#ok1", "#ok2", "#ok3"):  # после выдачи кода — шаг 2, чекбоксы
            await page.check(i)
        await page.click("[data-s2-btn]")
        await page.wait_for_selector("[data-s2-out] .msg-ok", timeout=T)
        run.step("preorder шаг 2: подтверждение расчёта", True)
        for cb in await page.query_selector_all("[data-step='3'] input[type=checkbox]"):
            if await cb.is_visible() and not await cb.is_checked():
                await cb.check()
        await page.click("[data-pay-btn]")
        await page.wait_for_selector("[data-s3-out] .lockbox", timeout=T)
        run.step("preorder шаг 3: демо-оплата", True, (await page.inner_text("[data-s3-out]")).split("\n")[0][:120])
        results["orders"].append({"code": code, "run": run.r["name"]})

    async def track():
        await page.goto(base + "track.html", wait_until="networkidle", timeout=T)
        await page.fill("#t-code", code); await page.press("#t-code", "Enter")
        await page.locator("[data-track-out]", has_text=code).wait_for(timeout=T)
        st, j = http("GET", f"{API}/public/track/{code}")
        run.step("track: UI + API", st == 200, f"API {st} status={j.get('status') if isinstance(j, dict) else j}")

    async def delivery():
        await page.goto(base + "delivery.html", wait_until="networkidle", timeout=T)
        await page.click("[data-delivery] button[type=submit]")
        await page.locator("[data-delivery-out]", has_text=MONEY_RE).wait_for(timeout=T)
        run.step("delivery: UI расчёт", True, (await page.inner_text("[data-delivery-out]")).replace("\n", " ")[:140])
        run.step("без горизонтальной прокрутки (delivery)", await no_hscroll(page))

    await guarded(run, "catalog", catalog())
    await guarded(run, "calculator", calculator())
    await guarded(run, "preorder", preorder())
    if code:
        await guarded(run, "track", track())
    await guarded(run, "delivery", delivery())
    await ctx.close()
    results["runs"].append(run.r)


def api_delivery():
    run = Run("API доставки РФ")
    print(run.r["name"], flush=True)
    st, j = http("POST", f"{API}/public/delivery/quote", {"weight_kg": "1.2", "dims_cm": [30, 20, 10], "city": "Казань"})
    opts = j.get("options", []) if isinstance(j, dict) else []
    run.step("POST /public/delivery/quote (Казань, 1,2 кг, 30×20×10)", st == 200 and opts,
             f"{st} status={j.get('status') if isinstance(j, dict) else j} " + "; ".join(f"{o.get('service')} {o.get('price_rub')} ₽" for o in opts))
    st, j = http("POST", f"{API}/public/delivery/quote", {"weight_kg": "2", "dims_cm": [60, 40, 25], "city": "Новосибирск"})
    w = j.get("weight", {}) if isinstance(j, dict) else {}
    run.step("quote: объёмный вес 60×40×25 → 12 кг", st == 200 and str(w.get("volumetric_kg", "")).startswith("12"), f"{st} {w}")
    st, j = http("POST", f"{API}/public/delivery/quote", {"weight_kg": "1", "dims_cm": [80, 45, 25], "city": "Казань"})
    run.step("quote: 80 см > 75 см отклоняется (4xx)", 400 <= st < 500, f"{st}")
    st, j = http("POST", f"{API}/public/delivery/estimate", {"weight_kg": "1.2", "dims_cm": [40, 30, 20]})
    run.step("POST /public/delivery/estimate (используется сайтом)", st == 200, f"{st} chargeable={j.get('chargeable_kg') if isinstance(j, dict) else j}")
    results["runs"].append(run.r)


async def admin_flow(browser):
    run = Run("Админка (только чтение)")
    print(run.r["name"], flush=True)
    if not TOKEN:
        run.step("admin: пропущено — нет ADMIN_TOKEN", True); results["runs"].append(run.r); return
    st, _ = http("GET", f"{API}/auth/me", token=TOKEN)  # проверка токена без попытки входа (не тратим лимит 5/15 мин)
    if st != 200:
        run.step("admin: токен не принят GET /auth/me", False, f"{st} — вход в UI не выполняется")
        results["runs"].append(run.r); return
    ctx = await browser.new_context(viewport={"width": 1280, "height": 900}, locale="ru-RU")
    page = await ctx.new_page(); run.watch(page)

    async def flow():
        await page.goto(ADMIN, wait_until="networkidle", timeout=T)
        await page.fill("#login-token", TOKEN); await page.press("#login-token", "Enter")
        await page.wait_for_selector("nav a[href*='orders'], a[href='#/orders']", timeout=T)
        run.step("admin: вход по токену", True)
        await page.goto(ADMIN + "#/orders", wait_until="networkidle", timeout=T)
        await page.wait_for_timeout(2500)
        body = await page.inner_text("body")
        codes = [o["code"] for o in results["orders"]]
        seen = [c for c in codes if c in body]
        run.step("admin UI: созданные заказы в списке", len(seen) == len(codes), f"найдено {len(seen)}/{len(codes)}")
    await guarded(run, "admin UI", flow())
    st, lst = http("GET", f"{API}/admin/orders", token=TOKEN)
    if st == 200:
        by = {o.get("public_code") or o.get("code"): o for o in lst}
        for o in results["orders"]:
            a = by.get(o["code"])
            o["admin_status"] = a.get("status") if a else None
            run.step(f"admin API: {o['code']}", bool(a), f"status={o['admin_status']}")
    else:
        run.step("admin API: GET /admin/orders", False, f"{st}")
    await ctx.close()
    results["runs"].append(run.r)


async def bvs_flow(browser, lang, width):
    run = Run(f"Beauty Vibe {lang} {width}px")
    print(run.r["name"], flush=True)
    ctx = await new_ctx(browser, viewport={"width": int(width), "height": 900}, locale="ru-RU" if lang == "ru" else "en-US")
    page = await ctx.new_page(); run.watch(page)
    base = BVS + ("en/" if lang == "en" else "")

    async def flow():
        await page.goto(base + "shop.html", wait_until="networkidle", timeout=T)
        n = await page.locator("li.card").count()
        await page.locator("[data-fx-status][data-mode]").wait_for(timeout=T)
        mode = await page.get_attribute("[data-fx-status]", "data-mode")
        fx = (await page.inner_text("[data-fx-status]")).replace("\n", " ")
        run.step("BV shop: карточки и курс", n >= 10, f"карточек {n}; курс mode={mode}: {fx[:110]}")
        run.step("BV: курс получен с API (live)", mode == "live", mode)
        run.step("BV: без горизонтальной прокрутки", await no_hscroll(page))
        slug = await page.locator("li.card").first.get_attribute("data-slug")
        await page.goto(base + "product.html?slug=" + slug, wait_until="networkidle", timeout=T)
        link = page.locator('a[href*="from=bvs"]').first
        href = await link.get_attribute("href")
        await link.click(); await page.wait_for_load_state("networkidle")
        ok = page.url.startswith(SITE) and "from=bvs" in page.url and await page.is_visible("[data-bvs-note]")
        run.step("BV → RUUSA preorder from=bvs", ok, href)
    await guarded(run, "BV", flow())
    await ctx.close()
    results["runs"].append(run.r)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        if "ruusa" in ONLY:
            for lang, w in MATRIX:
                await ruusa_flow(b, lang, w)
        if "api" in ONLY:
            api_delivery()
        if "bvs" in ONLY:
            for lang, w in MATRIX:
                await bvs_flow(b, lang, w)
        if "admin" in ONLY:
            await admin_flow(b)
        await b.close()
    fails = sum(1 for r in results["runs"] for s in r["steps"] if not s["ok"])
    results["summary"] = {"steps": sum(len(r["steps"]) for r in results["runs"]), "failed": fails,
                          "console_errors": sum(len(r["console_errors"]) for r in results["runs"]),
                          "http_errors": sum(len(r["http_errors"]) for r in results["runs"])}
    Path(OUT).write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(results["summary"], ensure_ascii=False))
    for r in results["runs"]:
        for e in r["console_errors"] + r["http_errors"]:
            print(f"  [{r['name']}] {e}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
