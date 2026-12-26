// The Hebei Pavilion: three floors to live through, not one room to look at.
// 1 everyday life · 2 how decisions are made · 3 the view across to Iowa. Texts are in content.json, positions in layout.mjs.
import * as THREE from "../vendor/three.js";
import { voteBoard, voteMats } from "./vote.js";
import * as L from "./layout.mjs";
import { C, mat, sign, plane, poster, FONT, SERIF } from "./paint.js";
import { Batch, sweptRoof, archBridge, glow } from "./kit.js";
import { hanging, PANE, arched } from "./palaces.js";
const Y2 = L.LEVELS.hebei[0].y, Y3 = L.LEVELS.hebei[1].y;
const gold = () => mat(C.gold, { roughness: .35, metalness: .45 }), red = () => mat("#a8281f", { roughness: .5 }), dark = () => mat("#5b4334"), wood = () => mat(C.wood), pale = () => mat("#ece5d6"), teal = () => mat("#2f6f6b"), cream = () => mat("#f0e3ca", { emissive: "#f0e3ca", emissiveIntensity: .22 });

/** The eight-fold window flower. cuts: [angle 0 to 1, distance 0 to 1, shape]. */
export function drawFlower(g, S, cuts, guide) {
  g.clearRect(0, 0, S, S); const R = S * .47; g.save(); g.translate(S / 2, S / 2); g.fillStyle = "#c3202c"; g.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2, r = R * (.95 + .05 * Math.cos(a * 16)); g[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); } g.fill();
  g.globalCompositeOperation = "destination-out";
  for (let k = 0; k < 8; k++) for (const m of [1, -1]) { g.save(); g.rotate(k * Math.PI / 4); g.scale(m, 1); for (const [a, d, s] of cuts) { g.save(); g.rotate(a * Math.PI / 8); g.translate(0, -d * R); const u = R * .085; g.beginPath(); if (s === 0) { g.ellipse(0, 0, u * .55, u * 1.35, 0, 0, 7); } else if (s === 1) { g.arc(0, 0, u * .72, 0, 7); } else if (s === 2) { g.moveTo(0, -u * 1.2); g.lineTo(u * .85, u * .7); g.lineTo(-u * .85, u * .7); } else { g.arc(0, 0, u * 1.25, .3, Math.PI - .3); g.arc(0, -u * .75, u * 1.25, Math.PI - .75, .75, true); } g.fill(); g.restore(); } g.restore(); }
  g.globalCompositeOperation = "source-over"; if (guide) { g.strokeStyle = "#ffffff88"; g.setLineDash([6, 7]); g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R); g.moveTo(0, 0); g.lineTo(Math.sin(Math.PI / 8) * R, -Math.cos(Math.PI / 8) * R); g.stroke(); } g.restore();
}
export const FIRST_FLOWER = [[.5, .82, 2], [0, .66, 1], [.9, .6, 0], [.45, .5, 3], [0, .36, 0], [.95, .3, 1], [0, .13, 1], [0, .87, 0]];

export function buildHebei({ b, g, roof, M, content, ticks, lantern, plant }) {
  const F2 = new THREE.Group(), F3 = new THREE.Group(), top = new THREE.Group(), U = new Batch(), V = new Batch(), W = new Batch(), T = Y2, H = Y3; roof.add(F2, F3); F3.add(top);
  const on = (parent, o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; parent.add(o); return o; };
  const X = content.exhibits, pic = (parent, id, x, y, z, ry, w = 2.6) => { const e = X["hebei-" + id]; return on(parent, poster("hebei-" + id, e.zh.title, e.en.title, C.red, w, w * .88), x, y, z, ry); };
  const G = gold(), R = red(), D = dark(), P = pale(), brick = mat("brick"), tile = mat("roof", { side: THREE.DoubleSide }), wall = cream();

  // ================= floor 1: everyday life =================
  { const x = -5.8, z = -5.2, bun = mat("#d9a55c", { roughness: .8 }), meat = mat("#8a4436"), bowl = mat("#f4f1e8", { roughness: .3 }), blue = mat("#2f5f9a");
    M.box(mat("#a9683c"), 2.6, .1, 1.5, x, .7, z); for (const a of [-1, 1]) for (const c of [-1, 1]) M.box(D, .12, .64, .12, x + a * 1.1, .06, z + c * .58); M.box(mat("#e8dcc0"), 2.2, .015, 1.1, x, .8, z);
    for (const [q, w] of [[-.75, .45], [.75, .45], [-.75, -.45], [.75, -.45]]) { M.cyl(bowl, .13, .14, x + q, .81, z + w, .2, 18); M.cyl(mat("#efc96a"), .18, .02, x + q, .94, z + w, .18, 18); M.cyl(blue, .195, .02, x + q, .9, z + w, .2, 18); M.box(D, .02, .02, .42, x + q + .27, .82, z + w); M.box(D, .02, .02, .42, x + q + .32, .82, z + w, .06); }
    M.cyl(bowl, .42, .05, x, .81, z, .5, 26); for (let i = 0; i < 6; i++) { const a = i * 1.05, r = i ? .27 : 0, y = .86 + (i === 5 ? .1 : 0), px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; M.cyl(bun, .17, .05, px, y, pz, .17, 18); M.cyl(meat, .165, .035, px, y + .05, pz, .165, 14); M.cyl(bun, .165, .05, px, y + .085, pz, .15, 18); }
    for (const [q, w] of [[-.75, 1.15], [.75, 1.15], [-.75, -1.15], [.75, -1.15]]) { M.box(mat("#c98d54"), .46, .07, .42, x + q, .44, z + w); for (const a of [-1, 1]) for (const c of [-1, 1]) M.box(D, .06, .4, .06, x + q + a * .18, .05, z + w + c * .16); }
    // the stove with its iron wok, and steam
    const sx = -9.7; M.box(mat("#b9b0a2"), 1.6, .95, 3.4, sx, .06, z); M.box(P, 1.7, .08, 3.5, sx, 1, z); M.add(new THREE.SphereGeometry(.62, 24, 8, 0, 7, 0, Math.PI / 2).scale(1, .3, 1).rotateX(Math.PI), mat("#3a3a3c", { metalness: .5, roughness: .4, side: THREE.DoubleSide }), sx, 1.18, z + .7); M.cyl(mat("#efc96a"), .5, .02, sx, 1.1, z + .7, .5, 22); M.box(mat(C.ink), .05, .42, .55, sx + .81, .2, z + .7); M.box(glow, .06, .2, .36, sx + .81, .26, z + .7);
    for (let i = 0; i < 3; i++) M.cyl(mat("#d8b577"), .42, .16, sx, 1.08 + i * .17, z - .75, .42, 24); M.add(new THREE.SphereGeometry(.42, 20, 8, 0, 7, 0, Math.PI / 2).scale(1, .35, 1), mat("#c9a262"), sx, 1.59, z - .75);
    const near = new THREE.Vector3(), puffs = [0, 1, 2, 3].map(i => { const o = new THREE.Mesh(new THREE.SphereGeometry(.13, 18, 14), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false })); o.onBeforeRender = (r, q, cam) => { near.setFromMatrixPosition(o.matrixWorld); o.material.opacity = o.k * Math.max(0, Math.min(1, near.distanceTo(cam.position) / 1.6 - 1)); }; g.add(o); return o; }); ticks.push(t => puffs.forEach((o, i) => { const k = (t * .35 + i / 4) % 1; o.position.set(sx + Math.sin(t + i * 2) * .12, 1.25 + k * 1.3, z + .7); o.scale.setScalar(.6 + k * 1.1); o.k = .32 * Math.sin(k * Math.PI); }));
    // window, chillies and corn on the wall
    arched(M, 2.2, 2, -6.2, 1.55, -8.78, R, mat("#ffe3b3", { emissive: "#ffb75e", emissiveIntensity: .5 })); for (const [wx, c] of [[-8.3, "#c3202c"], [-3.9, "#e8b53d"], [-8.7, "#e8b53d"], [-3.5, "#c3202c"]]) { M.cyl(D, .02, 1.7, wx, 2, -8.66, .02, 6); for (let i = 0; i < 22; i++) M.add(new THREE.CapsuleGeometry(c === "#c3202c" ? .035 : .055, .15, 3, 7), mat(c), wx + Math.sin(i * 2.4) * .1, 2.05 + i * .073, -8.6 + Math.cos(i * 2.4) * .07, i, 0, Math.sin(i * 2.4) * .9); }
    pic(g, "breakfast", -10.78, 2.9, -5.2, Math.PI / 2, 2.4);
  }
  // paper-cut screen
  { const x = 5.6, z = -4.7; for (const s of [-1, 0, 1]) { const a = s * .32, cx = x + s * 1.12, cz = z + Math.abs(s) * .16; M.box(R, 1.12, .12, .1, cx, .25, cz, -a); M.box(R, 1.12, .12, .1, cx, 2.42, cz, -a); for (const q of [-1, 1]) M.box(R, .09, 2.5, .1, cx + q * .53 * Math.cos(a), .06, cz + q * .53 * Math.sin(a), -a); M.box(mat("#fff6e2", { emissive: "#ffe9c4", emissiveIntensity: .35 }), 1, 2.05, .03, cx, .37, cz, -a); }
    const paper = mat("#c3202c"); for (const s of [-1, 1]) for (const y of [.95, 1.85]) { const c = document.createElement("canvas"); c.width = c.height = 256; drawFlower(c.getContext("2d"), 256, y > 1 ? [[.5, .7, 0], [0, .5, 3], [.9, .4, 1], [0, .2, 2], [0, .85, 1]] : [[.3, .78, 3], [.95, .62, 2], [0, .45, 1], [.7, .3, 0]]); const o = plane(.8, .8, 100, () => {}); o.material.map = new THREE.CanvasTexture(c); o.material.map.colorSpace = THREE.SRGBColorSpace; o.material.alphaTest = .5; on(g, o, x + s * 1.12, y, z + .2, -s * .32); }
    const c = document.createElement("canvas"); c.width = c.height = 512; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const mine = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.04), new THREE.MeshBasicMaterial({ map, alphaTest: .5, toneMapped: false })); on(g, mine, x, 1.5, z + .06); on(g, sign(1, .3, "蔚县剪纸", "YUXIAN PAPER-CUT", C.red), x, .72, z + .07);
    b.flower = cuts => { drawFlower(c.getContext("2d"), 512, cuts); map.needsUpdate = true; }; b.flower(FIRST_FLOWER); void paper;
    M.box(wood(), 1.7, .07, .6, x + 3.1, .82, z + .3); for (const s of [-1, 1]) M.box(D, .07, .76, .5, x + 3.1 + s * .75, .06, z + .3); for (let i = 0; i < 4; i++) M.box(mat(["#c3202c", "#e8b53d", "#2f7f86", "#c3202c"][i]), .34, .012, .3, x + 2.55 + i * .36, .9, z + .3, i * .5);
  }
  // the market stall
  { const x = 9.7, z = -1; M.box(wood(), 1.5, .1, 4.2, x, .9, z); M.box(mat("#b5532f"), 1.4, .84, 4.1, x, .06, z); for (const a of [-1, 1]) for (const c of [-1, 1]) M.cyl(D, .05, 2.75, x + a * .7, .06, z + c * 2, .05, 8); for (let i = 0; i < 9; i++) M.box(mat(i % 2 ? "#f6f2ea" : "#c3202c"), 1.9, .05, .47, x - .1, 2.72, z - 1.88 + i * .47, 0, 0, .16);
    const pastry = mat("#f3d48f", { roughness: .7 }), leaf = mat("#4f8a4a"); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .07 * Math.sqrt(i); for (let k = 0; k < 5; k++) M.add(new THREE.SphereGeometry(.13, 8, 5).scale(1, .16, .55), pastry, x - .2 + Math.sin(a) * r * 2 + Math.sin(k * 1.26) * .08, 1.02 + (i % 4) * .07, z + 1.25 + Math.cos(a) * r * 2 + Math.cos(k * 1.26) * .08, k * 1.26, 0, .35); }
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .11 * Math.sqrt(i), y = 1 + (i % 3) * .1; M.cyl(leaf, .2, .045, x - .2 + Math.sin(a) * r * 2.1, y, z - .9 + Math.cos(a) * r * 2.1, .21, 9); M.cyl(mat("#e9e4cf"), .17, .02, x - .2 + Math.sin(a) * r * 2.1, y + .045, z - .9 + Math.cos(a) * r * 2.1, .17, 9); } for (let i = 0; i < 12; i++) M.ball(mat("#dfe08a"), .1, x - .35 + (i % 3) * .2, 1.06 + (i > 8 ? .14 : 0), z + .02 + (i / 3 | 0) % 3 * .2);
    on(g, sign(3.4, .62, "赶集", "MARKET DAY", C.red, C.gold), x - .98, 2.42, z, -Math.PI / 2); pic(g, "fair", 10.78, 3.95, z, -Math.PI / 2, 1.7);
  }
  // the war drums
  { const skin = mat("#f3e3c3"), barrel = mat("#b3202a", { roughness: .4 }), drum = (r, h, x, y, z) => { const o = new THREE.Group(), q = new Batch(); q.add(new THREE.CylinderGeometry(r, r, h, 32), barrel, 0, 0, 0); q.add(new THREE.CylinderGeometry(r * 1.08, r * 1.08, h * .5, 32), barrel); for (const s of [-1, 1]) { q.add(new THREE.CylinderGeometry(r * .97, r * .97, .03, 32), skin, 0, s * h / 2, 0); q.add(new THREE.TorusGeometry(r, .035, 6, 36).rotateX(Math.PI / 2), G, 0, s * h / 2, 0); } for (let i = 0; i < 16; i++) q.ball(G, .03, Math.sin(i * .3927) * r * 1.01, h * .4, Math.cos(i * .3927) * r * 1.01); q.flush(o); o.rotation.x = -.35; o.position.set(x, y, z); g.add(o); return o; };
    const ds = [drum(.62, .75, -4.6, 1.02, 6.8), drum(.36, .5, -5.75, .92, 6.7), drum(.36, .5, -3.45, .92, 6.7)]; for (const [x, r] of [[-4.6, .5], [-5.75, .28], [-3.45, .28]]) for (const s of [-1, 1]) { M.box(D, .08, .8, .08, x + s * r, .06, 6.8, 0, 0, s * .16); M.box(D, .08, .8, .08, x + s * r, .06, 7.15, 0, 0, s * .16); }
    b.beat = i => { const o = ds[i]; o.hit = 1; }; ticks.push(() => ds.forEach(o => { o.hit = (o.hit || 0) * .82; o.scale.setScalar(1 + o.hit * .13); })); on(g, sign(2.6, .5, "常山战鼓", "CHANGSHAN WAR DRUMS", C.red, C.gold), -4.6, 2.35, 8.72, Math.PI);
  }
  pic(g, "crop", 1, 2.9, -6.5, 0, 2);
  // the stairs
  const flight = (B, s, dy) => { const n = 22, len = s.axis === "x" ? s.x1 - s.x0 : s.z1 - s.z0, step = len / n, rise = (s.y1 - s.y0) / n; for (let i = 0; i < n; i++) { const c = (s.axis === "x" ? s.x1 : s.z1) - (i + .5) * step, y = s.y0 + (i + 1) * rise; if (s.axis === "x") { B.box(wood(), step + .04, .09, s.z1 - s.z0, c, y - .09 + dy, (s.z0 + s.z1) / 2); B.box(R, .04, rise, s.z1 - s.z0, c + step / 2, y - rise + dy, (s.z0 + s.z1) / 2); } else { B.box(wood(), s.x1 - s.x0, .09, step + .04, (s.x0 + s.x1) / 2, y - .09 + dy, c); B.box(R, s.x1 - s.x0, rise, .04, (s.x0 + s.x1) / 2, y - rise + dy, c + step / 2); } if (i % 3 === 0) for (const e of s.axis === "x" ? [s.z1 + .02] : [s.x1 + .04]) { if (s.axis === "x") B.box(R, .09, 1, .09, c, y + dy, e); else B.box(R, .09, 1, .09, e, y + dy, c); } } const a = Math.atan2(s.y1 - s.y0, len), l = Math.hypot(len, s.y1 - s.y0); if (s.axis === "x") B.add(new THREE.BoxGeometry(l, .1, .12), G, (s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2 + 1.12, s.z1 + .02, 0, 0, -a); else B.add(new THREE.BoxGeometry(.12, .1, l), G, s.x1 + .04, (s.y0 + s.y1) / 2 + 1.12, (s.z0 + s.z1) / 2, 0, a); };
  flight(M, L.STAIRS[0], 0); { const s = new THREE.Shape(); s.moveTo(8, 0); s.lineTo(-1, 0); s.lineTo(-1, 5.2); const o = new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }); M.add(o, wall, 0, .06, -6.74); }
  on(g, sign(2.5, .72, "上二层", "UP TO FLOOR 2 ←", C.navy, C.gold), 9.5, 2.5, -8.6); M.cyl(R, .07, 3, 8.35, .06, -6.6, .07, 8);

  // ================= floor 2: how decisions are made =================
  // the top of the pass wall
  for (const [w, d, x, z] of [[10.8, 20.4, -6.7, .2], [4, 20.4, 10, .2], [9.3, 1, 3.4, -9.4], [9.3, 16.9, 3.4, 1.95]]) U.box(P, w, .12, d, x, T - .12, z); U.box(mat("floor"), 17, .03, 12, 0, T, 0);
  for (const [w, d, x, z] of [[24.2, .5, 0, 10.15], [24.2, .5, 0, -9.75], [.5, 20, -11.85, .2], [.5, 20, 11.85, .2]]) U.box(brick, w, .45, d, x, T - .1, z);
  for (let i = 0; i < 17; i++) for (const z of [10.15, -9.75]) U.box(brick, .95, .75, .5, -11.6 + i * 1.45, T + .35, z); for (let i = 1; i < 13; i++) for (const s of [-1, 1]) U.box(brick, .5, .75, .95, s * 11.85, T + .35, -9.2 + i * 1.45);
  U.box(R, 9.1, .08, .08, 3.5, T + .95, -6.55); U.box(R, .08, .08, 2.2, 8.1, T + .95, -7.75); for (let i = 0; i <= 9; i++) U.box(R, .08, .95, .08, -1 + i, T, -6.55);
  // walls of the hall: red outside, plaster inside, lattice windows
  const part = (cx, cz, w, d) => { const out = w > d ? [0, Math.sign(cz)] : [Math.sign(cx), 0]; U.box(R, w, 3.2, d, cx, T, cz); U.box(wall, w > d ? w - .02 : .04, 3.2, w > d ? .04 : d - .3, cx - out[0] * (w / 2 + .01), T, cz - out[1] * (d / 2 + .01)); };
  part(-8.5, 0, .3, 12); part(8.5, 0, .3, 12); for (const s of [-1, 1]) part(s * 5.05, 6, 6.9, .3); part(-6.9, -6, 3.2, .3); part(2.95, -6, 11.1, .3);
  const lattice = (x, z, along, side) => { const w = along ? 1.5 : .08, d = along ? .08 : 1.5, ox = along ? 0 : side * .19, oz = along ? side * .19 : 0; U.box(G, w, 1.8, d, x + ox, T + .9, z + oz); U.box(PANE(), along ? 1.34 : .12, 1.64, along ? .12 : 1.34, x + ox, T + .98, z + oz); for (const k of [-.33, 0, .33]) { U.box(R, along ? .05 : .16, 1.64, along ? .16 : .05, x + ox + (along ? k : 0), T + .98, z + oz + (along ? 0 : k)); U.box(R, along ? 1.34 : .16, .05, along ? .16 : 1.34, x + ox, T + 1.8 + k * 1.5, z + oz); } };
  for (const s of [-1, 1]) { for (const x of [3, 5.1, 7.2]) lattice(s * x, 6, true, 1); for (const z of [-4.2, -1.4, 1.4, 4.2]) lattice(s * 8.5, z, false, s); } for (const x of [-7, 0, 2.2, 4.4, 6.6]) lattice(x, -6, true, -1);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) U.cyl(R, .2, 3.35, -9.1 + i * 2.6, T, s * 6.9, .19, 12); for (const z of [-4.2, -1.4, 1.4, 4.2]) for (const s of [-1, 1]) U.cyl(R, .2, 3.35, s * 9.1, T, z, .19, 12);
  // the board, the mats and the podium
  { const v = voteBoard(6.2, 2.52); on(F2, v.mesh, 2, T + 1.86, -5.72); b.board = v.draw; U.box(mat("#6b4632"), 6.5, 2.82, .08, 2, T + .45, -5.79); voteMats(U, F2, L.VOTE, T);
    U.box(wood(), 3.4, .1, .5, 3, T + .42, 3.7); for (const s of [-1, 1]) U.box(D, .1, .42, .42, 3 + s * 1.4, T, 3.7);
  }
  pic(F2, "who", 8.28, T + 1.75, -4, -Math.PI / 2, 2.5); pic(F2, "compare", 8.28, T + 1.75, 1.4, -Math.PI / 2, 3);
  { U.box(mat("#8a5a34"), 2.8, 1.7, .1, 5.2, T + .9, 5.74); U.box(mat("#d9b98a"), 2.6, 1.5, .12, 5.2, T + 1, 5.74); U.box(tile, 3.1, .1, .5, 5.2, T + 2.66, 5.66, 0, .3); on(F2, sign(1.6, .34, "村务公开栏", "NOTICE BOARD", C.red), 5.2, T + 2.3, 5.66, Math.PI); const r = L.rng(4); for (let i = 0; i < 6; i++) U.box(mat(["#fffaf0", "#fbe3e0", "#fffaf0"][i % 3]), .5, .62, .02, 4.35 + (i % 3) * .82, T + 1.1 + (i / 3 | 0) * .05 * r(), 5.665 - (i / 3 | 0) * .012, 0, 0, (r() - .5) * .16); for (let i = 0; i < 3; i++) for (let k = 0; k < 5; k++) U.box(mat("#8d8f94"), .34 - k % 3 * .05, .025, .01, 4.35 + i * .82, T + 1.22 + k * .09, 5.64); }
  // the loudspeaker every village knows
  { U.cyl(mat("#8e989b"), .06, 3.4, 9.9, T, 8.6, .05, 8); for (const s of [-1, 1]) U.add(new THREE.CylinderGeometry(.08, .34, .6, 18, 1, true).rotateZ(s * 1.35), mat("#b9c0c2", { side: THREE.DoubleSide, metalness: .4, roughness: .4 }), 9.9 + s * .32, T + 3.25, 8.6); }
  on(F2, sign(2.3, .66, "上三层", "UP TO FLOOR 3", C.navy, C.gold), -7.4, T + 2.3, 5.72, Math.PI); flight(U, L.STAIRS[1], 0);
  { const s = new THREE.Shape(); s.moveTo(-4.4, 0); s.lineTo(3, 0); s.lineTo(3, 4.2); U.add(new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }).rotateY(Math.PI / 2), wall, -6.44, T, 0); }
  for (const x of [-4.4, 7.4]) lantern(U, x, T + 2.6, -5, 1.1);

  // ================= floor 3: looking across =================
  // eaves between the storeys, then an open floor with a railing
  { const w = 18.6, d = 13.8, o = 2.3, q = []; const at = (x, z) => { const e = Math.min(w / 2 + o - Math.abs(x), d / 2 + o - Math.abs(z)), c = Math.max(0, 1 - (w / 2 + o - Math.abs(x)) / 4) * Math.max(0, 1 - (d / 2 + o - Math.abs(z)) / 4); return [x, 1.05 * Math.pow(Math.max(0, Math.min(1, e / o)), 1.4) + c * c * 1.1, z]; }; const uv = [], N = 12, face = (f, n, len) => { for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const p = (a, k) => { const s = -1 + 2 * a / n, t = k / 5, x = s * (len + o * (1 - t)), y = o * (1 - t); return f(x, y); }, A = p(i, j), B2 = p(i + 1, j), C2 = p(i, j + 1), E = p(i + 1, j + 1); for (const v of [A, B2, E, A, E, C2]) { q.push(...v); uv.push(len > 8 ? v[0] / 1.6 : v[2] / 1.6, len > 8 ? v[2] / 1.6 : v[0] / 1.6); } } };
    face((s, y) => at(s, d / 2 + y), N * 2, w / 2); face((s, y) => at(-s, -d / 2 - y), N * 2, w / 2); face((s, y) => at(w / 2 + y, -s), N * 2, d / 2); face((s, y) => at(-w / 2 - y, s), N * 2, d / 2); const m = new THREE.BufferGeometry(); m.setAttribute("position", new THREE.Float32BufferAttribute(q, 3)); m.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); m.computeVertexNormals(); V.add(m, tile, 0, H - 1.25, 0); }
  V.box(teal(), 18.4, .36, 13.6, 0, H - 1.5, 0); V.box(G, 18.5, .06, 13.7, 0, H - 1.52, 0);
  for (const [w, dd, x, z] of [[14.9, 12, 1.05, 0], [2.1, 3, -7.45, -4.5], [2.1, 1.6, -7.45, 5.2], [.2, 7.4, -8.4, .7]]) { V.box(D, w, .2, dd, x, H - .26, z); V.box(mat("floor"), w, .06, dd, x, H - .06, z); }
  const rail = (x, z, len, along) => { for (const y of [.5, 1]) V.box(R, along ? len : .09, .08, along ? .09 : len, x, H + y, z); const n = Math.round(len / .5); for (let i = 0; i <= n; i++) V.box(R, .06, i % 4 ? .5 : 1.12, .06, x + (along ? -len / 2 + i * len / n : 0), H, z + (along ? 0 : -len / 2 + i * len / n)); };
  rail(0, 5.9, 16.8, true); rail(0, -5.9, 16.8, true); rail(8.4, 0, 11.8, false); rail(-8.4, 0, 11.8, false); rail(-6.4, .7, 7.4, false); rail(-7.4, 4.5, 1.9, true);
  for (const x of [-8, -4, 4, 8]) for (const z of [-5.5, 5.5]) { V.cyl(R, .2, 3.5, x, H, z, .19, 14); V.cyl(P, .3, .16, x, H, z, .25, 14); } for (const s of [-1, 1]) for (const z of [-1.9, 1.9]) V.cyl(R, .2, 3.5, s * 8, H, z, .19, 14);
  for (const [k, x, z] of [["sister", -1.4, -4.7], ["1985", 2.4, -4.7], ["students", 6.2, -4.7], ["voice", 6.4, 4.6]]) { V.box(P, 1.3, .84, .8, x, H, z); V.box(R, 1.4, .07, .9, x, H + .84, z); const back = z > 0 ? Math.PI : 0, o = pic(F3, k, x, H + 1.75, z - (z > 0 ? -.3 : .3), back, 1.65); void o; V.box(D, .08, 1.7, .08, x, H + .8, z - (z > 0 ? -.36 : .36)); }
  for (const [s, m] of [[-1, R], [1, mat(C.navy)]]) V.add(new THREE.TorusGeometry(.16, .045, 10, 26), m, -1.4 + s * .1, H + 1.08, -4.5, s * .5); { const tree = mat("#e8c14a"); V.cyl(D, .03, .35, 6.2, H + .9, -4.45, .02, 6); for (let i = 0; i < 7; i++) V.ball(tree, .085, 6.2 + Math.sin(i * 2.4) * .13, H + 1.25 + (i % 3) * .07, -4.45 + Math.cos(i * 2.4) * .1); V.box(mat("#6b4632"), .5, .3, .2, 2.4, H + .91, -4.5); V.box(G, .1, .06, .22, 2.4, H + 1.08, -4.5); }
  { const m = archBridge(.09, false); on(F3, m, -4.6, H + 1.1, 5.55, Math.PI / 2); V.box(R, 1.6, .06, .6, -4.6, H + 1.04, 5.6); }
  { V.cyl(wood(), .65, .08, 2, H + .6, 0, .65, 24); V.cyl(D, .1, .6, 2, H, 0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; V.cyl(R, .27, .42, 2 + Math.sin(a) * 1.25, H, Math.cos(a) * 1.25, .3); } V.ball(mat("#8a4b35"), .13, 2, H + .78, 0); for (const q of [-1, 1]) V.cyl(mat("#f4f1e8"), .05, .07, 2 + q * .3, H + .68, .15, .06); }
  { const brass = mat("#d9a63c", { metalness: .75, roughness: .25 }); for (let i = 0; i < 3; i++) { const a = i * 2.094; V.add(new THREE.CylinderGeometry(.03, .04, 1.2, 7), D, 1.6 + Math.sin(a) * .2, H + .58, 5.2 + Math.cos(a) * .2, a, .32); } V.add(new THREE.CylinderGeometry(.09, .13, 1, 18).rotateX(Math.PI / 2), brass, 1.6, H + 1.3, 5.3, 0, -.04); V.add(new THREE.CylinderGeometry(.06, .06, .3, 14).rotateX(Math.PI / 2), mat(C.ink), 1.6, H + 1.27, 4.72, 0, -.04); }
  // the last roof
  W.box(teal(), 17.2, .4, 12.2, 0, H + 3.5, 0); W.box(G, 17.3, .07, 12.3, 0, H + 3.47, 0); W.add(sweptRoof(16.6, 11.6, 5, 2, 1.5), tile, 0, H + 3.85, 0); W.box(mat("#3a4d50"), 6.4, .6, .55, 0, H + 8.6, 0); for (const s of [-1, 1]) W.add(new THREE.ConeGeometry(.34, 1.4, 8), mat("#3a4d50"), s * 3.2, H + 9.5, 0, 0, 0, -s * .5);
  V.box(G, 4.7, 1.3, .1, 0, H - 1.62, 9.12, 0, -.14); const name = sign(4.5, 1.14, "燕赵大地", "HEBEI, CHINA", C.navy, C.gold); on(F3, name, 0, H - .97, 9.2); name.rotation.x = -.14; for (const x of [-6, 6]) lantern(W, x, H + 2.7, 5.5, 1.1);
  void hanging; void plant; U.flush(F2); V.flush(F3); W.flush(top);
  /** What to hide so that a visitor inside is not looking at a ceiling. */
  const beams = new THREE.Group(), N = new Batch(); g.add(beams); for (let i = 1; i < 6; i++) { const z = -b.d / 2 + i * b.d / 6; N.box(teal(), b.w - .4, .42, .34, 0, b.h - .42, z); N.box(G, b.w - .4, .05, .4, 0, b.h - .45, z); } N.flush(beams);
  return (inside, eye) => { beams.visible = inside === 0 && eye < 3.9; roof.visible = inside !== 0; F3.visible = inside !== 1; };
}
