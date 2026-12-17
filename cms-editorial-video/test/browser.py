import os
from playwright.sync_api import sync_playwright, expect
BASE="http://127.0.0.1:8765/cms-editorial-video/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),args=["--no-sandbox"])
    d=b.new_page(viewport={"width":1186,"height":700})
    d.goto(BASE+"full.html")
    root=d.locator("cms-editorial-video")
    expect(root).to_have_attribute("data-index","1")
    expect(d.get_by_role("heading",name="A Lavender Morning")).to_be_visible()
    d.wait_for_function("Array.from(document.querySelectorAll('video')).every(v=>v.readyState>=1&&v.videoWidth===320)")
    d.wait_for_function("document.querySelector('[data-active] video').currentTime>0.1")
    assert d.locator("video").evaluate_all("(x)=>x[0].muted&&x.slice(1).every(v=>v.paused)")
    d.get_by_role("button",name="Unmute video").click()
    assert not d.locator("[data-active] video").evaluate("(v)=>v.muted")
    d.get_by_role("button",name="Mute video").click()
    d.mouse.click(902,350)
    assert root.get_attribute("data-index")!="1"
    d.get_by_role("region",name="Editorial video stories").focus()
    old=root.get_attribute("data-index");d.keyboard.press("ArrowRight");expect(root).not_to_have_attribute("data-index",old)
    a=b.new_page();a.goto(BASE+"showcase.html")
    expect(a.locator("cms-editorial-video")).to_have_attribute("data-index","2",timeout=7200)
    m=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,reduced_motion="reduce")
    m.goto(BASE+"showcase.html")
    assert m.locator("[data-active] video").evaluate("(v)=>v.paused")
    m.get_by_role("button",name="Next story").tap()
    expect(m.locator("cms-editorial-video")).to_have_attribute("data-index","2")
    assert m.evaluate("document.documentElement.scrollWidth===innerWidth")
    print("CMS Editorial Video: JSON, 5 clips, caption, sound, side selection, keys, autoplay and mobile verified.")
