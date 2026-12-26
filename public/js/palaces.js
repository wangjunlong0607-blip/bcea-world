// The outsides of the palaces. Each one follows a real landmark of its region; see "arch-*" in content.json.
// M: shapes that always show. R: shapes above the rooms, hidden while a visitor is indoors.
import * as THREE from "../vendor/three.js";
import * as L from "./layout.mjs";
import { C, mat, sign, plane, logoMat, FONT } from "./paint.js";
import { sweptRoof, glow } from "./kit.js";
export const OUTER = { hebei: "brick", iowa: "limestone", dc: "limestone", bonding: "stucco" };
export const INNER = { hebei: "#f0e3ca", iowa: "#f5ead0", dc: "#f3ece0", bonding: "#fbf2df" };
export const PANE = () => mat("#a9d0d8", { roughness: .15 });
const gold = () => mat(C.gold, { roughness: .35, metalness: .45 }), stone = () => mat("#d8cfbc"), pale = () => mat("#ece5d6");

/** A wall standing in x and y with round-headed openings: [centre, half width, height where the curve starts]. top: points from right to left. */
export function arcade(x0, x1, h, depth, holes, top) {
  const s = new THREE.Shape(); s.moveTo(x0, 0);
  for (const [c, r, y] of holes) { s.lineTo(c - r, 0); if (y) s.lineTo(c - r, y); s.absarc(c, y, r, Math.PI, 0, true); if (y) s.lineTo(c + r, 0); }
  s.lineTo(x1, 0); for (const p of top || [[x1, h], [x0, h]]) s.lineTo(...p); s.lineTo(x0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14 }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 2, u.getY(i) / 2); return g;
}
/** A window with a round head, seen from +z. */
export function arched(B, w, h, x, y, z, frame, pane = PANE(), ry = 0) {
  const one = (W, H, d) => { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H - W / 2); s.absarc(0, H - W / 2, W / 2, 0, Math.PI, false); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }); };
  const S = Math.sin(ry), K = Math.cos(ry), at = q => [x + S * q, z + K * q]; let [X, Z] = at(0); B.add(one(w + .3, h + .15, .09).translate(0, -.1, 0), frame, X, y, Z, ry); [X, Z] = at(.03); B.add(one(w, h, .1), pane, X, y, Z, ry); [X, Z] = at(.13); B.box(frame, .06, h - .1, .04, X, y, Z, ry); B.box(frame, w, .06, .04, X, y + h * .55, Z, ry);
}
/** BCEA's logo as a flat plate. */
export const logo = (B, s, x, y, z, ry = 0, rx = 0) => B.add(new THREE.PlaneGeometry(s, s), logoMat(), x, y, z, ry, rx);
export function roundel(B, r, x, y, z, ry = 0, back = false) {   // a round white plate with a gold rim and the logo
  const S = Math.sin(ry), K = Math.cos(ry); B.add(new THREE.CylinderGeometry(r, r, .12, 48).rotateX(Math.PI / 2), mat("#ffffff", { roughness: .5 }), x, y, z, ry); B.add(new THREE.TorusGeometry(r, r * .06, 10, 56), gold(), x, y, z, ry);
  logo(B, r * 1.62, x + S * .075, y, z + K * .075, ry); if (back) logo(B, r * 1.62, x - S * .075, y, z - K * .075, ry + Math.PI);
}
export function hanging(B, w, h, colour, x, top, z, ry = 0) {   // a cloth banner with the logo
  const S = Math.sin(ry), K = Math.cos(ry), m = mat(colour); B.box(gold(), w + .3, .08, .08, x, top, z, ry); B.box(m, w, h, .04, x, top - h, z, ry); B.box(gold(), w, .1, .05, x, top - h, z, ry); logo(B, w * .92, x + S * .04, top - w * .72, z + K * .04, ry);
}

const palaces = {
  // ---------- Hebei: the gate tower of Shanhai Pass on its brick wall ----------
  hebei({ M, R, put, lantern }) {
    const brick = mat("brick"), red = mat("#a8281f", { roughness: .5 }), teal = mat("#2f6f6b"), tile = mat("roof", { side: THREE.DoubleSide }), white = mat("#efe9db");
    M.add(arcade(-12.1, 12.1, 5.4, 1.4, [[0, 1.6, 2.2]]), brick, 0, 0, 9); for (const s of [-1, 1]) { M.box(brick, 1, 5.4, 19.9, s * 11.6, 0, .45); M.box(stone(), 10.5, .55, .16, s * 6.9, 0, 10.42); } M.box(brick, 24.2, 5.4, .9, 0, 0, -9.55);
    M.add(new THREE.TorusGeometry(1.74, .13, 8, 28, Math.PI), pale(), 0, 2.2, 10.44); M.add(new THREE.TorusGeometry(2.1, .07, 8, 28, Math.PI), stone(), 0, 2.2, 10.44);
    for (const s of [-1, 1]) { M.box(red, .09, 3.1, 1.25, s * 1.54, .06, 9.7); for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) M.ball(gold(), .055, s * 1.48, .6 + i * .5, 9.3 + k * .4); }
    M.box(stone(), 24.4, .16, .12, 0, 5.02, 10.42); for (const s of [-1, 1]) M.box(stone(), .12, .16, 20, s * 12.14, 5.02, .4);
    put(sign(5.1, 1.32, "河北馆", "HEBEI PAVILION", C.ink, C.gold, "#f0cf82"), 0, 5.12, 10.52); M.box(gold(), 5.4, 1.55, .08, 0, 4.35, 10.43);   // the floors above are in hebei.js
    for (const s of [-1, 1]) { hanging(M, 1.7, 3.2, C.red, s * 4.6, 4.75, 10.5); hanging(M, 1.7, 3.2, C.navy, s * 9.4, 4.75, 10.5); lantern(M, s * 2.55, 3.15, 10.75, 1.25); }
    // the iron lion of Cangzhou, simplified, with the lotus bowl on its back
    { const iron = mat("#5b4a40", { metalness: .45, roughness: .55 }), x = 7.2, z = 13.2, add = (r, X, Y, Z, a = 1, b = 1, c = 1) => M.add(new THREE.SphereGeometry(r, 16, 12).scale(a, b, c), iron, x + X, Y, z + Z); M.box(stone(), 2, .55, 2.9, x, 0, z); M.box(pale(), 2.15, .12, 3.05, x, .55, z); add(.62, 0, 1.62, -.1, .9, .9, 1.55); for (const [a, b] of [[-.36, .62], [.36, .75], [-.36, -.85], [.36, -.72]]) { M.cyl(iron, .2, 1, x + a, .66, z + b, .23, 10); add(.24, a, .74, b + .1, 1, .5, 1.3); } add(.5, 0, 2.2, .95, .95, 1, .9); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(.17, Math.sin(a) * .5, 2.22 + Math.cos(a) * .5, .72); } add(.28, 0, 2.06, 1.36, 1.1, .7, .8); M.box(mat("#2b211c"), .34, .1, .1, x, 1.92, z + 1.52); for (const s of [-1, 1]) add(.07, s * .19, 2.36, 1.36); M.add(new THREE.CylinderGeometry(.62, .3, .42, 14, 1), iron, x, 2.3, z - .3); M.add(new THREE.TorusGeometry(.6, .06, 6, 20).rotateX(Math.PI / 2), iron, x, 2.51, z - .3); }
  },
  // ---------- Iowa: the State Capitol with its five domes ----------
  iowa({ M, R, put }) {
    const lime = mat("limestone"), trim = mat("#f6eedb"), dome = mat("#edb93c", { roughness: .24, metalness: .62 }), copper = mat("#6d9f8b", { roughness: .6 });
    for (const [w, d, x, z] of [[23, .3, 0, -9.3], [.3, 18.6, -11.3, 0], [.3, 18.6, 11.3, 0], [9.5, .3, -6.6, 9.3], [9.5, .3, 6.6, 9.3]]) M.box(stone(), w, .95, d, x, 0, z);
    for (const x of [-9.3, -7.6, 7.6, 9.3]) arched(M, 1.05, 2.9, x, 1.35, 9.2, trim); for (const x of [-5.6, -3.4, 3.4, 5.6]) arched(M, 1.1, 2.9, x, 1.35, 9.2, trim); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) arched(M, 1.2, 2.9, s * 11.2, 1.35, -7.2 + i * 2.88, trim, PANE(), s * Math.PI / 2); for (const x of [-10.7, 10.7]) M.box(trim, .55, 5.4, .22, x, 0, 9.28);
    // portico
    M.box(pale(), 15.6, .05, 4.4, 0, 0, 11.2); for (const x of L.PORCH.columns.iowa) { M.cyl(trim, .56, .3, x, .05, 11.6, .5, 20); M.cyl(trim, .4, 4.5, x, .35, 11.6, .34, 20); M.cyl(trim, .36, .4, x, 4.75, 11.6, .56, 12); M.box(trim, 1.1, .16, 1.1, x, 5.12, 11.6); }
    M.box(trim, 15, .95, 3.4, 0, 5.28, 10.75); M.box(trim, 15.5, .14, 3.8, 0, 6.2, 10.85); { const s = new THREE.Shape(); s.moveTo(-7.8, 0); s.lineTo(7.8, 0); s.lineTo(0, 2.5); const k = new THREE.Shape(); k.moveTo(-6.6, .22); k.lineTo(6.6, .22); k.lineTo(0, 2.12); M.add(new THREE.ExtrudeGeometry(s, { depth: 3.5, bevelEnabled: false }), trim, 0, 6.34, 9.15); M.add(new THREE.ExtrudeGeometry(k, { depth: .05, bevelEnabled: false }), mat("#dccba4"), 0, 6.34, 12.64); }
    put(sign(5, 1.12, "爱荷华馆", "IOWA PAVILION", C.barn, C.gold, C.white), 0, 7.16, 12.74); put(plane(9.6, .66, 130, (g, W, H) => { g.fillStyle = "#f6eedb"; g.fillRect(0, 0, W, H); g.fillStyle = "#7a5f2c"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${H * .62}px ${FONT}`; g.fillText("STATE OF IOWA · 爱荷华州", W / 2, H * .54); }), 0, 5.76, 12.48); for (const s of [-1, 1]) hanging(M, 1.4, 2.7, s < 0 ? C.navy : C.red, s * 8.45, 5, 9.55);
    // upper storey, cornice and rail
    M.box(trim, 22.9, .34, 18.9, 0, 5.45, 0); R.box(lime, 21, 2.1, 17, 0, 5.75, 0); R.box(trim, 21.8, .3, 17.8, 0, 7.8, 0); for (const x of [-9.4, -7.9, 7.9, 9.4]) R.box(PANE(), .9, 1, .1, x, 6.25, 8.52); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) R.box(PANE(), .1, 1, .9, s * 10.52, 6.25, -7.2 + i * 2.88);
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { R.box(trim, .16, .62, .16, -10.4 + i * .832, 8.1, s * 8.4); if (i < 21) R.box(trim, .16, .62, .16, s * 10.4, 8.1, -8.3 + i * .83); } for (const s of [-1, 1]) { R.box(trim, 21, .12, .28, 0, 8.7, s * 8.4); R.box(trim, .28, .12, 17, s * 10.4, 8.7, 0); }
    // the great dome
    R.box(lime, 10, 1.7, 10, 0, 8.05, 0); R.box(trim, 10.6, .25, 10.6, 0, 9.7, 0); R.cyl(lime, 3.7, 3.5, 0, 9.9, 0, 3.7, 36); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, b = a + Math.PI / 18; R.cyl(trim, .2, 3.1, Math.sin(a) * 4.25, 9.95, Math.cos(a) * 4.25, .18, 10); arched(R, .62, 2.2, Math.sin(b) * 3.68, 10.4, Math.cos(b) * 3.68, trim, PANE(), b); } R.cyl(trim, 4.6, .3, 0, 13.05, 0, 4.7, 40); R.cyl(lime, 3.9, .9, 0, 13.35, 0, 3.9, 36); R.cyl(trim, 4.1, .16, 0, 14.2, 0, 4.1, 40);
    const lathe = (r, h, lip) => new THREE.LatheGeometry(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI / 2; return new THREE.Vector2(lip + (r - lip) * Math.cos(a), h * Math.sin(a)); }), 40), rib = (B, m, r, h, lip, x, y, z, n, t) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; for (let k = 0; k < 9; k++) { const p = k / 9 * Math.PI / 2, q = (k + 1) / 9 * Math.PI / 2, r0 = lip + (r - lip) * Math.cos(p), r1 = lip + (r - lip) * Math.cos(q), y0 = h * Math.sin(p), y1 = h * Math.sin(q), l = Math.hypot(r1 - r0, y1 - y0); B.add(new THREE.BoxGeometry(t, l * 1.04, t), m, x + Math.sin(a) * (r0 + r1) / 2, y + (y0 + y1) / 2, z + Math.cos(a) * (r0 + r1) / 2, a, Math.atan2(r1 - r0, y1 - y0)); } } };
    R.add(lathe(3.95, 5, .85), dome, 0, 14.3, 0); rib(R, mat("#c98f22", { roughness: .3, metalness: .6 }), 4, 5.02, .85, 0, 14.3, 0, 16, .12);
    R.cyl(trim, .95, .22, 0, 19.25, 0, 1, 20); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; R.cyl(trim, .09, 1.3, Math.sin(a) * .74, 19.45, Math.cos(a) * .74, .08, 8); } R.cyl(glow, .4, 1.2, 0, 19.45, 0, .4, 12); R.cyl(dome, .95, .16, 0, 20.75, 0, .95, 20); R.add(new THREE.SphereGeometry(.8, 20, 10, 0, 7, 0, Math.PI / 2), dome, 0, 20.9, 0); R.cyl(dome, .09, 1.5, 0, 21.6, 0, .03, 8); R.ball(dome, .17, 0, 22.1, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = a * 8.7, z = b * 6.7; R.box(lime, 3.3, 1.3, 3.3, x, 8, z); R.box(trim, 3.6, .2, 3.6, x, 9.25, z); R.cyl(lime, 1.3, 1.2, x, 9.4, z, 1.3, 20); for (let i = 0; i < 8; i++) { const q = i / 8 * Math.PI * 2; R.cyl(trim, .1, 1.1, x + Math.sin(q) * 1.42, 9.42, z + Math.cos(q) * 1.42, .1, 8); } R.cyl(trim, 1.6, .16, x, 10.55, z, 1.6, 24); R.add(lathe(1.45, 1.9, .28), copper, x, 10.7, z); rib(R, dome, 1.48, 1.92, .28, x, 10.7, z, 8, .07); R.cyl(dome, .26, .6, x, 12.55, z, .26, 12); R.add(new THREE.ConeGeometry(.32, .75, 12), dome, x, 13.5, z); }
  },
  // ---------- Washington: Union Station, three triumphal arches before a barrel-roofed hall ----------
  dc({ M, R, put }) {
    const lime = mat("limestone"), trim = mat("#f4f0e6"), roof = mat("#8f9a98", { roughness: .7, side: THREE.DoubleSide }), G = gold(), dark = mat("#5d6a70", { roughness: .4 });
    for (const [w, d, x, z] of [[20.6, .3, 0, -8.3], [.3, 16.6, -10.3, 0], [.3, 16.6, 10.3, 0]]) M.box(stone(), w, .8, d, x, 0, z); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) arched(M, 1.5, 3.2, s * 10.2, 1.1, -5.8 + i * 2.9, trim, PANE(), s * Math.PI / 2);
    // the front: piers, three arches, six figures, a high attic with the name
    M.box(pale(), 19, .05, 4.6, 0, 0, 10.6); M.add(arcade(-6.9, 6.9, 7.2, 1.7, [[-4.3, 1.45, 4], [0, 1.45, 4], [4.3, 1.45, 4]]), lime, 0, 0, 8.7);
    for (const x of [-4.3, 0, 4.3]) { M.add(new THREE.TorusGeometry(1.56, .12, 8, 28, Math.PI), trim, x, 4, 10.42); M.box(trim, .5, .75, .3, x, 5.4, 10.4); M.add(new THREE.CircleGeometry(1.45, 24, 0, Math.PI), PANE(), x, 4, 8.72); M.box(dark, 2.9, .1, .1, x, 3.96, 8.76); for (const q of [-.72, 0, .72]) M.box(dark, .06, 1.35 - Math.abs(q) * .4, .08, x + q, 4, 8.76); } for (const x of [-4.3, 4.3]) { M.box(PANE(), 2.9, 3.95, .06, x, .05, 8.74); for (const q of [-1.4, -.7, 0, .7, 1.4]) M.box(dark, .07, 3.95, .1, x + q, .05, 8.77); M.box(dark, 2.9, .08, .1, x, 2.4, 8.77); }
    for (const x of [-6.35, -2.15, 2.15, 6.35]) { M.box(trim, .95, .5, .5, x, 0, 10.62); M.cyl(trim, .31, 4.9, x, .5, 10.72, .27, 20); M.cyl(trim, .27, .35, x, 5.4, 10.72, .42, 14); M.box(trim, 1, .3, .75, x, 5.75, 10.7);
      const X = x, Z = 10.75; M.box(trim, .75, .3, .6, X, 6.05, Z); M.cyl(trim, .27, 1.05, X, 6.35, Z, .2, 12); M.add(new THREE.SphereGeometry(.26, 12, 9).scale(1.15, .9, .75), trim, X, 7.45, Z); M.ball(trim, .15, X, 7.82, Z); }   // a robed figure, simplified
    M.box(trim, 14.4, .34, 2.3, 0, 7.2, 9.6); M.box(lime, 13.4, 1.75, 1.6, 0, 7.54, 9.5); M.box(trim, 13.9, .28, 2, 0, 9.29, 9.55); for (const x of [-5.4, 5.4]) { M.box(trim, 1.7, 1.1, .1, x, 7.85, 10.32); M.ball(G, .3, x, 8.4, 10.36); }
    put(sign(7.4, 1.25, "华盛顿馆", "WASHINGTON DC PAVILION", "#24356e", C.gold, C.white), 0, 8.42, 10.36);
    // wings with their own arches, and the long rail
    for (const s of [-1, 1]) { M.box(lime, 3.1, 5.3, 1, s * 8.45, 0, 8.75); arched(M, 1.7, 3.7, s * 8.45, .6, 9.2, trim); M.box(trim, 3.3, .3, 1.3, s * 8.45, 5.3, 8.8); }
    M.box(trim, 20.6, .3, 16.6, 0, 5.4, 0); for (const s of [-1, 1]) { for (let i = 0; i < 22; i++) R.box(trim, .15, .5, .15, s * 10, 5.7, -8 + i * .76); R.box(trim, .26, .12, 16.4, s * 10, 6.2, 0); }
    // the great vault of the hall
    R.add(new THREE.CylinderGeometry(6.5, 6.5, 15.6, 40, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, .72, 1), roof, 0, 6.1, .1); for (let i = 0; i < 7; i++) R.add(new THREE.TorusGeometry(6.55, .1, 6, 40, Math.PI).scale(1, .72, 1), trim, 0, 6.1, -7.5 + i * 2.5); R.box(lime, 13.4, .75, 15.8, 0, 5.5, .1);
    { const s = new THREE.Shape(); s.absarc(0, 0, 6.5, 0, Math.PI, false); const g = new THREE.ShapeGeometry(s, 30).scale(1, .72, 1); R.add(g, trim, 0, 6.1, 7.92); R.add(g, trim, 0, 6.1, -7.72, Math.PI); } roundel(M, .95, 0, 10.5, 9.7); M.box(trim, 2.6, .3, .9, 0, 9.55, 9.6);
  },
  // ---------- Bonding room: Los Angeles, a mission palace with a clock tower ----------
  bonding({ M, R, put }) {
    const stucco = mat("stucco"), tiles = mat("redtile", { side: THREE.DoubleSide }), blue = mat("azulejo"), wood = mat("#6b4632"), r = L.rng(5);
    const gable = [[4.5, 6.9], [4.5, 7.4], [3.5, 7.5], [3.1, 8.3], ...Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [2.3 * Math.cos(a), 8.5 + 1.5 * Math.sin(a)]; }), [-3.1, 8.3], [-3.5, 7.5], [-4.5, 7.4], [-4.5, 6.9]];
    M.add(arcade(-4.5, 4.5, 8, 1.3, [[0, 1.7, 4.4]], gable), stucco, 0, 0, 8.1); { const w = gable.slice(1, -1); for (let i = 0; i + 1 < w.length; i++) { const [a, b] = w[i], [c, d] = w[i + 1], l = Math.hypot(c - a, d - b); M.box(tiles, l + .1, .14, 1.55, (a + c) / 2, (b + d) / 2, 8.75, 0, 0, Math.atan2(d - b, c - a)); } }
    { const g = new THREE.RingGeometry(1.72, 2.2, 30, 1, 0, Math.PI), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); u.setXY(i, a * 2.2, Math.hypot(p.getX(i), p.getY(i)) > 1.9 ? 1 : 0); } M.add(g, blue, 0, 4.4, 9.42); for (const s of [-1, 1]) M.box(blue, .48, 4.4, .04, s * 1.96, 0, 9.4); }
    M.add(new THREE.CircleGeometry(1.7, 24, 0, Math.PI), PANE(), 0, 4.4, 8.35); M.box(PANE(), 3.4, 1.25, .05, 0, 3.15, 8.33); for (const x of [-1, -.35, .35, 1]) M.box(wood, .07, 2.7, .08, x, 3.15, 8.37); M.box(wood, 3.4, .12, .1, 0, 3.1, 8.37); M.box(wood, 3.4, .08, .1, 0, 4.38, 8.37);
    for (const x of [-8.6, -6.2, 6.2, 8.6]) { arched(M, 1.35, 2.7, x, 1.05, 8.2, wood); M.box(wood, 1.9, .12, .5, x, .92, 8.35); for (let i = 0; i < 4; i++) M.ball(mat(["#d9437a", "#f0a43c"][i % 2]), .13, x - .6 + i * .4, 1.14, 8.42); } for (const s of [-1, 1]) { M.box(blue, 5.4, .85, .06, s * 7.35, 0, 8.2); M.box(mat("#2f6fa8"), 5.4, .07, .1, s * 7.35, .85, 8.2); for (let i = 0; i < 5; i++) arched(M, 1.2, 2.6, s * 10.2, 1.2, -6 + i * 3, wood, PANE(), s * Math.PI / 2); }
    R.add(sweptRoof(20, 16, 3, 1, 0), tiles, 0, 5.2, 0); R.box(stucco, 20.6, .3, 16.6, 0, 5.05, 0);
    // clock tower
    { const x = 6.9, z = 2.9; R.box(stucco, 3.6, 8.2, 3.6, x, 5.2, z); R.box(blue, 3.75, .5, 3.75, x, 12.4, z); R.box(tiles, 4.1, .2, 4.1, x, 13.4, z); R.box(stucco, 2.9, 2.6, 2.9, x, 13.6, z); for (const [a, b, q] of [[0, 1, 0], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2], [0, -1, Math.PI]]) { arched(R, 1, 1.9, x + a * 1.44, 13.9, z + b * 1.44, wood, glow, q); const c = plane(2.3, 2.3, 110, (g, W) => { g.clearRect(0, 0, W, W); g.fillStyle = "#fbf6e8"; g.strokeStyle = C.navy; g.lineWidth = W * .05; g.beginPath(); g.arc(W / 2, W / 2, W * .46, 0, 7); g.fill(); g.stroke(); g.translate(W / 2, W / 2); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = C.navy; g.fillRect(-W * .012, -W * .41, W * .024, i % 3 === 2 ? W * .1 : W * .055); } g.lineCap = "round"; g.lineWidth = W * .035; g.beginPath(); g.moveTo(0, 0); g.lineTo(-W * .17, -W * .12); g.stroke(); g.strokeStyle = C.red; g.lineWidth = W * .025; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * .19, -W * .26); g.stroke(); }); c.material.alphaTest = .5; c.position.set(x + a * 1.83, 10.7, z + b * 1.83); c.rotation.y = q; (R.keep ||= []).push(c); } R.box(tiles, 3.4, .2, 3.4, x, 16.2, z); R.add(new THREE.ConeGeometry(2, 2.3, 8), tiles, x, 17.5, z); R.cyl(gold(), .06, 1.2, x, 18.5, z, .02, 8); R.ball(gold(), .16, x, 18.75, z); }
    for (const [x, n] of [[-9.6, 16], [4.9, 9], [-4.8, 9]]) for (let i = 0; i < n; i++) M.add(new THREE.IcosahedronGeometry(.3 + r() * .22, 1), mat(["#d9437a", "#c22f68", "#5d8f3a"][i % 3], { flatShading: true }), x + (r() - .5) * 1, 3 + r() * 2.2, 8.4 + r() * .25);
    put(sign(5.6, 1.12, "洛杉矶交流厅", "BONDING ROOM · LOS ANGELES", "#b5532f"), 0, 7.35, 9.5); roundel(M, .72, 0, 8.95, 9.46);
  },
  // ---------- BCEA: a bridge palace. Nanjing's porcelain tower and Washington's obelisk, joined by one bridge ----------
  bcea({ M, R }) {
    const { x: tx, z: tz } = L.PORCH.tower, glaze = mat("glaze", { roughness: .25 }), green = mat("#2c8a68", { roughness: .3 }), yellow = mat("#dfa233", { roughness: .3 }), G = gold(), marble = mat("#f4f1e8", { roughness: .6 }), lower = mat("#e9e3d5", { roughness: .6 });
    const oct = (B, m, r0, r1, h, x, y, z) => B.add(new THREE.CylinderGeometry(r1, r0, h, 8).rotateY(Math.PI / 8), m, x, y + h / 2, z);
    oct(M, pale(), 1.75, 1.65, .4, -tx, 0, tz); oct(M, glaze, 1.48, 1.48, 5, -tx, .4, tz); for (let i = 0; i < 8; i += 2) { const a = i * Math.PI / 4; arched(M, .7, 1.9, -tx + Math.sin(a) * 1.37, 1.3, tz + Math.cos(a) * 1.37, green, mat("#b8322c"), a); }
    let y = 5.3; for (let i = 0; i < 9; i++) { const r = 1.46 - i * .075, m = i % 2 ? yellow : green; oct(R, m, r * 1.55, r * 1.02, .34, -tx, y, tz); oct(R, G, r * 1.57, r * 1.57, .05, -tx, y - .03, tz); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; R.ball(G, .06, -tx + Math.sin(a) * r * 1.5, y - .1, tz + Math.cos(a) * r * 1.5); } if (i === 8) break; oct(R, glaze, r * .97, r * .95, 1.02, -tx, y + .3, tz); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; R.box(k % 2 ? green : mat("#b8322c"), .3, .56, .06, -tx + Math.sin(a) * r * .89, y + .48, tz + Math.cos(a) * r * .89, a); } y += 1.32; }
    oct(R, green, .9, .2, .7, -tx, y + .3, tz); R.cyl(G, .07, 2.2, -tx, y + .9, tz, .03, 8); for (let i = 0; i < 5; i++) R.add(new THREE.TorusGeometry(.26 - i * .035, .05, 6, 16).rotateX(Math.PI / 2), G, -tx, y + 1.2 + i * .25, tz); R.ball(G, .16, -tx, y + 3.1, tz);
    // the obelisk: the lower third is a slightly different marble, as on the real one
    const ob = (B, m, s0, s1, y0, y1) => B.add(new THREE.CylinderGeometry(s1 / Math.SQRT2, s0 / Math.SQRT2, y1 - y0, 4).rotateY(Math.PI / 4), m, tx, (y0 + y1) / 2, tz); M.box(pale(), 3, .4, 3, tx, 0, tz); ob(M, lower, 2.25, 2.06, .4, 5.4); ob(R, marble, 2.06, 1.62, 5.4, 17.2); ob(R, marble, 1.62, .02, 17.2, 19);
    // one golden bridge between them
    const Y = x => 9 + 5.9 * (1 - (x / 7.9) ** 2), pts = k => Array.from({ length: 33 }, (_, i) => { const x = -7.9 + i * 15.8 / 32; return new THREE.Vector3(x, Y(x) + k, 0); }); for (const z of [8.95, 9.95]) for (const k of [0, .95]) R.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts(k)), 48, .13, 8), G, 0, 0, z); for (let i = 0; i <= 16; i++) { const x = -7.9 + i * 15.8 / 16; R.box(G, .09, .95, .09, x, Y(x), 9.95); R.box(G, .09, .95, .09, x, Y(x), 8.95); R.box(G, .09, .09, 1, x, Y(x) + .9, 9.45); if (i < 16) { const x2 = x + 15.8 / 16, dy = Y(x2) + (i % 2 ? .95 : -.95) - Y(x) , a = Math.atan2(dy, 15.8 / 16); R.box(G, Math.hypot(dy, 15.8 / 16), .06, .06, (x + x2) / 2, (Y(x) + Y(x2)) / 2 + .45, 9.95, 0, 0, a); } }
    roundel(R, 2.75, 0, 11.1, 10.05); for (const x of [-1.6, 1.6]) R.cyl(G, .05, 1.2, x, 13.2, 9.95, .05, 6);
  },
};
/** Beams, columns and wall paintings, so that each room belongs to its region too. */
export function furnish({ b, M, put }, poster, content) {
  const w2 = b.w / 2, d2 = b.d / 2, h = b.h, X = content.exhibits, G = gold(), art = (id, x, y, z, ry, frame, w = 3.4, t = X[id]) => put(poster(id, t.zh.title.replace(/^这座楼来自：/, ""), t.en.title.replace("This building comes from ", ""), frame, w, w * .88), x, y, z, ry), beams = (m, t, trim) => { const n = Math.round(b.d / 3); for (let i = 1; i < n; i++) { const z = -d2 + i * b.d / n; M.box(m, b.w - .4, t, t * .8, 0, h - t, z); if (trim) M.box(trim, b.w - .4, .05, t * .8 + .06, 0, h - t - .03, z); } };
  if (b.id === "hebei") { const red = mat("#a8281f", { roughness: .5 }); for (const s of [-1, 1]) for (const z of [-8.4, -5.2, -1.5, 8.4]) { M.cyl(red, .2, h - .4, s * (w2 - .5), .06, z, .19, 14); M.cyl(pale(), .32, .2, s * (w2 - .5), .06, z, .26, 14); } art("arch-hebei", w2 - .22, 2.75, 3.2, -Math.PI / 2, C.red, 4); }
  if (b.id === "iowa") { const t = mat("#fffaf0"); beams(t, .36, G); for (const s of [-1, 1]) for (const z of [-8.6, -5.2, 5.6, 8.5]) { M.box(t, .3, h - .4, .7, s * (w2 - .32), .06, z); M.box(G, .36, .18, .8, s * (w2 - .32), h - .6, z); } }
  if (b.id === "dc") {   // ribs of a vault with gold on their edges, and the board of departures
    const t = mat("#faf6ec"); for (const z of [-7, -2.7, 3.5, 7.2]) { const s = new THREE.Shape(); s.moveTo(-w2 + .2, h); s.lineTo(w2 - .2, h); s.lineTo(w2 - .2, 3.1); for (let k = 0; k <= 28; k++) { const a = k / 28 * Math.PI; s.lineTo((w2 - .55) * Math.cos(a), 3.1 + 2.02 * Math.sin(a)); } s.lineTo(-w2 + .2, 3.1); M.add(new THREE.ExtrudeGeometry(s, { depth: .45, bevelEnabled: false }), t, 0, 0, z - .22); for (const q of [-1, 1]) for (let k = 0; k < 24; k++) { const a = (k + .5) / 24 * Math.PI; M.box(G, .5, .12, .04, (w2 - .5) * Math.cos(a), 3.12 + 2.06 * Math.sin(a), z + q * .24, 0, 0, Math.atan2(2.02 * Math.cos(a), -(w2 - .55) * Math.sin(a))); } for (const q of [-1, 1]) { M.box(t, .4, 3.05, .75, q * (w2 - .38), .06, z); M.box(G, .46, .14, .82, q * (w2 - .38), 2.98, z); } }
    const rows = [["现在", "NOW", "华盛顿岛", "WASHINGTON ISLAND", "走到大厅尽头", "END OF THE HALL"], ["随时", "ANY TIME", "爱荷华岛", "IOWA ISLAND", "在爱荷华馆上车", "FROM IOWA PAVILION"], ["以后", "LATER", "洛杉矶岛", "LOS ANGELES", "还在画图纸", "STILL ON PAPER"]]; put(plane(5.4, 2, 210, (g, W, H) => { g.fillStyle = "#14171c"; g.fillRect(0, 0, W, H); g.fillStyle = "#f1c65b"; g.font = `800 ${H * .115}px ${FONT}`; g.textBaseline = "middle"; g.fillText("出发  DEPARTURES", W * .04, H * .12); rows.forEach((q, i) => { const y = H * (.34 + i * .245); g.fillStyle = "#23282f"; for (const [x, w] of [[.03, .17], [.22, .4], [.64, .33]]) g.fillRect(W * x, y - H * .105, W * w, H * .21); [[.045, 0], [.235, 2], [.655, 4]].forEach(([x, k]) => { g.fillStyle = i === 2 ? "#9aa0a6" : "#fff"; g.font = `700 ${H * .092}px ${FONT}`; g.fillText(q[k], W * x, y - H * .035); g.font = `600 ${H * .05}px ${FONT}`; g.fillStyle = "#f1c65b"; g.fillText(q[k + 1], W * x, y + H * .062); }); }); }), -w2 + .3, 2.35, .4, Math.PI / 2); M.box(mat("#2b3138"), .1, 2.2, 5.6, -w2 + .22, 1.25, .4);
    for (const [id, x] of [["dc-mall", -5.4], ["dc-cherry", 5.4]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.59), new THREE.MeshBasicMaterial({ color: "#d8d2c4", toneMapped: false })); new THREE.TextureLoader().load(X[id].image, m => { m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; o.material.map = m; o.material.color.set("#fff"); o.material.needsUpdate = true; }); put(o, x, 2.35, -d2 + .32); M.box(G, 4.86, 2.85, .06, x, .925, -d2 + .27); }
  }
  if (b.id === "bonding") { beams(mat("#6b4632"), .36, mat("azulejo")); art("arch-bonding", -w2 + .24, 2.8, -3, Math.PI / 2, "#b5532f"); art("chapters", -w2 + .24, 2.8, 2.6, Math.PI / 2, C.navy); }
}
export function buildPalace(ctx) { palaces[ctx.b.id]?.(ctx); }
