// The ring you walk through. In it you see the place on the other side, moving a little as if through water.
import * as THREE from "../vendor/three.js";
import { C, mat, sign } from "./paint.js";
import { Batch } from "./kit.js";
export function buildPortal(p, { image, zh, en, corn = true, ticks }) {
  const g = new THREE.Group(), M = new Batch(), gold = mat(C.gold, { roughness: .3, metalness: .5 }), pale = mat("#f3ede0"), Y = 1.95, R = 1.72; g.position.set(p.x, 0, p.z); g.rotation.y = p.rot * Math.PI / 2;
  M.add(new THREE.TorusGeometry(R + .16, .17, 14, 64), gold, 0, Y, 0); M.add(new THREE.TorusGeometry(R + .42, .07, 10, 64), gold, 0, Y, 0); M.box(pale, 4.7, .16, 1.5, 0, 0, 0); for (const s of [-1, 1]) { M.box(pale, .5, 1.1, .6, s * 1.95, .1, 0); M.box(gold, .56, .08, .66, s * 1.95, 1.18, 0); }
  // round the ring: ears of wheat and corn leaves, or stars
  if (!corn) for (let i = 0; i < 13; i++) { const a = -.86 * Math.PI + i * 1.72 * Math.PI / 12, r = R + .5, s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const q = k * Math.PI / 5, w = k % 2 ? .07 : .17; s.lineTo(Math.sin(q) * w, Math.cos(q) * w); } M.add(new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }).translate(0, 0, -.04), i % 2 ? gold : pale, Math.sin(a) * r, Y + Math.cos(a) * r, 0); }
  else for (let i = 0; i < 26; i++) { const a = -.95 * Math.PI + i * 1.9 * Math.PI / 25, r = R + .46, x = Math.sin(a) * r, y = Y + Math.cos(a) * r; if (y < 1.1) continue; M.add(new THREE.SphereGeometry(.17, 8, 6).scale(.42, 1, .42), i % 2 ? gold : mat("#7ba04a"), x, y, i % 2 ? .1 : -.1, 0, 0, -a - (a > 0 ? 1 : -1) * .7); }
  const u = { t: { value: 0 }, map: { value: null }, on: { value: 0 }, eye: { value: new THREE.Vector3() } }, disc = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u, toneMapped: false, vertexShader: "varying vec2 q;varying vec3 v;void main(){q=uv;vec4 w=modelMatrix*vec4(position,1.);v=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: `uniform sampler2D map;uniform float t,on;varying vec2 q;varying vec3 v;void main(){vec2 c=q-.5;float r=length(c)*2.;vec3 d=normalize(v);vec2 k=c*.8/(1.+.12*r)-d.xy/max(.35,abs(d.z))*.07;float w=sin(r*22.-t*3.2)*.006*smoothstep(.15,1.,r);k+=normalize(c+1e-4)*w;vec3 s=mix(vec3(.98,.80,.52),texture2D(map,clamp(k+.5,0.,1.)).rgb,on);float e=smoothstep(.72,1.,r);float a=atan(c.y,c.x);float f=.6+.4*sin(a*7.+t*1.4)*sin(a*3.-t);s=mix(s,vec3(1.,.90,.66),e*(.55+.35*f));gl_FragColor=vec4(s,1.);
    #include <colorspace_fragment>
    }` })); disc.position.set(0, Y, 0); g.add(disc); new THREE.TextureLoader().load(image, m => { m.colorSpace = THREE.SRGBColorSpace; u.map.value = m; u.on.value = 1; });
  M.flush(g); for (const s of [1, -1]) { const o = sign(3.1, .72, zh, en, C.navy, C.gold, "#fff"); o.position.set(0, Y + R + .86, s * .08); o.rotation.y = s > 0 ? 0 : Math.PI; g.add(o); }
  // sparks drifting in
  const n = 46, b = new THREE.BufferGeometry(), at = new Float32Array(n * 3); b.setAttribute("position", new THREE.BufferAttribute(at, 3)); const o = new THREE.Points(b, new THREE.PointsMaterial({ color: "#ffd98a", size: .07, transparent: true, opacity: .9, depthWrite: false, toneMapped: false })); o.frustumCulled = false; g.add(o);
  ticks.push(t => { u.t.value = t; for (let i = 0; i < n; i++) { const k = (t * .22 + i / n) % 1, a = i * 2.4 + t * .25, r = (R + .5) * (1 - k * .75); at[i * 3] = Math.sin(a) * r; at[i * 3 + 1] = Y + Math.cos(a) * r; at[i * 3 + 2] = (1 - k) * 1.1; } b.attributes.position.needsUpdate = true; });
  return g;
}
