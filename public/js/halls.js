// The two largest interiors: the assembly hall and the BCEA pavilion.
import * as THREE from "../vendor/three.js";
import * as L from "./layout.mjs";
import { C, mat, sign, plane, poster, symbol, FONT } from "./paint.js";
import { roundel, hanging } from "./palaces.js";
import { Batch, glass, glow, sweptRoof } from "./kit.js";
import { makePerson } from "./avatar.js";
const G = () => ({ gold: mat(C.gold, { roughness: .35, metalness: .45 }), navy: mat(C.navy), white: mat(C.white), jade: mat("#eef3ee", { roughness: .35 }), wood: mat(C.wood), dark: mat("#5a3d28"), ink: mat(C.ink), red: mat(C.red, { roughness: .45 }) });
function sector(r0, r1, a0, a1, h) {   // a curved slab around (0, HALL.cz); angle 0 faces the doors
  const s = new THREE.Shape(), n = 16, lo = Math.min(a0, a1), hi = Math.max(a0, a1);
  for (let i = 0; i <= n; i++) { const a = lo + (hi - lo) * i / n; i ? s.lineTo(r1 * Math.sin(a), -r1 * Math.cos(a)) : s.moveTo(r1 * Math.sin(a), -r1 * Math.cos(a)); }
  for (let i = n; i >= 0; i--) { const a = lo + (hi - lo) * i / n; s.lineTo(r0 * Math.sin(a), -r0 * Math.cos(a)); }
  return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, steps: 1 }).rotateX(-Math.PI / 2);
}

/** The simple hall. Its words, logos and screens also dress the Blender model that takes its place once it has loaded. */
export function buildHall({ b, g, M, R, put, content, ticks }) {
  const N = new Batch(), simple = new THREE.Group(); g.add(simple);
  const { gold, navy, white, jade, wood, dark, ink, red } = G(), F = L.hallFloor, top = L.HALL.top, w2 = b.w / 2, d2 = b.d / 2, cz = L.HALL.cz;
  // ---------- outside: three marble steps, red columns, a double golden roof ----------
  const marble = mat("marble"), slats = mat("slats"); for (const s of [-1, 1]) M.box(marble, 2, top, 35.2, s * 18, 0, -.1); M.box(marble, 38, top, 2, 0, 0, -16); M.box(marble, 38, .3, 2.7, 0, top - .3, 16.2); M.box(marble, 38, top - .3, .3, 0, 0, 17.35);
  for (const y of [.86, 1.73, 2.5]) { for (const s of [-1, 1]) M.box(jade, .2, .14, 35.4, s * 19.05, y, 0); for (const s of [-1, 1]) M.box(jade, 13, .14, .2, s * 12.6, y, 17.55); M.box(jade, 38.2, .14, .2, 0, y, -17.1); }
  { const n = 14; for (let i = 0; i < n; i++) { const h = top * (1 - i / n); M.box(i % 2 ? jade : marble, 12, h, 7 / n + .01, 0, 0, 17.5 + (i + .5) * 7 / n); } for (const s of [-1, 1]) for (let i = 0; i <= 7; i++) { const z = 17.6 + i, y = Math.max(0, top * (1 - (z - 17.5) / 7)); M.box(jade, .22, 1, .22, s * 6.12, y, z); M.ball(jade, .16, s * 6.12, y + 1.08, z); if (i < 7) M.box(jade, .1, .5, 1.08, s * 6.12, y + .05, z + .5, 0, Math.atan(top / 7)); } }
  { const rail = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 1.6); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; M.box(jade, .2, .95, .2, x, top, z); M.ball(jade, .14, x, top + 1.02, z); } M.box(jade, Math.abs(x1 - x0) || .08, .12, Math.abs(z1 - z0) || .08, (x0 + x1) / 2, top + .72, (z0 + z1) / 2); M.box(jade, Math.abs(x1 - x0) || .07, .4, Math.abs(z1 - z0) || .07, (x0 + x1) / 2, top + .12, (z0 + z1) / 2); }; for (const s of [-1, 1]) { rail(s * 6.2, 17.4, s * 18.9, 17.4); rail(s * 18.9, 17.4, s * 18.9, -17); } rail(-18.9, -17, 18.9, -17); }
  for (const x of [-15.6, -11.2, -7.2, -3.6, 3.6, 7.2, 11.2, 15.6]) { M.cyl(red, .42, 7.6, x, top, d2 + 1.5, .4, 18); M.cyl(jade, .7, .35, x, top, d2 + 1.5, .55, 18); M.cyl(gold, .46, .3, x, top + 6.9, d2 + 1.5, .46, 18); }
  M.box(red, 33, .7, .5, 0, top + 7.4, d2 + 1.5); M.box(mat("#2f6f6b"), 33, .5, .4, 0, top + 6.9, d2 + 1.5); for (let i = -20; i <= 20; i++) { M.box(gold, .3, .34, 1.1, i * .8, top + 8.1, d2 + 1.5); }
  const gr = mat("goldroof", { side: THREE.DoubleSide }); R.add(sweptRoof(b.w, b.d, 5, 3.4, 2.2), gr, 0, 10.9, 0); R.box(red, 24, 2.6, 20, 0, 14.2, 0); for (let i = -11; i <= 11; i++) for (const s of [-1, 1]) R.box(gold, .5, 1.3, .1, i, 14.9, s * 10.05); R.add(sweptRoof(24, 20, 6.5, 2.8, 2.2), gr, 0, 16.7, 0);
  R.box(gold, 6.5, .8, .8, 0, 23, 0); for (const s of [-1, 1]) R.add(new THREE.ConeGeometry(.5, 2, 8), gold, s * 3.4, 24.2, 0, 0, 0, -s * .5); R.ball(gold, .7, 0, 24.3, 0); R.box(mat("#ece2cc"), b.w, .2, b.d, 0, 10.7, 0);
  for (const s of [-1, 1]) { M.box(navy, 13.8, 11, .35, s * 10, 0, d2); for (const x of [5.2, 9.4, 13.6]) { M.box(gold, 2.9, 5.6, .12, s * x, top + .9, d2 + .2); M.box(mat("#a9d0d8", { roughness: .15 }), 2.6, 5.3, .16, s * x, top + 1.05, d2 + .2); for (const k of [-.65, 0, .65]) M.box(gold, .08, 5.3, .2, s * x + k, top + 1.05, d2 + .2); for (const y of [2.4, 4]) M.box(gold, 2.6, .08, .2, s * x, top + y, d2 + .2); } }
  M.box(navy, 6.2, 3.6, .35, 0, 7.4, d2); for (const s of [-1, 1]) M.box(slats, 13.6, 5.4, .1, s * 10, 2.2, d2 - .24); put(sign(7.2, 1.9, "云端会议厅", "ASSEMBLY HALL", C.navy), 0, 10.1, d2 + 2.05);
  // ---------- inside ----------
  M.box(mat("#ece4d2", { emissive: "#ead9b8", emissiveIntensity: .14 }), .35, 11, b.d, -w2, 0, 0); M.box(mat("#ece4d2", { emissive: "#ead9b8", emissiveIntensity: .14 }), .35, 11, b.d, w2, 0, 0); M.box(mat("#ece4d2", { emissive: "#ead9b8", emissiveIntensity: .14 }), b.w, 11, .35, 0, 0, -d2);
  for (const s of [-1, 1]) M.box(slats, .16, 5.4, b.d - .5, s * (w2 - .25), .2, 0);
  { const n = 68, p = new THREE.PlaneGeometry(b.w - .3, b.d + .3, n, 60).rotateX(-Math.PI / 2), a = p.attributes.position, u = p.attributes.uv; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, z < L.HALL.dais.z && Math.abs(x) < 7.2 ? .3 : F(x, z)); u.setXY(i, x / 2, z / 2); } p.computeVertexNormals(); M.add(p, mat("hallcarpet")); }
  // dais, backdrop and emblem
  M.box(wood, 14, .66, 6.7, 0, 0, -11.6); M.box(gold, 14, .06, .08, 0, .6, -8.24); M.box(mat("#2d6b62", { roughness: .3 }), 15, 9.6, .3, 0, .3, -d2 + .3); for (const s of [-1, 1]) M.box(gold, .3, 9.8, .5, s * 7.6, .2, -d2 + .4); for (let i = -7; i <= 7; i++) M.box(gold, .04, 9.6, .34, i, .3, -d2 + .32);
  roundel(N, 2.15, 0, 6.9, -d2 + .54);
  const screen = (x, ry, draw) => { const o = put(plane(5.4, 3.1, 130, draw), x, 6.4, ry ? -5 : -d2 + .5, ry); return o; };
  const zhen = (a, t) => (c, W, H) => { c.fillStyle = "#12263f"; c.fillRect(0, 0, W, H); c.fillStyle = C.gold; c.textAlign = "center"; c.font = `700 ${H * .16}px ${FONT}`; c.fillText(a[0], W / 2, H * .3); c.fillStyle = C.cream; a.slice(1).forEach((q, i) => { let k = H * .115; do c.font = `600 ${k--}px ${FONT}`; while (c.measureText(q).width > W * .9); c.fillText(q, W / 2, H * (.52 + i * .17)); }); };
  M.box(ink, 5.8, 3.5, .14, 11.4, 4.65, -d2 + .4); M.box(ink, 5.8, 3.5, .14, -11.4, 4.65, -d2 + .4); screen(-11.4, 0, zhen(["今日议题 Topic", content.topic.zh, content.topic.en])); screen(11.4, 0, zhen(["发言顺序", "Speaking order", "想发言，按 F 挥手", "Press F to wave"]));
  M.box(navy, 1.2, 1.15, .7, 0, .65, -9.3); M.box(wood, 1.4, .1, .9, 0, 1.8, -9.3); for (const s of [-1, 1]) { M.cyl(ink, .015, .36, s * .15, 1.88, -9.3); M.ball(ink, .05, s * .15, 2.26, -9.3); }
  roundel(N, .42, 0, 1.22, -8.92); for (const x of [-8.6, 8.6]) hanging(N, 1.9, 3.6, C.navy, x * 1.0, top + 7, d2 + .62);
  for (const s of [-1, 1]) { M.box(wood, 3.6, .1, .95, s * 4.6, 1.42, -12.6); M.box(navy, 3.5, .8, .8, s * 4.6, .65, -12.6); for (const k of [-.9, .9]) seat(M, s * 4.6 + k, .65, -13.6, 0, "#7c2f2a"); }
  // curved desks, seats, microphones and name plates
  const names = [["北京", "BEIJING"], ["洛杉矶", "LOS ANGELES"], ["华盛顿", "WASHINGTON DC"], ["博洛尼亚", "BOLOGNA"], ["南京", "NANJING"], ["河北", "HEBEI"], ["爱荷华", "IOWA"], ["青年代表", "YOUTH DELEGATE"], ["观察员", "OBSERVER"], ["学生记者", "STUDENT PRESS"]];
  const plates = document.createElement("canvas"); plates.width = 256; plates.height = 640; { const c = plates.getContext("2d"); names.forEach(([z, e], i) => { c.fillStyle = C.cream; c.fillRect(0, i * 64, 256, 64); c.fillStyle = C.navy; c.textAlign = "center"; c.font = `700 30px ${FONT}`; c.fillText(z, 128, i * 64 + 32); c.font = `600 17px ${FONT}`; c.fillText(e, 128, i * 64 + 54); }); }
  const pt = new THREE.CanvasTexture(plates); pt.colorSpace = THREE.SRGBColorSpace; pt.anisotropy = 8; const pm = new THREE.MeshStandardMaterial({ map: pt, roughness: .8 }); let k = 0;
  for (const q of L.HALL.desks) {
    const y = F(0, cz + q.r), slab = (r0, r1, h, dy, m) => M.add(sector(r0, r1, q.a0, q.a1, h), m, 0, y + dy, cz); slab(q.r - .36, q.r + .36, .07, .76, wood); slab(q.r - .34, q.r - .26, .72, .04, navy); slab(q.r - .37, q.r - .33, .05, .7, gold);
    const n = Math.floor(Math.abs(q.a1 - q.a0) * q.r / 1.25); for (let i = 0; i < n; i++) { const a = q.a0 + (q.a1 - q.a0) * (i + .5) / n, S = Math.sin(a), K = Math.cos(a), at = r => [r * S, cz + r * K], [sx, sz] = at(q.r + .95), [mx, mz] = at(q.r - .05), [nx, nz] = at(q.r - .27); seat(M, sx, F(sx, sz), sz, a + Math.PI, "#2f6fa0"); M.cyl(ink, .011, .24, mx, y + .83, mz, .008, 6); M.ball(glow, .022, mx, y + 1.08, mz); M.box(ink, .3, .02, .2, ...[at(q.r + .1)].flatMap(([x, z]) => [x, y + .83, z]), a);
      if (q.r < 18) { const p = new THREE.PlaneGeometry(.62, .155), u = p.attributes.uv, j = k++ % names.length; for (let v = 0; v < 4; v++) u.setY(v, 1 - (j + (1 - u.getY(v))) / names.length); for (const [t, q] of [[Math.PI, -.017], [0, .017]]) N.add(p, pm, nx + S * q, y + .925, nz + K * q, a + t); } }
  }
  // interpreters' booths, chapter banners, ring of light
  for (const s of [-1, 1]) for (const z of [-3, 3.5]) { const x = s * (w2 - .8); M.box(navy, 1.3, 1, 5, x, 6.1, z); M.box(glass, .08, 1.5, 4.8, x - s * .62, 7.1, z); M.box(navy, 1.3, .2, 5.1, x, 8.6, z); const o = put(plane(4.2, .62, 130, (c, W, H) => { c.fillStyle = C.navy; c.fillRect(0, 0, W, H); c.fillStyle = C.gold; c.textAlign = "center"; c.font = `700 ${H * .5}px ${FONT}`; c.fillText(z < 0 ? "同声传译 中文 CHINESE" : "同声传译 英文 ENGLISH", W / 2, H * .68); }), x - s * .67, 6.6, z, -s * Math.PI / 2); o.name = "booth"; }
  for (const s of [-1, 1]) [C.red, C.gold, "#2f7f86", C.purple].forEach((c, i) => { M.box(mat(c), .06, 3.4, 1.1, s * (w2 - .4), 5.4, 7.6 + i * 1.7); M.box(gold, .1, .08, 1.3, s * (w2 - .4), 8.8, 7.6 + i * 1.7); });
  const halo = new THREE.Group(); for (const [r, y] of [[6.2, 0], [9.4, .7], [12.4, 1.4]]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, .09, 8, 90).rotateX(Math.PI / 2), glow), q = new THREE.Mesh(new THREE.TorusGeometry(r, .2, 6, 90).rotateX(Math.PI / 2), gold); o.position.y = y - .16; q.position.y = y; halo.add(o, q); } halo.position.set(0, 8.7, 0); simple.add(halo); N.flush(g); M.flush(simple);
  return { simple };
}
function seat(M, x, y, z, a, colour) { const c = mat(colour), S = Math.sin(a), K = Math.cos(a); M.box(c, .56, .14, .52, x, y + .36, z, a); M.box(c, .56, .62, .1, x - S * .27, y + .46, z - K * .27, a); M.cyl(mat("#5b6166"), .05, .36, x, y, z); }

export function buildPavilion({ b, g, M, R, put, content, ticks, plant }) {
  const { gold, navy, white, jade, wood, dark, ink, red } = G(), w2 = b.w / 2, d2 = b.d / 2, H = b.h, pale = mat("#f3f1ea"), front = mat("#f7f5ef", { emissive: "#ffd9ae", emissiveIntensity: .2 });
  M.box(mat("marble"), b.w, .06, b.d, 0, 0, 0); M.box(jade, b.w + 1.4, .05, b.d + 1.4, 0, 0, 0);
  for (const q of L.walls.filter(q => q.b === b.id)) M.box(q.part === "front" ? front : mat("#eef1ef", { emissive: "#dfe8ea", emissiveIntensity: .16 }), q.w, H, q.d, q.cx, 0, q.cz); M.box(front, L.DOOR, 1.9, .35, 0, 3.1, d2);
  // ---------- outside: a white shell of arches, the bridge of the logo repeated ----------
  for (let i = 0; i <= 12; i++) { const z = -d2 - .6 + i * (b.d + 1.2) / 12, k = 1 + .1 * Math.sin(i / 12 * Math.PI), t = new THREE.TorusGeometry(w2 + .9, .17, 8, 48, Math.PI); t.scale(1, .82 * k, 1); R.add(t, i % 12 ? white : gold, 0, .4, z); }
  { const s = new THREE.CylinderGeometry(w2 + .75, w2 + .75, b.d + 1, 48, 6, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2); s.scale(1, .86, 1); const p = s.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, -p.getY(i)); s.computeVertexNormals(); const o = new THREE.Mesh(s, new THREE.MeshStandardMaterial({ color: "#eaf3f6", roughness: .25, side: THREE.DoubleSide, transparent: true, opacity: .72, depthWrite: true })); o.position.y = .4; o.castShadow = true; g.children[0].add(o); }
  { const t = new THREE.TorusGeometry(w2 - 1, .24, 10, 60, Math.PI); t.scale(1, .5, 1); M.add(t, gold, 0, .4, d2 + .5); for (let i = -7; i <= 7; i++) { const x = i * 1.15, y = Math.sqrt((w2 - 1) ** 2 - x * x) * .5 + .4; if (Math.abs(x) > 1.9) M.cyl(gold, .05, y - 3.9 > 0 && Math.abs(x) < 4.4 ? y : y, x, 0, d2 + .5, .05, 8); } }
  const lit = mat("#ffe3b3", { roughness: .3, emissive: "#ffb75e", emissiveIntensity: .55 }); for (const x of [-7.6, -4.4, 4.4, 7.6]) { M.box(navy, 2.3, 2.7, .1, x, .5, d2 + .17); M.box(lit, 2.1, 2.5, .14, x, .6, d2 + .17); for (const y of [1.42, 2.25]) M.box(navy, 2.1, .06, .18, x, y, d2 + .17); M.box(navy, .06, 2.5, .18, x, .6, d2 + .17); }
  put(sign(5.4, 1.5, "BCEA 馆", "BRIDGE CULTURAL EXCHANGE ACADEMY", C.navy), 0, 4.15, d2 + .72); M.box(navy, 5.6, 1.7, .12, 0, 3.3, d2 + .62);
  // ---------- inside ----------
  { const p = new THREE.PlaneGeometry(3.2, 8).rotateX(-Math.PI / 2); M.add(p, navy, 0, .075, 4.8); M.add(new THREE.RingGeometry(3.7, 3.95, 56).rotateX(-Math.PI / 2), gold, 0, .08, -.1); }
  const wall = (id, e, x, z, ry, c) => put(poster(id, e.zh.title || e.zh, e.en.title || e.en, c, 3, 2.65), x, 2.35, z, ry), X = content.exhibits, B = content.library, q = w2 - .2;
  wall("timeline", X.timeline, -q, 4.8, Math.PI / 2, C.navy); wall("diplomats", B.diplomats, -q, .4, Math.PI / 2, C.red); wall("forums", B.forums, -q, -4, Math.PI / 2, "#24517a");
  wall("plans", X.plans, q, 3.2, -Math.PI / 2, "#c9752f"); wall("summits", B.summits, q, -.6, -Math.PI / 2, "#2f7f86"); wall("alumni", B.alumni, q, -4.4, -Math.PI / 2, C.purple);
  for (const [id, x] of [["about", -7.4], ["chapters", 7.4]]) put(poster(id, X[id].zh.title, X[id].en.title, C.navy), x, 2.35, -d2 + .2);
  // cinema wall: the three films to start with
  M.box(ink, 9, 4, .12, 0, .75, -d2 + .24); put(plane(8.7, 3.7, 130, (c, W, Hh) => {
    c.fillStyle = "#0f2238"; c.fillRect(0, 0, W, Hh); c.textAlign = "left"; c.fillStyle = C.gold; c.font = `700 ${Hh * .12}px ${FONT}`; c.fillText("先看这三个", W * .05, Hh * .17); c.fillStyle = C.cream; c.font = `500 ${Hh * .062}px ${FONT}`; c.fillText("Start with these three", W * .34, Hh * .165);
    B.start.items.forEach((v, i) => { const x = W * (.05 + i * .31), w = W * .28, y = Hh * .26, h = Hh * .4; c.fillStyle = [C.navy, "#2f7f86", C.red][i]; c.fillRect(x, y, w, h); c.fillStyle = C.cream; c.beginPath(); c.arc(x + w / 2, y + h / 2, h * .22, 0, 7); c.fill(); c.fillStyle = "#0f2238"; c.beginPath(); c.moveTo(x + w / 2 - h * .07, y + h * .39); c.lineTo(x + w / 2 + h * .12, y + h / 2); c.lineTo(x + w / 2 - h * .07, y + h * .61); c.fill(); c.fillStyle = C.cream; c.font = `600 ${Hh * .05}px ${FONT}`; c.textAlign = "right"; c.fillText(v.time, x + w - 10, y + h - 12); c.textAlign = "left"; let s = Hh * .064; const wrap = (t, yy, max) => { let line = "", n = 0; for (const p of /[\u4e00-\u9fff]/.test(t) ? [...t] : t.split(/(?<= )/)) { if (c.measureText(line + p).width > w) { if (++n >= max) { c.fillText(line.trim() + "…", x, yy); return; } c.fillText(line, x, yy); yy += s * 1.25; line = p; } else line += p; } c.fillText(line, x, yy); }; c.font = `600 ${s}px ${FONT}`; wrap(v.zh, Hh * .745, 2); s = Hh * .044; c.font = `500 ${s}px ${FONT}`; c.fillStyle = "#c9d6de"; wrap(v.en, Hh * .9, 2); }); }), 0, 2.75, -d2 + .32);
  // furniture
  for (const f of L.FURNITURE.filter(f => f.b === "bcea")) {
    if (f.kind === "bench") { M.box(mat("#d86f4f"), f.w, .16, f.d, f.x, .42, f.z); for (const s of [-1, 1]) M.box(dark, .12, .4, f.d, f.x + s * (f.w / 2 - .3), .05, f.z); }
    if (f.kind === "desk") { M.box(navy, f.w, 1, f.d, f.x, .06, f.z); M.box(gold, f.w + .2, .07, f.d + .2, f.x, 1.06, f.z); put(sign(2, .56, "从这里开始", "START HERE", C.navy, C.navy, C.gold), f.x, .6, f.z + f.d / 2 + .02); }
    if (f.kind === "opens") { const [k, c, zh, en] = [["heart", C.red, "打开心", "OPEN HEART"], ["mind", "#2f7f86", "打开头脑", "OPEN MIND"], ["eye", C.navy, "打开双眼", "OPEN EYES"], ["hand", "#c98a2c", "打开双手", "OPEN HANDS"]][f.i]; M.cyl(white, .5, .85, f.x, .06, f.z, .42, 28); M.cyl(gold, .46, .06, f.x, .91, f.z, .46, 28); const t = new THREE.Group(), disc = new THREE.Mesh(new THREE.CylinderGeometry(.44, .44, .1, 40).rotateX(Math.PI / 2), mat(c, { roughness: .4 })); disc.castShadow = true; t.add(disc); for (const s of [0, 1]) { const o = plane(.8, .8, 220, (d, W) => { d.clearRect(0, 0, W, W); symbol(d, k, W / 2, W / 2, W * .34); }); o.material.alphaTest = .5; o.position.z = s ? -.055 : .055; o.rotation.y = s * Math.PI; t.add(o); } t.position.set(f.x, 1.55, f.z); g.add(t); ticks.push(n => { t.rotation.y = Math.sin(n * .7 + f.i) * .55; t.position.y = 1.55 + Math.sin(n * 1.4 + f.i) * .04; }); put(sign(.86, .3, zh, en, c, C.gold), f.x, .52, f.z + .5); }
  }
  for (const [x, z] of [[-4.9, -8.2], [4.9, -8.2]]) if (Math.abs(z) > 8.1 || z > 0) plant(M, x, z);
  { const o = new THREE.Mesh(new THREE.TorusGeometry(3.6, .07, 8, 70).rotateX(Math.PI / 2), glow); o.position.set(0, 4.3, -.1); g.add(o); }
  const p = makePerson({ shirt: C.navy, hair: 2, hairColor: "#3b2a20", trim: C.gold }), w = L.toWorld(b, 5.6, 4.2); p.group.position.set(w.x, .06, w.z); p.baseYaw = b.rot * Math.PI / 2; p.group.rotation.y = p.baseYaw; p.id = "bcea"; return p;
}
