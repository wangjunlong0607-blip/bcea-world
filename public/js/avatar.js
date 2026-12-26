// A visitor's figure: one painted body plus arms and legs that swing.
import * as THREE from "../vendor/three.js";
import { mergeGeometries } from "../vendor/three.js";
import { logoMat } from "./paint.js";
export const SHIRTS = ["#d2553f", "#e0a53c", "#5e8f4a", "#2f7f86", "#3f6fa0", "#7a5fa3", "#d07f9c", "#4a5058"];
export const HAIR = ["#2a2220", "#5a3a26", "#a9682a", "#d9b36a", "#8d8f94"];
export const SKIN = ["#f3cfae", "#dfae86", "#b57f58", "#83553a"];
const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 });
function paint(g, colour) { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(colour), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; }
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 18, 14).scale(sx, sy, sz).translate(x, y, z);
const caps = (r, l, x, y, z) => new THREE.CapsuleGeometry(r, l, 4, 12).translate(x, y, z);
// A soft dark spot under the feet, so that a figure stands on the floor even where no sun reaches.
const foot = new THREE.PlaneGeometry(1.15, 1.15).rotateX(-Math.PI / 2).translate(0, .025, 0); let softM; const soft = () => softM ??= (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, "rgba(255,255,255,.62)"); r.addColorStop(.45, "rgba(255,255,255,.3)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.MeshBasicMaterial({ color: "#0b0d22", alphaMap: null, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); })();
/** look: { shirt, hair: 0 short | 1 long | 2 wavy | 3 bun | 4 cap, hairColor, skin, trim } */
export function makePerson(look) {
  const skin = look.skin || SKIN[0], hair = look.hairColor || HAIR[0], shirt = look.shirt || SHIRTS[0], pants = "#39424d", parts = [];
  parts.push(paint(new THREE.CapsuleGeometry(.25, .34, 5, 16).scale(1, 1, .82).translate(0, .92, 0), shirt), paint(new THREE.CylinderGeometry(.215, .2, .16, 16).scale(1, 1, .85).translate(0, .66, 0), pants));
  if (look.trim) parts.push(paint(new THREE.BoxGeometry(.09, .42, .03).translate(0, .95, .2), look.trim));
  parts.push(paint(caps(.07, .06, 0, 1.24, 0), skin), paint(ball(.255, 0, 1.52, 0, 1, 1.02, .96), skin));
  parts.push(paint(ball(.27, 0, 1.58, -.035, 1.03, .98, 1).toNonIndexed(), hair));
  { const g = parts.at(-1), p = g.attributes.position, keep = []; for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3; if (y > 1.62 - Math.max(0, -z) * 1.1 - (z < -.02 ? .06 : 0)) keep.push(i, i + 1, i + 2); } const h = new THREE.BufferGeometry(); for (const k of ["position", "normal", "uv", "color"]) { const a = g.attributes[k], o = []; for (const i of keep) for (let q = 0; q < a.itemSize; q++) o.push(a.array[i * a.itemSize + q]); h.setAttribute(k, new THREE.Float32BufferAttribute(o, a.itemSize)); } parts[parts.length - 1] = h; }
  if (look.hair === 1) parts.push(paint(new THREE.CapsuleGeometry(.2, .3, 4, 14).scale(1.1, 1, .5).translate(0, 1.32, -.17), hair));
  if (look.hair === 2) for (let i = 0; i < 9; i++) parts.push(paint(ball(.1, Math.sin(i * .7 - 2.8) * .2, 1.74 + Math.cos(i * 2) * .03, Math.cos(i * .7) * .16 - .03), hair));
  if (look.hair === 3) parts.push(paint(ball(.12, 0, 1.86, -.08), hair));
  if (look.hair === 4) parts.push(paint(new THREE.SphereGeometry(.285, 18, 8, 0, 7, 0, 1.45).translate(0, 1.58, -.01), shirt), paint(new THREE.CylinderGeometry(.2, .2, .03, 18, 1, false, -1.57, 3.14).translate(0, 1.61, .2), shirt));
  for (const s of [-1, 1]) parts.push(paint(ball(.032, s * .09, 1.53, .232, 1, 1.35, .5), "#22262a"), paint(ball(.04, s * .145, 1.45, .2, 1, .6, .4), "#eb9d8a"));
  parts.push(paint(new THREE.TorusGeometry(.045, .012, 5, 10, Math.PI).rotateZ(Math.PI).translate(0, 1.45, .238), "#9c4a3e"));
  const group = new THREE.Group(), body = new THREE.Mesh(mergeGeometries(parts), m); body.castShadow = true; group.add(body); group.add(new THREE.Mesh(foot, soft())); if (!look.plain) { const g = new THREE.PlaneGeometry(.34, .34, 6, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.55 * p.getX(i) ** 2); body.add(new THREE.Mesh(g.rotateY(Math.PI).translate(0, 1, look.hair === 1 ? -.285 : -.222), logoMat())); }
  const limb = (x, y, gs) => { const o = new THREE.Mesh(mergeGeometries(gs), m); o.position.set(x, y, 0); o.castShadow = true; group.add(o); return o; };
  const arm = s => limb(s * .29, 1.13, [paint(caps(.068, .26, s * .02, -.16, 0), shirt), paint(ball(.072, s * .025, -.38, 0), skin)]);
  const leg = s => limb(s * .11, .62, [paint(caps(.088, .3, 0, -.24, 0), pants), paint(new THREE.CapsuleGeometry(.08, .1, 3, 10).rotateX(Math.PI / 2).translate(0, -.54, .05), "#f2eee6")]);
  const A = [arm(-1), arm(1)], G = [leg(-1), leg(1)], rest = [...A, ...G].map(o => o.position.clone()); let bike = null, seated = false, phase = Math.random() * 6, amp = 0;
  return {
    group, waving: 0,
    get riding() { return !!bike; },
    /** Sits down on a bicycle (a group with its own wheels on the ground), or gets off with null. */
    ride(b) { bike?.removeFromParent(); bike = b; if (b) group.add(b); [...A, ...G].forEach((o, i) => { o.position.copy(rest[i]); if (b) { o.position.y += .36; o.position.z += i < 2 ? -.13 : -.27; } }); body.position.set(0, b ? .36 : 0, b ? -.29 : 0); body.rotation.x = b ? .14 : 0; },
    get seated() { return seated; },
    /** On a stool, hands on the table; or up again. */
    sit(on) { seated = on; [...A, ...G].forEach((o, i) => { o.position.copy(rest[i]); if (on) o.position.y -= .08; }); body.position.set(0, on ? -.08 : 0, 0); body.rotation.x = 0; },
    /** speed in m/s drives the walk; t is the clock */
    animate(dt, t, speed) {
      if (bike) { phase += dt * speed * 1.15; const s = Math.sin(phase); G[0].rotation.x = -.5 + s * .34; G[1].rotation.x = -.5 - s * .34; for (const o of A) o.rotation.x = -1.02; A[0].rotation.z = -.06; A[1].rotation.z = .06; body.position.y = .36 + Math.abs(s) * .012 * Math.min(1, speed); if (this.waving > 0) { this.waving -= dt; A[1].rotation.x = -.2; A[1].rotation.z = 2.5 + Math.sin(t * 11) * .35; } return; }
      if (seated) { const s = Math.sin(t * 1.6 + phase); body.position.y = -.08 + s * .006; body.rotation.x = .05; G[0].rotation.x = G[1].rotation.x = -1.42; for (const o of A) o.rotation.x = -.95 + s * .03; A[0].rotation.z = .12; A[1].rotation.z = -.12; if (this.waving > 0) { this.waving -= dt; A[1].rotation.x = -.2; A[1].rotation.z = 2.5 + Math.sin(t * 11) * .35; } return; }
      amp += ((speed > .2 ? Math.min(1, speed / 4) : 0) - amp) * Math.min(1, dt * 10); phase += dt * (4 + speed * 1.55); const s = Math.sin(phase) * amp;
      G[0].rotation.x = s * .85; G[1].rotation.x = -s * .85; A[0].rotation.x = -s * .8; A[1].rotation.x = s * .8; A[0].rotation.z = -.1; A[1].rotation.z = .1;
      body.position.y = Math.abs(Math.cos(phase)) * .05 * amp + Math.sin(t * 2 + phase * .01) * .008; if (this.waving > 0) { this.waving -= dt; A[1].rotation.x = -.2; A[1].rotation.z = 2.5 + Math.sin(t * 11) * .35; }
    },
    dispose() { bike?.removeFromParent(); group.removeFromParent(); group.traverse(o => o.geometry?.dispose()); },
  };
}
