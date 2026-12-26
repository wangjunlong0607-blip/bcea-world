// The interactive film walls. Uploaded films come first; between them the wall plays short pieces drawn here.
import * as THREE from "../vendor/three.js";
import * as L from "./layout.mjs";
import { C, FONT, mat, sign, symbol, drawPicture, loadPicture, drawLogo, lettered } from "./paint.js";
import { Batch } from "./kit.js";
import { roundel } from "./palaces.js";
import { OPEN_WORDS } from "./culture.js";
const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, SITE = "#1b1f6b";
/** Writes text in lines no wider than w. Returns the height used. */
function lines(g, text, x, y, w, lh, max = 3) { const parts = /[\u4e00-\u9fff]/.test(text) ? [...text] : text.split(/(?<= )/); let line = "", n = 0; for (const p of parts) { if (g.measureText(line + p).width > w && line) { if (++n === max) { g.fillText(line.trim().slice(0, -1) + "…", x, y); return n * lh; } g.fillText(line.trim(), x, y); y += lh; line = p; } else line += p; } g.fillText(line.trim(), x, y); return (n + 1) * lh; }

// ---------- the drawn pieces: t in seconds ----------
const DRAW = {
  bridge(g, W, H, t) {
    const l = g.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, W * .7); l.addColorStop(0, "#2f37b0"); l.addColorStop(1, SITE); g.fillStyle = l; g.fillRect(0, 0, W, H); const Y = k => H * (.8 - .52 * (1 - (k * 2 - 1) ** 2)), p = ease(t / 3.2);
    g.strokeStyle = C.gold; g.lineWidth = H * .012; for (const o of [0, .035]) { g.beginPath(); for (let i = 0; i <= 80; i++) { const k = i / 80 * p; g.lineTo(W * (.06 + .88 * k), Y(k) + o * H); } g.stroke(); } g.lineWidth = H * .004; for (let i = 1; i < 24; i++) if (i / 24 < p) { g.beginPath(); g.moveTo(W * (.06 + .88 * i / 24), Y(i / 24)); g.lineTo(W * (.06 + .88 * i / 24), H * .815); g.stroke(); }
    for (let i = 0; i < 27; i++) { const k = (t * .06 + i / 27) % 1; if (k < p) { g.fillStyle = ["#ff7a7f", "#fff", "#9aa5ff"][i % 3]; g.beginPath(); g.arc(W * (.06 + .88 * k), Y(k) - H * .012, H * .009, 0, 7); g.fill(); } }
    const s = ease((t - 1.6) / .9); if (s > 0) { g.fillStyle = "#fff"; g.beginPath(); g.arc(W / 2, H * .5, H * .235 * s, 0, 7); g.fill(); drawLogo(g, W / 2, H * .5, H * .39 * s); }
    g.globalAlpha = ease((t - 3) / 1); g.textAlign = "center"; g.fillStyle = "#fff"; g.font = `800 ${H * .066}px ${FONT}`; g.fillText("一代搭桥人，连接更近的世界", W / 2, H * .9); g.font = `600 ${H * .032}px ${FONT}`; g.fillStyle = "#ffe2a4"; g.fillText("A generation of bridge builders for a more connected world", W / 2, H * .955); g.globalAlpha = 1;
  },
  opens(g, W, H, t) {
    const i = Math.min(3, t / 4.5 | 0), q = t - i * 4.5, k = ["heart", "mind", "eye", "hand"][i], [zh, en, c] = OPEN_WORDS[k], say = [["讨论之前，我们先作为人彼此连接。", "Before we discuss, we connect as people."], ["先好奇，再判断。", "Curiosity over judgment."], ["看见世界真实的样子，包括没人给我们看过的部分。", "See the world as it is, including the parts we were never shown."], ["把理解变成行动，一起做点什么。", "Understanding becomes action. We build things together."]][i];
    g.fillStyle = c; g.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) { const R = ((q * .16 + j / 5) % 1); g.strokeStyle = `rgba(255,255,255,${.28 * (1 - R)})`; g.lineWidth = H * .012; g.beginPath(); g.arc(W * .27, H * .5, H * (.18 + R * .7), 0, 7); g.stroke(); } symbol(g, k, W * .27, H * .5, H * .2 * (.6 + .4 * ease(q / .7)) * (1 + .03 * Math.sin(q * 3)));
    g.globalAlpha = ease((q - .4) / .7) * ease((4.5 - q) / .35); g.textAlign = "left"; g.fillStyle = "#fff"; g.font = `900 ${H * .15}px ${FONT}`; g.fillText(zh, W * .5, H * .42); g.font = `700 ${H * .05}px ${FONT}`; g.fillStyle = "#ffe2a4"; g.fillText(en, W * .5, H * .51); g.fillStyle = "#fff"; g.font = `500 ${H * .046}px ${FONT}`; const h = lines(g, say[0], W * .5, H * .62, W * .44, H * .064); g.font = `500 ${H * .032}px ${FONT}`; lines(g, say[1], W * .5, H * .64 + h, W * .44, H * .045); g.globalAlpha = 1;
    for (let j = 0; j < 4; j++) { g.fillStyle = j === i ? "#fff" : "#ffffff55"; g.fillRect(W * (.5 + j * .06), H * .9, W * .05, H * .01); }
  },
  chapters(g, W, H, t) {
    g.fillStyle = "#14184f"; g.fillRect(0, 0, W, H); g.strokeStyle = "#ffffff14"; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(W * i / 12, 0); g.lineTo(W * i / 12, H); g.moveTo(0, H * i / 8); g.lineTo(W, H * i / 8); g.stroke(); }
    const P = [[.13, .47, "洛杉矶", "Los Angeles", "arch-bonding"], [.3, .39, "华盛顿", "Washington DC", "arch-bcea"], [.52, .33, "博洛尼亚", "Bologna", "arch-meeting"], [.8, .36, "北京", "Beijing", "arch-hall"], [.86, .58, "南京", "Nanjing", "arch-bcea"]]; for (let i = 1; i < 5; i++) { const k = ease((t - i * 1.1) / 1.2), [x0, y0] = P[i - 1], [x1, y1] = P[i], cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - .22, at = u => [W * ((1 - u) ** 2 * x0 + 2 * u * (1 - u) * cx + u * u * x1), H * ((1 - u) ** 2 * y0 + 2 * u * (1 - u) * cy + u * u * y1)]; g.strokeStyle = C.gold; g.lineWidth = H * .007; g.beginPath(); for (let j = 0; j <= 30; j++) g.lineTo(...at(j / 30 * k)); if (k > 0) g.stroke(); if (k === 1) { const [x, y] = at((t * .3 + i * .2) % 1); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, H * .011, 0, 7); g.fill(); } }
    g.textAlign = "center"; P.forEach(([x, y, a, b, pic], i) => { const k = ease((t - i * 1.1) / .6); if (k <= 0) return; g.globalAlpha = k; g.save(); g.beginPath(); g.arc(W * x, H * y, H * .068 * k, 0, 7); g.lineWidth = H * .012; g.strokeStyle = "#fff"; g.stroke(); g.clip(); g.translate(W * x - H * .12, H * y - H * .07); drawPicture(g, pic, H * .24, H * .14); g.restore(); g.fillStyle = "#fff"; g.font = `800 ${H * .044}px ${FONT}`; g.fillText(a, W * x, H * (y + .125)); g.font = `500 ${H * .026}px ${FONT}`; g.fillStyle = "#c9ceff"; g.fillText(b, W * x, H * (y + .163)); g.globalAlpha = 1; });
    [["5", "个分会", "chapters"], ["27", "个国家", "countries"], ["300+", "位 fellow", "fellows"]].forEach(([n, a, b], i) => { const k = ease((t - 6 - i * .5) / .7); g.globalAlpha = k; g.fillStyle = C.gold; g.font = `900 ${H * .1}px ${FONT}`; g.fillText(n, W * (.25 + i * .25), H * .89); g.fillStyle = "#fff"; g.font = `600 ${H * .032}px ${FONT}`; g.fillText(`${a} ${b}`, W * (.25 + i * .25), H * .945); g.globalAlpha = 1; });
  },
  story(g, W, H, t, c, X) {
    const zh = X.timeline.zh.body, en = X.timeline.en.body, n = zh.length, each = 20 / n, i = Math.min(n - 1, t / each | 0), q = t - i * each, [y, s] = zh[i].split("："), e = en[i]; g.fillStyle = "#fbf7ec"; g.fillRect(0, 0, W, H); g.fillStyle = C.navy; g.fillRect(0, 0, W * .03, H); g.fillStyle = C.red; g.fillRect(W * .03, 0, W * .008, H);
    drawLogo(g, W * .9, H * .14, H * .2); g.strokeStyle = "#cfc7ad"; g.lineWidth = H * .008; g.beginPath(); g.moveTo(W * .1, H * .86); g.lineTo(W * .92, H * .86); g.stroke(); g.strokeStyle = C.gold; g.beginPath(); g.moveTo(W * .1, H * .86); g.lineTo(W * (.1 + .82 * Math.min(1, (i + ease(q / 1.2)) / n)), H * .86); g.stroke(); for (let j = 0; j < n; j++) { g.fillStyle = j <= i ? C.red : "#cfc7ad"; g.beginPath(); g.arc(W * (.1 + .82 * (j + 1) / n), H * .86, H * (j === i ? .022 : .013), 0, 7); g.fill(); }
    const k = ease(q / .6) * ease((each - q) / .3); g.globalAlpha = k; g.textAlign = "left"; g.fillStyle = C.red; g.font = `900 ${H * .125}px ${FONT}`; g.fillText(y, W * .1 + (1 - ease(q / .6)) * W * .04, H * .28); g.fillStyle = C.ink; g.font = `700 ${H * .062}px ${FONT}`; const h = lines(g, s, W * .1, H * .43, W * .78, H * .085, 3); g.fillStyle = "#5a5748"; g.font = `500 ${H * .036}px ${FONT}`; lines(g, e, W * .1, H * .45 + h, W * .78, H * .05, 3); g.globalAlpha = 1;
  },
  pics(g, W, H, t, c, X) {
    const n = c.pics.length, each = c.secs / n, i = Math.min(n - 1, t / each | 0), q = t - i * each, k = 1.04 + q / each * .1, e = X[c.pics[i]]; g.save(); g.translate(W / 2, H / 2); g.scale(k, k); g.translate(-W / 2, -H / 2); drawPicture(g, c.pics[i], W, H); g.restore(); const l = g.createLinearGradient(0, H * .5, 0, H); l.addColorStop(0, "#14184f00"); l.addColorStop(.55, "#14184fd9"); l.addColorStop(1, "#14184f"); g.fillStyle = l; g.fillRect(0, H * .5, W, H * .5);
    g.globalAlpha = ease(q / .5); g.textAlign = "left"; g.fillStyle = "#fff"; g.font = `900 ${H * .085}px ${FONT}`; g.fillText(e.zh.title, W * .05, H * .78); g.font = `600 ${H * .036}px ${FONT}`; g.fillStyle = "#ffe2a4"; g.fillText(e.en.title, W * .05, H * .835); g.fillStyle = "#fff"; g.font = `500 ${H * .036}px ${FONT}`; lines(g, e.zh.body[0], W * .05, H * .9, W * .88, H * .05, 2); g.globalAlpha = 1; if (q < .4) { g.fillStyle = `rgba(255,255,255,${.7 * (1 - q / .4)})`; g.fillRect(0, 0, W, H); }
  },
};
function board(w, h, px) { const c = document.createElement("canvas"); c.width = w * px | 0; c.height = h * px | 0; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lettered(new THREE.MeshBasicMaterial({ map: t, toneMapped: false }))); return { mesh, g: c.getContext("2d"), W: c.width, H: c.height, tex: t }; }

export class Walls {
  constructor(content, { scene, low = false, still = false }) {
    this.X = content.exhibits; for (const q of content.walls.clips) for (const id of q.pics || []) loadPicture(id, this.X[id].image); this.content = content; this.low = low; this.uploads = []; this.walls = []; this.thumbs = new Map(); this.pickable = []; this.volume = 1;
    this.film = document.createElement("video"); Object.assign(this.film, { playsInline: true, preload: "auto" }); this.film.setAttribute("playsinline", ""); this.film.onended = () => this.owner && this.next(this.owner); this.film.onerror = () => { const w = this.owner; if (w && this.film.src) { this.onerror?.(w.cur); this.next(w, true); } };
    this.filmTex = new THREE.VideoTexture(this.film); this.filmTex.colorSpace = THREE.SRGBColorSpace;
    for (const d of L.WALLS) {
      const o = new THREE.Group(), big = d.id === "plaza", h = d.w * 9 / 16, B = new Batch(); o.position.set(d.x, 0, d.z); o.rotation.y = d.rot * Math.PI / 2; scene.add(o); const main = board(d.w, h, big ? (low ? 70 : 114) : (low ? 110 : 190)); main.mesh.position.set(0, d.y, .02); o.add(main.mesh);
      const show = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), lettered(new THREE.MeshBasicMaterial({ map: this.filmTex, toneMapped: false }))); show.position.set(0, d.y, .05); show.visible = false; o.add(show);
      const w = { ...d, h, o, main, show, tiles: [], cur: null, t: 0, drawn: -1 }; main.mesh.userData = { wall: w }; this.pickable.push(main.mesh); this.walls.push(w);
      if (big) this.cinema(w, B); else { B.box(mat(C.ink), d.w + .28, h + .28, .12, 0, d.y - h / 2 - .14, -.08); B.box(mat(C.gold, { roughness: .35, metalness: .45 }), d.w + .44, .1, .16, 0, d.y + h / 2 + .14, -.08); }
      B.flush(o);
    }
    this.refresh(); for (const w of this.walls) this.back(w);
  }
  /** The big outdoor wall: a main screen, two wings of tiles, a row below, and the bridge above. */
  cinema(w, B) {
    const gold = mat(C.gold, { roughness: .35, metalness: .45 }), navy = mat(C.navy), ink = mat(C.ink), pale = mat("#ece5d6"), top = w.y + w.h / 2;
    B.box(ink, w.w + .4, 8.9, .5, 0, .5, -.55); B.box(navy, 19.6, 10, .4, 0, 0, -1.9); B.box(gold, 19.8, .16, .5, 0, 10, -1.9); B.box(pale, 14, .4, 1.5, 0, 0, .8); B.box(gold, 14, .06, .06, 0, .36, 1.56); B.box(navy, w.w + .4, 1.1, .5, 0, top + .1, -.5); { const s = sign(6.4, .92, "云幕影院", "SKY CINEMA", C.navy, C.navy, C.gold); s.position.set(0, top + .66, -.22); w.o.add(s); }
    const add = (tw, th, x, y, z, ry, px) => { const b = board(tw, th, px); b.mesh.position.set(x, y, z); b.mesh.rotation.y = ry; b.i = w.tiles.length; b.mesh.userData = { wall: w, tile: b }; w.o.add(b.mesh); w.tiles.push(b); this.pickable.push(b.mesh); }, px = this.low ? 90 : 150, A = .34;
    for (const s of [-1, 1]) { const cx = s * (w.w / 2 + .32 + 1.42 * Math.cos(A)), cz = 1.42 * Math.sin(A) - .1; B.box(ink, 3.05, 8.6, .3, cx, .5, cz - .2, -s * A); for (const y of [7.35, 3.95]) add(2.72, 3.2, cx, y, cz + .03, -s * A, px); }
    for (let i = 0; i < 4; i++) add(2.66, 1.5, (i - 1.5) * 2.82, 1.62, .02, 0, px);
    const pts = k => new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const u = i / 12 - 1; return new THREE.Vector3(u * 9.7, 9.9 + k + 4.3 * (1 - u * u), 0); })); for (const z of [-1.7, -.9]) for (const k of [0, .7]) B.add(new THREE.TubeGeometry(pts(k), 40, .11, 7), gold, 0, 0, z); for (let i = 1; i < 16; i++) { const u = i / 8 - 1; B.box(gold, .07, 4.3 * (1 - u * u), .07, u * 9.7, 9.9, -1.7); } roundel(B, 1.62, 0, 12.1, -.85);
    for (const [x, z] of L.CINEMA.seats) { const p = [z - w.z, w.x - x]; B.box(mat("#c9543f"), 4.8, .12, .62, p[0], .42, p[1]); B.box(mat("#c9543f"), 4.8, .5, .1, p[0], .55, p[1] + .3, 0, .12); for (const s of [-1, 0, 1]) B.box(ink, .1, .42, .5, p[0] + s * 2, 0, p[1]); }
  }
  clip(id) { return this.content.walls.clips.find(c => c.id === id); }
  /** Everything one wall can show: uploads for it, then films listed in content.json, then the drawn pieces, then YouTube films. */
  items(id) {
    const c = this.content, up = [...this.uploads, ...(c.walls.films || [])].filter(v => v.wall === id || v.wall === "all").map(v => ({ kind: "film", ...v })), start = id === "plaza" ? c.library.start.items.map(v => v.file ? { kind: "film", id: v.id, zh: v.zh, en: v.en, file: v.file } : { kind: "tube", id: v.id, zh: v.zh, en: v.en, time: v.time }) : [];
    return [...up, ...start.filter(v => v.kind === "film"), ...(c.walls.show[id] || []).map(k => ({ ...this.clip(k), draw: this.clip(k).kind, kind: "clip" })), ...start.filter(v => v.kind === "tube")];
  }
  wall(id) { return this.walls.find(w => w.id === id); }
  setUploads(list) { this.uploads = list; this.refresh(); for (const w of this.walls) if (w.cur?.kind === "film" && !w.cur.local && !this.items(w.id).some(v => v.id === w.cur.id)) this.next(w, true); }
  refresh() { for (const w of this.walls) { w.list = this.items(w.id); if (!w.cur) this.choose(w, w.list[0]); w.tiles.forEach((b, i) => { b.item = w.list[i]; this.paintTile(w, b); }); } }
  paintTile(w, b) {
    const { g, W, H, item: v } = b; g.fillStyle = SITE; g.fillRect(0, 0, W, H); if (!v) { drawLogo(g, W / 2, H / 2, Math.min(W, H) * .8); b.tex.needsUpdate = true; return; } g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    if (v.kind === "clip") { const s = Math.max(W / 16, H / 9), t = { bridge: 6, opens: 1.8, chapters: 12, story: 3 }[v.draw] ?? 3; g.translate(W / 2 - s * 8, H / 2 - s * 4.5 - H * .06); DRAW[v.draw](g, s * 16, s * 9, t, v, this.X); } else if (v.kind === "tube") drawPicture(g, "diplomats", W, H); else { const th = this.thumb(v); if (th) { const s = Math.max(W / th.width, H / th.height); g.drawImage(th, W / 2 - th.width * s / 2, H / 2 - th.height * s / 2, th.width * s, th.height * s); } else drawLogo(g, W / 2, H * .42, H * .7); } g.restore();
    const f = Math.min(W * .078, H * .12), l = g.createLinearGradient(0, H - f * 4.4, 0, H); l.addColorStop(0, "#0d104000"); l.addColorStop(.4, "#0d1040e6"); l.addColorStop(1, "#0d1040"); g.fillStyle = l; g.fillRect(0, H - f * 4.4, W, f * 4.4); g.textAlign = "left"; g.fillStyle = "#fff"; g.font = `800 ${f}px ${FONT}`; const one = (t, y, s) => { while (t.length > 2 && g.measureText(t).width > W - f * 1.4) t = t.slice(0, -2) + "…"; g.fillText(t, f * .7, y); }; one(v.zh, H - f * 1.55); g.font = `500 ${f * .66}px ${FONT}`; g.fillStyle = "#cdd2ff"; one(v.kind === "tube" ? `YouTube · ${v.time}` : v.en || "", H - f * .62);
    const on = w.cur?.id === v.id, R = f * .95; g.fillStyle = on ? C.gold : "#fffffff0"; g.beginPath(); g.arc(W - R * 1.5, R * 1.5, R, 0, 7); g.fill(); g.fillStyle = C.navy; if (on) { g.fillRect(W - R * 1.85, R * 1.1, R * .24, R * .8); g.fillRect(W - R * 1.4, R * 1.1, R * .24, R * .8); } else { g.beginPath(); g.moveTo(W - R * 1.8, R * 1.05); g.lineTo(W - R * 1.05, R * 1.5); g.lineTo(W - R * 1.8, R * 1.95); g.fill(); } g.strokeStyle = on ? C.gold : "#ffffff40"; g.lineWidth = on ? 12 : 4; g.strokeRect(0, 0, W, H); b.tex.needsUpdate = true;
  }
  thumb(v) { const t = this.thumbs.get(v.id); if (t !== undefined) return t; this.thumbs.set(v.id, null); const e = document.createElement("video"); Object.assign(e, { muted: true, playsInline: true, preload: "auto", src: v.file }); e.onloadeddata = () => { e.currentTime = Math.min(1.5, (e.duration || 3) / 3); }; e.onseeked = () => { try { const c = document.createElement("canvas"), s = Math.min(1, 480 / e.videoWidth); c.width = e.videoWidth * s; c.height = e.videoHeight * s; c.getContext("2d").drawImage(e, 0, 0, c.width, c.height); this.thumbs.set(v.id, c); } catch { /* keep the logo */ } e.removeAttribute("src"); e.load(); for (const w of this.walls) for (const b of w.tiles) if (b.item?.id === v.id) this.paintTile(w, b); }; return null; }
  /** Puts something on a wall. at: seconds from the start; shared: a host chose it for everybody. */
  choose(w, v, { at = 0, shared = false, hold = false } = {}) {
    if (!v || v.kind === "tube") return false; if (this.owner === w) this.release(); w.cur = v; w.t = at; w.drawn = -1; w.shared = shared; w.hold = hold; w.paused = false; w.from = performance.now() - at * 1000; w.show.visible = false; for (const b of w.tiles) this.paintTile(w, b); return true;
  }
  next(w, skip) { const s = w.list.filter(v => v.kind !== "tube"), films = s.filter(v => v.kind === "film"), i = s.findIndex(v => v.id === w.cur?.id); this.choose(w, skip && films.length < 2 ? s.find(v => v.kind === "clip") : s[(i + 1) % s.length]); this.onchange?.(w); }
  release() { this.film.pause(); this.film.removeAttribute("src"); if (this.owner) this.owner.show.visible = false; this.owner = null; }
  claim(w) {
    this.release(); this.owner = w; const f = this.film, when = () => w.shared ? (performance.now() - w.from) / 1000 : w.t; f.src = w.cur.file; f.onloadedmetadata = () => { if (this.owner !== w) return; const at = when(); if (at > .5) { if (f.duration && at >= f.duration - .3) return this.next(w); f.currentTime = at; } const a = f.videoWidth / f.videoHeight, s = a > w.w / w.h ? [w.w, w.w / a] : [w.h * a, w.h]; w.show.scale.set(s[0], s[1], 1); this.back(w); }; f.onplaying = () => { if (this.owner === w) w.show.visible = true; }; if (!w.paused) this.start();
  }
  start() { const f = this.film; f.muted = false; f.play().catch(() => { f.muted = true; f.play().catch(() => {}); const on = () => { f.muted = false; }; addEventListener("pointerdown", on, { once: true }); addEventListener("keydown", on, { once: true }); }); }
  toggle(w) { w.paused = !w.paused; if (this.owner === w) w.paused ? this.film.pause() : this.start(); return w.paused; }
  back(w) { const { g, W, H, tex } = w.main; g.fillStyle = "#0b0d33"; g.fillRect(0, 0, W, H); g.globalAlpha = .22; drawLogo(g, W * .14, H / 2, H * .34); drawLogo(g, W * .86, H / 2, H * .34); g.globalAlpha = 1; tex.needsUpdate = true; }
  /** me: the visitor; zone: the room they are in. Only screens they can see are drawn, and one film plays at a time. */
  update(dt, me, zone) {
    let near = null, nd = 1e9; for (const w of this.walls) {
      const d = Math.hypot(me.x - w.x, me.z - w.z), seen = w.id === "plaza" ? !zone?.b && d < 75 : zone?.b === w.id; if (!seen) continue;
      if (w.cur.kind === "clip") { if (!w.paused) w.t += dt; if (w.t >= w.cur.secs) { w.hold ? (w.t = 0) : this.next(w); continue; } if (Math.abs(w.t - w.drawn) > (this.low ? .1 : .066)) { w.drawn = w.t; const { g, W, H, tex } = w.main; DRAW[w.cur.draw](g, W, H, w.t, w.cur, this.X); tex.needsUpdate = true; } } else if (d < (w.id === "plaza" ? 42 : 30) && d < nd) { near = w; nd = d; }
    }
    if (near) { if (this.owner !== near) this.claim(near); this.film.volume = this.volume * Math.max(.04, Math.min(.8, near.id === "plaza" ? 1.15 - nd / 36 : 1 - nd / 26)); if (near.shared && !this.film.seeking && this.film.readyState > 2 && performance.now() > (this.check || 0)) { this.check = performance.now() + 3000; const want = (performance.now() - near.from) / 1000; if (Math.abs(want - this.film.currentTime) > 1.2 && want < this.film.duration) this.film.currentTime = want + .2; } if (!near.shared) near.t = this.film.currentTime || near.t; } else if (this.owner) { const w = this.owner; this.release(); w.show.visible = false; }
  }
}
