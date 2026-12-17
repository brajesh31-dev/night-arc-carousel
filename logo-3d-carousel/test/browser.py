import os
from playwright.sync_api import sync_playwright, expect
BASE="http://127.0.0.1:8765/logo-3d-carousel/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),args=["--no-sandbox"])
    d=b.new_page(viewport={"width":1186,"height":700})
    d.goto(BASE+"full.html")
    component=d.locator("logo-3d-carousel")
    region=d.get_by_role("region",name="Logo carousel")
    expect(component).to_have_attribute("data-index","1")
    assert d.locator("img").evaluate_all("(x)=>x.length===6&&x.every(i=>i.complete&&i.naturalWidth===110)")
    blur=d.locator("li").evaluate_all("(x)=>x.map(y=>parseFloat(y.style.filter.slice(5)))")
    assert abs(blur[0])<0.001 and blur[2]>blur[1]>blur[0]
    region.focus();d.keyboard.press("ArrowRight")
    expect(component).to_have_attribute("data-index","2")
    d.mouse.move(690,348);d.mouse.down();d.mouse.move(410,348,steps=12);d.mouse.up()
    expect(component).not_to_have_attribute("data-index","2")
    a=b.new_page(viewport={"width":1100,"height":700})
    a.goto(BASE+"showcase.html")
    expect(a.locator("logo-3d-carousel")).to_have_attribute("data-index","2",timeout=5200)
    m=b.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,reduced_motion="reduce")
    m.goto(BASE+"showcase.html")
    expect(m.get_by_role("button",name="Play")).to_be_disabled()
    m.get_by_role("button",name="Next logo").tap()
    expect(m.locator("logo-3d-carousel")).to_have_attribute("data-index","2")
    assert m.evaluate("document.documentElement.scrollWidth===innerWidth")
    print("Generated marks verified, plus edge blur, drag, keyboard, autoplay and touch.")
