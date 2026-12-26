"""Three real browsers with pretend microphones in the Capitol, on the Washington island: a speaker at the rostrum, somebody at the far end of the room, somebody in the hall outside. Then a ride on a shared bicycle that the others see.
Start the server first: PORT=8090 HOST_KEY=boss ICE_SERVERS='[]' node server.mjs"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8090/"
FLAGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required", "--disable-features=WebRtcHideLocalIpsWithMdns"]
fails = 0
def check(name, ok, info=""):
    global fails; fails += not ok; print("PASS" if ok else "FAIL", name, "" if ok else info, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=FLAGS); V = {}
    def tick(n=6, gap=250, d=.3):
        for _ in range(n):
            for g in V.values(): g.evaluate(f"__park.step({d})")
            V[next(iter(V))].wait_for_timeout(gap)
    def until(f, n=60):
        for _ in range(n):
            if f(): return True
            tick(3)
        return False
    def enter(n):
        g = b.new_context(viewport={"width": 420, "height": 300}, permissions=["camera", "microphone"]).new_page(); g.set_default_timeout(90000); g.on("pageerror", lambda e: check(f"{n} script error", False, str(e)))
        g.add_init_script("window.__still=true;localStorage.setItem('bcea-lang','zh')"); g.goto(URL); g.wait_for_function("window.__park?.world&&!document.getElementById('go').disabled"); g.evaluate("__park.renderer.render=()=>{}"); g.evaluate("(async()=>{window.PL=await import('/js/layout.mjs');await __park.world.fetchIsle('dc')})()"); g.click("#start"); g.fill("#name", n); g.evaluate("document.getElementById('join').requestSubmit()"); g.wait_for_selector("#agree"); [g.evaluate("__park.step(.5)") for _ in range(6)]
        for k in range(8): g.click("#agree"); g.wait_for_function("__park.climb.going"); [g.evaluate("__park.step(.5)") for _ in range(8)]
        g.click("#agree")
        g.wait_for_function("__park.net?.id"); [g.evaluate("__park.step(.5)") for _ in range(9)]; V[n] = g; return g
    def put(n, x, z, b_="capitol"): V[n].evaluate(f"(()=>{{const q=PL.toWorld(PL.building('{b_}'),{x},{z});Object.assign(__park.me,{{x:q.x,z:q.z}})}})()")
    links = lambda n: V[n].evaluate("[...__park.net.links.entries()].filter(([i,l])=>l.up).map(([i,l])=>[__park.net.people.get(i).name,+l.volume.toFixed(2)]).sort()"); air = lambda n: V[n].evaluate("document.getElementById('onair').textContent")
    for n in ("Ann", "Bo", "Cy"): enter(n)
    put("Ann", 28.2, 0); put("Bo", 16.6, 9); put("Cy", 12, 0); tick(8); check("in the seats, far apart: no call", links("Ann") == [] and links("Bo") == [], str(links("Ann")))
    V["Ann"].click("[data-k=mic]"); V["Ann"].wait_for_timeout(300); V["Ann"].evaluate("(()=>{const q=PL.toWorld(PL.building('capitol'),31.9,0);__park.goTo(q)})()"); check("Ann walks up the steps to the lectern", until(lambda: V["Ann"].evaluate("__park.me.zone.stage===true&&!__park.go.path"), 90), str(V["Ann"].evaluate("PL.toLocal(PL.building('capitol'),__park.me.x,__park.me.z)")))
    check("she stands higher than the floor of the well", V["Ann"].evaluate("PL.groundHeight(__park.me.x,__park.me.z)") > 1.1); check("Bo at the far end of the room is connected at full volume", until(lambda: links("Bo") == [["Ann", 1]]), str(links("Bo")))
    get = lambda: V["Bo"].evaluate("Promise.all([...__park.net.links.values()].map(async l=>{let r=0;(await l.pc.getStats()).forEach(s=>{if(s.type==='inbound-rtp'&&s.kind==='audio')r=[s.bytesReceived,s.totalAudioEnergy||0]});return r}))"); g0 = get(); tick(8); g1 = get(); check("and really receives her voice", bool(g1) and g1[0][0] > g0[0][0] and g1[0][1] > 0, f"{g0} {g1}")
    check("Cy in the hall outside hears nothing", links("Cy") == [], str(links("Cy"))); check("the screens say who is speaking", "全场都听得到你" in air("Ann") and "Ann" in air("Bo") and air("Cy") == "", str([air(n) for n in V]))
    V["Bo"].click("[data-k=chat]"); V["Bo"].fill("form.say input", "我有问题"); V["Bo"].click("form.say button"); tick(3); check("Bo can write to the rostrum", "我有问题" in V["Ann"].evaluate("document.body.innerText"))
    put("Ann", 20, 0); check("when she goes back to the seats the call ends", until(lambda: links("Bo") == [] and air("Bo") == "")); put("Bo", -31.9, 0); put("Cy", -16.6, 9); check("the same at the rostrum of the Senate", until(lambda: links("Cy") == [["Bo", 1]]), str(links("Cy"))); check("and the House does not hear the Senate", links("Ann") == [])
    # a bicycle
    V["Cy"].evaluate("(()=>{const s=PL.STATIONS.find(s=>s.id==='bike-0');Object.assign(__park.me,{x:s.x,z:s.z+3})})()"); g = V["Ann"]; g.evaluate("(()=>{const s=PL.STATIONS.find(s=>s.id==='bike-0');Object.assign(__park.me,{x:s.x,z:s.z,a:0});__park.cam.yaw=Math.PI/2})()"); tick(3); check("beside the stand there is a button to take a bicycle", "骑一辆车" in g.inner_text("#use"), g.inner_text("#use")); g.evaluate("__park.closePanel?.();document.activeElement?.blur()"); g.keyboard.press("e"); tick(3)
    check("Ann is on a bicycle, and Cy sees it", g.evaluate("__park.me.bike===true") and V["Cy"].evaluate("[...__park.others.values()].some(o=>o.p.name==='Ann'&&o.body.riding)")); x = g.evaluate("[__park.me.x,__park.me.z]"); g.keyboard.down("w"); [g.evaluate("__park.step(.05)") for _ in range(40)]; v = g.evaluate("__park.me.speed"); y = g.evaluate("[__park.me.x,__park.me.z]"); check("she rides faster than anybody walks", v > 6.8 and abs(y[0] - x[0]) + abs(y[1] - x[1]) > 7, f"{v} {x} {y}"); g.keyboard.up("w"); [g.evaluate("__park.step(.05)") for _ in range(80)]; check("lets go and rolls to a stop", g.evaluate("__park.me.speed") == 0)
    check("anywhere on the way she can get off", "下车" in g.inner_text("#use")); g.evaluate("(()=>{const s=PL.STATIONS.find(s=>s.id==='bike-2');__park.goTo(s)})()"); check("rides by herself to the next stand", until(lambda: g.evaluate("!__park.go.path"), 60) and "还车" in g.inner_text("#use"), g.inner_text("#use")); g.keyboard.press("e"); tick(3); check("and brings it back", not g.evaluate("!!__park.me.bike") and V["Cy"].evaluate("![...__park.others.values()].some(o=>o.body.riding)"))
    g.evaluate("__park.ride(true);(()=>{const q=PL.MALL_PLACES.find(p=>p.id==='capitol');Object.assign(__park.me,{x:q.x,z:q.z});__park.goTo(PL.toWorld(PL.building('capitol'),0,5))})()"); check("nobody rides into a building", until(lambda: g.evaluate("!__park.go.path"), 60) and g.evaluate("!__park.me.bike&&__park.me.zone.b==='capitol'")); b.close()
print("bad", fails); sys.exit(1 if fails else 0)
