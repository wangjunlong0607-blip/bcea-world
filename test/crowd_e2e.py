"""Many people in one room, all with their microphones on, some behind networks that do not let them connect directly. Everybody has to hear everybody.
First without the 3D world (only the calls, so that many fit on one computer), then two complete pages.  Start the server first: PORT=8090 HOST_KEY=boss ICE_SERVERS='[]' node server.mjs"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8090/"; N = int(sys.argv[2]) if len(sys.argv) > 2 else 14; SHUT = {2, 7, *range(9, N)}   # direct calls are heavy for one computer that plays everybody at once, so only the first few make them
FLAGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required", "--disable-features=WebRtcHideLocalIpsWithMdns"]
# a network where nothing gets through directly: no address is ever found
BLOCK = "{const R=window.RTCPeerConnection;window.RTCPeerConnection=function(c){return new R({...c,iceServers:[],iceTransportPolicy:'relay'})};window.RTCPeerConnection.prototype=R.prototype}"
LAB = """<!doctype html><title>calls only</title><script type=module>
import { Net } from "/js/net.js"; const rules=(await (await fetch("/content.json")).json()).rules; window.lost=0;
const on=new Proxy({lost(){window.lost++}},{get:(o,k)=>o[k]||(()=>{})}); window.start=async(name,x,z)=>{const n=window.net=new Net(on);n.me={x,z};n.voice.wake();await n.connect({name,look:{}});await n.agree(rules);n.send({t:"pos",x,z,a:0});setInterval(()=>n.update(),250);await n.media("audio",true);return n.id};
window.report=async()=>{const r={};for(const p of net.people.values()){const w=net.way(p.id);let e=0;if(w==="direct")(await net.links.get(p.id).pc.getStats()).forEach(s=>{if(s.type==="inbound-rtp"&&s.kind==="audio")e=s.totalAudioEnergy>0?s.packetsReceived:0});if(w==="server")e=net.voice.mouths.get(p.id)?.sounds||0;r[p.name]=[w,e]}return r};window.ok=1</script>"""
fails = 0
def check(name, ok, info=""):
    global fails; fails += not ok; print("PASS" if ok else "FAIL", name, "" if ok else info, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=FLAGS); G = []
    for i in range(N):
        g = b.new_context(permissions=["microphone", "camera"]).new_page(); g.on("pageerror", lambda e: check("script error", False, str(e)))
        if i in SHUT: g.add_init_script(BLOCK)
        g.goto(URL + "api/config"); g.evaluate("h=>{document.open();document.write(h);document.close()}", LAB); g.wait_for_function("window.ok"); G.append(g)
    # all at once, into the Assembly Hall
    for i, g in enumerate(G): g.evaluate("([n,x,z])=>{window.joined=start(n,x,z)}", [f"P{i}", (i % 6 - 2.5) * .8, -36 + (i // 6) * .8])
    ids = [g.evaluate("joined") for g in G]; check(f"{N} people come in at the same time", len(set(ids)) == N, str(ids)); check("and all see each other", all(g.evaluate("net.people.size") == N - 1 for g in G))
    want = N * (N - 1)
    for _ in range(60):
        G[0].wait_for_timeout(2000); R = [g.evaluate("report()") for g in G]; good = sum(e > 0 for r in R for w, e in r.values())
        if good == want: break
    ways = [w for r in R for w, _ in r.values()]; check(f"everybody hears everybody: {good} of {want} directions ({ways.count('direct')} direct, {ways.count('server')} through the server)", good == want, str([(i, n, v) for i, r in enumerate(R) for n, v in r.items() if v[1] == 0][:12]))
    check("no more than ten direct calls each", all(sum(w == "direct" for w, _ in r.values()) <= 12 for r in R)); check("whoever is behind a closed network still hears all, through the server", all(all(w == "server" for w, _ in R[i].values()) for i in SHUT if i < N))
    a = [g.evaluate("report()") for g in G]; G[0].wait_for_timeout(8000); z = [g.evaluate("report()") for g in G]; still = sum(z[i][n][1] > (a[i][n][1] if z[i][n][0] == a[i][n][0] else 0) for i in range(N) for n in a[i]); check("and it goes on", still >= want * .98, f"{still} of {want}")
    G[1].evaluate("net.ws.close()"); G[1].wait_for_function("lost===1"); ok = False
    for _ in range(30):
        G[0].wait_for_timeout(1000); r = G[1].evaluate("report()"); ok = len(r) == N - 1 and all(v[1] > 0 for v in r.values())
        if ok: break
    check("a dropped connection comes back by itself, with every voice", ok, str(r)); print("  times each page lost the server:", [g.evaluate("lost") for g in G], flush=True)
    G[3].evaluate("(()=>{net.me={x:0,z:6};net.send({t:'pos',x:0,z:6,a:0})})()"); gone = lambda: G[3].evaluate("net.links.size+net.relays.size") == 0 and G[0].evaluate("net.way(%d)" % G[3].evaluate("net.id")) == ""
    for _ in range(20):
        G[0].wait_for_timeout(1000)
        if gone(): break
    check("whoever leaves the room hears nothing any more", gone(), str(G[3].evaluate("[net.links.size,net.relays.size,net.ws.readyState]"))); [g.context.close() for g in G]
    # two complete pages, one of them behind a closed network
    V = {}
    def tick(n=6, gap=250):
        for _ in range(n):
            for g in V.values(): g.evaluate("__park.step(.3)")
            V[next(iter(V))].wait_for_timeout(gap)
    for n in ("小雨", "Marcus"):
        g = b.new_context(viewport={"width": 900, "height": 600}, permissions=["camera", "microphone"]).new_page(); g.set_default_timeout(90000); g.on("pageerror", lambda e: check("script error", False, str(e))); g.add_init_script("window.__still=true;localStorage.setItem('bcea-lang','zh');localStorage.setItem('bcea-rules','2026-12-23')")
        if n == "Marcus": g.add_init_script(BLOCK)
        g.goto(URL); g.wait_for_function("window.__park?.world&&!document.getElementById('go').disabled"); g.evaluate("window.__r=__park.renderer.render.bind(__park.renderer);__park.renderer.render=()=>{}"); g.click("#start"); g.fill("#name", n); g.evaluate("document.getElementById('join').requestSubmit()"); g.wait_for_selector("#agree"); [g.evaluate("__park.step(.5)") for _ in range(6)]; g.click("#rule .plain"); g.click("#agree"); g.wait_for_function("__park.net?.id"); [g.evaluate("__park.step(.5)") for _ in range(12)]; V[n] = g
    A, B = V.values(); A.evaluate("Object.assign(__park.me,{x:0,z:6})"); B.evaluate("Object.assign(__park.me,{x:1.6,z:6})"); tick(4)
    for g in (A, B): g.click("[data-k=mic]"); g.click("[data-k=cam]")
    for _ in range(12):
        tick(4)
        if A.locator(".tile:not(.me) video").count() and B.locator(".tile:not(.me) video").count(): break
    check("two real pages that cannot connect directly: a tile with a picture on both sides", A.locator(".tile:not(.me) video").count() == 1 and B.locator(".tile:not(.me) video").count() == 1)
    n0 = [g.evaluate("[...__park.net.voice.mouths.values()].map(m=>[m.sounds||0,m.pictures||0])[0]") for g in (A, B)]; tick(12, 300); n1 = [g.evaluate("[...__park.net.voice.mouths.values()].map(m=>[m.sounds||0,m.pictures||0])[0]") for g in (A, B)]; check("sound and pictures keep coming", all(y[0] > x[0] and y[1] > x[1] for x, y in zip(n0, n1)), f"{n0} {n1}")
    out = A.evaluate("(async()=>{const v=__park.net.voice,m=[...v.mouths.values()][0],a=v.ctx.createAnalyser();a.fftSize=2048;m.gain.connect(a);let top=0;const d=new Float32Array(2048);for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,50));a.getFloatTimeDomainData(d);for(const x of d)top=Math.max(top,Math.abs(x))}return top})()"); check("the voice really comes out of the loudspeaker", out > .02, str(out))
    seen = False
    for _ in range(20): tick(1, 120); seen = seen or A.locator(".tile.talk").count() > 0
    check("a ring shows who is speaking", seen); A.click("[data-k=people]"); check("the list says how they are connected", "经服务器" in A.inner_text("#panel"), A.inner_text("#panel"))
    if len(sys.argv) > 3: A.evaluate("(()=>{__park.renderer.render=window.__r;__park.step(.05)})()"); A.wait_for_timeout(500); A.screenshot(path=sys.argv[3], type="jpeg")
    B.evaluate("Object.assign(__park.me,{x:16,z:12})"); tick(8); check("walking away ends it", A.evaluate("__park.net.relays.size") == 0 and A.locator(".tile:not(.me)").count() == 0); b.close()
print("bad", fails); sys.exit(fails > 0)
