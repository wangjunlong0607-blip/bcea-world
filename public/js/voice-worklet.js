// Runs beside the page, so that sound goes on evenly while the page is busy drawing.
const RATE = 16000, FRAME = 960;
/** The microphone, brought to 16,000 samples a second and handed over 60 ms at a time. */
class Ear extends AudioWorkletProcessor {
  constructor() { super(); this.out = new Float32Array(FRAME); this.n = 0; this.at = 0; this.last = 0; this.a = this.b = 0; this.k = 1 - Math.exp(-2 * Math.PI * 6800 / sampleRate); }
  process([input]) {
    const x = input[0]; if (!x) return true; const step = sampleRate / RATE;
    for (let i = 0; i < x.length; i++) { this.a += (x[i] - this.a) * this.k; this.b += (this.a - this.b) * this.k; const v = sampleRate > RATE ? this.b : x[i]; for (this.at -= 1; this.at < 0; this.at += step) { this.out[this.n++] = this.last + (v - this.last) * (1 + this.at); if (this.n === FRAME) { this.port.postMessage(this.out); this.n = 0; } } this.last = v; }
    return true;
  }
}
/** One voice. A little is kept in store, so that pieces that arrive late are not heard as gaps; when too much has piled up, it skips ahead. */
class Mouth extends AudioWorkletProcessor {
  constructor() { super(); this.q = new Float32Array(RATE * 2); this.w = 0; this.r = 0; this.on = false; this.dry = 0; this.g = 0; this.port.onmessage = e => { for (const v of e.data) this.q[this.w++ % this.q.length] = v; if (this.w - this.r > RATE * .55) this.r = this.w - RATE * .15; }; }
  process(_, [[out]]) {
    const step = RATE / sampleRate, n = this.q.length; if (!this.on && (this.w - this.r > RATE * .11 || this.w > this.r && ++this.dry > 60)) { this.on = true; this.dry = 0; }
    for (let i = 0; i < out.length; i++) { if (this.on && this.r + 1 >= this.w) this.on = false; this.g += ((this.on ? 1 : 0) - this.g) * .02; if (!this.on) { out[i] = 0; continue; } const k = Math.floor(this.r), f = this.r - k; out[i] = (this.q[k % n] * (1 - f) + this.q[(k + 1) % n] * f) * this.g; this.r += step; }
    return true;
  }
}
registerProcessor("ear", Ear); registerProcessor("mouth", Mouth);
