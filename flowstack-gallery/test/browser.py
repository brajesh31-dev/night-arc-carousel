import os
from playwright.sync_api import sync_playwright, expect
BASE="http://127.0.0.1:8765/flowstack-gallery/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),args=["--no-sandbox"])
    d=b.new_page(viewport={"width":1186,"height":700})
    d.goto(BASE+"full.html")
    root=d.locator("flowstack-gallery")
    expect(root).to_have_attribute("data-index","1")
    assert d.locator("[data-slide] img").evaluate_all("(xs)=>xs.length===6&&xs.every(i=>i.complete&&i.naturalWidth===512)")
    assert d.locator("[data-left] img").count()==9
    assert d.locator("[data-right] img").count()==9
    assert d.locator("[data-left]").bounding_box()["x"] < d.locator("[data-right]").bounding_box()["x"]
    region=d.get_by_role("region",name="Perspective photo stack")
    region.focus();d.keyboard.press("ArrowLeft")
    expect(root).to_have_attribute("data-index","6")
    d.mouse.move(720,340);d.mouse.down();d.mouse.move(450,340,steps=12);d.mouse.up()
    expect(root).to_have_attribute("data-index","1")
    a=b.new_page();a.goto(BASE+"showcase.html")
    expect(a.locator("flowstack-gallery")).to_have_attribute("data-index","2",timeout=5000)
    m=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,reduced_motion="reduce")
    m.goto(BASE+"showcase.html")
    expect(m.get_by_role("button",name="Play")).to_be_disabled()
    m.get_by_role("button",name="Next photo").tap()
    expect(m.locator("flowstack-gallery")).to_have_attribute("data-index","2")
    assert m.evaluate("document.documentElement.scrollWidth===innerWidth")
    print("Flowstack Gallery: 6 images, 2 stacks, wraparound, drag, autoplay, keyboard and touch verified.")
