// The people of the town: they walk from stop to stop, wait at shop windows, come away with a bag or a melon, and stop to talk when you come close.
import * as THREE from "../vendor/three.js";
import * as L from "./layout.mjs";
import { makePerson } from "./avatar.js";
const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .85 });
export function makeFolk(root, low, isle = "iowa") {
  const kraft = M("#c79a62"), green = M("#3f7a3a"), white = M("#f3ede0"), brown = M("#7d4b2c");
  const X = L.ISLES[isle].x; return L.FOLK.filter(f => f.isle === isle).slice(0, low ? 4 : 9).map((f, i) => {
    const body = makePerson({ ...f.look, plain: true }), hand = body.group.children[3], at = i % f.stops.length, s = f.stops[at], q = { id: f.id, f, body, X, x: X + s[0], z: s[1], a: s[3] ?? 0, at, wait: 1 + i * 1.7, path: null, speed: 0, talk: 0, isle };
    const put = (...ms) => { const g = new THREE.Group(); ms.forEach(m => { m.castShadow = true; g.add(m); }); g.visible = false; hand.add(g); return g; };
    q.things = { bag: put(new THREE.Mesh(new THREE.BoxGeometry(.24, .32, .15).translate(.03, -.62, 0), kraft)), melon: put(new THREE.Mesh(new THREE.SphereGeometry(.16, 14, 10).scale(1, 1, 1.3).translate(-.04, -.4, .16), green)), cup: put(new THREE.Mesh(new THREE.CylinderGeometry(.05, .04, .14, 10).translate(0, -.4, .09), white), new THREE.Mesh(new THREE.CylinderGeometry(.053, .053, .02, 10).translate(0, -.325, .09), brown)) };
    root.add(body.group); return q;
  });
}
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
/** me: the visitor, or null when nobody is on the island. say(q): called once each time somebody is greeted. */
export function stepFolk(q, dt, clock, me, say) {
  const d = me ? Math.hypot(me.x - q.x, me.z - q.z) : 99; let speed = 0; if (d < 2.6 && !q.met) { q.met = true; q.talk = 9; q.body.waving = 1.3; say(q); } if (d > 6) q.met = false; q.talk -= dt; const listening = d < 2.6 && q.talk > 0;
  if (listening) q.a = turn(q.a, Math.atan2(me.x - q.x, me.z - q.z), Math.min(1, dt * 6));
  else if (q.wait > 0) { q.wait -= dt; const s = q.f.stops[q.at]; if (s[3] != null) q.a = turn(q.a, s[3], Math.min(1, dt * 4)); if (q.wait <= 0) { if (s[4] != null) for (const k in q.things) q.things[k].visible = k === s[4]; q.at = (q.at + 1) % q.f.stops.length; q.path = null; } }
  else {
    if (!q.path) { const s = q.f.stops[q.at]; q.path = L.route(q, { x: q.X + s[0], z: s[1] }) || []; }
    const p = q.path[0]; if (!p) q.wait = q.f.stops[q.at][2]; else { const dx = p.x - q.x, dz = p.z - q.z, r = Math.hypot(dx, dz), one = Math.min(r, 1.45 * dt); speed = 1.9; if (r > .01) { q.x += dx / r * one; q.z += dz / r * one; q.a = turn(q.a, Math.atan2(dx, dz), Math.min(1, dt * 7)); } if (r - one < .05) q.path.shift(); }
  }
  const g = q.body.group; g.visible = d < 75; if (!g.visible) return; g.position.set(q.x - q.X, L.groundHeight(q.x, q.z), q.z); g.rotation.y = q.a; q.body.animate(dt, clock, speed);
}
