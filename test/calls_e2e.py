"""Three real browsers with pretend cameras and microphones. Start the server first: PORT=8090 HOST_KEY=boss ICE_SERVERS='[]' node server.mjs"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8090/"
FLAGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required", "--disable-features=WebRtcHideLocalIpsWithMdns"]
fails = 0
def check(name, ok, info=""):
    global fails; fails += not ok; print("PASS" if ok else "FAIL", name, info)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=FLAGS); V = {}
    def until(f, n=50):   # up to about a minute
        for _ in range(n):
            if f(): return
            tick(4)
    def tick(n=6, gap=250):
        for _ in range(n):
            for g in V.values(): g.evaluate("__park.step(.3)")
            V[next(iter(V))].wait_for_timeout(gap)
    def enter(n, frag=""):
        g = b.new_context(viewport={"width": 320, "height": 240}, permissions=["camera", "microphone"]).new_page(); g.on("pageerror", lambda e: check(f"{n} script error", False, str(e)))
        g.add_init_script("window.__still=true"); g.goto(URL + frag); g.wait_for_function("window.__park?.world&&!document.getElementById('go').disabled", timeout=90000); g.evaluate("__park.renderer.render=()=>{}"); g.click("#start"); g.fill("#name", n); g.evaluate("document.getElementById('join').requestSubmit()"); g.wait_for_function("__park.climb")
        for k in range(8):
            g.click("#agree"); g.wait_for_function("__park.climb.going"); [g.evaluate("__park.step(.5)") for _ in range(8)]
        check(f"{n}: not in the park before the last button", g.evaluate("!__park.net.id")) ; g.click("#agree"); g.wait_for_function("__park.net?.id"); [g.evaluate("__park.step(.5)") for _ in range(9)]; V[n] = g; return g
    def put(n, x, z): V[n].evaluate(f"Object.assign(__park.me,{{x:{x},z:{z}}})")
    links = lambda n: V[n].evaluate("[...__park.net.links.entries()].filter(([i,l])=>l.up).map(([i,l])=>[__park.net.people.get(i).name,+l.volume.toFixed(2)]).sort()")
    def got(n): return V[n].evaluate("Promise.all([...__park.net.links.values()].map(async l=>{let r={};(await l.pc.getStats()).forEach(s=>{if(s.type==='inbound-rtp')r[s.kind]=[s.bytesReceived,s.framesDecoded||0,s.totalAudioEnergy||0]});return r}))")
    a, m, h = enter("Ann"), enter("Bo"), enter("Host", "#host=boss"); put("Ann", 0, 6); put("Bo", 20, 13); put("Host", 0, 40); tick()
    check("far apart: no call", links("Ann") == [] and links("Bo") == [])
    for n in ("Ann", "Bo"):
        for k in ("mic", "cam"): V[n].click(f"[data-k={k}]"); V[n].wait_for_timeout(300)
    put("Bo", 2, 6); until(lambda: links("Ann") and links("Bo")); tick(8); check("walk close: call connects", links("Ann") == [["Bo", 1]] and links("Bo") == [["Ann", 1]], str(links("Ann")))
    g0 = got("Ann"); tick(8); g1 = got("Ann"); check("sound and picture are flowing", g1[0]["audio"][0] > g0[0]["audio"][0] and g1[0]["audio"][2] > 0 and g1[0]["video"][1] > g0[0]["video"][1], str(g1)); check("their picture is on screen", V["Ann"].evaluate("document.querySelectorAll('.tile:not(.me) video').length") == 1)
    put("Bo", 6, 6); tick(4); q = links("Ann"); check("further away: quieter", q and q[0][1] < .6, str(q))
    put("Bo", 12, 12); tick(6); check("walk away: call ends on both sides", links("Ann") == [] and links("Bo") == [] and V["Ann"].evaluate("document.querySelectorAll('.tile:not(.me)').length") == 0)
    put("Bo", -31, -8); put("Ann", -31, 992); tick(8); check("two floors do not hear each other", links("Ann") == [])
    put("Bo", -26, 993); put("Ann", -36, 982); until(lambda: links("Ann") == [["Bo", 1]]); check("upstairs in the Hebei Pavilion the whole floor hears each other", links("Ann") == [["Bo", 1]], str(links("Ann")))
    put("Host", -30, 990); until(lambda: len(links("Ann")) == 2 and len(links("Host")) == 2); check("three people in one room", len(links("Ann")) == 2 and len(links("Host")) == 2, str(links("Host")))
    V["Ann"].evaluate("__park.net.send({t:'vote'})"); until(lambda: all(V[n].evaluate("__park.poll.i") == 1 for n in ("Ann", "Bo", "Host"))); check("a new question reaches everyone", all(V[n].evaluate("__park.poll.i") == 1 for n in ("Ann", "Bo", "Host")))
    V["Ann"].click("[data-k=mic]"); tick(4); e0 = [x for x in got("Bo")]; check("mic off stops the microphone itself", V["Ann"].evaluate("__park.net.tracks.audio===null"))
    V["Host"].click("[data-k=people]"); V["Host"].locator(".row", has_text="Bo").locator("button").first.click(); tick(5); check("host mute silences Bo for everyone", ["Bo", 0] in links("Ann") and V["Bo"].evaluate("__park.net.tracks.audio===null"), str(links("Ann")))
    V["Bo"].click("[data-k=mic]"); tick(3); check("a muted visitor cannot unmute", V["Bo"].evaluate("__park.net.tracks.audio===null"))
    V["Ann"].click("[data-k=chat]"); V["Ann"].fill("form.say input", "你好 <img src=x onerror=alert(1)>"); V["Ann"].click("form.say button"); tick(3); check("text shows as text above the speaker", V["Bo"].evaluate("[...document.querySelectorAll('.tag p')].some(p=>p.textContent.includes('<img'))&&!document.querySelector('.tag img')"))
    V["Host"].locator(".row", has_text="Bo").locator("button").nth(1).click(); tick(5); check("host can remove a visitor", V["Bo"].evaluate("!document.getElementById('enter').hidden") and len(links("Ann")) == 1); b.close()
sys.exit(1 if fails else 0)
