// The assembly hall made in Blender (tools/hall). Light inside was worked out there and is kept in a picture; outside, the sun of the park lights it.
// Until it has arrived, and on a browser that cannot unpack it, the simple hall in halls.js stays.
import * as THREE from "../vendor/three.js";
import { GLTFLoader } from "../vendor/three.js";
import { glow, glass } from "./kit.js";
const UV = 32, LIGHT = 4;   // the same numbers as in shrink.mjs and make.py
export const model = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url); const b = Uint8Array.from(atob((await r.json()).glb), c => c.charCodeAt(0)); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); };
export const picture = async (url, colour) => { const t = await new THREE.TextureLoader().loadAsync(url); t.flipY = false; t.channel = 1; t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return t; };
export async function loadHall({ low }) {
  const [data, light, ao] = await Promise.all([model("models/hall.json"), picture("models/hall-light.webp", true), picture("models/hall-ao.webp")]), gltf = await new GLTFLoader().parseAsync(data, ""), root = new THREE.Group(), made = new Map(), lamps = [], lit = [];
  const material = (m, kind, seat) => {
    const key = m.name + kind + seat; if (made.has(key)) return made.get(key); const n = m.name, map = m.map; let q; if (map) { map.repeat.set(UV, UV); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = low ? 4 : 8; }
    if (n === "glow" || n === "sky") q = glow; else if (n === "glass") q = glass;
    else if (n === "i_gold" || n === "i_metal") { q = new THREE.MeshStandardMaterial({ color: m.color, roughness: .3, metalness: .72, emissive: m.color, emissiveIntensity: .16, side: THREE.DoubleSide }); lamps.push([q, "emissiveIntensity", .16, .2]); }
    else if (n.startsWith("i_") || n === "screen") { q = new THREE.MeshBasicMaterial({ color: m.color, map, vertexColors: seat, side: /cloth|purple/.test(n) ? THREE.DoubleSide : THREE.FrontSide }); if (seat) q.color.multiplyScalar(1.15); else { q.lightMap = light; q.lightMapIntensity = LIGHT * Math.PI; lamps.push([q, "lightMapIntensity", LIGHT * Math.PI, LIGHT * Math.PI * .8]); } }
    else { q = new THREE.MeshStandardMaterial({ color: m.color, map, roughness: m.roughness, metalness: m.metalness, vertexColors: n === "tile", side: n === "lattice" || n === "under" ? THREE.DoubleSide : THREE.FrontSide }); if (kind === "ext") { q.aoMap = ao; q.aoMapIntensity = .9; } if (n === "lattice") { q.emissive.set("#ffb765"); q.emissiveMap = map; q.emissiveIntensity = .32; lamps.push([q, "emissiveIntensity", .32, .85]); } else if (!/tile|gold/.test(n)) { q.emissive.copy(q.color); q.emissiveMap = map; q.emissiveIntensity = 0; lamps.push([q, "emissiveIntensity", 0, .16]); } else if (n === "tile") { q.emissive.set("#8a5a14"); q.emissiveIntensity = 0; lamps.push([q, "emissiveIntensity", 0, .28]); } }
    q.name = n; made.set(key, q); return q;
  };
  // the same shape many times: one drawing order for all of them
  gltf.scene.updateMatrixWorld(true); const many = new Map(); gltf.scene.traverse(o => { if (!o.isMesh) return; const own = o.userData.c || o.parent?.userData.c, k = o.geometry.uuid + o.material.name; if (!many.has(k)) many.set(k, []); many.get(k).push({ o, c: own }); });
  for (const list of many.values()) {
    if (low && /flyer|tablet/.test(list[0].o.name + list[0].o.parent?.name)) continue;   // too small to see on a phone
    const { o, c } = list[0], base = o.material, kind = /^(int|ext|trim|roof)/.exec(o.name)?.[0] || /^(int|ext|trim|roof)/.exec(o.parent?.name)?.[0] || "many", seat = kind === "many" && !!o.geometry.attributes.color && base.name !== "tile", m = material(base, kind, seat);
    let q; if (list.length === 1) { q = new THREE.Mesh(o.geometry, m); q.matrixAutoUpdate = false; q.matrix.copy(o.matrixWorld); } else { q = new THREE.InstancedMesh(o.geometry, m, list.length); const k = new THREE.Color(); list.forEach((e, i) => { q.setMatrixAt(i, e.o.matrixWorld); if (e.c && seat) q.setColorAt(i, k.setRGB(...e.c)); }); q.computeBoundingSphere(); }
    const out = m.isMeshStandardMaterial && !base.name.startsWith("i_"); q.castShadow = out && !/rafter|flyer|dougong|beast/.test(o.name + o.parent?.name); q.receiveShadow = out; q.name = kind + ":" + base.name; q.userData.shape = (o.name + " " + (o.parent?.name || "")); root.add(q);
  }
  // Small things are drawn only from where they can be seen: seats through the open doors, rafters from nearby.
  const p = new THREE.Vector3(), small = root.children.filter(o => o.isInstancedMesh), seats = small.filter(o => /:(i_|screen|glow)/.test(o.name)), eaves = small.filter(o => /rafter|flyer/.test(o.userData.shape)), room = root.children.filter(o => /^int:/.test(o.name));
  const detail = c => { p.copy(c.position); root.worldToLocal(p); const inn = Math.abs(p.x) < 18 && Math.abs(p.z) < 16, front = p.z > 14 && Math.abs(p.x) < 8 + (p.z - 14) * 1.3, near = p.length() < 62; for (const o of seats) o.visible = inn || front && near; for (const o of room) o.visible = inn || front; for (const o of eaves) o.visible = !inn && p.length() < 75; };
  return { root, detail, night: k => { for (const [m, p, a, b] of lamps) m[p] = a + (b - a) * k; } };
}
