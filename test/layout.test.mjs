import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import * as L from "../public/js/layout.mjs";
const STEP = 0.25, key = (x, z) => Math.round(x / STEP) * 1e5 + Math.round(z / STEP), seen = new Map();
const free = (x, z) => { const p = L.collide(x, z); return Math.hypot(p.x - x, p.z - z) < 1e-3 && (!L.floorOf(z) || L.groundHeight(x, z) > 0); };
const ISLE_GATE = L.ISLE_PLACES[0], MALL_GATE = L.MALL_PLACES[0];
for (const from of [L.SPAWN, ISLE_GATE, MALL_GATE]) { const q = [[from.x, from.z]]; seen.set(key(...q[0]), q[0]);   // walk everywhere on all three islands, stairs included
  while (q.length) { const [x, z] = q.pop(); for (const [u, v] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]]) { const a = x + u; let b = z + v; if (!free(a, b)) continue; b = L.changeFloor(a, b); if (seen.has(key(a, b)) || !free(a, b)) continue; seen.set(key(a, b), [a, b]); q.push([a, b]); } } }
const reach = (x, z, r) => { for (let a = Math.floor((x - r) / STEP); a <= (x + r) / STEP; a++) for (let b = Math.floor((z - r) / STEP); b <= (z + r) / STEP; b++) if (seen.has(key(a * STEP, b * STEP)) && Math.hypot(a * STEP - x, b * STEP - z) <= r) return true; return false; };
test("every place can be walked to from the gate", () => { for (const p of [...L.PLACES, ...L.ISLE_PLACES, ...L.MALL_PLACES]) { assert.ok(free(p.x, p.z), p.id + " is blocked"); assert.ok(reach(p.x, p.z, 0.5), p.id); } });
test("every display and greeter can be reached", () => { for (const s of L.STATIONS) assert.ok(reach(s.x, s.z, s.r - 0.2), s.id); });
test("every room can be entered", () => {
  const rooms = new Set(); for (const [x, z] of seen.values()) rooms.add(L.zoneAt(x, z).id);
  for (const r of ["bcea", "hall", "hebei", "hebei-2", "hebei-3", "iowa", "bonding", "park", "townhall", "diner", "store", "house", "farm", "school", "iowa-land", "dc", "capitol", "court", "lincoln", "rowhouse", "dc-land"]) assert.ok(rooms.has(r), r);
});
test("nobody can stand in the pond, and the bridge is open", () => {
  for (const [x, z] of seen.values()) { if (z > 18 && z < 28 && Math.abs(x) < 16.5) assert.ok(Math.abs(x) < 2.7, `${x},${z}`); }
  assert.ok(reach(0, 23, 0.3)); assert.ok(L.groundHeight(0, 23) > 1.5);
});
test("walk close to connect, walk away to disconnect", () => {
  const a = { x: 0, z: 6 };
  assert.equal(L.hearing(a, { x: 1.5, z: 6 }), 1); assert.equal(L.hearing(a, { x: 7.5, z: 6 }), 0);
  assert.ok(L.hearing(a, { x: 7.5, z: 6 }, true) > 0); assert.equal(L.hearing(a, { x: 9, z: 6 }, true), 0);
  assert.ok(L.hearing(a, { x: 3, z: 6 }) > L.hearing(a, { x: 5, z: 6 }));
});
test("walls block sound; a meeting room hears everyone; the podium reaches the whole hall", () => {
  const M = L.building("hebei"), A = (x, z, f = 0) => { const p = L.toWorld(M, x, z); return { x: p.x, z: p.z + f * L.FLOOR }; };
  assert.equal(L.hearing(A(0, 0), A(0, 0, 1)), 0); assert.equal(L.hearing(A(-5, 5, 1), A(8, -5, 1)), 1);
  const b = L.building("hall"); assert.equal(L.hearing(L.toWorld(b, 1.5, -10.5), L.toWorld(b, -12, 12)), 1); assert.equal(L.hearing(L.toWorld(b, 0, 12), L.toWorld(b, -12, 0)), 0);
});
test("local and world positions agree", () => { for (const b of [...L.BUILDINGS, ...L.TOWN]) { const w = L.toWorld(b, 3, -2), l = L.toLocal(b, w.x, w.z); assert.ok(Math.abs(l.x - 3) + Math.abs(l.z + 2) < 1e-9, b.id); } });
test("every display has text in both languages", () => {
  const c = JSON.parse(fs.readFileSync(new URL("../public/content.json", import.meta.url)));
  for (const s of L.STATIONS) if (s.type === "wall") assert.ok(c.walls.names[s.id]?.zh && c.walls.names[s.id]?.en, s.id); else if (!["cards", "vote", "scope", "portal", "guide", "bill", "bike", "duo", "bridge"].includes(s.type)) { const e = c[{ exhibit: "exhibits", greeter: "greeters", library: "library" }[s.type]][s.id]; assert.ok(e?.zh && e?.en, s.id); }
});
test("nobody can walk off the island", () => { for (const [x, z] of seen.values()) if (!L.floorOf(z)) assert.ok(L.isleOf(x) ? (o => L.onLand(x, z) || x - o.x >= o.bounds.x0 && x - o.x <= o.bounds.x1)(L.ISLES[L.isleOf(x)]) : L.inland(x, z) < 0.96 || L.onLand(x, z)); });
test("the bridge can be walked as far as planks are laid, never over its side, and not past the last plank", () => {
  const walk = (x, z, dx, dz, n = 1400) => { for (let i = 0; i < n; i++) { const p = L.collide(x + dx, z + dz); x = p.x; z = p.z; } return { x, z }; };
  for (const [n, end] of [[0, L.SPAN.x1], [10, 71], [99, 115.5], [100, L.SPAN.x4]]) { L.lay(n); const p = walk(44, 3.5, .1, 0); assert.ok(Math.abs(p.x - end) < .4, `${n} planks: ${p.x}`); for (const s of [-1, 1]) { const q = walk(Math.min(60, p.x), 3.5, 0, s * .1, 200); assert.ok(Math.abs(q.z - 3.5) < 1.7); assert.ok(L.onLand(q.x, q.z)); } assert.equal(L.clampSpot(500, 3.5).x, L.spanEnd()); }
  L.lay(100); let last = null; for (let x = 46; x < 141; x += .25) { const h = L.groundHeight(x, 3.5); if (last !== null) assert.ok(Math.abs(h - last) < .13, `${x}: ${last} to ${h}`); last = h; } L.lay(0);
});
test("a table is a room of its own: the two hear each other, the next table and the path do not", () => { const [a, b] = L.TABLES, s = t => [t.seat.A, t.seat.B]; assert.equal(L.hearing(...s(a)), 1); assert.equal(L.hearing(a.seat.A, b.seat.A), 0); assert.equal(L.hearing(a.seat.B, { x: 44.7, z: 1.5 }), 0); });
test("the hall floor has no jumps a visitor could get stuck on", () => { const b = L.building("hall"); let last = null; for (let z = 26; z > -8; z -= 0.25) { const p = L.toWorld(b, 0, z), h = L.groundHeight(p.x, p.z); if (last !== null) assert.ok(Math.abs(h - last) < 0.25, `${z}: ${last} to ${h}`); last = h; } });
test("one landing for each rule, and every rule in both languages", () => { const c = JSON.parse(fs.readFileSync(new URL("../public/content.json", import.meta.url))); assert.equal(c.rules.items.length, L.CLIMB.length - 1); for (const r of c.rules.items) for (const l of ["zh", "en"]) assert.ok(r[l].title && r[l].body, r.key); });
test("library films have an id, a length and text in both languages", () => { const c = JSON.parse(fs.readFileSync(new URL("../public/content.json", import.meta.url))), ids = new Set(); for (const s of Object.values(c.library)) for (const v of s.items) { assert.match(v.id, /^[\w-]{11}$/); assert.match(v.time, /^[\d:]+$/); assert.ok(v.zh && v.en && v.about_zh && v.about_en); assert.ok(!ids.has(v.id), v.id); ids.add(v.id); } });
test("a click on any stand finds a way there; it brushes a corner at most", () => {
  for (const from of [L.SPAWN, L.PLACES.find(p => p.id === "plaza"), ISLE_GATE, MALL_GATE, L.ISLE_PLACES.find(p => p.id === "townhall"), L.MALL_PLACES.find(p => p.id === "lincoln")]) for (const s of [...L.STATIONS, ...L.PLACES, ...L.ISLE_PLACES, ...L.MALL_PLACES]) {
    if (L.isleOf(s.x) !== L.isleOf(from.x)) { assert.equal(L.route(from, s), null); continue; } const r = L.route(from, s); assert.ok(r?.length, s.id); let a = from;
    for (const b of r) { if (L.floorOf(a.z) !== L.floorOf(b.z)) { assert.ok(Math.hypot(a.x - b.x, L.flat(a.z) - L.flat(b.z)) < 0.1, s.id + ": jumps between floors"); a = b; continue; } const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1); for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n, p = L.collide(x, z); assert.ok(Math.hypot(p.x - x, p.z - z) < 0.2, `${s.id}: blocked`); } a = b; }
    assert.ok(Math.hypot(a.x - s.x, a.z - s.z) < (s.r || 1.5) - 0.1, `${s.id}: ends too far away`);
  }
});
test("the door names its own building", () => { for (const b of [...L.BUILDINGS, ...L.TOWN]) { const p = [...L.PLACES, ...L.ISLE_PLACES, ...L.MALL_PLACES].find(q => q.id === b.id); assert.equal(L.doorAt(p.x, p.z)?.id, b.id); } assert.equal(L.doorAt(0, 0), null); });
test("the stairs join up: no jump in height where the floor changes", () => { for (const s of L.STAIRS) { const b = L.building(s.b); for (let t = 0.02; t < 1; t += 0.02) { const p = s.axis === "x" ? L.toWorld(b, s.x1 - t * (s.x1 - s.x0), (s.z0 + s.z1) / 2) : L.toWorld(b, (s.x0 + s.x1) / 2, s.z1 - t * (s.z1 - s.z0)); assert.ok(Math.abs(L.groundHeight(p.x, p.z + s.f * 1000) - L.groundHeight(p.x, p.z + (s.f + 1) * 1000)) < 1e-6); } } });
test("each portal can be walked into and lets you out clear of any portal", () => { assert.equal(L.PORTALS.length, 4); for (const p of L.PORTALS) { assert.ok(reach(p.x, p.z, p.r - 0.1), p.id); assert.ok(free(p.to.x, p.to.z), p.id + ": the way out is blocked"); assert.equal(L.portalAt(p.to.x, p.to.z), null); assert.notEqual(L.isleOf(p.x), L.isleOf(p.to.x)); assert.equal(L.portalAt(p.x, p.z).id, p.id); } });
test("the islands never hear each other", () => { assert.equal(L.hearing({ x: 0, z: 6 }, { x: L.ISLE.x, z: 6 }), 0); assert.equal(L.hearing(ISLE_GATE, { x: ISLE_GATE.x + 1, z: ISLE_GATE.z }), 1); });
test("nobody can walk into the Mississippi, and the lookout can be climbed", () => { for (const [x] of seen.values()) if (L.isleOf(x) === "iowa") assert.ok(x - L.ISLE.x < L.IOWA.river.x0, `${x}`); const m = L.IOWA.bluff; assert.ok(reach(L.ISLE.x + m.x, m.z, 0.3)); assert.equal(L.groundHeight(L.ISLE.x + m.x, m.z), m.y); });
test("the Friendship House: in at the door, up the stairs, into every room", () => { const b = L.building("house"), at = (x, z) => L.toWorld(b, x, z); for (const [x, z, y] of [[1, 4.6, .45], [1, 0, 1.75], [-7.3, 0.4, 1.75], [-2.7, 0, 1.75], [7.4, -0.8, 1.75]]) { const p = at(x, z); assert.ok(reach(p.x, p.z, 0.3), `${x},${z}`); assert.ok(Math.abs(L.groundHeight(p.x, p.z) - y) < .01, `${x},${z}`); } });
test("no floor on the island jumps more than one step", () => { for (const [x, z] of seen.values()) { if (!L.isleOf(x)) continue; const h = L.groundHeight(x, z); for (const [u, v] of [[STEP, 0], [0, STEP]]) if (seen.has(key(x + u, z + v))) assert.ok(Math.abs(L.groundHeight(x + u, z + v) - h) < 0.48, `${x},${z}`); } });
test("the mats lie apart, clear of furniture, in the room that votes", () => { for (const v of L.VOTES) for (const m of v.mats) { assert.ok(reach(m.x, m.z, 0.4)); assert.equal(L.zoneAt(m.x, m.z).id, v.room); for (const o of v.mats) if (o !== m) assert.ok(Math.hypot(o.x - m.x, o.z - m.z) > v.r * 2); } });
test("signposts point to places that exist and can be walked to", () => { for (const [o, list, guides] of [[L.ISLE, L.ISLE_PLACES, L.IOWA.guides], [L.MALL, L.MALL_PLACES, L.DC.guides]]) for (const [x, z, to] of guides) for (const id of to) { const p = list.find(p => p.id === id); assert.ok(p, id); assert.ok(L.route({ x: o.x + x + .6, z }, p), id); } });
test("the people of the town can walk every part of their rounds", () => { for (const f of L.FOLK) f.stops.forEach((s, i) => { const n = f.stops[(i + 1) % f.stops.length], o = L.ISLES[f.isle].x, a = { x: o + s[0], z: s[1] }, b = { x: o + n[0], z: n[1] }; assert.ok(free(a.x, a.z), `${f.id} stands in something at ${s[0]},${s[1]}`); assert.ok(L.route(a, b), `${f.id}: no way from ${s} to ${n}`); }); });
test("the walls only show pictures of displays that exist", () => { const c = JSON.parse(fs.readFileSync(new URL("../public/content.json", import.meta.url))), ids = JSON.stringify(c.walls).match(/"(?:iowa|hebei|dc|arch)-[\w]+"/g) || []; for (const q of ids) assert.ok(c.exhibits[JSON.parse(q)] || L.WALLS.some(w => w.id === JSON.parse(q)), q); });
test("every inner room can be walked into: no plan has a room without a door", () => {
  const rooms = { school: [[0, 6.4], [-14, 5.6], [8, 4.6], [12.6, 5], [-4, 0], [-4, -5], [9, -5]], farm: [[0, 3], [-3, 2], [3, 2], [3.4, -3]], capitol: [[0, 4], [16.4, 0], [-16.4, 0], [12, 4], [12, -8.6], [-9.8, 4], [-9.8, -4]], court: [[0, 8], [0, 0]], lincoln: [[0, 0], [7.8, 0], [-7.8, -3]], rowhouse: [[1, 5.6], [1, 0], [1.6, -4.4]], townhall: [[0, 6.6], [0, 2.6]] };
  for (const id in rooms) for (const [x, z] of rooms[id]) { const p = L.toWorld(L.building(id), x, z); assert.ok(reach(p.x, p.z, 1), `${id} ${x},${z}`); }
});
test("the bill has six steps in both languages, a place for each, and an end for each choice", () => {
  const c = JSON.parse(fs.readFileSync(new URL("../public/content.json", import.meta.url))), at = L.STATIONS.filter(s => s.type === "bill"); assert.equal(at.length, 6); assert.ok(c.bill.source.length >= 3 && c.bill.review);
  for (const l of ["zh", "en"]) { const t = c.bill[l]; assert.equal(t.steps.length, 6); assert.equal(t.bills.length, 3); for (const s of t.steps) assert.ok(s.short && s.body.length && s.ask); for (const e of ["shelved", "stuck", "signed", "vetoed", "tendays"]) assert.equal(t.ends[e].length, 2, e); assert.ok(t.tally.includes("{a}") && t.senate.includes("{n}")); }
  for (const s of at) assert.equal(L.zoneAt(s.x, s.z).b, "capitol", s.id);
});
test("what is said about Washington names its source and asks a teacher to look", () => { const c = JSON.parse(fs.readFileSync(new URL("../public/content.json", import.meta.url))); for (const s of L.STATIONS) if (s.type === "exhibit" && s.id.startsWith("dc-")) { const e = c.exhibits[s.id]; assert.ok([e.source].flat().every(u => u.startsWith("https://")) && e.review && fs.existsSync(new URL("../public/" + e.image, import.meta.url)), s.id); } });
test("a walk to somewhere else never cuts through a portal", () => { const all = [...L.STATIONS, ...L.PLACES, ...L.ISLE_PLACES, ...L.MALL_PLACES]; for (const a of [L.SPAWN, ...L.PORTALS.map(p => p.to), MALL_GATE, L.STATIONS.find(s => s.id === "dc-trucks"), L.STATIONS.find(s => s.id === "dc-metro")]) for (const b of all) { const r = L.isleOf(a.x) === L.isleOf(b.x) && L.route(a, b); let q = a; for (const c of r || []) { if (L.floorOf(q.z) === L.floorOf(c.z)) for (let i = 0; i <= 40; i++) assert.equal(L.portalAt(q.x + (c.x - q.x) * i / 40, q.z + (c.z - q.z) * i / 40), null, `${b.id} by way of a portal`); q = c; } } });
test("Pennsylvania Avenue can be walked from end to end and crossed, and no house stands in it", () => { const A = L.PENN; for (let s = A.from; s < A.long - 1; s += 2) for (const d of [-3, 0, 3]) { const [x, z] = A.at(s, d), p = L.collide(L.MALL.x + x, z); assert.ok(Math.hypot(p.x - L.MALL.x - x, p.z - z) < 1e-6, `${s},${d}`); assert.ok(reach(L.MALL.x + x, z, 1.2), `${s},${d}`); } });
test("the floors of the two chambers go down towards the rostrum in small steps", () => { const b = L.building("capitol"), y = (x, z) => { const p = L.toWorld(b, x, z); return L.groundHeight(p.x, p.z); }; for (const s of [-1, 1]) { assert.ok(b.y - y(s * 15.35, 0) < 0.01); assert.ok(y(s * 28, 0) < b.y - 0.6); for (let x = 15.3; x < 30; x += 0.1) assert.ok(Math.abs(y(s * x, 0) - y(s * (x + 0.1), 0)) < 0.03, String(s * x)); } });
test("the eight paintings and the fresco are there, and every bicycle stand can be walked up to", () => { for (const k of ["declaration", "burgoyne", "cornwallis", "resigning", "columbus", "mississippi", "pocahontas", "pilgrims", "apotheosis"]) assert.ok(fs.existsSync(new URL(`../public/images/art-${k}.webp`, import.meta.url)), k); for (const [x, z] of L.DC.docks) assert.ok(reach(L.MALL.x + x, z, 2.5), `${x},${z}`); });
test("both rostrums can be walked up from either end, and whoever stands there is heard in the whole chamber and nowhere else", () => {
  const b = L.building("capitol"), at = (x, z) => L.toWorld(b, x, z), door = L.MALL_PLACES.find(p => p.id === "capitol"), R = L.ROSTRUM;
  for (const s of [-1, 1]) {
    const well = L.groundHeight(at(s * 29.4, 0).x, at(s * 29.4, 0).z);
    for (const [x, lift] of [[31.9, R.low], [34.2, R.high]]) for (const z of [-3, 0, 3]) { const p = at(s * x, z), r = L.route(door, p); assert.ok(r && Math.hypot(r.at(-1).x - p.x, r.at(-1).z - p.z) < 0.1, `${s * x},${z}`); assert.ok(Math.abs(L.groundHeight(p.x, p.z) - well - lift) < 0.01); assert.ok(L.zoneAt(p.x, p.z).stage); }
    for (const e of [-1, 1]) for (const [i, t] of R.stairs.entries()) for (let d = -0.2; d < t.run + 0.2; d += 0.1) { const x = s * (t.x0 + t.x1) / 2, p = at(x, e * (R.half + d)), q = at(x, e * (R.half + d + 0.1)); assert.ok(Math.abs(L.groundHeight(p.x, p.z) - L.groundHeight(q.x, q.z)) < 0.15, `stairs ${i}`); const c = L.collide(p.x, p.z); assert.ok(Math.hypot(c.x - p.x, c.z - p.z) < 1e-6, `stairs ${i} ${d}`); }
    const me = at(s * 31.9, 0), back = at(s * 16.4, 8), seat = at(s * 20, 9.9), hall = at(s * 12, 0), other = at(-s * 20, 9.9);
    assert.equal(L.hearing(me, back), 1); assert.equal(L.hearing(back, me), 1); assert.equal(L.hearing(back, at(s * 34, -10)), 0); assert.equal(L.hearing(me, hall), 0); assert.equal(L.hearing(me, other), 0); assert.ok(!L.zoneAt(seat.x, seat.z).stage);
  }
  for (const [x, z] of L.WELL) { const p = at(x + 0.75, z); assert.ok(L.zoneAt(p.x, p.z).stage && L.route(door, p)); }
});
test("every bicycle stand has a place to take a bicycle, in the open air", () => { const q = L.STATIONS.filter(s => s.type === "bike"); assert.equal(q.length, L.DC.docks.length); for (const s of q) { assert.ok(!L.zoneAt(s.x, s.z).b); assert.ok(reach(s.x, s.z, 0.6), s.id); for (const t of L.STATIONS) if (t !== s) assert.ok(Math.hypot(t.x - s.x, t.z - s.z) > 1.5, `${s.id} ${t.id}`); } });
