import os
from playwright.sync_api import sync_playwright, expect
BASE="http://127.0.0.1:8765/twine-gallery/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),args=["--no-sandbox"])
    d=b.new_page(viewport={"width":1186,"height":700})
    d.goto(BASE+"full.html")
    root=d.locator("twine-gallery")
    expect(root).to_have_attribute("data-index","1")
    assert d.locator("[data-card]").count()==8 and d.locator("img").evaluate_all("(xs)=>xs.every(i=>i.complete&&i.naturalWidth===480)")
    f=d.locator("[data-card]").first
    f.focus()
    expect(f.locator("figcaption")).to_have_css("opacity","1")
    d.get_by_role("region",name="Hanging media gallery").focus()
    d.keyboard.press("ArrowRight");expect(root).to_have_attribute("data-index","2")
    d.wait_for_function("document.querySelector('video').readyState>=1")
    d.mouse.move(720,340);d.mouse.down();d.mouse.move(450,340,steps=14);d.mouse.up()
    expect(root).not_to_have_attribute("data-index","2")
    a=b.new_page();a.goto(BASE+"showcase.html")
    expect(a.locator("twine-gallery")).to_have_attribute("data-index","2",timeout=6500)
    m=b.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,reduced_motion="reduce")
    m.goto(BASE+"showcase.html");expect(m.get_by_role("button",name="Play")).to_be_disabled()
    m.get_by_role("button",name="Next card").tap();expect(m.locator("twine-gallery")).to_have_attribute("data-index","2")
    assert m.evaluate("document.documentElement.scrollWidth===innerWidth")
    print("8 assets, caption, video metadata, drag, keyboard, autoplay and mobile verified.")
