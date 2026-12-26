// Taking a side: the board with the count, and the three mats to stand on. Used in Hebei (floor 2) and in the Town Hall in Iowa.
import * as THREE from "../vendor/three.js";
import { mat, plane, FONT, SERIF } from "./paint.js";
export const SIDE = ["#c3202c", "#e2ae4a", "#2f7f86"];
export function voteBoard(w, h) {
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 1280; c.height = 520; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
  const fitted = (t, k, font, wide, x, y, bold = 700) => { do g.font = `${bold} ${k--}px ${font}`; while (g.measureText(t).width > wide); g.fillText(t, x, y); };
  /** q: question, one side, the other. w: words. n: how many stand on each mat. res: the result in one line. */
  const draw = (q, w, n, res) => { g.fillStyle = "#23453c"; g.fillRect(0, 0, 1280, 520); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; fitted(q[0], 62, SERIF, 1180, 640, 74); const all = n[0] + n[1] + n[2] || 1; [q[1], w.undecided, q[2]].forEach((t, i) => { const x = 225 + i * 415; g.fillStyle = "#ffffff1f"; g.fillRect(x - 180, 146, 360, 226); g.fillStyle = SIDE[i]; g.fillRect(x - 180, 372 - 226 * n[i] / all, 360, 226 * n[i] / all); g.fillStyle = "#fff"; g.font = `800 112px ${FONT}`; g.fillText(n[i], x, 236); fitted(t, 38, FONT, 335, x, 332); }); g.fillStyle = "#ffe08a"; fitted(res, 46, FONT, 1180, 640, 446); map.needsUpdate = true; };
  return { mesh, draw };
}
export function voteMats(M, group, vote, y) {
  const label = (t, c) => plane(.9, .5, 130, (q, W, H) => { q.fillStyle = "#fff"; q.fillRect(0, 0, W, H); q.fillStyle = c; q.textAlign = "center"; q.textBaseline = "middle"; q.font = `800 ${H * .56}px ${FONT}`; q.fillText(t, W / 2, H * .54); });
  vote.mats.forEach((m, i) => { M.cyl(mat(SIDE[i]), vote.r, .03, m.lx, y + .02, m.lz, vote.r, 40); M.add(new THREE.RingGeometry(vote.r - .14, vote.r - .06, 48).rotateX(-Math.PI / 2), mat("#ffffff"), m.lx, y + .056, m.lz); const q = label(["←", "?", "→"][i], SIDE[i]); q.rotation.x = -Math.PI / 2; q.position.set(m.lx, y + .06, m.lz + .1); group.add(q); });
}
