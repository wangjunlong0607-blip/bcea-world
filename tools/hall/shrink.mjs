// Makes the model small: only what is used, whole numbers instead of decimals, pictures as webp, then gzip (the page unpacks it itself).
// npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions sharp
import { NodeIO } from "@gltf-transform/core"; import { ALL_EXTENSIONS } from "@gltf-transform/extensions"; import { dedup, prune, quantize, textureCompress, weld } from "@gltf-transform/functions"; import sharp from "sharp"; import fs from "node:fs"; import zlib from "node:zlib";
const [, , a, b] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS), d = await io.read(a); let far = 0;
export const UV = 32;   // picture positions are stored divided by this; hall.js multiplies them back
for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const t = p.getMaterial()?.getBaseColorTexture(), n = m.getName(), u = p.getAttribute("TEXCOORD_0"); if (!t) p.setAttribute("TEXCOORD_0", null); else { const c = u.clone(), v = c.getArray().slice(); for (const k of [0, 1]) { let lo = 1e9, hi = -1e9; for (let i = k; i < v.length; i += 2) { lo = Math.min(lo, v[i]); hi = Math.max(hi, v[i]); } if (Math.max(-lo, hi) > UV) { const by = Math.round((lo + hi) / 2); for (let i = k; i < v.length; i += 2) v[i] -= by; } }   // a pattern that repeats looks the same moved by whole steps
    for (let i = 0; i < v.length; i++) { far = Math.max(far, Math.abs(v[i])); v[i] /= UV; } p.setAttribute("TEXCOORD_0", c.setArray(v)); }
  if (n !== "int" && n !== "ext") p.setAttribute("TEXCOORD_1", null);
}
if (far > UV) throw new Error("picture positions too large: " + far);
await d.transform(dedup(), prune({ keepAttributes: true, keepExtras: true }), weld(), quantize({ quantizePosition: 16, quantizeNormal: 8, quantizeTexcoord: 14, quantizeColor: 8, quantizationVolume: "mesh" }), textureCompress({ encoder: sharp, targetFormat: "webp", quality: 82 }), prune({ keepAttributes: true, keepExtras: true }));
const raw = await io.writeBinary(d), gz = zlib.gzipSync(raw, { level: 9 }); fs.writeFileSync(b, JSON.stringify({ about: "A 3D model: a glb file, gzipped, as base64. Made in Blender by the scripts in tools.", glb: gz.toString("base64") })); let n = 0; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) n += p.getIndices().getCount() / 3; console.log("model", raw.length >> 10, "KB, packed", gz.length >> 10, "KB,", d.getRoot().listNodes().length, "nodes,", n, "different triangles, uv up to", far.toFixed(1));
