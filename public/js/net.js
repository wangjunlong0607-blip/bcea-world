// Talking to the server, and the voice and video links between nearby visitors.
import { hearing, zoneAt } from "./layout.mjs";
import { Voice } from "./voice.mjs";
/** MAX_LINKS: calls with people who happen to be near. Whoever stands at a rostrum is connected to everybody in the room on top of that, up to STAGE_LINKS; beyond the first ten only sound is sent, no picture. A phone gets fewer. Everybody else in the room is heard by way of the server, so nobody is left out. */
const PHONE = !!globalThis.matchMedia?.("(pointer:coarse)").matches, MAX_LINKS = PHONE ? 5 : 10, STAGE_LINKS = PHONE ? 8 : 40, stage = p => !!zoneAt(p.x, p.z).stage;
/** Two people who can hear each other but are not connected directly after this many ms are heard by way of the server. */
const PATIENCE = 3500;
export class Net {
  constructor(on) { this.bike = false; this.on = on; this.people = new Map(); this.links = new Map(); this.me = { x: 0, z: 0 }; this.tracks = { audio: null, video: null }; this.id = 0; this.relays = new Set(); this.level = 0; this.ticked = 0;
    this.voice = new Voice({ send: b => { if (this.ws?.readyState === 1 && this.ws.bufferedAmount < (b[0] === 1 ? 5000 : 1500)) this.ws.send(b); }, level: l => { this.level = Math.max(l, this.level * .8); }, blocked: f => this.on.needTap(f) });
    // The page stops drawing while it is in the background. Calls have to go on, and the server must see that somebody is here.
    this.pulse = setInterval(() => { if (!this.inside || this.closed) return; if (performance.now() - this.ticked > 900) this.update(); if (++this.beats % 50 === 0) this.send({ t: "hi" }); }, 1000); this.pulse.unref?.(); this.beats = 0; }
  /** Step 1: check the name and code, and hold a place. Nobody sees you yet. */
  connect(join) {
    this.join = join; this.closed = false;
    return new Promise((ok, no) => {
      const ws = this.ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`); ws.binaryType = "arraybuffer"; this.inside = false; let seated = false;
      ws.onopen = () => this.send({ t: "join", ...join });
      ws.onclose = () => { this.dropAll(); this.refuse?.(new Error("offline")); if (!seated) return no(new Error("offline")); if (this.closed || this.ws !== ws) return; if (this.inside) { this.on.lost(); this.retry(2000); } else this.seatLost = true; };
      ws.onmessage = e => { if (typeof e.data !== "string") return void this.voice.take(e.data).then(id => id && this.on.link(this.people.get(id), this.via(id))).catch(() => {}); const m = JSON.parse(e.data); if (m.t === "seat") { seated = true; this.seatLost = false; ok(m); } else if (m.t === "welcome") { this.inside = true; this.id = m.id; this.ice = m.ice; this.accept?.(m); this.accept = this.refuse = null; this.on.reset(); this.on.films(m.films || []); for (const k in m.votes || {}) this.on.vote(m.votes[k], k); (m.shows || []).forEach(v => this.on.show(v)); m.people.forEach(p => this.add(p)); this.on.planks(m.planks || []); (m.tables || []).forEach(q => this.on.tables(q)); this.flags(); } else if (m.t === "denied") { this.closed = true; no(new Error(m.why)); this.refuse?.(new Error(m.why)); ws.close(); } else this.handle(m); };
    });
  }
  /** Step 2: agree to every rule and walk in. */
  async agree(rules) { this.rules = rules; if (this.seatLost) await this.connect(this.join); return new Promise((ok, no) => { this.accept = ok; this.refuse = no; this.send({ t: "agree", version: rules.version, keys: rules.items.map(r => r.key) }); }); }
  retry(ms = 4000) { if (!this.closed) setTimeout(() => this.connect(this.join).then(() => this.agree(this.rules)).then(w => { const { x, z, a } = this.me; this.send({ t: "pos", x, z, a: a || 0 }); this.on.back(w); }, () => this.retry()), ms); }
  send(m) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  add(p) { this.people.set(p.id, p); this.on.join(p); }
  handle(m) {
    const p = this.people.get(m.id);
    if (m.t === "join") this.add(m.p);
    else if (m.t === "leave" && p) { this.unlink(m.id); this.relay(m.id, false); this.people.delete(m.id); this.on.leave(p); }
    else if (m.t === "pos") for (const [id, x, z, a] of m.p) { const q = this.people.get(id); if (q) Object.assign(q, { x, z, a }); }
    else if (m.t === "flags" && p) { p.mic = m.mic; p.cam = m.cam; p.bike = m.bike; this.on.flags(p); }
    else if (m.t === "wave" && p) this.on.wave(p);
    else if (m.t === "cheer" && p) this.on.cheer(p, m.k);
    else if (m.t === "films") this.on.films(m.films);
    else if (m.t === "show") this.on.show(m);
    else if (["tables", "duo", "duofail", "waiting"].includes(m.t)) this.on[m.t](m); else if (m.t === "planks") this.on.planks(m.list); else if (m.t === "plank") this.on.plank(m.plank);
    else if (m.t === "wanted") this.voice.wanted = m.n;
    else if (m.t === "vote") this.on.vote(m.i, m.room); else if (m.t === "gather") this.on.gather(m);
    else if (m.t === "chat") this.on.chat(m);
    else if (m.t === "muted") { if (m.id === this.id) this.on.muted(m.muted); else if (p) { p.muted = m.muted; this.on.flags(p); } }
    else if (m.t === "removed") { this.closed = true; clearInterval(this.pulse); this.dropAll(); this.on.removed(); }
    else if (m.t === "sig") this.signal(m.from, m.d).catch(e => { console.warn("link", e.message); this.unlink(m.from); });
  }
  flags() { this.send({ t: "flags", mic: !!this.tracks.audio, cam: !!this.tracks.video, bike: this.bike }); }
  ride(on) { this.bike = on; this.flags(); }
  // ---------- links ----------
  /** Called a few times a second: opens links to people nearby, closes them when you walk away. */
  update() {
    const now = this.ticked = performance.now();
    for (const [id, l] of this.links) { const p = this.people.get(id), v = p ? hearing(this.me, p, true) : 0; if (!v) this.unlink(id, true); else { l.volume = p.muted ? 0 : v; if (l.audio) l.audio.volume = l.volume; this.on.volume(p, l.volume, l); if (!l.up && now - l.since > 15000) { this.unlink(id, true); this.later(p); } } }
    this.around(now);
    const up = stage(this.me), loud = p => up || stage(p); let room = MAX_LINKS - [...this.links.keys()].filter(id => { const p = this.people.get(id); return p && !loud(p); }).length, all = STAGE_LINKS - this.links.size;
    [...this.people.values()].filter(p => !this.links.has(p.id) && this.id < p.id && hearing(this.me, p) > 0 && !(p.retryAt > now)).sort((a, b) => loud(b) - loud(a) || dist(this.me, a) - dist(this.me, b)).filter(p => (loud(p) || room-- > 0) && all-- > 0).forEach(p => this.offer(p.id).catch(e => { console.warn("offer", e.message); this.unlink(p.id); }));
  }
  /** Everybody who should be heard: directly if that works, and otherwise by way of the server. */
  around(now) {
    for (const p of this.people.values()) {
      const l = this.links.get(p.id), v = hearing(this.me, p, !!l || this.relays.has(p.id)); if (!v) { p.waits = 0; this.relay(p.id, false); continue; }
      if (l?.up) { p.waits = 0; p.fails = 0; this.relay(p.id, false); } else if (this.relays.has(p.id)) { const m = this.voice.mouths.get(p.id); if (now - Math.max(m?.at || 0, p.asked || 0) > 4000) { p.asked = now; this.send({ t: "hear", id: p.id, on: true }); } this.voice.volume(p.id, p.muted ? 0 : v); this.on.volume(p, p.muted ? 0 : v, l); } else if (!p.waits) p.waits = now; else if (now - p.waits > (p.fails ? 0 : PATIENCE)) this.relay(p.id, true);
    }
  }
  relay(id, on) { if (on === this.relays.has(id)) return; const p = this.people.get(id); if (on) { this.relays.add(id); this.voice.hear(id); } else { this.relays.delete(id); this.voice.drop(id); } this.send({ t: "hear", id, on }); if (p) { p.asked = performance.now(); const l = this.links.get(id); this.on.link(p, l || this.via(id)); } }
  /** What the page needs to know about somebody who is heard by way of the server. */
  via(id) { return { up: this.relays.has(id), video: this.voice.mouths.get(id)?.stream }; }
  /** Try the direct way again, less and less often. */
  later(p) { if (p) { p.fails = (p.fails || 0) + 1; p.retryAt = performance.now() + Math.min(90000, 5000 * 3 ** (p.fails - 1)); } }
  /** direct, server, trying, or nothing: how you are connected with somebody. */
  way(id) { return this.links.get(id)?.up ? "direct" : this.relays.has(id) ? "server" : this.links.has(id) || this.people.get(id)?.waits ? "trying" : ""; }
  /** How loudly somebody is speaking, 0 to 1. */
  loud(id) { const l = this.links.get(id); if (l?.up) { const r = l.ear ||= l.pc.getReceivers?.().find(r => r.track?.kind === "audio"), q = r?.getSynchronizationSources?.()[0]; return q && performance.now() - l.since > 500 && Date.now() - q.timestamp < 60000 ? q.audioLevel || 0 : 0; } const m = this.voice.mouths.get(id); return m && performance.now() - (m.at || 0) < 250 ? m.level : 0; }
  open(id) {
    const pc = new RTCPeerConnection({ iceServers: this.ice }), l = { pc, up: false, since: performance.now(), wait: [], volume: 0, soundOnly: this.links.size >= MAX_LINKS }; this.links.set(id, l);
    pc.onicecandidate = e => e.candidate && this.send({ t: "sig", to: id, d: { ice: e.candidate } });
    pc.onconnectionstatechange = () => { l.up = pc.connectionState === "connected"; if (pc.connectionState === "failed") { const p = this.people.get(id); this.later(p); this.unlink(id, true); } else if (this.links.get(id) === l) { if (l.up) this.calm(l); this.around(performance.now()); this.on.link(this.people.get(id), this.relays.has(id) ? this.via(id) : l); } };
    pc.ontrack = e => { const s = new MediaStream([e.track]); if (e.track.kind === "audio") { l.audio = new Audio(); l.audio.srcObject = s; l.audio.volume = l.volume; l.audio.play().catch(() => this.on.needTap(() => l.audio?.play())); } else { l.video = s; } if (!this.relays.has(id)) this.on.link(this.people.get(id), l); };
    return l;
  }
  /** Small pictures need little: with ten people around, every home connection still has room. */
  calm(l) { const s = l.videoOut, q = s?.getParameters?.(); if (!q?.encodings?.length) return; q.encodings[0].maxBitrate = this.links.size > 4 ? 100000 : 220000; s.setParameters(q).catch(() => {}); }
  async offer(id) {
    const l = this.open(id), { pc } = l; for (const k of ["audio", "video"]) { const t = pc.addTransceiver(k, { direction: "sendrecv" }); l[k + "Out"] = t.sender; await t.sender.replaceTrack(this.give(l, k)); }
    await pc.setLocalDescription(); this.send({ t: "sig", to: id, d: { sdp: pc.localDescription } });
  }
  async signal(from, d) {
    if (!d || typeof d !== "object") return; if (d.bye) return this.unlink(from);
    let l = this.links.get(from);
    if (d.sdp?.type === "offer") {
      if (l) this.unlink(from); const p = this.people.get(from); if (!p || this.links.size >= (stage(this.me) || stage(p) ? STAGE_LINKS : MAX_LINKS + 2)) return; l = this.open(from); const { pc } = l; await pc.setRemoteDescription(d.sdp);
      for (const t of pc.getTransceivers()) { const k = t.receiver.track.kind; t.direction = "sendrecv"; l[k + "Out"] = t.sender; await t.sender.replaceTrack(this.give(l, k)); }
      await pc.setLocalDescription(); this.send({ t: "sig", to: from, d: { sdp: pc.localDescription } });
    } else if (d.sdp && l) await l.pc.setRemoteDescription(d.sdp);
    if (d.ice && l) l.wait.push(d.ice); if (l?.pc.remoteDescription) for (const c of l.wait.splice(0)) await l.pc.addIceCandidate(c);
  }
  give(l, kind) { return kind === "video" && l.soundOnly ? null : this.tracks[kind]; }
  unlink(id, tell) { const l = this.links.get(id); if (!l) return; this.links.delete(id); l.pc.onconnectionstatechange = null; l.pc.close(); if (l.audio) { l.audio.srcObject = null; l.audio = null; } if (tell) this.send({ t: "sig", to: id, d: { bye: 1 } }); this.on.unlink(this.people.get(id) || { id }); if (this.relays.has(id)) this.on.link(this.people.get(id), this.via(id)); }
  dropAll() { for (const id of [...this.relays]) this.relay(id, false); this.voice.wanted = 0; for (const id of [...this.links.keys()]) this.unlink(id); for (const p of this.people.values()) this.on.leave(p); this.people.clear(); }
  /** Turn your microphone ("audio") or camera ("video") on or off. */
  async media(kind, on) {
    if (on && !this.tracks[kind]) { const s = await navigator.mediaDevices.getUserMedia(kind === "audio" ? { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } } : { video: { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 15 } } }); this.tracks[kind] = s.getTracks()[0]; this.tracks[kind].onended = () => { this.tracks[kind] = null; this.flags(); kind === "audio" ? this.voice.mic(null) : this.voice.camera(null); this.on.ended(kind); }; }
    else if (!on && this.tracks[kind]) { this.tracks[kind].onended = null; this.tracks[kind].stop(); this.tracks[kind] = null; }
    for (const l of this.links.values()) await l[kind + "Out"]?.replaceTrack(this.give(l, kind)); this.flags(); this.level = 0;
    if (kind === "audio") this.voice.mic(this.tracks.audio).catch(e => console.warn("voice", e.message)); else this.voice.camera(this.tracks.video);
  }
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
