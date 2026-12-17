import os
from playwright.sync_api import sync_playwright, expect
BASE="http://127.0.0.1:8765/arc-carousel-gallery/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),args=["--no-sandbox"])
    d=b.new_page(viewport={"width":1186,"height":700})
    d.goto(BASE+"full.html");root=d.locator("arc-carousel-gallery")
    expect(root).to_have_attribute("data-index","1")
    expect(root).to_have_attribute("data-curve","61")
    assert d.locator("img").evaluate_all("(xs)=>xs.length===8 && xs.every(i=>i.complete&&i.naturalWidth===416)")
    card=d.locator("li").nth(1)
    def depth():
        return card.evaluate("(e)=>new DOMMatrix(getComputedStyle(e).transform).m43")
    assert depth() < -15
    slider=d.get_by_role("slider",name="Curve")
    slider.fill("0")
    expect(root).to_have_attribute("data-curve","0")
    assert abs(depth())<0.01
    slider.fill("-61")
    assert depth() > 15
    slider.fill("61")
    d.get_by_role("region",name="Adjustable curved carousel").focus()
    d.keyboard.press("ArrowRight")
    expect(root).to_have_attribute("data-index","2")
    d.mouse.move(730,340);d.mouse.down();d.mouse.move(470,340,steps=12);d.mouse.up()
    expect(root).not_to_have_attribute("data-index","2")
    a=b.new_page();a.goto(BASE+"showcase.html")
    expect(a.locator("arc-carousel-gallery")).to_have_attribute("data-index","2",timeout=5500)
    m=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,reduced_motion="reduce")
    m.goto(BASE+"showcase.html")
    expect(m.get_by_role("button",name="Play")).to_be_disabled()
    m.get_by_role("button",name="Next image").tap()
    expect(m.locator("arc-carousel-gallery")).to_have_attribute("data-index","2")
    print("Arc Carousel Gallery: 8 images, signed curvature, drag, autoplay, keyboard and mobile verified.")
