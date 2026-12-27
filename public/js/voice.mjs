// The second way for a voice: through our own server, for two people whose networks do not let their browsers reach each other.
// Sound is packed to a quarter (IMA ADPCM, 16 kHz, 8 KB a second) in plain code, so it works in every browser. Nothing is sent while nobody speaks. A camera sends one small picture a second.
export const FRAME = 960, SOUND = 1, PICTURE = 2;
const STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], TURN = [-1, -1, -1, -1, 2, 4, 6, 8];
const next = (s, c) => { const q = STEP[s.i]; let d = q >> 3; if (c & 4) d += q; if (c & 2) d += q >> 1; if (c & 1) d += q >> 2; s.p = Math.max(-32768, Math.min(32767, s.p + (c & 8 ? -d : d))); s.i = Math.max(0, Math.min(88, s.i + TURN[c & 7])); return s.p; };
/** s carries the state from piece to piece; each piece also starts with it, so a lost one spoils nothing after it. */
export function pack(x, s = { p: 0, i: 0 }) {
  const out = new Uint8Array(5 + x.length / 2), v = new DataView(out.buffer); out[0] = SOUND; v.setInt16(1, s.p, true); out[3] = s.i;
  for (let k = 0; k < x.length; k++) { const want = Math.max(-1, Math.min(1, x[k])) * 32767, q = STEP[s.i]; let d = want - s.p, c = 0; if (d < 0) { c = 8; d = -d; } if (d >= q) { c |= 4; d -= q; } if (d >= q >> 1) { c |= 2; d -= q >> 1; } if (d >= q >> 2) c |= 1; next(s, c); out[5 + (k >> 1)] |= k & 1 ? c << 4 : c; }
  return out;
}
export function unpack(b) { const v = new DataView(b.buffer, b.byteOffset, b.byteLength), s = { p: v.getInt16(1, true), i: Math.min(88, b[3]) }, out = new Float32Array((b.length - 5) * 2); for (let k = 0; k < out.length; k++) out[k] = next(s, k & 1 ? b[5 + (k >> 1)] >> 4 : b[5 + (k >> 1)] & 15) / 32768; return out; }
export const loudness = x => { let e = 0; for (const v of x) e += v * v; return Math.sqrt(e / x.length); };

/** send(bytes): to the server. level(n): how loud your own microphone is, 0 to 1. blocked(retry): the browser wants a tap before it plays anything. */
export class Voice {
  constructor({ send, level, blocked }) { Object.assign(this, { send, level, blocked }); this.wanted = 0; this.mouths = new Map(); this.track = null; this.quiet = 99; this.state = { p: 0, i: 0 }; }
  /** One sound system for everything. Asked for while the person is pressing a button, because phones allow it only then. */
  wake() { const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return null; if (!this.ctx) { this.ctx = new C({ latencyHint: "interactive" }); this.ready = this.ctx.audioWorklet ? this.ctx.audioWorklet.addModule(new URL("./voice-worklet.js", import.meta.url)) : Promise.reject(new Error("no worklet")); this.ready.catch(e => console.warn("voice", e.message)); } if (this.ctx.state !== "running") this.ctx.resume().catch(() => {}); return this.ctx; }
  async mic(track) {
    this.track = track; this.ear?.disconnect(); this.source?.disconnect(); this.ear = this.source = null; if (!track || !this.wake()) return; await this.ready; if (this.track !== track) return;
    this.source = this.ctx.createMediaStreamSource(new MediaStream([track])); this.ear = new AudioWorkletNode(this.ctx, "ear", { numberOfOutputs: 0, channelCount: 1, channelCountMode: "explicit" }); this.source.connect(this.ear);
    this.ear.port.onmessage = e => { const l = loudness(e.data); this.level(l); this.quiet = l > .0035 ? 0 : this.quiet + 1; if (this.wanted && this.quiet < 9) this.send(pack(e.data, this.state)); };
  }
  camera(track) { this.shot?.srcObject && (this.shot.srcObject = null); clearInterval(this.timer); this.shot = null; if (!track) return; const v = this.shot = document.createElement("video"), c = document.createElement("canvas"); v.muted = v.playsInline = true; v.srcObject = new MediaStream([track]); v.play().catch(() => {}); c.width = 192; c.height = 144;
    this.timer = setInterval(() => { if (!this.wanted || !v.videoWidth) return; const k = Math.max(192 / v.videoWidth, 144 / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k; c.getContext("2d").drawImage(v, (192 - w) / 2, (144 - h) / 2, w, h); c.toBlob(async b => { if (!b || b.size > 14000) return; const q = new Uint8Array(1 + b.size); q[0] = PICTURE; q.set(new Uint8Array(await b.arrayBuffer()), 1); this.send(q); }, "image/jpeg", .5); }, 1000); }
  /** Somebody who is heard by way of the server. */
  async hear(id) {
    if (this.mouths.has(id)) return; const m = { level: 0, volume: 1, stream: null }; this.mouths.set(id, m); if (!this.wake()) return; try { await this.ready; } catch { return; } if (this.mouths.get(id) !== m) return;
    m.node = new AudioWorkletNode(this.ctx, "mouth", { numberOfInputs: 0, outputChannelCount: [1] }); m.gain = this.ctx.createGain(); m.gain.gain.value = m.volume; m.node.connect(m.gain); m.gain.connect(this.ctx.destination); if (this.ctx.state !== "running") setTimeout(() => this.ctx.state !== "running" && this.blocked(() => this.ctx.resume()), 300);
  }
  drop(id) { const m = this.mouths.get(id); if (!m) return; this.mouths.delete(id); m.node?.disconnect(); m.gain?.disconnect(); m.stream?.getTracks().forEach(t => t.stop()); }
  volume(id, v) { const m = this.mouths.get(id); if (!m) return; m.volume = v; if (m.gain) m.gain.gain.setTargetAtTime(v, this.ctx.currentTime, .08); }
  /** A piece from the server: who (4 bytes), then the piece. Tells whether a first picture has come. */
  async take(buf) {
    const id = new DataView(buf).getUint32(0, true), b = new Uint8Array(buf, 4), m = this.mouths.get(id); if (!m) return null; m.at = performance.now();
    if (b[0] === SOUND) { const x = unpack(b); m.level = loudness(x); m.sounds = (m.sounds || 0) + 1; m.node?.port.postMessage(x); return null; }
    if (b[0] !== PICTURE) return null; const img = await createImageBitmap(new Blob([b.subarray(1)], { type: "image/jpeg" })); if (!m.canvas) { m.canvas = document.createElement("canvas"); m.canvas.width = 192; m.canvas.height = 144; } m.canvas.getContext("2d").drawImage(img, 0, 0, 192, 144); img.close(); m.pictures = (m.pictures || 0) + 1; if (m.stream) return null; m.stream = m.canvas.captureStream(); return id;
  }
}
