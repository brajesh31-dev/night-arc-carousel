import os
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("ARC_BASE","http://127.0.0.1:8765/curved-carousel/")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),args=["--no-sandbox"])
    d=b.new_page(viewport={"width":1186,"height":700})
    d.goto(BASE+"full.html")
    el=d.locator('curved-carousel')
    region=d.get_by_role("region",name="Curved image carousel")
    expect(el).to_have_attribute("data-index","1")
    assert d.locator("img").count()==8
    assert d.locator("img").evaluate_all("(xs)=>xs.every(i=>i.complete && i.naturalWidth===490)")
    assert d.locator('li').first.bounding_box()['width']==185
    assert d.locator('li').nth(1).bounding_box()['y']<d.locator('li').first.bounding_box()['y']
    region.focus()
    d.keyboard.press("ArrowRight")
    expect(el).to_have_attribute("data-index","2")
    expect(d.locator("[data-state]")).to_have_text("2 of 8: Low Meadow")
    d.mouse.move(700,350);d.mouse.down();d.mouse.move(420,350,steps=15);d.mouse.up()
    expect(el).not_to_have_attribute("data-index","2")
    a=b.new_page()
    a.goto(BASE+"showcase.html")
    ae=a.locator('curved-carousel')
    expect(ae).to_have_attribute("data-index","2",timeout=5500)
    a.get_by_role("region",name="Curved image carousel").focus()
    a.keyboard.press("Space")
    expect(a.get_by_role("button",name="Play")).to_be_visible()
    m=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,reduced_motion="reduce")
    m.goto(BASE+"showcase.html")
    expect(m.locator("curved-carousel")).to_have_attribute("data-index","1")
    expect(m.get_by_role("button",name="Play")).to_be_disabled()
    m.get_by_role("button",name="Next image").tap()
    expect(m.locator("curved-carousel")).to_have_attribute("data-index","2")
    assert m.evaluate("document.documentElement.scrollWidth===innerWidth")
    print("Eight original images, perspective, arrows, drag, autoplay, touch and reduced motion verified.")
