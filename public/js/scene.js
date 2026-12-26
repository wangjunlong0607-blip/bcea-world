// Builds the park you see from the numbers in layout.mjs.
import * as THREE from "../vendor/three.js";
import { mergeGeometries } from "../vendor/three.js";
import * as L from "./layout.mjs";
import { C, mat, sign, plane, poster, drawLogo, FONT } from "./paint.js";
import { makePerson } from "./avatar.js";
import { buildHebei } from "./hebei.js";
import { loadHall } from "./hall.js";
import { loadBridge } from "./bridge.js";
import { Batch, glass, glow, archBridge, sweptRoof, gable, gableSkin } from "./kit.js";
import { buildSky } from "./sky.js";
import { buildHall, buildPavilion } from "./halls.js";
import { buildPalace, furnish, OUTER, INNER, roundel } from "./palaces.js";
import { buildCulture } from "./culture.js";
import { Walls } from "./wall.js";
import { buildPortal } from "./portal.js";
import { loadIsle } from "./isle.js";
import { loadMall } from "./mall.js";

export function buildScene(content, { low = false } = {}) {
  const gates = {}, gateTicks = {}; for (const id in L.ISLES) { gates[id] = new THREE.Group(); gates[id].position.x = L.ISLES[id].x; gates[id].visible = false; gateTicks[id] = []; }
  const scene = new THREE.Scene(), ticks = [], roofs = {}, r = L.rng(21);
  // ---------- sky and light ----------
  scene.fog = new THREE.Fog("#e6b9ab", 120, 520);
  const SUN = new THREE.Vector3(-42, 33, 48), D = SUN.clone().normalize().toArray().map(v => v.toFixed(3)).join(",");
  const sky = new THREE.Mesh(new THREE.SphereGeometry(620, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { k: { value: 0 } }, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 p;uniform float k;
    float h2(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);} float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);} float fb(vec2 q){return n2(q)*.5+n2(q*2.1)*.26+n2(q*4.3)*.14+n2(q*8.7)*.07;}
    void main(){vec3 d=normalize(p);float h=d.y;
      vec3 c=mix(vec3(1.35,.86,.55),vec3(1.12,.70,.62),smoothstep(-.06,.07,h));c=mix(c,vec3(.62,.62,.86),smoothstep(.03,.20,h));c=mix(c,vec3(.22,.45,.82),smoothstep(.14,.42,h));c=mix(c,vec3(.06,.20,.50),smoothstep(.38,1.,h));
      vec3 S=normalize(vec3(${D}));float s=max(dot(d,S),0.);c+=vec3(1.5,.86,.42)*(pow(s,420.)*3.+pow(s,14.)*.35)+vec3(.30,.13,.05)*pow(max(dot(normalize(vec3(d.x,.0,d.z)),normalize(vec3(S.x,0.,S.z))),0.),3.)*(1.-smoothstep(0.,.35,h));
      if(h>.02){vec2 q=d.xz/(h+.16)*1.25;float w=fb(q*vec2(1.,2.6)+3.);float a=smoothstep(.5,.78,w)*smoothstep(.03,.16,h)*(1.-smoothstep(.5,.95,h));c=mix(c,mix(vec3(1.5,.92,.72),vec3(1.25,1.12,1.08),smoothstep(.08,.4,h)),a*.62);}
      vec3 q=mix(vec3(.26,.15,.33),vec3(.04,.055,.19),smoothstep(-.02,.26,h));q=mix(q,vec3(.008,.012,.06),smoothstep(.2,.9,h));q+=vec3(.75,.8,1.)*(smoothstep(.9984,.9988,dot(d,normalize(vec3(-.42,.42,-.8))))+.18*pow(max(dot(d,normalize(vec3(-.42,.42,-.8))),0.),60.));
      gl_FragColor=vec4(mix(c,q*1.25,k),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  scene.add(sky);
  const hemi = new THREE.HemisphereLight("#b9c4f5", "#d9a987", 2); scene.add(hemi);
  const sunlight = new THREE.DirectionalLight("#ffc182", 4.1); sunlight.position.copy(SUN); sunlight.castShadow = true;
  Object.assign(sunlight.shadow.camera, { left: -74, right: 74, top: 62, bottom: -62, near: 5, far: 190 }); sunlight.shadow.mapSize.setScalar(low ? 1024 : 4096); sunlight.shadow.bias = -.0006; sunlight.shadow.normalBias = .06;
  scene.add(sunlight, sunlight.target); const sun = p => { const x = p ? p.x : 0, y = p ? p.y : 0, z = p ? p.z : 0, q = sunlight.target.position; if (q.x === x && q.z === z && q.y === y) return; sunlight.target.position.set(x, y, z); sunlight.position.set(x + SUN.x, y + SUN.y, z + SUN.z); };
  // ---------- ground ----------
  const B = new Batch(), flat = (m, x0, z0, x1, z1, y, unit = 3) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < 4; i++) u.setXY(i, (p.getX(i) + (x0 + x1) / 2) / unit, (p.getZ(i) + (z0 + z1) / 2) / unit); B.add(g, m, (x0 + x1) / 2, y, (z0 + z1) / 2); };
  const P = L.POND, grass = mat("grass", { roughness: 1 });
  { const sh = new THREE.Shape(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, k = 1 / L.inland(Math.sin(a), Math.cos(a)), x = Math.sin(a) * k, y = -Math.cos(a) * k; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } const h = new THREE.Path(); h.moveTo(P.x0, -P.z0); h.lineTo(P.x1, -P.z0); h.lineTo(P.x1, -P.z1); h.lineTo(P.x0, -P.z1); h.closePath(); sh.holes.push(h); const g = new THREE.ShapeGeometry(sh), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 5, p.getY(i) / 5); g.rotateX(-Math.PI / 2); B.add(g, grass); }
  for (const [i, q] of L.PATHS.entries()) { const y = .015 + i * .004; if (i === 0) { flat(mat("path"), q.x0, q.z0, q.x1, 16.4, y); flat(mat("path"), q.x0, 29.6, q.x1, q.z1, y); } else flat(mat("path"), q.x0, q.z0, q.x1, q.z1, y); }
  const plaza = new THREE.CircleGeometry(L.PLAZA, 64).rotateX(-Math.PI / 2); { const u = plaza.attributes.uv, p = plaza.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 3, p.getZ(i) / 3); } B.add(plaza, mat("cobble"), 0, .045, 0);
  B.add(new THREE.TorusGeometry(L.PLAZA, .16, 6, 80).rotateX(Math.PI / 2), mat("#d8cfbc"), 0, .06, 0);
  flat(mat("marble"), L.TERRACE.x0, L.TERRACE.z0, L.TERRACE.x1, L.TERRACE.z1, .04, 4);
  // pond
  const bank = mat("#b9ad93"); for (const s of [-1, 1]) { B.box(bank, P.x1 - P.x0 + .8, 1, .4, 0, -.88, s > 0 ? P.z1 + .1 : P.z0 - .1); B.box(bank, .4, 1, P.z1 - P.z0 + .6, s * (P.x1 + .1), -.88, 23); }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(P.x1 - P.x0, P.z1 - P.z0, 60, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#3f8f9b", roughness: .08, metalness: .15, envMapIntensity: 1.3 }));
  water.position.set(0, -.42, 23); water.receiveShadow = true; scene.add(water);
  { const p = water.geometry.attributes.position, base = p.array.slice(); let last = 0; ticks.push(t => { if (t - last < .06) return; last = t; for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; p.array[i * 3 + 1] = Math.sin(x * 1.3 + t * 1.1) * .025 + Math.sin(z * 2.1 - t * .9 + x * .4) * .025; } p.needsUpdate = true; water.geometry.computeVertexNormals(); }); }
  const pad = new THREE.CircleGeometry(.5, 18, .3, 5.7).rotateX(-Math.PI / 2);
  for (let i = 0; i < 26; i++) { const x = (r() < .5 ? -1 : 1) * (4.5 + r() * 11.5), z = 18.6 + r() * 8.8; B.add(pad, mat("#5f8f45"), x, -.35, z, r() * 6, 0, 0, .7 + r() * .7); if (r() < .4) { for (let k = 0; k < 6; k++) B.add(new THREE.SphereGeometry(.12, 6, 5).scale(.6, 1.3, .35), mat("#eeb1bd"), x + Math.sin(k) * .1, -.2, z + Math.cos(k) * .1, k, .5); } }
  const bridge = archBridge(); bridge.position.z = L.BRIDGE.z; scene.add(bridge);

  // ---------- fountain ----------
  const stone = mat("#d8cfbc"), pale = mat("#ece5d6");
  B.add(new THREE.CylinderGeometry(2.7, 2.8, .6, 40, 1, true), pale, 0, .3, 0); B.add(new THREE.TorusGeometry(2.6, .17, 8, 48).rotateX(Math.PI / 2), stone, 0, .6, 0);
  const pool = new THREE.MeshStandardMaterial({ color: "#6fb9c4", roughness: .08 }); B.add(new THREE.CircleGeometry(2.55, 40).rotateX(-Math.PI / 2), pool, 0, .48, 0);
  B.cyl(stone, .28, 1.5, 0, .3, 0, .2); B.add(new THREE.CylinderGeometry(1.15, .25, .35, 28), pale, 0, 1.75, 0); B.add(new THREE.CircleGeometry(1.05, 28).rotateX(-Math.PI / 2), pool, 0, 1.935, 0); B.cyl(stone, .14, .6, 0, 1.9, 0, .1);
  { const n = low ? 160 : 420, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), sd = Array.from({ length: n }, () => [r() * 6.28, r(), .75 + r() * .5]); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); const o = new THREE.Points(g, new THREE.PointsMaterial({ color: "#eefbff", size: .09, transparent: true, opacity: .8, depthWrite: false })); o.frustumCulled = false; scene.add(o);
    ticks.push(t => { sd.forEach(([a, q, v], i) => { const k = (t * .75 + q) % 1; p[i * 3] = Math.cos(a) * k * 2 * v; p[i * 3 + 1] = 2.5 + k * 2.6 - k * k * 4.7; p[i * 3 + 2] = Math.sin(a) * k * 2 * v; }); g.attributes.position.needsUpdate = true; }); }

  // ---------- sky gate: one lacquered pillar for China, one white one for Iowa, jade on the outside ----------
  const red = mat(C.red, { roughness: .45 }), white = mat(C.white), gold = mat(C.gold, { roughness: .35, metalness: .45 }), navy = mat(C.navy), wood = mat(C.wood), dark = mat("#6d4a2f"), jade = mat("#eef3ee", { roughness: .35 });
  const GZ = L.GATE_Z;
  for (const [x, m, h] of [[-9.4, jade, 6.2], [-4.6, red, 8.2], [4.6, white, 8.2], [9.4, jade, 6.2]]) { B.cyl(m, .5, h, x, .5, GZ, .46, 20); B.box(jade, 1.7, .5, 1.7, x, 0, GZ); B.cyl(jade, .8, .3, x, .5, GZ, .6, 20); for (const y of [1.5, h - .5]) B.cyl(gold, .56, .18, x, y, GZ, .56, 20); for (let i = 0; i < 9; i++) { const a = i * 1.1; B.add(new THREE.SphereGeometry(.17, 8, 6).scale(1.3, .6, 1), gold, x + Math.sin(a) * .5, 2.1 + i * (h - 3.4) / 9, GZ + Math.cos(a) * .5, a); } }
  B.box(navy, 10.2, 1.9, .7, 0, 6.1, GZ); for (const y of [6, 8]) B.box(gold, 10.5, .14, .8, 0, y, GZ); for (const s of [-1, 1]) { B.box(mat("#2f6f6b"), 4.2, .8, .5, s * 7, 5.3, GZ); B.box(gold, 4.4, .1, .6, s * 7, 5.2, GZ); B.box(gold, 4.4, .1, .6, s * 7, 6.1, GZ); }
  for (let i = -6; i <= 6; i++) { B.box(red, .34, .4, 1.3, i * .8, 8.2, GZ); B.box(mat("#2f6f6b"), .2, .3, 1.8, i * .8, 8.45, GZ); }
  B.add(sweptRoof(10, 1.4, 2.4, 1.3, 1), mat("goldroof", { side: THREE.DoubleSide }), 0, 8.7, GZ); B.box(gold, 9.4, .35, .35, 0, 11, GZ); for (const s of [-1, 1]) { B.add(new THREE.ConeGeometry(.24, 1, 8), gold, s * 4.7, 11.6, GZ, 0, 0, -s * .5); B.add(sweptRoof(4, 1.1, 1.5, 1, .8), mat("goldroof", { side: THREE.DoubleSide }), s * 7.2, 6.5, GZ); }
  B.ball(gold, .42, 0, 11.7, GZ);
  for (const s of [1, -1]) { const g = sign(8.8, 1.55, "心之桥 · 天空之城", "BCEA VIRTUAL EXCHANGE WORLD", C.navy, C.navy); g.position.set(0, 7.06, GZ + s * .37); g.rotation.y = s > 0 ? 0 : Math.PI; scene.add(g); }
  const lantern = (b, x, y, z, k = 1) => { b.add(new THREE.SphereGeometry(.3 * k, 14, 10).scale(1, .82, 1), mat("#d23a2c", { emissive: "#a51e14", emissiveIntensity: .55 }), x, y, z); b.cyl(gold, .13 * k, .07, x, y + .22 * k, z); b.cyl(gold, .13 * k, .07, x, y - .29 * k, z); b.cyl(gold, .015, .4 * k, x, y - .68 * k, z); };
  for (const x of [-3.2, -1.9]) lantern(B, x, 5.4, GZ, 1.1);
  // banners along the arrival terrace, one for each chapter
  { const names = [["北京", "Beijing", C.red], ["洛杉矶", "Los Angeles", C.navy], ["华盛顿", "Washington DC", "#2f7f86"], ["博洛尼亚", "Bologna", C.purple], ["南京", "Nanjing", "#c9752f"], ["心之桥", "BCEA", C.navy], ["四个打开", "Four Opens", C.red]]; L.BANNERS.forEach(([x, z], i) => { const [a, b, c] = names[i % names.length]; B.cyl(jade, .09, 5.4, x, 0, z, .07, 10); B.cyl(jade, .3, .3, x, 0, z, .24); B.ball(gold, .16, x, 5.5, z); B.box(gold, 1.35, .07, .07, x, 5.1, z); const f = plane(1.15, 3.1, 110, (g, W, H) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H * .9); g.lineTo(W / 2, H); g.lineTo(0, H * .9); g.fill(); drawLogo(g, W / 2, H * .15, W * .84); g.fillStyle = C.cream; g.textAlign = "center"; const cs = [...a]; g.font = `700 ${W * .34}px ${FONT}`; cs.forEach((q, k) => g.fillText(q, W / 2, H * (.4 + k * .125))); g.font = `600 ${W * .115}px ${FONT}`; g.fillText(b, W / 2, H * .875); }); f.material.alphaTest = .5; f.position.set(x, 3.5, z); { const back = new THREE.Mesh(f.geometry, f.material); back.rotation.y = Math.PI; f.add(back); } scene.add(f); ticks.push(t => { f.rotation.y = Math.sin(t * .9 + i) * .1; }); }); }

  // ---------- buildings ----------
  const persons = [], floors = {}, better = {}; let hero, dim = 0, upgraded = null;
  for (const b of L.BUILDINGS) {
    const g = new THREE.Group(), roof = new THREE.Group(), M = new Batch(), R = new Batch(); g.position.set(b.x, 0, b.z); g.rotation.y = b.rot * Math.PI / 2; g.add(roof); roofs[b.id] = roof; scene.add(g);
    const w2 = b.w / 2, d2 = b.d / 2, front = d2 + .18, W = OUTER[b.id] && mat(OUTER[b.id]);
    const put = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
    if (b.id === "hall" || b.id === "bcea") { const p = (b.id === "hall" ? buildHall : buildPavilion)({ b, g, M, R, put, content, ticks, lantern, plant }); if (p?.simple) better.hall = { g, roof, simple: p.simple }; else if (p) { persons.push(p); scene.add(p.group); } if (b.id === "bcea") buildPalace({ b, M, R, put, lantern }); M.flush(g); R.flush(roof); continue; }
    M.box(mat("floor"), b.w, .06, b.d, 0, 0, 0); M.box(stone, b.w + 1.2, .05, b.d + 1.2, 0, 0, 0);
    for (const q of L.walls.filter(q => q.b === b.id)) {
      M.box(q.part === "inner" ? mat(INNER[b.id], { emissive: INNER[b.id], emissiveIntensity: .2 }) : W, q.w + (q.part === "side" ? 0 : .01), q.h, q.d, q.cx, 0, q.cz); if (q.part === "inner") continue;
      const m = mat(INNER[b.id], { emissive: INNER[b.id], emissiveIntensity: .2 }), k = .2; if (q.part === "side") M.box(m, .05, q.h, q.d - .4, q.cx - Math.sign(q.cx) * k, 0, 0); else M.box(m, q.w - (q.part === "back" ? .4 : .02), q.h, .05, q.cx, 0, q.cz - Math.sign(q.cz) * k);
    }
    for (const door of b.doors) { M.box(W, L.DOOR, b.h - 3.1, .35, door, 3.1, d2); M.box(mat(INNER[b.id], { emissive: INNER[b.id], emissiveIntensity: .2 }), L.DOOR, b.h - 3.1, .05, door, 3.1, d2 - .2); }
    buildPalace({ b, M, R, put, lantern }); furnish({ b, M, put }, poster, content); for (const o of R.keep || []) roof.add(o);
    // ---------- inside ----------
    for (const f of L.FURNITURE.filter(f => f.b === b.id)) furniture(f, M, b, g);
    if (b.id === "hebei") { floors.hebei = buildHebei({ b, g, roof, M, content, ticks, lantern, plant }); const rug = new THREE.PlaneGeometry(3, 10).rotateX(-Math.PI / 2), u = rug.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i), u.getY(i) * 3); M.add(rug, mat("carpet"), 0, .075, 3.8); for (const x of [-9.6, 9.8]) lantern(M, x, 3.1, 7.6, 1.3); vase(M, 10, 7.9); hero = b; }
    if (b.id === "iowa") {   // an embassy: one screen, hay bales to sit on, and the way to the island
      const rug = new THREE.PlaneGeometry(3, 14).rotateX(-Math.PI / 2); M.add(rug, mat(C.navy), 0, .075, 1.4); for (const s of [-1, 1]) M.box(gold, .06, .02, 14, s * 1.45, .07, 1.4);
      for (const [x, z] of L.HAY) { M.box(mat("#ddb553"), .8, .5, 1.7, x, .06, z); for (const q of [-.5, .5]) M.box(dark, .82, .51, .05, x, .06, z + q); }
      const mural = new THREE.Mesh(new THREE.PlaneGeometry(9.9, 3.5), new THREE.MeshBasicMaterial({ color: "#efd9b0", toneMapped: false })); new THREE.TextureLoader().load("images/prairie.webp", m => { m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; mural.material.map = m; mural.material.color.set("#fff"); mural.material.needsUpdate = true; }); put(mural, -w2 + .24, 2.75, .2, Math.PI / 2); for (const y of [.9, 4.5]) M.box(gold, .06, .1, 10.1, -w2 + .22, y, .2);
      for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) cornPlant(M, s * (2.9 + (i % 3) * .55 + r() * .2), -7.9 + (i / 3 | 0) * .62 + r() * .2, .95 + r() * .15); hay(M, s * 5.4, -6.8); hay(M, s * 5.5, -7.6); M.box(mat("soil"), 2.2, .12, 2.1, s * 3.5, .06, -7.3); }
      M.box(white, 21.4, .3, .06, 0, 0, -d2 + .22);
    }
    if (b.id === "dc") {   // a railway hall: benches, a board of departures, and at the end of it the way to the island
      M.add(new THREE.PlaneGeometry(18.8, 14.8).rotateX(-Math.PI / 2), mat("#e9e0cd"), 0, .07, 0); for (const [x, z] of [[-1, 0], [1, 0]]) M.box(mat("#8f3a34"), .5, .012, 13, x * 2.2, .07, .4);
      for (const s of [-1, 1]) for (const z of [-2.2, .4, 3]) { M.box(wood, 3.4, .1, .55, s * 5, .45, z); for (const a of [-1, 1]) M.box(wood, 3.4, .52, .07, s * 5, .55, z + a * .27 * (z > 9 ? 1 : a > 0 ? 0 : 1)); for (const a of [-1.6, 0, 1.6]) M.box(dark, .08, .62, .6, s * 5 + a, .06, z); }
    }
    if (b.id === "hebei" || b.id === "iowa" || b.id === "dc") {
      const s = b.id === "hebei" ? 1 : -1, heb = b.id === "hebei", dc = b.id === "dc";
      const p = makePerson(heb ? { shirt: C.red, hair: 1, hairColor: "#1f1a1a", trim: C.gold } : dc ? { shirt: "#24356e", hair: 2, hairColor: "#2a2220", skin: "#83553a", trim: C.gold } : { shirt: "#3f6fa0", hair: 0, hairColor: "#a9682a", trim: C.white }); const w = L.toWorld(b, dc ? -4.4 : s * 4.6, dc ? 4.6 : 5.4); p.group.position.set(w.x, .06, w.z); p.group.rotation.y = b.rot * Math.PI / 2 - s * .5; p.baseYaw = p.group.rotation.y; p.id = b.id; persons.push(p); scene.add(p.group);
    }
    if (b.id === "bonding") { const m = b.id === "bonding" ? mat("azulejo") : mat("#9a5a38"), t = b.id === "bonding" ? mat("#2f6fa8") : gold; for (const x of [-1, 1]) { M.box(m, .06, .85, b.d - .5, x * (w2 - .24), .06, 0); M.box(t, .09, .07, b.d - .5, x * (w2 - .24), .9, 0); } M.box(m, b.w - .5, .85, .06, 0, .06, -d2 + .24); M.box(t, b.w - .5, .07, .09, 0, .9, -d2 + .24); }
    if (b.id === "bonding") roundel(M, .75, 0, 3.75, -d2 + .32);
    if (b.id === "bonding") { M.add(new THREE.CircleGeometry(6.4, 48).rotateX(-Math.PI / 2).scale(1.25, 1, 1), mat("#8f7bb8"), 0, .075, 0); M.add(new THREE.RingGeometry(5.7, 6, 48).rotateX(-Math.PI / 2).scale(1.25, 1, 1), mat(C.cream), 0, .085, 0); for (const [x, z] of [[-9, -7], [9, -7], [-9, 7], [9, 7]]) plant(M, x, z); }
    M.flush(g); R.flush(roof);
  }
  function plant(b, x, z) { b.cyl(mat("#c0683f"), .28, .55, x, .06, z, .36); for (let i = 0; i < 9; i++) b.add(new THREE.SphereGeometry(.24, 7, 5).scale(.5, 1.9, .3), mat("#5d8f3a"), x + Math.sin(i * 2.4) * .22, 1.05 + (i % 3) * .16, z + Math.cos(i * 2.4) * .22, i * 2.4, .5); }
  function vase(b, x, z) { b.add(new THREE.LatheGeometry([[.12, 0], [.3, .25], [.34, .6], [.16, .95], [.2, 1.1]].map(p => new THREE.Vector2(...p)), 18), mat("#e9eef2", { side: THREE.DoubleSide, roughness: .3 }), x, .06, z); b.add(new THREE.TorusGeometry(.33, .03, 6, 24).rotateX(Math.PI / 2), mat("#2f5f9a"), x, .62, z); for (let i = 0; i < 5; i++) { b.cyl(dark, .015, 1, x + Math.sin(i * 1.3) * .1, 1.1, z + Math.cos(i * 1.3) * .1); for (let k = 0; k < 3; k++) b.ball(mat("#ee9fb0"), .07, x + Math.sin(i * 1.3) * (.1 + k * .05), 1.6 + k * .22, z + Math.cos(i * 1.3) * (.1 + k * .05)); } }
  function hay(b, x, z) { b.box(mat("#ddb553"), 1, .55, .6, x, .06, z, x); b.box(dark, 1.02, .56, .04, x, .06, z, x); }
  function cornPlant(b, x, z, k = 1) { b.cyl(mat("#6f9a45"), .04 * k, 2 * k, x, 0, z); for (let i = 0; i < 5; i++) b.add(new THREE.SphereGeometry(.42 * k, 6, 4).scale(.16, .08, 1), mat("#7fae4c"), x + Math.sin(i * 2.4) * .3 * k, (.5 + i * .28) * k, z + Math.cos(i * 2.4) * .3 * k, i * 2.4, -.5); b.add(new THREE.CapsuleGeometry(.07 * k, .18 * k, 3, 8), mat("#f0c03f"), x + .1, 1.15 * k, z, 0, 0, -.3); }
  function furniture(f, M, b, g) {
    const y = .06, { x, z } = f;
    if (f.kind === "table") { M.box(wood, f.w, .12, f.d, x, .72, z); for (const s of [-1, 1]) M.box(dark, .25, .68, f.d - .5, x + s * (f.w / 2 - .7), y, z); for (let i = 0; i < f.seats; i++) for (const s of [-1, 1]) chair(M, x - f.w / 2 + (i + .5) * f.w / f.seats, z + s * (f.d / 2 + .45), s); }
    if (f.kind === "nook") { M.cyl(wood, .65, .08, x, .62, z, .65, 24); M.cyl(dark, .1, .56, x, y, z); const cs = b.id === "bonding" ? ["#e0695a", "#e8b04a", "#5f9fb8", "#7fa95a"] : [b.id === "hebei" ? C.red : C.gold]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; M.cyl(mat(cs[i % cs.length]), .27, .42, x + Math.sin(a) * 1.25, y, z + Math.cos(a) * 1.25, .3); } if (b.id === "hebei") { M.ball(mat("#8a4b35"), .13, x, .8, z); for (const q of [-1, 1]) M.cyl(white, .05, .07, x + q * .3, .7, z + .15, .06); } }
    if (f.kind === "bench") { M.box(mat("#d86f4f"), f.w, .14, f.d, x, .42, z); M.box(dark, .12, .4, f.d, x - f.w / 2 + .3, y, z); M.box(dark, .12, .4, f.d, x + f.w / 2 - .3, y, z); }
    if (f.kind === "hearth") { M.box(mat("brick"), f.w, 2.2, f.d, x, y, z); M.box(mat(C.ink), 1.5, 1, .1, x, .25, z + f.d / 2); M.box(wood, f.w + .4, .14, f.d + .2, x, 2.2, z); const fire = new THREE.Group(); for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.16, .6, 7), new THREE.MeshBasicMaterial({ color: ["#ffb347", "#ff8a3c", "#ffd27a"][i % 3], toneMapped: false })); c.position.set((i - 2) * .22, .6, 0); fire.add(c); } fire.position.set(x, 0, z + f.d / 2 + .08); g.add(fire); ticks.push(t => fire.children.forEach((c, i) => { c.scale.y = .8 + .35 * Math.sin(t * 7 + i * 2); })); }
    if (f.kind === "cards") { M.cyl(dark, .35, .9, x, y, z, .2); M.cyl(wood, .55, .08, x, .92, z, .55, 24); const c = new THREE.Group(); [C.red, C.gold, C.navy].forEach((k, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.42, .6, .03), mat(k)); m.position.set((i - 1) * .22, 0, i * .05); m.rotation.z = (1 - i) * .3; c.add(m); }); c.position.set(x, 1.55, z); g.add(c); ticks.push(t => { c.rotation.y = t * .6; c.position.y = 1.55 + Math.sin(t * 1.6) * .06; }); }
    if (f.kind === "plinth") {
      M.box(pale, f.w, .9, f.d, x, y, z); M.box(b.id === "hebei" ? red : mat(C.barn), f.w + .1, .08, f.d + .1, x, .94, z); const T = 1.02;
      if (f.topic === "bridge" && b.id === "hebei") { const m = archBridge(.082, false); m.position.set(x, T + .07, z); m.rotation.y = Math.PI / 2; g.add(m); M.box(mat("#6fb9c4", { roughness: .1 }), 1.15, .03, .6, x, T, z); }
      if (f.topic === "bridge" && b.id === "iowa") { M.box(mat("#6fb9c4", { roughness: .1 }), 1.15, .03, .6, x, T, z); M.box(mat("boards"), .95, .3, .34, x, T + .12, z); M.add(gable([[-.26, 0], [0, .2], [.26, 0]], 1.05), mat("shingle"), x, T + .42, z); for (const s of [-1, 1]) M.box(stone, .1, .14, .36, x + s * .42, T, z); M.box(mat(C.ink), .97, .2, .2, x, T + .13, z); }
      if (f.topic === "crop") for (let i = 0; i < (b.id === "hebei" ? 26 : 5); i++) { if (b.id === "hebei") { const q = i * 2.4, k = Math.sqrt(i / 26) * .26; M.cyl(mat("#cf9f3f"), .008, .55, x + Math.sin(q) * k, T, z + Math.cos(q) * k); M.add(new THREE.CapsuleGeometry(.024, .1, 2, 6), mat("#f0cd72"), x + Math.sin(q) * k, T + .6, z + Math.cos(q) * k); } else cornPlant({ cyl: (m, a, h, X, Y, Z, ...e) => M.cyl(m, a, h, X, Y + T, Z, ...e), add: (G, m, X, Y, Z, ...e) => M.add(G, m, X, Y + T, Z, ...e) }, x + (i - 2) * .22, z, .36); }
      if (f.topic === "sister") for (const [s, m] of [[-1, red], [1, navy]]) M.add(new THREE.TorusGeometry(.24, .06, 10, 30), m, x + s * .15, T + .32, z, s * .5);
      if (f.topic === "voice") for (const [s, m] of [[-1, white], [1, gold]]) { M.add(new THREE.SphereGeometry(.23, 16, 12).scale(1.25, .85, .5), m, x + s * .24, T + .42 + s * .1, z); M.add(new THREE.ConeGeometry(.08, .2, 8), m, x + s * .34, T + .18 + s * .1, z, 0, 0, s * .4 + Math.PI); }
    }
  }
  function chair(M, x, z, s) { const c = mat("#6d8f9c"); M.box(c, .5, .07, .48, x, .46, z); M.box(c, .5, .5, .06, x, .55, z + s * .24); for (const a of [-1, 1]) for (const q of [-1, 1]) M.box(dark, .05, .42, .05, x + a * .2, .05, z + q * .19); }

  // ---------- farm yard, benches, lamps ----------
  { const s = L.SILO, m = mat("#cfd6d8", { metalness: .35, roughness: .45 }); B.cyl(m, s.r, 8, s.x, 0, s.z, s.r, 28); B.add(new THREE.SphereGeometry(s.r, 24, 10, 0, 7, 0, Math.PI / 2), m, s.x, 8, s.z); for (let y = 1; y < 8; y++) B.add(new THREE.TorusGeometry(s.r + .02, .04, 5, 32).rotateX(Math.PI / 2), mat("#9aa5a8"), s.x, y, s.z); }
  { const p = L.WINDPUMP, m = mat("#8e989b", { metalness: .4, roughness: .5 }); for (const a of [-1, 1]) for (const q of [-1, 1]) B.add(new THREE.CylinderGeometry(.05, .07, 7.2, 6), m, p.x + a * .5, 3.5, p.z + q * .5, 0, q * -.12, a * .12); for (const y of [1.6, 3.2, 4.8]) B.box(m, 1.5 - y * .2, .06, 1.5 - y * .2, p.x, y, p.z); const wheel = new THREE.Group(), W = new Batch(); for (let i = 0; i < 12; i++) W.add(new THREE.BoxGeometry(.32, 1.1, .03).translate(0, .95, 0), white, 0, 0, 0, 0, 0, i * Math.PI / 6); W.add(new THREE.TorusGeometry(1.5, .03, 5, 36), m); W.flush(wheel); wheel.position.set(p.x, 7.2, p.z + .5); scene.add(wheel); ticks.push(t => { wheel.rotation.z = t * .9; }); }
  for (const [x, z, k] of L.BENCHES) { B.box(wood, .5, .1, 2.1, x, .45, z); B.box(wood, .08, .5, 2.1, x + (k === 1 ? -.24 : .24), .6, z); for (const s of [-1, 1]) B.box(mat(C.ink), .45, .45, .08, x, 0, z + s * .85); }
  for (const [x, z] of L.LAMPS) { B.cyl(mat(C.ink), .07, 3.1, x, 0, z, .05, 8); B.cyl(mat(C.ink), .16, .16, x, 0, z, .12, 8); B.ball(glow, .2, x, 3.25, z); }
  B.flush(scene);

  // ---------- plants ----------
  const inst = (geo, m, list, cast = true) => { const o = new THREE.InstancedMesh(geo, m, list.length), d = new THREE.Object3D(), c = new THREE.Color(); list.forEach((q, i) => { d.position.set(q.x, q.y || 0, q.z); d.rotation.set(q.rx || 0, q.ry || 0, q.rz || 0); d.scale.set(q.s * (q.sx || 1), q.s * (q.sy || 1), q.s * (q.sx || 1)); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (q.c) o.setColorAt(i, c.set(q.c)); }); o.castShadow = cast; o.receiveShadow = true; o.frustumCulled = false; scene.add(o); return o; };
  const trunks = [], leaves = [], cones = [], pal = { round: ["#7ba04a", "#6b9342", "#8aae55"], blossom: ["#f2b6c1", "#eda3b3", "#f7cbd2"], maple: ["#d9813a", "#c9642f", "#e3a045"], pine: ["#4d7a4e", "#58855a"] };
  for (const t of L.TREES) { trunks.push({ ...t, sy: t.kind === "pine" ? .7 : 1, ry: r() * 6 }); const col = pal[t.kind]; if (t.kind === "pine") for (let i = 0; i < 4; i++) cones.push({ x: t.x, z: t.z, y: (1.1 + i * 1.05) * t.s, s: t.s * (1.5 - i * .3), ry: r() * 6, c: col[i % 2] }); else for (let i = 0; i < 9; i++) { const a = i * 2.4, k = i === 0 ? 0 : 1.05; leaves.push({ x: t.x + Math.sin(a) * k * t.s, z: t.z + Math.cos(a) * k * t.s, y: (2.9 + (i % 3) * .62 + (i ? 0 : 1)) * t.s, s: t.s * (.95 + r() * .4), ry: r() * 6, rx: r(), c: col[r() * 3 | 0] }); } }
  const blob = new THREE.IcosahedronGeometry(1, low ? 1 : 2); { const p = blob.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .1 * Math.sin(v.x * 7 + v.y * 5) * Math.cos(v.z * 6); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } blob.computeVertexNormals(); }
  const leaf = new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true });
  inst(new THREE.CylinderGeometry(.13, .24, 3, 7).translate(0, 1.5, 0), mat("#7b5a3e"), trunks); inst(blob, leaf, leaves); inst(new THREE.ConeGeometry(1, 1.7, 9).translate(0, .85, 0), leaf, cones);
  for (const f of L.FIELDS) {
    const list = [], corn = f.kind === "corn", step = corn ? [.85, .55] : [.42, .42]; for (let x = f.x0 + .4; x < f.x1; x += step[0]) for (let z = f.z0 + .3; z < f.z1; z += step[1]) list.push({ x: x + (r() - .5) * .16, z: z + (r() - .5) * .16, ry: r() * 6, s: .88 + r() * .3 });
    if (corn) { const g = []; const add = (q, col) => { q = q.index ? q.toNonIndexed() : q; const n = q.attributes.position.count, c = new THREE.Color(col), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.push(q); }; add(new THREE.CylinderGeometry(.03, .05, 2.1, 5).translate(0, 1.05, 0), "#6d9440"); for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(.5, 5, 4).scale(.13, .06, 1).rotateX(-.55).translate(0, .55 + i * .28, .38).rotateY(i * 2.4), i % 2 ? "#7ba84a" : "#6a9840"); add(new THREE.CapsuleGeometry(.07, .2, 2, 6).rotateZ(-.3).translate(.12, 1.2, 0), "#f0c03f"); add(new THREE.ConeGeometry(.07, .35, 5).translate(0, 2.2, 0), "#d9b45c"); inst(mergeGeometries(g), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), list, !low); }
    else inst(new THREE.ConeGeometry(.17, .95, 5).translate(0, .47, 0), mat("#dcb457"), list, false);
  }
  const clear = (x, z) => { const p = L.collide(x, z, .5); return Math.hypot(p.x - x, p.z - z) < .01 && !L.PATHS.some(q => x > q.x0 - .2 && x < q.x1 + .2 && z > q.z0 - .2 && z < q.z1 + .2) && Math.hypot(x, z) > L.PLAZA + .5 && !(Math.abs(x) < 14 && z > 30.5) && L.inland(x, z) < .97 && L.zoneAt(x, z).id === "park"; };
  const tufts = [], flowers = []; for (let i = 0; i < (low ? 1800 : 6800); i++) { const x = -52 + r() * 104, z = -58 + r() * 116; if (!clear(x, z)) continue; if (r() < .13) flowers.push({ x, z, y: .24, s: .8 + r() * .5, c: ["#f7f0e0", "#f0c860", "#e88a7a", "#c9a7dd"][r() * 4 | 0] }); else tufts.push({ x, z, s: .7 + r() * .8, ry: r() * 6, c: ["#86ab50", "#7aa048", "#97ba5f"][r() * 3 | 0] }); }
  { const g = mergeGeometries([0, 1, 2].map(i => new THREE.ConeGeometry(.045, .34, 3).translate(0, .15, 0).rotateX(.3).rotateY(i * 2.1))); inst(g, new THREE.MeshStandardMaterial({ roughness: 1 }), tufts, false); inst(new THREE.SphereGeometry(.085, 7, 5), new THREE.MeshStandardMaterial({ roughness: .9 }), flowers, false); }
  for (const [id, image, zh, en] of [["to-iowa", "to-iowa", "去爱荷华岛", "TO IOWA ISLAND"], ["to-city", "to-city", "回天空之城", "BACK TO SKY CITY"], ["to-dc", "to-dc", "去华盛顿岛", "TO WASHINGTON ISLAND"], ["dc-to-city", "to-city", "回天空之城", "BACK TO SKY CITY"]]) { const p = L.PORTALS.find(q => q.id === id), isle = L.isleOf(p.x), o = buildPortal({ ...p, x: p.x - (isle ? L.ISLES[isle].x : 0) }, { image: `images/${image}.webp`, zh, en, corn: /iowa/.test(id) || isle === "iowa", ticks: isle ? gateTicks[isle] : ticks }); (isle ? gates[isle] : scene).add(o); }
  const sky_ = buildSky({ scene, ticks, low, content }), culture = buildCulture({ scene, ticks, low, content }), walls = new Walls(content, { scene, low });
  // ---------- day and night ----------
  const lit = []; for (const o of new Set([...Object.values(roofs).map(q => q.parent)])) o.traverse(q => { const m = q.material; if (!m?.isMeshStandardMaterial || lit.includes(m) || m.transparent || m.emissive.getHex()) return; m.emissive.copy(m.color); m.emissiveMap = m.map; m.emissiveIntensity = 0; m.needsUpdate = true; lit.push(m); });
  const day = { fog: new THREE.Color("#e6b9ab"), sun: new THREE.Color("#ffc182"), hemi: new THREE.Color("#b9c4f5"), ground: new THREE.Color("#d9a987") }, dark_ = { fog: new THREE.Color("#141a3c"), sun: new THREE.Color("#8fa6ff"), hemi: new THREE.Color("#7f8fd8"), ground: new THREE.Color("#2b2a48") };
  const isles = {}, night = k => { scene.fog.color.lerpColors(day.fog, dark_.fog, k); sunlight.color.lerpColors(day.sun, dark_.sun, k); sunlight.intensity = 4.1 - 3.3 * k; hemi.color.lerpColors(day.hemi, dark_.hemi, k); hemi.groundColor.lerpColors(day.ground, dark_.ground, k); hemi.intensity = 2 - .45 * k; sky.material.uniforms.k.value = k; scene.environmentIntensity = .45 - .3 * k; dim = k; upgraded?.night(k); span?.night(k); for (const q of Object.values(isles)) q.night(k); for (const m of lit) m.emissiveIntensity = k * .3; sky_.night(k); culture.night(k); };
  /** Puts the Blender hall in place of the simple one. */
  const upgrade = async () => { const h = await loadHall({ low }), { g, roof, simple } = better.hall; g.add(h.root); simple.visible = false; g.remove(simple); roof.clear(); upgraded = h; h.night(dim); return h; };
  let span = null, planks = []; const openBridge = () => loadBridge({ low }).then(b => { span = b; city.add(b.root); b.night(dim); b.show(planks); }).catch(e => console.warn("bridge", e.message));
  // ---------- three worlds in one: only the one you are in is drawn ----------
  const city = new THREE.Group(), stay = new Set([sky, hemi, sunlight, sunlight.target]); city.add(...scene.children.filter(o => !stay.has(o))); scene.add(city, ...Object.values(gates)); let here = null; const coming = {}, load = { iowa: loadIsle, dc: loadMall };
  /** Fetches an island once. Resolves when it can be walked on. */
  const fetchIsle = id => coming[id] ??= load[id]({ low, content }).then(q => { isles[id] = q; scene.add(q.root); q.root.visible = here === id; q.night(dim); persons.push(...q.persons); return q; }).catch(e => { coming[id] = null; throw e; });
  const region = (id, cam) => { if (id !== here) { here = id; city.visible = !id; for (const k in gates) { gates[k].visible = k === id; if (isles[k]) isles[k].root.visible = k === id; } } sky.position.copy(id ? cam.position : ZERO); if (id) sky.position.y = 0; };
  const ZERO = new THREE.Vector3();
  return { openBridge, planks: (l, fresh) => { planks = l; span?.show(l, fresh); }, near: (t, x) => { if (!here) span?.tick(t, x); }, upgrade, fetchIsle, region, get isle() { return isles[here]; }, get isles() { return Object.values(isles); }, detail: c => here ? isles[here]?.detail(c) : upgraded?.detail(c), get solid() { return !!upgraded; }, scene, roofs, floors, hebei: hero, persons, walls, night, climb: sky_.climb, sun, tick: t => { if (here) { gateTicks[here].forEach(f => f(t)); isles[here]?.tick(t); } else ticks.forEach(f => f(t)); } };
}
