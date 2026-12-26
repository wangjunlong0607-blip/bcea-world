"""Two real browsers at a table for two, one in Chinese and one in English: an invitation link, all three tasks, a sentence, a plank on the bridge, the walk to it. Then somebody alone with the practice partner.
Start the server first, with an empty MEDIA_DIR: PORT=8090 HOST_KEY=boss ICE_SERVERS='[]' MEDIA_DIR=/tmp/empty node server.mjs      Third argument: a folder for pictures."""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8090/"; PICS = sys.argv[2] if len(sys.argv) > 2 else None
FLAGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required", "--disable-features=WebRtcHideLocalIpsWithMdns"]
fails = 0
def check(name, ok, info=""):
    global fails; fails += not ok; print("PASS" if ok else "FAIL", name, "" if ok else info, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=FLAGS); V = {}
    def tick(n=4, gap=120, d=.3):
        for _ in range(n):
            for g in V.values(): g.evaluate(f"__park.step({d})")
            V[next(iter(V))].wait_for_timeout(gap)
    def until(f, n=60):
        for _ in range(n):
            if f(): return True
            tick(2)
        return False
    def shot(n, name, draw=True):
        if PICS: g = V[n]; draw and g.evaluate("(()=>{const r=__park.renderer;r.render=window.__r;__park.step(.016);__park.step(.016);r.render=()=>{}})()"); g.wait_for_timeout(700); g.screenshot(path=f"{PICS}/{name}.jpg", type="jpeg", quality=85)
    def enter(n, lang, url=URL, size=(1180, 720), **kw):
        g = b.new_context(viewport={"width": size[0], "height": size[1]}, permissions=["camera", "microphone", "clipboard-read", "clipboard-write"], **kw).new_page(); g.set_default_timeout(60000); g.on("pageerror", lambda e: check(f"{n} script error", False, str(e)))
        g.add_init_script(f"window.__still=true;localStorage.setItem('bcea-lang','{lang}');localStorage.setItem('bcea-rules','2026-12-23')"); g.goto(url); g.wait_for_function("window.__park?.world&&!document.getElementById('go').disabled"); g.evaluate("(()=>{const r=__park.renderer;window.__r=r.render.bind(r);r.render=()=>{}})()"); g.evaluate("(async()=>{window.PL=await import('/js/layout.mjs');window.DU=await import('/js/duo.mjs')})()"); g.click("#start"); g.fill("#name", n); g.evaluate("document.getElementById('join').requestSubmit()"); g.wait_for_selector("#agree"); [g.evaluate("__park.step(.5)") for _ in range(6)]
        g.click("#rule .plain"); g.click("#agree"); g.wait_for_function("__park.net?.id"); [g.evaluate("__park.step(.5)") for _ in range(12)]; V[n] = g; return g
    text = lambda n: V[n].inner_text("#panel") if V[n].is_visible("#panel") else ""; view = lambda n: V[n].evaluate("__park.duo?.practice?__park.duo.practice.view():__park.duo?.view")
    A = enter("小雨", "zh"); A.evaluate("__park.travel(PL.PLACES.find(p=>p.id==='bridge'))"); tick(6); check("the bridge has no planks yet", "第一块" in A.evaluate("__park.show('bridge','bridge'),document.getElementById('panel').innerText")); check("and ends in the air behind the stone part", A.evaluate("(()=>{let q={x:44,z:3.5};for(let i=0;i<900;i++)q=PL.collide(q.x+.1,q.z);return q.x})()") < 66)
    shot("小雨", "board"); A.evaluate("(()=>{const s=PL.STATIONS.find(s=>s.id==='table-1-A');__park.goTo(s)})()"); check("walks to a table", until(lambda: A.evaluate("!__park.go.path"))); check("a button to sit down on the Chinese side", "中国这边" in A.inner_text("#use"), A.inner_text("#use")); A.click("#use"); check("sits", until(lambda: A.evaluate("__park.me.sit?.side==='A'"))); check("and is told how it works", "等一位搭档" in text("小雨"), text("小雨"))
    shot("小雨", "wait"); A.click("text=复制邀请链接"); A.wait_for_timeout(300); link = A.evaluate("navigator.clipboard.readText()"); check("the invitation points to this table", link.endswith("#table=table-1"), link)
    B = enter("Emma", "en", link); A.click("text=告诉城里的人"); check("everybody in the city is told", until(lambda: B.is_visible("#hail")) and "小雨" in B.inner_text("#hail")); check("the link brings Emma to the table", until(lambda: B.evaluate("Math.hypot(__park.me.x-PL.TABLES[0].x,__park.me.z-PL.TABLES[0].z)") < 3)); tick(6); shot("Emma", "arrive")
    B.click("#hail"); check("she sits down across from her", until(lambda: B.evaluate("__park.me.sit?.side==='B'"), 120)); check("both see each other seated", until(lambda: A.evaluate("[...__park.others.values()].some(o=>o.body.seated)") and B.evaluate("[...__park.others.values()].some(o=>o.body.seated)")))
    check("the call between them opens by itself", until(lambda: A.evaluate("[...__park.net.links.values()].some(l=>l.up)"))); check("both can choose a task", until(lambda: "选一个任务" in text("小雨") and "Choose a task" in text("Emma")), text("Emma")); shot("小雨", "choose")
    def solve(task, name):
        A.click(f"#panel .tasks button:has-text('{name}')"); until(lambda: all((view(n) or {}).get("task") == task for n in ("小雨", "Emma"))); v = view("Emma"); d = B.evaluate("([t,s])=>DU.slots(DU.deal(t,s))", [task, v["seed"]]); return v["seed"], d
    seed, s = solve("guests", "给四位客人点菜"); ta, tb = text("小雨"), text("Emma"); check("Xiaoyu knows the Hebei dishes, Emma does not", "缸壁" in ta and "clay vat" not in tb); check("Emma knows the Iowa dishes, Xiaoyu does not", "Czech" in tb and "捷克" not in ta); shot("小雨", "guests_a"); shot("Emma", "guests_b")
    def fill(g, i, dish):
        rows = g.locator("#panel .fill .line > button"); rows.nth(i).click(); g.locator("#panel .fill nav button").nth(dish).click(); g.wait_for_timeout(120)
    names = A.evaluate("([t,s])=>{const d=DU.deal(t,s);return [...d.menu.A,...d.menu.B].map(m=>m.id)}", ["guests", seed])
    for i, q in enumerate(s): fill([A, B][i % 2], i, names.index(q["right"]) if i else names.index(s[1]["right"]))
    check("what one fills in, the other sees", until(lambda: len(view("小雨")["pick"]) == 4 and len(view("Emma")["pick"]) == 4)); A.click("text=对一对答案"); check("a wrong answer is counted, not shown", until(lambda: "对了 3 个" in text("小雨") and "3 of 4" in text("Emma")), text("小雨")); fill(B, 0, names.index(s[0]["right"])); B.click("text=Check the answers"); check("solved, for both", until(lambda: "拼上了" in text("小雨") and "It fits together" in text("Emma")))
    A.fill("#plankline", "看这里 www.x.com"); check("no addresses on a plank", "不能写网址" in text("小雨") and A.is_disabled("text=就刻这一句")); A.fill("#plankline", "她家早饭在加油站买"); check("the sentence shows up across the table", until(lambda: B.input_value("#plankline") == "她家早饭在加油站买")); shot("小雨", "line"); A.click("text=就刻这一句"); check("Emma sees that Xiaoyu agrees", until(lambda: "agrees to this sentence" in text("Emma"))); check("one yes is not enough", A.evaluate("__park.planks.length") == 0)
    B.click("text=Carve this sentence"); check("the plank is laid", until(lambda: A.evaluate("__park.planks.length") == 1 and "第 1 块木板" in text("小雨") and "Plank number 1" in text("Emma")), text("小雨")); shot("Emma", "plank")
    seed, s = solve("call", "约一个通话时间"); tb = text("Emma"); check("each sees only one student's day", "Iowa student" in tb and "Hebei student" not in tb and "河北这位学生" in text("小雨")); shot("小雨", "call_a"); C = "abc"; V["小雨"].click(f"#panel .day nav button:text-is('{A.evaluate('h=>DU.clockText(+h)', s[0]['right'])}')"); B.click(f"#panel .day nav button:text-is('{A.evaluate('h=>DU.clockText(+h)', s[1]['right'])}')"); until(lambda: len(view("小雨")["pick"]) == 2); B.click("text=Check the answers"); check("the same moment on both clocks", until(lambda: view("小雨")["done"])); B.click("text=Choose another task"); B.click("text=Sure? Press again"); until(lambda: view("小雨")["task"] is None)
    seed, s = solve("sayings", "同一个意思"); check("Chinese sayings on one side, English ones on the other", A.locator("#panel .clues > div").count() == 5 and B.locator("#panel .clues > div").count() == 7); shot("小雨", "say_a"); shot("Emma", "say_b")
    for i, q in enumerate(s): fill([A, B][i % 2], i, "ABCDEFG".index(q["right"]))
    until(lambda: len(view("小雨")["pick"]) == 5); A.click("text=对一对答案"); check("five pairs", until(lambda: view("Emma")["done"])); B.fill("#plankline", "说曹操 = speak of the devil"); until(lambda: A.input_value("#plankline") != ""); B.click("text=Carve this sentence"); until(lambda: view("小雨")["ok"]["B"]); A.click("text=就刻这一句"); check("a second plank", until(lambda: A.evaluate("__park.planks.length") == 2)); A.click("text=去看我们的木板"); check("Xiaoyu gets up and walks to it", until(lambda: A.evaluate("!__park.me.sit&&!__park.go.path&&__park.me.x>65"), 150), str(A.evaluate("[__park.me.x,__park.me.z]"))); tick(6); shot("小雨", "names"); check("Emma is told that her partner has left", until(lambda: "left the table" in text("Emma") or "Waiting for a partner" in text("Emma") or "free" in text("Emma")), text("Emma"))
    B.keyboard.press("Escape"); B.evaluate("document.activeElement?.blur()"); B.keyboard.down("w"); tick(2, d=.1); B.keyboard.up("w"); check("one step and Emma is up too", B.evaluate("!__park.me.sit"))
    # alone, on a phone
    C = enter("阿亮", "zh", size=(390, 780), has_touch=True, is_mobile=True); C.evaluate("(()=>{const s=PL.STATIONS.find(s=>s.id==='table-3-B');__park.travel({x:s.x,z:s.z+.4,a:3.14})})()"); tick(5); C.click("#use"); check("on a phone: sits down on the US side", until(lambda: C.evaluate("__park.me.sit?.side==='B'"))); C.click("text=先和练习搭档试一次"); C.click("#panel .tasks button >> nth=2"); check("a practice partner sits down and can be asked", "问练习搭档" in text("阿亮")); C.click("#panel .list button >> nth=0"); check("and answers from the other half", C.locator("#panel .log p").count() == 2); shot("阿亮", "phone")
    v = view("阿亮"); s = C.evaluate("([t,s])=>DU.slots(DU.deal(t,s))", ["sayings", v["seed"]]); [fill(C, i, "ABCDEFG".index(q["right"])) for i, q in enumerate(s)]; C.click("text=对一对答案"); check("practice ends without a plank", "找一个真人" in text("阿亮") and C.evaluate("__park.planks.length") == 2); C.click("text=站起来"); tick(3); check("up again", C.evaluate("!__park.me.sit"))
    H = enter("主持", "zh", URL + "#host=boss"); H.evaluate("__park.show('bridge','bridge')"); H.click("text=拿掉这些字 >> nth=0"); H.click("text=再点一次就拿掉"); check("a host takes words off a plank, for everybody", until(lambda: C.evaluate("__park.planks[1].line===''")))
    b.close()
print("bad", fails); sys.exit(fails > 0)
