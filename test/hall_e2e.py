"""The Blender hall in a real browser: it arrives, fits the walls and seats, and the simple hall stays when it cannot load. Start the server first (PORT=8090)."""
import sys
from playwright.sync_api import sync_playwright
bad = 0
def ok(n, v, more=""):
    global bad; bad += not v; print("PASS" if v else "FAIL", n, "" if v else more)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for name, w, h, touch, block in (("computer", 1280, 720, False, False), ("phone", 390, 800, True, False), ("no model", 1280, 720, False, True)):
        c = b.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch); g = c.new_page(); g.set_default_timeout(90000); err = []; g.on("pageerror", lambda e: err.append(str(e))); g.route("**/api/config", lambda r: r.fulfill(status=404))
        if block: g.route("**/models/**", lambda r: r.abort())
        g.add_init_script("window.__still=true;localStorage.setItem('bcea-lang','zh');localStorage.setItem('bcea-rules','2026-12-23');localStorage.setItem('bcea-name','安')"); g.goto("http://localhost:8090/"); g.wait_for_function("window.__park?.world&&!document.getElementById('start').disabled")
        g.evaluate("(()=>{const r=__park.renderer,f=r.render.bind(r);window.D=true;r.render=(...a)=>window.D&&f(...a);window.S=(n,d=.1)=>{window.D=false;for(let i=0;i<n;i++)__park.step(d);window.D=true;__park.step(.016)}})()"); S = lambda n, d=.1: g.evaluate(f"S({n},{d})"); g.evaluate("(async()=>{window.PL=await import('/js/layout.mjs')})()")
        if not block: g.wait_for_function("__park.world.solid"); ok(name + ": the model is in place", True)
        else: g.wait_for_timeout(1500); ok(name + ": the simple hall stays", not g.evaluate("__park.world.solid"))
        S(1); g.evaluate("document.getElementById('start').click()"); S(8, .4); g.evaluate("document.getElementById('go').click()"); S(5, .4); g.evaluate("document.querySelector('#rule .plain').click();document.getElementById('agree').click()"); S(20, .4)
        at = "(()=>{const l=PL.toLocal(PL.building('hall'),__park.me.x,__park.me.z);return[+l.x.toFixed(1),+l.z.toFixed(1),+PL.groundHeight(__park.me.x,__park.me.z).toFixed(2)]})()"
        g.evaluate("__park.teleport(PL.PLACES.find(p=>p.id==='hall'));__park.goTo(PL.toWorld(PL.building('hall'),0,-10.4))"); S(140); a = g.evaluate(at); ok(name + ": walks down the aisle and up to the lectern", abs(a[0]) < 1.6 and a[1] < -9.5 and a[2] == .65, str(a)); ok(name + ": the passport and the name follow", "云端会议厅" in g.inner_text("#place"))
        g.evaluate("Object.assign(__park.cam,{pitch:1.1,dist:13,free:99})"); S(12); y = g.evaluate("__park.camera.position.y"); 
        if not block: ok(name + ": the camera stays under the ceiling", y < 10.3, str(y))
        if name == "computer":   # what you see and what you bump into are in the same place
            q = g.evaluate("""(()=>{let root;__park.world.scene.traverse(o=>{if(!root&&o.children.some(c=>/^int:/.test(c.name)))root=o});const B=PL.building('hall'),V=__park.me&&__park.camera.position.constructor,out=[];
              const box=n=>{const m=root.children.filter(c=>c.name.startsWith(n)),b={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,y1:-1e9};for(const o of m){o.geometry.computeBoundingBox();const g=o.geometry.boundingBox.clone().applyMatrix4(o.matrix);b.x0=Math.min(b.x0,g.min.x);b.x1=Math.max(b.x1,g.max.x);b.z0=Math.min(b.z0,g.min.z);b.z1=Math.max(b.z1,g.max.z);b.y1=Math.max(b.y1,g.max.y)}return b};
              const floor=root.children.find(c=>c.name==='int:i_carpet'),p=floor.geometry.attributes.position,v=new V();let off=0;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(floor.matrix);if(v.z<-8||Math.abs(v.x)>16.5||v.z>14.8)continue;const w=PL.toWorld(B,v.x,v.z);off=Math.max(off,Math.abs(PL.groundHeight(w.x,w.z)-v.y))}
              const seats=root.children.filter(c=>c.isInstancedMesh&&/i_blue/.test(c.name))[0];return{ext:box('ext:'),int:box('int:'),off,seats:seats?.count}})()""")
            ok("the floor you see is the floor you walk on", q["off"] < .06, str(q["off"])); ok("the room fits inside its walls", abs(q["int"]["x0"] + 16.9) < .2 and abs(q["int"]["x1"] - 16.9) < .2, str(q["int"])); ok("one hundred seats", q["seats"] == 100, str(q["seats"]))
            i = g.evaluate("(()=>{__park.world.night(1);const a=[];__park.world.scene.traverse(o=>/ext:lattice/.test(o.name)&&a.push(o.material.emissiveIntensity));__park.world.night(0);return a})()"); ok("windows glow at night", i and i[0] > .7, str(i)); r = g.evaluate("({t:__park.renderer.info.render.triangles,c:__park.renderer.info.render.calls})"); print("    ", r)
        ok(f"{name}: no page errors {err}", not err); c.close()
    b.close()
sys.exit(bad)
