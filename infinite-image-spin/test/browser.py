import os
from playwright.sync_api import sync_playwright, expect
BASE="http://127.0.0.1:8765/infinite-image-spin/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),args=["--no-sandbox"])
    d=b.new_page(viewport={"width":1186,"height":700},reduced_motion="reduce")
    d.goto(BASE+"full.html")
    tiles=d.locator("infinite-image-spin");expect(tiles).to_have_count(8)
    first=tiles.first;expect(first).to_have_attribute("data-index","1")
    assert d.locator("img").evaluate_all("(xs)=>xs.length===24&&xs.every(i=>i.complete&&i.naturalWidth===96)")
    assert tiles.nth(4).bounding_box()["y"]==first.bounding_box()["y"]
    assert tiles.nth(5).bounding_box()["y"]>first.bounding_box()["y"]
    first.get_by_role("button").focus();d.keyboard.press("ArrowDown");expect(first).to_have_attribute("data-index","2")
    d.keyboard.press("ArrowUp");expect(first).to_have_attribute("data-index","1")
    a=b.new_page();a.goto(BASE+"showcase.html")
    expect(a.locator("infinite-image-spin").first).to_have_attribute("data-index","2",timeout=4000)
    m=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,reduced_motion="reduce")
    m.goto(BASE+"showcase.html");first=m.locator("infinite-image-spin").first;expect(first).to_have_attribute("data-index","1")
    first.get_by_role("button").tap();expect(first).to_have_attribute("data-index","2")
    assert m.evaluate("document.documentElement.scrollWidth===innerWidth")
    print("Eight independent tiles, 3 original marks, keyboard, touch and staggered loops verified.")
