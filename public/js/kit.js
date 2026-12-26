// Shape helpers shared by the drawing files.
import * as THREE from "../vendor/three.js";
import { mergeGeometries } from "../vendor/three.js";
import * as L from "./layout.mjs";
import { mat } from "./paint.js";

/** Collects simple shapes and joins those with the same material, which keeps drawing fast. */
export class Batch {
  constructor() { this.by = new Map(); }
  add(geo, m, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s)));
    if (!this.by.has(m)) this.by.set(m, []); this.by.get(m).push(g); return this;
  }
  box(m, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) {   // y is the bottom; textures repeat every 2 m
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, f = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < 24; i++) uv.setXY(i, uv.getX(i) * f[i / 4 | 0][0] / 2, uv.getY(i) * f[i / 4 | 0][1] / 2);
    return this.add(g, m, x, y + h / 2, z, ry, rx, rz);
  }
  cyl(m, r, h, x, y, z, r2 = r, n = 14) { return this.add(new THREE.CylinderGeometry(r2, r, h, n), m, x, y + h / 2, z); }
  ball(m, r, x, y, z) { return this.add(new THREE.SphereGeometry(r, 14, 10), m, x, y, z); }
  flush(parent, cast = true) {
    for (const [m, gs] of this.by) { const o = new THREE.Mesh(mergeGeometries(gs), m); o.castShadow = cast && !m.transparent; o.receiveShadow = true; parent.add(o); }
    this.by.clear(); return parent;
  }
}
export const glass = new THREE.MeshPhysicalMaterial({ color: "#bfe0e6", roughness: .05, transparent: true, opacity: .28, envMapIntensity: 1.4, depthWrite: false });
export const glow = new THREE.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false });

/** The Zhaozhou-style bridge: one low arch with small arches cut into its shoulders. */
export function archBridge(k = 1, detail = true) {
  const { half, w, rise } = L.BRIDGE, top = z => rise * (1 - (z / half) ** 2), s = new THREE.Shape();
  s.moveTo(-half, -.7); for (let i = 0; i <= 40; i++) { const z = -half + i * half / 20; s.lineTo(z, top(z)); } s.lineTo(half, -.7);
  s.lineTo(4.7, -.7); for (let i = 0; i <= 30; i++) { const z = 4.7 - i * 9.4 / 30; s.lineTo(z, -.7 + 2.15 * (1 - (z / 4.7) ** 2)); } s.lineTo(-half, -.7);
  for (const [z, y, r] of [[4.55, .5, .33], [5.5, .02, .42]]) for (const q of [-1, 1]) { const h = new THREE.Path(); h.absellipse(q * z, y, r, r * 1.05, 0, Math.PI * 2); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 14 }); g.rotateY(-Math.PI / 2); g.translate(w / 2, 0, 0);
  const o = new THREE.Group(), b = new Batch(), stone = mat("#d8cfbc"), pale = mat("#ece5d6"); b.add(g, stone);
  if (detail) for (const q of [-1, 1]) for (let i = 0; i <= 10; i++) {
    const z = -6.4 + i * 1.28, y = top(z); b.box(pale, .22, 1.05, .22, q * (w / 2 - .12), y - .05, z); b.ball(pale, .15, q * (w / 2 - .12), y + 1.06, z);
    if (i < 10) { const z2 = z + 1.28, y2 = top(z2), a = Math.atan2(y2 - y, 1.28); b.box(stone, .1, .55, 1.3, q * (w / 2 - .12), (y + y2) / 2 + .15, z + .64, 0, -a); }
  }
  b.flush(o); o.scale.setScalar(k); return o;
}
/** Hipped roof whose slopes sag and whose corners lift, for the Hebei pavilion. */
export function sweptRoof(w, d, h, over, lift = 1.5) {
  const W = w / 2 + over, D = d / 2 + over, nx = w > 12 ? 48 : 20, nz = w > 12 ? 40 : 14, reach = Math.min(4, D * 1.2), pos = [], uv = [];
  const at = (i, j) => {
    const x = -W + i * 2 * W / nx, z = -D + j * 2 * D / nz, e = Math.min(W - Math.abs(x), D - Math.abs(z)), t = Math.max(0, Math.min(1, e / D));
    const corner = Math.max(0, 1 - (W - Math.abs(x)) / reach) * Math.max(0, 1 - (D - Math.abs(z)) / reach);
    return [x, h * Math.pow(t, 1.45) + corner ** 2 * lift, z];
  };
  const tri = (a, b, c) => { const cx = (a[0] + b[0] + c[0]) / 3, cz = (a[2] + b[2] + c[2]) / 3, sideX = W - Math.abs(cx) < D - Math.abs(cz); for (const p of [a, b, c]) { pos.push(...p); uv.push((sideX ? p[2] : p[0]) / 1.6, (sideX ? p[0] : p[2]) / 1.6); } };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), e = at(i + 1, j + 1); if ((i < nx / 2) === (j < nz / 2)) { tri(a, c, e); tri(a, e, b); } else { tri(a, c, b); tri(b, c, e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
/** A roof made by pulling a gable outline along x. */
export function gable(profile, length) { const s = new THREE.Shape(); profile.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); const g = new THREE.ExtrudeGeometry(s, { depth: length, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(length / 2, 0, 0); return g; }
export function gableSkin(profile, length, thick = .16) {   // sloped slabs only, for the covering
  const out = []; for (let i = 0; i + 1 < profile.length; i++) { const [z0, y0] = profile[i], [z1, y1] = profile[i + 1], len = Math.hypot(z1 - z0, y1 - y0); out.push({ w: length, h: thick, d: len + .1, y: (y0 + y1) / 2, z: (z0 + z1) / 2, a: -Math.atan2(y1 - y0, z1 - z0) }); } return out;
}

