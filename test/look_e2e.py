"""One real browser, solo preview: first screen, dressing room, climb, the view from above, landing. Start the server first (PORT=8090)."""
import sys
from playwright.sync_api import sync_playwright
bad = 0
def ok(n, v):
    global bad; bad += not v; print("PASS" if v else "FAIL", n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for w, h, touch in ((1280, 760, False), (390, 800, True)):
        c = b.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch); g = c.new_page(); g.set_default_timeout(60000); err = []; g.on("pageerror", lambda e: err.append(str(e))); g.route("**/api/config", lambda r: r.fulfill(status=404))
        g.add_init_script("window.__still=true;localStorage.setItem('bcea-lang','en');localStorage.setItem('bcea-rules','2026-12-23')"); g.goto("http://localhost:8090/"); g.wait_for_function("window.__park?.world&&!document.getElementById('start').disabled")
        g.evaluate("(()=>{const r=__park.renderer,f=r.render.bind(r);let on=true;r.render=(...a)=>on&&f(...a);window.S=(n,d)=>{on=false;for(let i=1;i<n;i++)__park.step(d);on=true;__park.step(d)}})()")   # draw only the last step, to save time
        S = lambda n, d=.4: g.evaluate(f"S({n},{d})"); S(1); size = f"{w} wide"
        ok(size + ": serif title font is loaded", g.evaluate("document.fonts.check('700 40px \"City Serif\"','天空之城')")); ok(size + ": nothing scrolls sideways", g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        g.click("#start"); S(8); g.wait_for_timeout(2500); ok(size + ": dressing room shows the visitor", g.evaluate("__park.lobby.k===1") and g.is_visible("#name")); g.screenshot(path="/tmp/look.jpg", type="jpeg"); ok(size + ": the start button is on screen", g.wait_for_function("document.getElementById('go').getBoundingClientRect().bottom<=innerHeight", timeout=8000))
        g.click("#go"); g.wait_for_function("!document.getElementById('enter').hidden", timeout=2000); ok(size + ": a name is needed", g.evaluate("!__park.climb")); g.fill("#name", "Ann"); g.locator("#shirts button").nth(1).click(); g.click("#go"); g.wait_for_selector("#rule .plain"); S(5); g.click("#rule .plain"); g.click("#agree"); g.wait_for_timeout(300); S(12); ok(size + ": in the city", g.evaluate("!document.body.classList.contains('lobby')"))
        g.click("[data-k=map]"); S(5); g.wait_for_timeout(500); n = g.evaluate("[...document.querySelectorAll('button.pin')].map(e=>{const r=e.getBoundingClientRect();return[e.firstChild.textContent,r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight]})"); ok(size + f": {len(n)} labels, all on screen", len(n) >= 7 and all(x[1] for x in n))
        g.evaluate("[...document.querySelectorAll('button.pin')].find(e=>/Iowa/.test(e.textContent)).click()"); S(6); ok(size + ": landed at the Iowa Pavilion", g.evaluate("__park.me.x>10&&!__park.fly.k&&!document.body.classList.contains('flying')")); g.evaluate("document.body.focus()"); g.click("[data-k=map]"); S(5); g.keyboard.press("Escape"); S(5); ok(size + ": Escape comes back down", g.evaluate("!__park.fly.k"))
        g.evaluate("(async()=>{const L=await import('/js/layout.mjs');window.PL=L;__park.teleport(L.SPAWN)})()"); g.wait_for_timeout(300); g.wait_for_function("window.PL")
        at = g.evaluate("(()=>{__park.step(.1);const v=__park.camera.position.clone().set(1.5,0,41).project(__park.camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]})()"); (g.touchscreen.tap if touch else g.mouse.click)(*at); S(60, .1); ok(size + ": a click on the ground walks there", g.evaluate("Math.hypot(__park.me.x-1.5,__park.me.z-41)<.6"))
        g.click("#quest"); S(200, .1); ok(size + ": the first-stop button walks to the films and opens them", g.evaluate("(()=>{const s=PL.STATIONS.find(s=>s.id==='start');return Math.hypot(__park.me.x-s.x,__park.me.z-s.z)<1&&!document.getElementById('panel').hidden&&PL.zoneAt(__park.me.x,__park.me.z).b==='bcea'})()")); g.evaluate("document.querySelector('#panel .x').click()")
        g.evaluate("(()=>{__park.goTo({x:0,z:23});__park.step(.1)})()"); g.keyboard.down("KeyS"); S(1); g.keyboard.up("KeyS"); ok(size + ": a key takes over from the automatic walk", g.evaluate("!__park.go.path"))
        for q in ("hall", "bcea", "hebei", "iowa", "bonding", "cinema"): g.evaluate(f"(()=>{{__park.teleport(PL.PLACES.find(p=>p.id==='{q}'));__park.reveal('{q}');__park.step(.1)}})()"); S(20, .3); ok(size + f": {q} is shown whole, then the camera comes down", g.evaluate("!__park.shot.k&&!__park.shot.on"))
        g.click("#lang"); S(1); ok(size + ": language switches", any("\u4e00" <= q <= "\u9fff" for q in g.inner_text("#place")[:2])); ok(size + f": no page errors {err}", not err); c.close()
    b.close()
sys.exit(bad)
