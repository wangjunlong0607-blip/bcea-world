// The bridge between the city and the far shore: the model from Blender (tools/bridge), and on top of it the planks that visitors have laid, with their names.
import * as THREE from "../vendor/three.js";
import { GLTFLoader } from "../vendor/three.js";
import * as L from "./layout.mjs";
import { mat, lettered, FONT, SERIF } from "./paint.js";
import { model, picture } from "./hall.js";
import { Batch, glow } from "./kit.js";
const UV = 32, LIGHT = 4, S = L.SPAN, TEN = 10;
const fit = (g, t, wide, px, font, weight = 700) => { do g.font = `${weight} ${px--}px ${font}`; while (px > 8 && g.measureText(t).width > wide); };
export async function loadBridge({ low }) {
  const [data, light, ao] = await Promise.all([model("models/bridge.json"), picture("models/bridge-light.webp", true), picture("models/bridge-ao.webp")]), gltf = await new GLTFLoader().parseAsync(data, "");
  const root = new THREE.Group(), lamps = [], made = new Map();
  const material = (m, kind) => {
    const n = m.name, key = n + kind; if (made.has(key)) return made.get(key); const map = m.map; if (map) { map.repeat.set(UV, UV); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = low ? 4 : 8; } let q;
    if (n === "glow" || n === "sky") q = glow;
    else if (n.startsWith("i_")) { q = new THREE.MeshBasicMaterial({ color: m.color, map, lightMap: light, lightMapIntensity: LIGHT * Math.PI }); lamps.push([q, "lightMapIntensity", LIGHT * Math.PI, LIGHT * Math.PI * .75]); }
    else { q = new THREE.MeshStandardMaterial({ color: m.color, map, roughness: m.roughness, metalness: m.metalness }); if (kind === "ext") { q.aoMap = ao; q.aoMapIntensity = .9; } const own = /lantern|lampglass2/.test(n); q.emissive.copy(own ? new THREE.Color(n === "lantern" ? "#ff4a26" : "#ffcf7a") : q.color); q.emissiveMap = map; q.emissiveIntensity = own ? .25 : 0; lamps.push([q, "emissiveIntensity", own ? .25 : 0, own ? 1.7 : .14]); }
    q.name = n; made.set(key, q); return q;
  };
  gltf.scene.updateMatrixWorld(true); const kinds = new Map(); gltf.scene.traverse(o => { if (!o.isMesh) return; const k = o.geometry.uuid + o.material.name; if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(o); });
  for (const list of kinds.values()) {
    const o = list[0], names = [o.name, o.parent?.name || ""], kind = names.some(q => /^int/.test(q)) ? "int" : names.some(q => /^ext/.test(q)) ? "ext" : "many", m = material(o.material, kind); let q;
    if (list.length === 1) { q = new THREE.Mesh(o.geometry, m); q.matrixAutoUpdate = false; q.matrix.copy(o.matrixWorld); } else { q = new THREE.InstancedMesh(o.geometry, m, list.length); list.forEach((e, i) => q.setMatrixAt(i, e.matrixWorld)); q.computeBoundingSphere(); }
    q.castShadow = m.isMeshStandardMaterial && !/lampglass|gravel/.test(o.material.name); q.receiveShadow = m.isMeshStandardMaterial; root.add(q);
  }
  // ---------- the planks ----------
  const wood = mat("boards"), geo = new THREE.BoxGeometry(S.step - .035, .075, 3.42), slats = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: .85 }), S.n), d = new THREE.Object3D(), tone = ["#c08a55", "#b27c49", "#c99762", "#a9743f", "#bd8a5c"].map(c => new THREE.Color(c)), r = L.rng(605), turn = Array.from({ length: S.n }, () => [(r() - .5) * .012, (r() - .5) * .05]);
  slats.castShadow = slats.receiveShadow = true; slats.count = 0; slats.frustumCulled = false; root.add(slats);
  const lean = x => Math.atan2(L.spanHeight(x + .2) - L.spanHeight(x - .2), .4), spot = i => S.x1 + (i + .5) * S.step, placeAt = (i, up = 0, spin = 0) => { const x = spot(i); d.position.set(x, L.spanHeight(x) - .045 + up, S.z + turn[i][1]); d.rotation.set(spin, turn[i][0], lean(x)); d.updateMatrix(); slats.setMatrixAt(i, d.matrix); };
  // the words on them: one picture for ten planks, painted when somebody comes near and thrown away when they leave
  let list = [], fall = null; const tens = Array.from({ length: S.n / TEN }, () => null), W = low ? 1024 : 2048, H = Math.round(W * (S.step - .06) / 3.3);
  function words(k) {
    const c = document.createElement("canvas"); c.width = W; c.height = H * TEN; const g = c.getContext("2d"); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#3a200f"; g.shadowColor = "#e9c08c"; g.shadowOffsetY = W / 900; g.lineCap = "round";
    for (let i = 0; i < TEN; i++) { const q = list[k * TEN + i]; if (!q || q.hidden || !q.a) continue; const y = i * H; const names = `${q.a}  ×  ${q.b}`; fit(g, names, W * .8, H * .36, SERIF); g.fillText(names, W / 2, y + H * .3); fit(g, q.line, W * .94, H * .32, FONT, 600); g.fillText(q.line, W / 2, y + H * .71); g.font = `600 ${H * .17}px ${FONT}`; g.textAlign = "left"; g.fillText(String(q.n), W * .015, y + H * .22); g.textAlign = "center"; }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const pos = [], uv = [], ix = [];
    for (let i = 0; i < TEN; i++) { const x = spot(k * TEN + i), a = lean(x), h = (S.step - .06) / 2, y = L.spanHeight(x) + .0005, b = pos.length / 3, dx = Math.cos(a) * h, dy = Math.sin(a) * h; for (const [s, z] of [[1, -1.65], [1, 1.65], [-1, 1.65], [-1, -1.65]]) pos.push(x + s * dx, y + s * dy, S.z + z + turn[k * TEN + i][1]); const v0 = 1 - i / TEN, v1 = 1 - (i + 1) / TEN; uv.push(0, v0, 1, v0, 1, v1, 0, v1); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix.flatMap((_, j) => j % 3 ? [] : [ix[j], ix[j + 2], ix[j + 1]])); q.computeVertexNormals(); if (q.attributes.normal.getY(0) < 0) { q.setIndex(ix); q.computeVertexNormals(); }
    const o = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); o.receiveShadow = true; root.add(o); return o;
  }
  const drop = k => { const o = tens[k]; if (!o) return; o.removeFromParent(); o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); tens[k] = null; };
  // ---------- the board at the foot of the bridge ----------
  const B = new Batch(), post = mat("#7a4a2c"), board = document.createElement("canvas"), bt = new THREE.CanvasTexture(board), BW = 2.3, BH = 1.5; board.width = 1150; board.height = 750; bt.colorSpace = THREE.SRGBColorSpace; bt.anisotropy = 8;
  { const { x, z, a } = L.SIGN, m = lettered(new THREE.MeshBasicMaterial({ map: bt, toneMapped: false })); for (const s of [-1, 1]) B.box(post, .1, 2.35, .1, x + Math.cos(a) * s * (BW / 2 + .07), 0, z - Math.sin(a) * s * (BW / 2 + .07), a); B.box(post, BW + .24, .08, .1, x, 2.3, z, a); B.box(post, BW + .04, BH + .04, .05, x, .74, z, a); for (const s of [0, Math.PI]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), m); o.position.set(x + Math.sin(a + s) * .032, .76 + BH / 2, z + Math.cos(a + s) * .032); o.rotation.y = a + s; root.add(o); } }
  // two small signs that point to the tables
  for (const [x, z, ry] of [[40.1, .6, -Math.PI / 2], [40.1, 6.4, -Math.PI / 2]]) { const c = document.createElement("canvas"); c.width = 640; c.height = 300; const g = c.getContext("2d"); g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 640, 300); g.fillStyle = "#be1e2d"; g.fillRect(0, 0, 640, 16); g.fillStyle = "#2a2f86"; g.fillRect(0, 284, 640, 16); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2a2f86"; g.font = `700 104px ${SERIF}`; g.fillText("双人桌", 320, 118); g.font = `600 44px ${FONT}`; g.fillStyle = "#5f5a6b"; g.fillText("Tables for two", 320, 218); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const o = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .515), lettered(new THREE.MeshBasicMaterial({ map: t, toneMapped: false }))); o.position.set(x - .03, 1.3, z); o.rotation.y = ry; root.add(o); B.box(post, .07, 1.62, .07, x + .02, 0, z); B.box(post, .04, .56, 1.15, x, 1.02, z); }
  B.flush(root);
  function drawBoard() {
    const g = board.getContext("2d"), w = board.width, h = board.height, n = Math.min(list.length, S.n); g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h); g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = "#2a2f86"; g.font = `700 104px ${SERIF}`; g.fillText("心之桥", 60, 96); g.font = `600 44px ${FONT}`; g.fillStyle = "#5f5a6b"; g.fillText("The Bridge", 410, 108);
    g.fillStyle = "#1f2140"; g.font = `700 62px ${SERIF}`; g.fillText(n >= S.n ? "一百块木板铺满了" : `铺了 ${n} 块，还差 ${S.n - n} 块`, 60, 218); g.font = `600 38px ${FONT}`; g.fillStyle = "#5f5a6b"; g.fillText(n >= S.n ? "All one hundred planks are in place" : `${n} planks laid, ${S.n - n} to go`, 60, 280);
    for (let i = 0; i < S.n; i++) { const x = 60 + i * (w - 120) / S.n; g.fillStyle = i < n ? ["#c08a55", "#b27c49", "#c99762"][i % 3] : "#eadfc8"; g.fillRect(x, 330, (w - 120) / S.n - 2, 62); } g.fillStyle = "#be1e2d"; g.fillRect(48, 322, 7, 78); g.fillStyle = "#2a2f86"; g.fillRect(w - 55, 322, 7, 78);
    const last = list.filter(q => !q.hidden && q.a).slice(-3).reverse(); g.textAlign = "left"; if (!last.length) { g.fillStyle = "#1f2140"; g.font = `600 46px ${FONT}`; g.fillText("第一块，等你们两个来铺。", 60, 486); g.fillStyle = "#5f5a6b"; g.font = `600 38px ${FONT}`; g.fillText("The first one is waiting for the two of you.", 60, 546); }
    last.forEach((q, i) => { g.fillStyle = "#1f2140"; fit(g, `${q.n}  ${q.a} × ${q.b}`, w * .42, 42, SERIF); g.fillText(`${q.n}  ${q.a} × ${q.b}`, 60, 462 + i * 66); g.fillStyle = "#5f5a6b"; fit(g, q.line, w * .46, 36, FONT, 500); g.fillText(q.line, w * .49, 462 + i * 66); });
    g.fillStyle = "#be1e2d"; g.font = `700 40px ${FONT}`; g.fillText("两个人做完一个任务，铺一块", 60, 688); g.font = `600 32px ${FONT}`; g.fillText("Two people, one task, one plank", w * .55, 690); bt.needsUpdate = true;
  }
  drawBoard();
  /** Shows what has been laid. fresh: the last one has just been laid, let it come down. */
  const show = (l, fresh) => { const k = Math.min(l.length, S.n); list = l; slats.count = k; for (let i = 0; i < k; i++) { placeAt(i); slats.setColorAt(i, tone[i * 7 % 5]); } slats.instanceMatrix.needsUpdate = true; if (slats.instanceColor) slats.instanceColor.needsUpdate = true; for (let i = 0; i < tens.length; i++) drop(i); if (fresh && l.length <= S.n) fall = { i: k - 1, t: 0 }; drawBoard(); };
  let then = 0; const tick = (t, x) => {
    const dt = Math.min(.1, t - then); then = t; if (fall) { fall.t = Math.min(1, fall.t + dt / 1.5); const k = fall.t, up = k < .7 ? 5 * (1 - (k / .7) ** 2) : .14 * Math.abs(Math.sin((k - .7) / .3 * Math.PI * 2)) * (1 - k); placeAt(fall.i, up, k < .7 ? (1 - k / .7) * 1.1 : 0); slats.instanceMatrix.needsUpdate = true; if (k === 1) { drop(fall.i / TEN | 0); fall = null; } }
    for (let k = 0; k < tens.length; k++) { const mid = S.x1 + (k + .5) * TEN * S.step, near = k * TEN < slats.count && Math.abs(mid - x) < 17 && x < 1000; if (near && !tens[k] && !(fall && (fall.i / TEN | 0) === k)) tens[k] = words(k); else if (!near && tens[k] && Math.abs(mid - x) > 22) drop(k); }
  };
  return { root, show, tick, night: k => { for (const [m, p, a, b] of lamps) m[p] = a + (b - a) * k; } };
}
