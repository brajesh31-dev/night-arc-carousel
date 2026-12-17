import os
from playwright.sync_api import sync_playwright, expect
BASE="http://127.0.0.1:8765/scroll-3d-slider/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),args=["--no-sandbox"])
    d=b.new_page(viewport={"width":1186,"height":700})
    d.goto(BASE+"full.html");root=d.locator("scroll-3d-slider")
    expect(root).to_have_attribute("data-index","1")
    assert d.locator("img").evaluate_all("(xs)=>xs.length===6&&xs.every(i=>i.complete&&i.naturalWidth===510)")
    stage=d.get_by_role("region",name="Scroll portrait slider")
    stage.focus();d.keyboard.press("ArrowRight");expect(root).to_have_attribute("data-index","2")
    expect(d.locator("[data-count]")).to_have_text("02 / 06")
    effect=d.get_by_role("combobox",name="3D effect")
    for mode in ("carousel","coverflow","cube","cards","distortion"):
        effect.select_option(mode);expect(root).to_have_attribute("data-effect",mode)
    d.get_by_role("combobox",name="Scroll direction").select_option("vertical")
    stage.focus();d.mouse.move(610,360);d.mouse.wheel(0,102);expect(root).to_have_attribute("data-index","3")
    d.mouse.move(650,510);d.mouse.down();d.mouse.move(650,280,steps=12);d.mouse.up();expect(root).to_have_attribute("data-index","4")
    a=b.new_page();a.goto(BASE+"showcase.html")
    expect(a.locator("scroll-3d-slider")).to_have_attribute("data-index","2",timeout=6000)
    m=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,reduced_motion="reduce")
    m.goto(BASE+"showcase.html");expect(m.get_by_role("button",name="Play")).to_be_disabled()
    m.get_by_role("button",name="Next slide").tap();expect(m.locator("scroll-3d-slider")).to_have_attribute("data-index","2")
    print("Six editorial portraits, counter, five modes, wheel, drag, autoplay, keyboard and touch verified.")
