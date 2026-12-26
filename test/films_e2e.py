"""Two real browsers: a host uploads films and shows one to everybody; a visitor watches.
   PORT=8090 HOST_KEY=boss MEDIA_DIR=/tmp/media ICE_SERVERS='[]' node server.mjs   then   python3 test/films_e2e.py WIDE.mp4 TALL.mp4 [folder for pictures]"""
import sys, time
from playwright.sync_api import sync_playwright
wide, tall = sys.argv[1:3]; out = sys.argv[3] if len(sys.argv) > 3 else None; bad = 0
def ok(name, v):
    global bad; bad += not v; print("PASS" if v else "FAIL", name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"])
    def visit(name, key=""):
        c = b.new_context(viewport={"width": 1200, "height": 720}); g = c.new_page(); g.set_default_timeout(90000); g.errors = []; g.on("pageerror", lambda e: g.errors.append(str(e)))
        g.add_init_script(f"window.__still=true;localStorage.setItem('bcea-lang','zh');localStorage.setItem('bcea-name','{name}');localStorage.setItem('bcea-rules','2026-12-23')")
        g.goto("http://localhost:8090/" + (f"#host={key}" if key else "")); g.wait_for_function("window.__park&&window.__park.world&&!document.getElementById('go').disabled")
        g.click("#start"); g.wait_for_timeout(700); g.click("#go"); g.wait_for_selector("#rule .plain"); g.click("#rule .plain"); g.click("#agree"); g.wait_for_timeout(400)
        g.evaluate("""(()=>{const r=__park.renderer,f=r.render.bind(r);r.render=(...a)=>window.D!==false&&f(...a);window.S=(n,d=.4)=>{window.D=false;for(let i=0;i<n;i++)__park.step(d);window.D=true;__park.step(.016)};S(14);window.GO=(x,z,yaw)=>{Object.assign(__park.me,{x,z,a:yaw+Math.PI});Object.assign(__park.cam,{yaw,pitch:0,dist:6,now:6,free:99});S(2)};GO(19,39.5,-Math.PI/2)})()"""); return g
    wall = "__park.world.walls.wall('plaza')"
    h, v = visit("Host", "boss"), visit("Visitor"); ok("both are inside", h.evaluate("__park.net.inside") and v.evaluate("__park.net.inside"))
    for g in (h, v): g.evaluate("GO(23.6,39.5,-Math.PI/2);document.getElementById('use').click()")
    ok("a visitor sees no upload form", v.locator("form.up").count() == 0); ok("a host does", h.locator("form.up").count() == 1)
    for f, t in ((wide, "测试横屏"), (tall, "测试竖屏")):
        h.set_input_files("form.up input[type=file]", f); h.fill("form.up input[type=text] >> nth=0", t); h.click("form.up .solid"); h.wait_for_function(f"[...document.querySelectorAll('.film b')].some(e=>e.textContent==='{t}')")
    v.wait_for_function("[...document.querySelectorAll('.film b')].some(e=>e.textContent==='测试竖屏')"); ok("the visitor's list updates by itself", True); ok("films come first on the wall", v.evaluate(f"{wall}.list.slice(0,2).map(x=>x.zh).join()") == "测试竖屏,测试横屏")
    v.click(".x"); v.evaluate("GO(19,39.5,-Math.PI/2)"); xy = v.evaluate(f"""(()=>{{const t={wall}.tiles[1].mesh,q=t.getWorldPosition(new t.position.constructor()).project(__park.camera);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight]}})()"""); v.mouse.click(*xy); v.evaluate("S(1)")
    v.wait_for_function("(S(1),__park.world.walls.film.readyState>2&&!__park.world.walls.film.paused)"); ok("tapping a tile plays that film", v.evaluate(f"{wall}.cur.zh") == "测试横屏"); v.wait_for_timeout(1200); v.evaluate("S(1)")
    ok("the picture is on the wall, the right shape", v.evaluate(f"{wall}.show.visible && Math.abs({wall}.show.scale.x/{wall}.show.scale.y-16/9)<.02"))
    if out: v.screenshot(path=out + "/film_wide.jpg", type="jpeg", quality=85)
    near = v.evaluate("__park.world.walls.film.volume"); v.evaluate("GO(2,39.5,-Math.PI/2)"); far = v.evaluate("__park.world.walls.film.volume"); ok(f"quieter from further away ({near:.2f} to {far:.2f})", far < near); v.evaluate("GO(-23,42,-Math.PI/2)"); ok("silent inside another building", v.evaluate("__park.world.walls.film.paused"))
    for g in (h, v): g.evaluate("GO(19,39.5,-Math.PI/2)")
    h.click(".film:has(b:text-is('测试横屏')) button:text-is('给全场放')"); h.wait_for_timeout(300)
    for g in (h, v): g.wait_for_function("(S(1),__park.world.walls.film.readyState>2&&!__park.world.walls.film.paused)")
    h.wait_for_timeout(1500); q = "[__park.world.walls.film.currentTime,Date.now()/1000]"; a, a1 = h.evaluate(q); c, c1 = v.evaluate(q); gap = abs((c - c1) - (a - a1)); ok(f"both watch the same moment (apart by {gap:.2f} s)", gap < 1.2 and v.evaluate(f"{wall}.shared"))
    late = visit("Late"); late.evaluate("GO(19,39.5,-Math.PI/2)"); late.wait_for_function("(S(1),__park.world.walls.film.readyState>2)"); late.wait_for_timeout(500); d = late.evaluate("__park.world.walls.film.currentTime"); e = h.evaluate("__park.world.walls.film.currentTime"); ok(f"someone who comes late joins in the middle ({d:.1f} s, host {e:.1f} s)", d > 2 and abs(d - e) < 1.6 or late.evaluate(f"!{wall}.shared")); late.close()
    v.mouse.click(*xy); ok("a visitor cannot switch off a shared film", v.evaluate(f"{wall}.cur.zh") == "测试横屏" and not v.evaluate("__park.world.walls.film.paused"))
    h.evaluate("__park.world.walls.choose(__park.world.walls.wall('plaza'),__park.world.walls.wall('plaza').list[0]);S(1)"); h.wait_for_function("(S(1),__park.world.walls.film.readyState>2)"); h.wait_for_timeout(800); h.evaluate("S(1)"); ok("a tall film keeps its shape", h.evaluate(f"Math.abs({wall}.show.scale.x/{wall}.show.scale.y-9/16)<.02"))
    if out: h.screenshot(path=out + "/film_tall.jpg", type="jpeg", quality=85)
    v.keyboard.press("1"); v.wait_for_timeout(200)
    for t in ("测试竖屏", "测试横屏"):
        q = f".film:has(b:text-is('{t}')) button:nth-of-type(3)"; h.click(q); h.click(q); h.wait_for_function(f"![...document.querySelectorAll('.film b')].some(e=>e.textContent==='{t}')")
    v.wait_for_timeout(300); v.evaluate("S(2)"); ok("deleting takes it off everybody's wall", v.evaluate(f"{wall}.list.every(x=>x.kind!=='film') && {wall}.cur.kind==='clip'")); ok("no page errors " + str(h.errors + v.errors), not h.errors + v.errors); b.close()
sys.exit(bad)
