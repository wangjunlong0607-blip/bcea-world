// Quiet background music, made on the spot: a slow pentatonic tune, a soft chord and wind. No files.
export class Sound {
  start() {
    if (this.ctx) { this.ctx.resume(); this.out.gain.setTargetAtTime(.2, this.ctx.currentTime, .8); this.on = true; this.play(); return; }
    const a = this.ctx = new (window.AudioContext || window.webkitAudioContext)(), o = this.out = a.createGain(), wet = a.createDelay(2), fb = a.createGain(); o.gain.value = 0; o.gain.setTargetAtTime(.2, a.currentTime, 1.2); o.connect(a.destination); wet.delayTime.value = .46; fb.gain.value = .42; wet.connect(fb); fb.connect(wet); wet.connect(o); this.wet = wet;
    const n = a.createBuffer(1, a.sampleRate * 4, a.sampleRate), d = n.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = v * .985 + (Math.random() * 2 - 1) * .015; d[i] = v * Math.min(1, i / 4000, (d.length - i) / 4000); } const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), l = a.createOscillator(), lg = a.createGain(); s.buffer = n; s.loop = true; f.type = "lowpass"; f.frequency.value = 500; g.gain.value = 1.1; l.frequency.value = .07; lg.gain.value = .6; l.connect(lg); lg.connect(g.gain); s.connect(f); f.connect(g); g.connect(o); s.start(); l.start(); this.on = true; this.step = 0; this.play();
  }
  tone(hz, at, len, vol, type = "triangle") { const a = this.ctx, q = a.createOscillator(), g = a.createGain(); q.type = type; q.frequency.value = hz; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + (type === "sine" ? 1.6 : .012)); g.gain.exponentialRampToValueAtTime(.0008, at + len); q.connect(g); g.connect(this.out); if (type !== "sine") g.connect(this.wet); q.start(at); q.stop(at + len + .1); }
  play() {
    clearTimeout(this.timer); if (!this.on) return; const S = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3], now = this.ctx.currentTime + .05, bar = this.step++ % 4; for (const [i, hz] of [[130.8, 196, 329.6], [110, 164.8, 261.6], [98, 146.8, 293.7], [130.8, 196, 392]][bar].entries()) this.tone(hz, now, 6.4, .07 - i * .014, "sine");
    let k = 2 + (Math.random() * 4 | 0); for (let i = 0; i < 8; i++) if (Math.random() < .62) { k = Math.max(0, Math.min(7, k + (Math.random() * 5 | 0) - 2)); this.tone(S[k], now + i * .62 + Math.random() * .03, 1.9, .1); } this.timer = setTimeout(() => this.play(), 4960);
  }
  stop() { this.on = false; clearTimeout(this.timer); this.out?.gain.setTargetAtTime(0, this.ctx.currentTime, .3); setTimeout(() => { if (!this.on) this.ctx?.suspend(); }, 1500); }
}
