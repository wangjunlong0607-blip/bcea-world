// Talking to the server, and the voice and video links between nearby visitors.
import { hearing, zoneAt } from "./layout.mjs";
/** MAX_LINKS: calls with people who happen to be near. Whoever stands at a rostrum is connected to everybody in the room on top of that, up to STAGE_LINKS; beyond the first ten only sound is sent, no picture. */
const MAX_LINKS = 10, STAGE_LINKS = 40, stage = p => !!zoneAt(p.x, p.z).stage;
export class Net {
  constructor(on) { this.bike = false; this.on = on; this.people = new Map(); this.links = new Map(); this.me = { x: 0, z: 0 }; this.tracks = { audio: null, video: null }; this.id = 0; }
  /** Step 1: check the name and code, and hold a place. Nobody sees you yet. */
  connect(join) {
    this.join = join; this.closed = false;
    return new Promise((ok, no) => {
      const ws = this.ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`); this.inside = false; let seated = false;
      ws.onopen = () => this.send({ t: "join", ...join });
      ws.onclose = () => { this.dropAll(); this.refuse?.(new Error("offline")); if (!seated) return no(new Error("offline")); if (this.closed || this.ws !== ws) return; if (this.inside) { this.on.lost(); this.retry(2000); } else this.seatLost = true; };
      ws.onmessage = e => { const m = JSON.parse(e.data); if (m.t === "seat") { seated = true; this.seatLost = false; ok(m); } else if (m.t === "welcome") { this.inside = true; this.id = m.id; this.ice = m.ice; this.accept?.(m); this.accept = this.refuse = null; this.on.reset(); this.on.films(m.films || []); for (const k in m.votes || {}) this.on.vote(m.votes[k], k); (m.shows || []).forEach(v => this.on.show(v)); m.people.forEach(p => this.add(p)); this.on.planks(m.planks || []); (m.tables || []).forEach(q => this.on.tables(q)); this.flags(); } else if (m.t === "denied") { this.closed = true; no(new Error(m.why)); this.refuse?.(new Error(m.why)); ws.close(); } else this.handle(m); };
    });
  }
  /** Step 2: agree to every rule and walk in. */
  async agree(rules) { this.rules = rules; if (this.seatLost) await this.connect(this.join); return new Promise((ok, no) => { this.accept = ok; this.refuse = no; this.send({ t: "agree", version: rules.version, keys: rules.items.map(r => r.key) }); }); }
  retry(ms = 4000) { if (!this.closed) setTimeout(() => this.connect(this.join).then(() => this.agree(this.rules)).then(w => this.on.back(w), () => this.retry()), ms); }
  send(m) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  add(p) { this.people.set(p.id, p); this.on.join(p); }
  handle(m) {
    const p = this.people.get(m.id);
    if (m.t === "join") this.add(m.p);
    else if (m.t === "leave" && p) { this.unlink(m.id); this.people.delete(m.id); this.on.leave(p); }
    else if (m.t === "pos") for (const [id, x, z, a] of m.p) { const q = this.people.get(id); if (q) Object.assign(q, { x, z, a }); }
    else if (m.t === "flags" && p) { p.mic = m.mic; p.cam = m.cam; p.bike = m.bike; this.on.flags(p); }
    else if (m.t === "wave" && p) this.on.wave(p);
    else if (m.t === "cheer" && p) this.on.cheer(p, m.k);
    else if (m.t === "films") this.on.films(m.films);
    else if (m.t === "show") this.on.show(m);
    else if (["tables", "duo", "duofail", "waiting"].includes(m.t)) this.on[m.t](m); else if (m.t === "planks") this.on.planks(m.list); else if (m.t === "plank") this.on.plank(m.plank);
    else if (m.t === "vote") this.on.vote(m.i, m.room); else if (m.t === "gather") this.on.gather(m);
    else if (m.t === "chat") this.on.chat(m);
    else if (m.t === "muted") { if (m.id === this.id) this.on.muted(m.muted); else if (p) { p.muted = m.muted; this.on.flags(p); } }
    else if (m.t === "removed") { this.closed = true; this.dropAll(); this.on.removed(); }
    else if (m.t === "sig") this.signal(m.from, m.d).catch(e => { console.warn("link", e.message); this.unlink(m.from); });
  }
  flags() { this.send({ t: "flags", mic: !!this.tracks.audio, cam: !!this.tracks.video, bike: this.bike }); }
  ride(on) { this.bike = on; this.flags(); }
  // ---------- links ----------
  /** Called a few times a second: opens links to people nearby, closes them when you walk away. */
  update() {
    const now = performance.now();
    for (const [id, l] of this.links) { const p = this.people.get(id), v = p ? hearing(this.me, p, true) : 0; if (!v) this.unlink(id, true); else { l.volume = p.muted ? 0 : v; if (l.audio) l.audio.volume = l.volume; this.on.volume(p, l.volume, l); if (!l.up && now - l.since > 15000) this.unlink(id, true); } }
    const up = stage(this.me), loud = p => up || stage(p); let room = MAX_LINKS - [...this.links.keys()].filter(id => { const p = this.people.get(id); return p && !loud(p); }).length, all = STAGE_LINKS - this.links.size;
    [...this.people.values()].filter(p => !this.links.has(p.id) && this.id < p.id && hearing(this.me, p) > 0 && !(p.retryAt > now)).sort((a, b) => loud(b) - loud(a) || dist(this.me, a) - dist(this.me, b)).filter(p => (loud(p) || room-- > 0) && all-- > 0).forEach(p => this.offer(p.id).catch(e => { console.warn("offer", e.message); this.unlink(p.id); }));
  }
  open(id) {
    const pc = new RTCPeerConnection({ iceServers: this.ice }), l = { pc, up: false, since: performance.now(), wait: [], volume: 0, soundOnly: this.links.size >= MAX_LINKS }; this.links.set(id, l);
    pc.onicecandidate = e => e.candidate && this.send({ t: "sig", to: id, d: { ice: e.candidate } });
    pc.onconnectionstatechange = () => { l.up = pc.connectionState === "connected"; if (pc.connectionState === "failed") { const p = this.people.get(id); if (p) p.retryAt = performance.now() + 4000; this.unlink(id, true); this.on.failed(p); } else if (this.links.get(id) === l) this.on.link(this.people.get(id), l); };
    pc.ontrack = e => { const s = new MediaStream([e.track]); if (e.track.kind === "audio") { l.audio = new Audio(); l.audio.srcObject = s; l.audio.volume = l.volume; l.audio.play().catch(() => this.on.needTap(() => l.audio?.play())); } else { l.video = s; } this.on.link(this.people.get(id), l); };
    return l;
  }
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
  unlink(id, tell) { const l = this.links.get(id); if (!l) return; this.links.delete(id); l.pc.onconnectionstatechange = null; l.pc.close(); if (l.audio) { l.audio.srcObject = null; l.audio = null; } if (tell) this.send({ t: "sig", to: id, d: { bye: 1 } }); this.on.unlink(this.people.get(id) || { id }); }
  dropAll() { for (const id of [...this.links.keys()]) this.unlink(id); for (const p of this.people.values()) this.on.leave(p); this.people.clear(); }
  /** Turn your microphone ("audio") or camera ("video") on or off. */
  async media(kind, on) {
    if (on && !this.tracks[kind]) { const s = await navigator.mediaDevices.getUserMedia(kind === "audio" ? { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } } : { video: { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 15 } } }); this.tracks[kind] = s.getTracks()[0]; this.tracks[kind].onended = () => { this.tracks[kind] = null; this.flags(); this.on.ended(kind); }; }
    else if (!on && this.tracks[kind]) { this.tracks[kind].onended = null; this.tracks[kind].stop(); this.tracks[kind] = null; }
    for (const l of this.links.values()) await l[kind + "Out"]?.replaceTrack(this.give(l, kind)); this.flags();
  }
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
