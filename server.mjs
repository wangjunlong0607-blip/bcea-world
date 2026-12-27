// Serves the park and keeps visitors in step. Voice and video go straight between visitors' browsers.
// Where two networks do not allow that, the voice is passed on here, from one to the other. It is never kept.
//   PORT=8080  ROOM_CODE=optional door code  HOST_KEY=optional host password  MAX_PEOPLE=60
//   MEDIA_DIR=folder for uploaded films (default ./media)  MAX_VIDEO_MB=300  MAX_MEDIA_MB=5000
//   DATABASE_URL=postgres://...  where the planks of the bridge are kept (default: planks.json in MEDIA_DIR)
//   ICE_SERVERS='[{"urls":"turn:...","username":"...","credential":"..."}]'
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import zlib from "node:zlib";
import { fileURLToPath } from "node:url"; import { WebSocketServer } from "ws";
import { SPAWN, WALLS, VOTES, FLOOR, TABLES, SPAN, lay, isleOf, clampSpot, floorOf, flat, groundHeight, hearing, zoneAt } from "./public/js/layout.mjs";
import { Duo, lineTrouble } from "./public/js/duo.mjs"; import { openPlanks } from "./planks.mjs";
const RULES = JSON.parse(fs.readFileSync(new URL("./public/content.json", import.meta.url))).rules;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2", ".mp4": "video/mp4", ".webm": "video/webm" };
const WALL_IDS = [...WALLS.map(w => w.id), "all"];
const same = (a, b) => { const h = s => crypto.createHash("sha256").update(String(s)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, n);

export function createPark(env = process.env) {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "public"), max = +(env.MAX_PEOPLE || 60), code = env.ROOM_CODE || "", hostKey = env.HOST_KEY || "";
  const ice = env.ICE_SERVERS ? JSON.parse(env.ICE_SERVERS) : [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.miwifi.com:3478"] }];
  // ---------- films: a host uploads them, everybody watches ----------
  const media = path.resolve(env.MEDIA_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), "media")), index = path.join(media, "films.json"), limit = +(env.MAX_VIDEO_MB || 300) * 1e6, total = +(env.MAX_MEDIA_MB || 5000) * 1e6, tries = new Map();
  let films = []; try { films = JSON.parse(fs.readFileSync(index)); } catch { /* none yet */ } const shows = {}; let pending = 0;
  const keep = () => { fs.mkdirSync(media, { recursive: true }); fs.writeFileSync(index + ".new", JSON.stringify(films, null, 1)); fs.renameSync(index + ".new", index); };
  const list = () => films.map(({ id, wall, zh, en, ext }) => ({ id, wall, zh, en, file: `/media/${id}${ext}` })), json = (s, n, o) => s.writeHead(n, { "content-type": TYPES[".json"], "cache-control": "no-store", ...(n >= 400 ? { connection: "close" } : {}) }).end(JSON.stringify(o));
  const bad = q => { const ip = q.socket.remoteAddress, t = tries.get(ip) || { n: 0, at: Date.now() }; if (Date.now() - t.at > 600000) { t.n = 0; t.at = Date.now(); } if (t.n >= 20) return "slow"; if (hostKey && same(q.headers["x-host-key"] ?? "", hostKey)) return null; t.n++; tries.set(ip, t); return "key"; };
  const showNow = () => Object.entries(shows).map(([wall, v]) => ({ wall, id: v.id, ms: Date.now() - v.at }));
  function upload(q, s, url) {
    const why = bad(q); if (why) return json(s, why === "slow" ? 429 : 403, { why }); const wall = url.searchParams.get("wall"), zh = clean(url.searchParams.get("title"), 60), en = clean(url.searchParams.get("en"), 80); if (!WALL_IDS.includes(wall) || !zh) return json(s, 400, { why: "form" });
    const size = +q.headers["content-length"] || 0, used = films.reduce((n, f) => n + f.size, 0) + pending; if (!size) return json(s, 411, { why: "form" }); if (size > limit) return json(s, 413, { why: "big" }); if (used + size > total) return json(s, 507, { why: "disk" });
    fs.mkdirSync(media, { recursive: true }); const id = crypto.randomBytes(8).toString("hex"), tmp = path.join(media, id + ".part"), out = fs.createWriteStream(tmp); let n = 0, ext = null, done = false; pending += size;
    const fail = (code, why) => { if (done) return; done = true; pending -= size; q.unpipe?.(out); out.destroy(); fs.rm(tmp, { force: true }, () => {}); if (!s.headersSent && !s.destroyed) json(s, code, { why }); };
    q.on("data", d => { if (done) return; if (!n) { ext = d.length > 12 && d.toString("latin1", 4, 8) === "ftyp" ? (d.toString("latin1", 8, 10) === "qt" ? "qt" : ".mp4") : d.length > 4 && d.readUInt32BE(0) === 0x1a45dfa3 ? ".webm" : "no"; if (ext === "no" || ext === "qt") return fail(415, "type"); } n += d.length; if (n > size) return fail(400, "form"); if (!out.write(d)) { q.pause(); out.once("drain", () => q.resume()); } });
    q.on("aborted", () => fail(400, "cut")); q.on("error", () => fail(400, "cut")); out.on("error", () => fail(500, "disk"));
    q.on("end", () => { if (done) return; if (n !== size) return fail(400, "cut"); out.end(() => { if (done) return; done = true; pending -= size; fs.renameSync(tmp, path.join(media, id + ext)); films.unshift({ id, wall, zh, en, ext, size, at: new Date().toISOString() }); keep(); all({ t: "films", films: list() }); json(s, 200, { id }); }); });
  }
  function sendFilm(q, s, f) {   // in pieces, so that a visitor can jump ahead and phones will play it
    fs.stat(f, (e, st) => { if (e || !st.isFile()) { s.writeHead(404).end(); return; } const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ""), h = { "content-type": TYPES[path.extname(f)], "accept-ranges": "bytes", "cache-control": "public, max-age=86400", "x-content-type-options": "nosniff" }; let a = 0, b = st.size - 1; if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, st.size - +m[2]); if (a > b) { s.writeHead(416, { "content-range": `bytes */${st.size}` }).end(); return; } h["content-range"] = `bytes ${a}-${b}/${st.size}`; } s.writeHead(h["content-range"] ? 206 : 200, { ...h, "content-length": b - a + 1 }); if (q.method === "HEAD") return s.end(); const r = fs.createReadStream(f, { start: a, end: b }); r.on("error", () => s.destroy()); s.on("close", () => r.destroy()); r.pipe(s); });
  }
  // Pages, models and pictures: text is sent packed, and a browser that already has a file only asks whether it is still the same.
  const packed = new Map(), SMALL = /\.(html|js|mjs|json|css|txt)$/;
  function sendPage(q, s, f) {
    fs.stat(f, (e, st) => {
      if (e || !st.isFile()) { s.writeHead(404).end("Not found"); return; } const tag = `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`, zip = SMALL.test(f) && /\bgzip\b/.test(q.headers["accept-encoding"] || ""), h = { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": f.includes("vendor") ? "max-age=604800" : "no-cache", etag: tag, vary: "accept-encoding", "x-content-type-options": "nosniff", "permissions-policy": "camera=(self), microphone=(self)" };
      if (q.headers["if-none-match"]?.replace(/^W\//, "") === tag) { s.writeHead(304, h).end(); return; }
      const give = (d, more = {}) => s.writeHead(200, { ...h, ...more, "content-length": d.length }).end(q.method === "HEAD" ? undefined : d), old = packed.get(f); if (zip && old?.tag === tag) return give(old.d, { "content-encoding": "gzip" });
      fs.readFile(f, (e, d) => { if (e) { s.writeHead(404).end("Not found"); return; } if (!zip) return give(d); zlib.gzip(d, { level: 7 }, (e, z) => { if (e) return give(d); packed.set(f, { tag, d: z }); give(z, { "content-encoding": "gzip" }); }); });
    });
  }
  const server = http.createServer((q, s) => {
    let p; try { p = decodeURIComponent(new URL(q.url, "http://x").pathname); } catch { s.writeHead(400).end(); return; }
    if (p === "/api/config") { s.writeHead(200, { "content-type": TYPES[".json"], "cache-control": "no-store" }).end(JSON.stringify({ multi: true, code: !!code })); return; }
    if (p === "/api/films" && q.method === "GET") return json(s, 200, { films: list(), max: limit / 1e6, open: !!hostKey });
    if (p === "/api/films" && q.method === "PUT") return upload(q, s, new URL(q.url, "http://x"));
    if (p.startsWith("/api/films/") && q.method === "DELETE") { const why = bad(q); if (why) return json(s, why === "slow" ? 429 : 403, { why }); const f = films.find(f => f.id === p.slice(11)); if (!f) return json(s, 404, { why: "gone" }); films = films.filter(v => v !== f); keep(); fs.rm(path.join(media, f.id + f.ext), { force: true }, () => {}); for (const w in shows) if (shows[w].id === f.id) delete shows[w]; all({ t: "films", films: list() }); return json(s, 200, {}); }
    if (p.startsWith("/media/") && ["GET", "HEAD"].includes(q.method)) { const f = films.find(f => `/media/${f.id}${f.ext}` === p); if (!f) { s.writeHead(404).end(); return; } return sendFilm(q, s, path.join(media, f.id + f.ext)); }
    if (p === "/api/planks" && q.method === "GET") return json(s, 200, { planks, of: SPAN.n });   // also the way to keep a copy: save this page as planks.json
    if (p === "/healthz") { s.writeHead(200).end("ok"); return; }
    const f = path.join(root, p.endsWith("/") ? p + "index.html" : p);
    if (!f.startsWith(root + path.sep) || !["GET", "HEAD"].includes(q.method)) { s.writeHead(404).end(); return; }
    if (/\.(mp4|webm)$/.test(f)) return sendFilm(q, s, f);
    sendPage(q, s, f);
  });
  // ---------- the bridge: every pair that finishes a task at a table lays one plank ----------
  const book = openPlanks(env, media), tables = Object.fromEntries(TABLES.map(t => [t.id, new Duo()])); lay(0); let planks = [];
  let loaded = false, ended = false; const load = () => book.load().then(l => { planks = l; lay(l.length); loaded = true; if (l.length) all({ t: "planks", list: l }); }).catch(e => { console.error("planks could not be read:", e.message); if (!ended) setTimeout(load, 15000).unref(); }), ready = load();
  const seats2 = id => { const d = tables[id]; return { t: "tables", id, A: d.seat.A?.id || 0, B: d.seat.B?.id || 0 }; };
  /** Only the two at the table are told what is on it. */
  const tell = id => { const d = tables[id], v = { t: "duo", table: id, ...d.view(), seat: { A: d.seat.A && { id: d.seat.A.id, name: d.seat.A.name }, B: d.seat.B && { id: d.seat.B.id, name: d.seat.B.name } } }; for (const s of ["A", "B"]) if (d.seat[s]) send(d.seat[s].ws, { ...v, side: s }); };
  const stand = p => { if (!p.sit) return; const { table, side } = p.sit; p.sit = null; tables[table].leave(side); all(seats2(table)); tell(table); };
  async function finish(id) {
    const d = tables[id], [a, b] = [d.seat.A, d.seat.B]; if (d.busy || lineTrouble(d.line)) return; d.busy = true;
    try { if (!loaded) throw new Error("not read yet"); const q = await book.add({ a: a.name, b: b.name, line: d.line.trim(), task: d.task, at: new Date().toISOString() }); planks.push(q); lay(planks.length); if (d.seat.A === a && d.seat.B === b) d.plank = q.n; all({ t: "plank", plank: q }); }
    catch (e) { console.error("plank was not kept:", e.message); d.ok = { A: false, B: false }; for (const p of [a, b]) send(p.ws, { t: "duofail" }); }
    d.busy = false; tell(id);
  }
  function duo(me, m) {
    if (m.act === "sit") { const t = TABLES.find(t => t.id === m.table); if (!t || me.sit || !["A", "B"].includes(m.side) || Math.hypot(t.x - me.x, t.z - flat(me.z)) > 6) return; if (!tables[t.id].sit(m.side, me)) return void send(me.ws, { ...seats2(t.id), taken: true }); me.sit = { table: t.id, side: m.side }; all(seats2(t.id)); tell(t.id); return; }
    if (!me.sit) return; const { table, side } = me.sit; if (m.act === "leave") return stand(me); if (tables[table].busy) return;
    if (m.act === "call") { if (!tables[table].full && Date.now() - (me.called || 0) > 60000) { me.called = Date.now(); all({ t: "waiting", id: me.id, name: me.name, table }, me); } return; }
    const { seed, ...safe } = m, got = tables[table].act(side, safe); if (got === "plank") return void finish(table); if (got) tell(table);
  }
  const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 32 * 1024 }), people = new Map(), seats = new Set(); let next = 1; const votes = Object.fromEntries(VOTES.map(v => [v.room, 0]));
  const send = (w, m) => { if (w.readyState === 1 && w.bufferedAmount < 1e6) w.send(JSON.stringify(m)); };
  const all = (m, but) => { for (const p of people.values()) if (p !== but) send(p.ws, m); };
  const view = p => ({ id: p.id, name: p.name, look: p.look, x: p.x, z: p.z, a: p.a, mic: p.mic, cam: p.cam, bike: !!p.bike, host: p.host, muted: p.muted });
  wss.on("connection", ws => {
    let me = null, seat = null, budget = 60, voice = 30; ws.missed = 0; ws.on("pong", () => { ws.missed = 0; });
    const refill = setInterval(() => { budget = Math.min(80, budget + 40); voice = Math.min(40, voice + 24); }, 1000), late = setTimeout(() => me || seat || ws.close(4000, "no join"), 15000), slow = setTimeout(() => me || ws.close(4000, "no agreement"), 20 * 60000);
    ws.on("error", () => {}); ws.on("close", () => { clearInterval(refill); clearTimeout(late); clearTimeout(slow); seats.delete(ws); if (me) { stand(me); people.delete(me.id); for (const p of people.values()) { hear(p, me, false); hear(me, p, false); } all({ t: "leave", id: me.id }); me = null; } });
    ws.on("message", (raw, binary) => {
      ws.missed = 0; if (binary) { if (me && raw.length > 1 && --voice >= 0) pass(me, raw); return; }
      if (--budget < 0) return; let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== "object") return;
      if (m.t === "join") {
        if (me || seat) return; const name = clean(m.name, 20); if (!name) return send(ws, { t: "denied", why: "name" });
        if (code && !same(m.code ?? "", code)) { budget -= 20; return send(ws, { t: "denied", why: "code" }); }
        if (m.host && !(hostKey && same(m.host, hostKey))) { budget -= 20; return send(ws, { t: "denied", why: "host" }); }
        if (people.size + seats.size >= max) return send(ws, { t: "denied", why: "full" });
        const L = m.look || {}, hex = c => /^#[0-9a-f]{6}$/i.test(c) ? c : undefined;
        // The place is held, but nobody sees, hears or reaches this visitor until every rule is agreed to.
        seat = { ws, name, look: { shirt: hex(L.shirt), hairColor: hex(L.hairColor), skin: hex(L.skin), hair: [0, 1, 2, 3, 4].includes(L.hair) ? L.hair : 0 }, x: SPAWN.x + (Math.random() - .5) * 5, z: SPAWN.z + (Math.random() - .5) * 3, a: SPAWN.a, mic: false, cam: false, host: !!m.host, muted: false, moved: true };
        seats.add(ws); return send(ws, { t: "seat", rules: RULES.version });
      }
      if (m.t === "agree") {
        if (me || !seat) return; const keys = RULES.items.map(r => r.key);
        if (m.version !== RULES.version || !Array.isArray(m.keys) || !keys.every(k => m.keys.includes(k))) return send(ws, { t: "denied", why: "rules" });
        me = { id: next++, ...seat, hears: new Set(), heardBy: new Set(), told: 0, at: -99 }; seat = null; seats.delete(ws);
        send(ws, { t: "welcome", id: me.id, x: me.x, z: me.z, host: me.host, ice, films: list(), shows: showNow(), people: [...people.values()].map(view), votes, planks, tables: TABLES.map(t => seats2(t.id)) }); people.set(me.id, me); all({ t: "join", p: view(me) }, me); return;
      }
      if (!me) return;
      if (m.t === "pos") { if (![m.x, m.z, m.a].every(Number.isFinite)) return; { const p = clampSpot(m.x, flat(m.z)); me.x = p.x; const f = isleOf(p.x) ? 0 : floorOf(m.z), z = p.z; me.z = f && f < 4 && groundHeight(me.x, z + f * FLOOR) > 0 ? z + f * FLOOR : z; } me.a = m.a; me.moved = true; if (me.sit) { const t = TABLES.find(t => t.id === me.sit.table); if (Math.hypot(t.x - me.x, t.z - me.z) > 3) stand(me); } }
      else if (m.t === "duo") duo(me, m);
      else if (m.t === "hear") { const p = people.get(m.id); if (p && p !== me) hear(me, p, !!m.on); }
      else if (m.t === "host" && m.act === "plank") { const q = me.host && planks.find(q => q.n === m.n); if (q) book.hide(q.n).then(() => { q.a = q.b = q.line = ""; q.hidden = true; all({ t: "planks", list: planks }); }).catch(e => console.error("plank could not be changed:", e.message)); }
      else if (m.t === "flags") { me.mic = !!m.mic; me.cam = !!m.cam; me.bike = !!m.bike; all({ t: "flags", id: me.id, mic: me.mic, cam: me.cam, bike: me.bike }, me); }
      else if (m.t === "vote") { const room = zoneAt(me.x, me.z).id; if (room in votes) { votes[room] = (votes[room] + 1) % 1000; all({ t: "vote", room, i: votes[room] }); } }
      else if (m.t === "wave") all({ t: "wave", id: me.id }, me);
      else if (m.t === "cheer") { if ([0, 1, 2, 3].includes(m.k)) all({ t: "cheer", id: me.id, k: m.k }, me); }
      else if (m.t === "host" && m.act === "show") { if (!me.host || !WALLS.some(w => w.id === m.wall) || !(typeof m.show === "string" && /^[\w-]{1,40}$/.test(m.show))) return; shows[m.wall] = { id: m.show, at: Date.now() }; all({ t: "show", wall: m.wall, id: m.show, ms: 0 }); }
      else if (m.t === "host" && m.act === "gather") { if (me.host) for (const p of people.values()) if (!p.host) send(p.ws, { t: "gather", x: me.x, z: me.z }); }
      else if (m.t === "chat") { const text = clean(m.text, 300); if (!text) return; for (const p of people.values()) if (p === me || near(me, p)) send(p.ws, { t: "chat", id: me.id, name: me.name, text }); }
      // Connection details are passed on only between people who can hear each other, so nobody can listen from across the park.
      else if (m.t === "sig") { const p = people.get(m.to); if (p && p !== me && (hearing(me, p, true) > 0 || m.d?.bye)) send(p.ws, { t: "sig", from: me.id, d: m.d }); }
      else if (m.t === "host" && me.host) { const p = people.get(m.id); if (!p || p.host) return; if (m.act === "mute") { p.muted = !p.muted; all({ t: "muted", id: p.id, muted: p.muted }); } if (m.act === "remove") { send(p.ws, { t: "removed" }); p.ws.close(4003, "removed"); } }
    });
  });
  // ---------- voices for those who cannot be reached directly ----------
  // Whoever cannot connect to somebody nearby asks to hear them from here. It ends when they walk apart, just like a direct call.
  const wanted = p => { const n = p.heardBy.size; if (n !== p.told) { p.told = n; send(p.ws, { t: "wanted", n }); } };
  const hear = (me, p, on) => { if (on ? me.hears.size >= 48 || hearing(me, p, true) <= 0 : !me.hears.has(p.id)) return; me.hears[on ? "add" : "delete"](p.id); p.heardBy[on ? "add" : "delete"](me.id); wanted(p); };
  function pass(me, b) {
    const kind = b[0], sound = kind === 1; if (!(sound ? me.mic && !me.muted && b.length <= 485 : kind === 2 && me.cam && b.length <= 14001) || !me.heardBy.size) return;
    const out = Buffer.allocUnsafe(b.length + 4); out.writeUInt32LE(me.id, 0); b.copy(out, 4);
    for (const id of me.heardBy) { const q = people.get(id); if (!q) { me.heardBy.delete(id); continue; } if (hearing(q, me, true) <= 0) { hear(q, me, false); continue; } if (q.ws.readyState === 1 && q.ws.bufferedAmount < (sound ? 12000 : 3000)) q.ws.send(out); }
  }
  const near = (a, b) => zoneAt(a.x, a.z).id === zoneAt(b.x, b.z).id && (hearing(a, b, true) > 0 || Math.hypot(a.x - b.x, a.z - b.z) < 14);
  // Where everybody walks: those close by are told at once, those further off less often. That keeps the traffic small when many are here.
  let tick = 0; const often = (a, b) => isleOf(a.x) !== isleOf(b.x) ? 8 : Math.hypot(a.x - b.x, a.z - b.z) < 28 || a.z > 500 !== b.z > 500 ? 1 : 3;
  const beat = setInterval(() => {
    tick++; const went = []; for (const q of people.values()) { if (q.moved) { q.moved = false; q.at = tick; } if (tick - q.at < 8) went.push([q, JSON.stringify([q.id, +q.x.toFixed(2), +q.z.toFixed(2), +q.a.toFixed(2)])]); } if (!went.length) return;
    for (const p of people.values()) { let s = ""; for (const [q, t] of went) { const n = q === p ? 0 : often(p, q); if (n && tick % n === 0 && tick - q.at < n) s += (s ? "," : "") + t; } if (s && p.ws.readyState === 1 && p.ws.bufferedAmount < 1e6) p.ws.send(`{"t":"pos","p":[${s}]}`); }
  }, 150);
  const alive = setInterval(() => { for (const w of wss.clients) { if (++w.missed > 2) { w.terminate(); continue; } w.ping(); } }, 20000);
  server.on("close", () => { clearInterval(beat); clearInterval(alive); });
  return { server, ready, stop: () => new Promise(r => { ended = true; book.close(); for (const w of wss.clients) w.terminate(); wss.close(); server.close(r); }) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const port = +(process.env.PORT || 8080); createPark().server.listen(port, () => console.log(`BCEA park: http://localhost:${port}`)); }
