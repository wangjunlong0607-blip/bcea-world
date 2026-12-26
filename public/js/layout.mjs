// The park as plain numbers (metres). Shared by the browser, the server and the tests. No graphics here.
// x runs west to east, z runs north to south. Visitors arrive in the south and look north.
export const SPAWN = { x: 0, z: 45, a: Math.PI };
export const BOUNDS = { x0: -48, x1: 48, z0: -55, z1: 54 };
// The park floats: its edge is a rounded rectangle. inland() is 1 at the edge and smaller inside.
export const ISLAND = { a: 53, b: 60, safe: 0.955 };
export const inland = (x, z) => ((x / ISLAND.a) ** 4 + (z / ISLAND.b) ** 4) ** 0.25;
export const GATE_Z = 50;
export const BODY = 0.35;
export const BRIDGE = { z: 23, half: 7, w: 5.2, rise: 1.9 };
export const POND = { x0: -17, x1: 17, z0: 17.5, z1: 28.5 };
const WALL = 0.35, H = 4;

// The bridge that visitors build together. It leaves the east side of the city: first a stone arch after the Zhaozhou Bridge in Hebei, then planks laid by pairs of visitors, then a red covered bridge like those in Madison County, Iowa.
// x0..x1 the stone part, x1..x2 one hundred planks, x2..x3 the covered bridge, x4 the end of the far shore. half: how far from the middle one can walk.
export const SPAN = { z: 3.5, x0: 50.4, x1: 66, step: 0.5, n: 100, x2: 116, x3: 130, x4: 142, half: 1.55, y: 1.1, rise: 1.5, sag: 1.5 };
/** How many planks have been laid. The page and the server both keep it up to date. */
export const laid = { n: 0 };
export function lay(n) { if (n === laid.n) return; laid.n = n; open.clear(); }
/** How far out one can walk now. */
export const spanEnd = () => (laid.n >= SPAN.n ? SPAN.x4 : SPAN.x1 + laid.n * SPAN.step - 0.3);
export function spanHeight(x) {
  const q = SPAN; if (x <= q.x0) return 0; if (x < q.x1) { const t = (x - q.x0) / (q.x1 - q.x0); return q.y * t + (q.rise - q.y / 2) * 4 * t * (1 - t); }
  if (x < q.x2) { const t = (x - q.x1) / (q.x2 - q.x1); return q.y - q.sag * 4 * t * (1 - t); } return q.y;
}
/** Tables for two at the foot of the bridge. Side A looks south, side B north. */
export const TABLES = [[42.2, -2.9], [47.2, -2.9], [42.2, 9.9], [47.2, 9.9]].map(([x, z], i) => ({ id: `table-${i + 1}`, x, z, r: 2.05, seat: { A: { x, z: z - 1.02, a: 0 }, B: { x, z: z + 1.02, a: Math.PI } } }));
export const tableAt = (x, z) => TABLES.find(t => Math.hypot(t.x - x, t.z - z) < t.r) || null;

/** The board that shows how far the bridge has come. */
export const SIGN = { x: 49.2, z: 7.1, a: -1.92 };

// Each building is drawn facing +z, then turned by quarter turns (rot).
export const BUILDINGS = [
  { id: "bcea", zh: "BCEA 馆", en: "BCEA Pavilion", x: -23, z: 39.5, w: 20, d: 18, rot: 1, doors: [0], h: 5 },
  { id: "hall", zh: "云端会议厅", en: "Assembly Hall", x: 0, z: -37, w: 34, d: 30, rot: 0, doors: [0], h: 11, door: 6 },
  { id: "hebei", zh: "河北馆", en: "Hebei Pavilion", x: -31, z: -10, w: 22, d: 18, rot: 1, doors: [0], h: 5.4 },
  { id: "iowa", zh: "爱荷华馆", en: "Iowa Pavilion", x: 31, z: -10, w: 22, d: 18, rot: 3, doors: [0], h: 5.6 },
  { id: "dc", zh: "华盛顿馆", en: "Washington DC Pavilion", x: -31, z: 14.5, w: 20, d: 16, rot: 1, doors: [0], h: 5.4 },
  { id: "bonding", zh: "洛杉矶交流厅", en: "Los Angeles Bonding Room", x: 30, z: 19, w: 20, d: 16, rot: 3, doors: [0], h: 5.2 },
];
// ---------- floors ----------
// A visitor upstairs carries z + 1000 for each floor. So walls, rooms and hearing all work floor by floor with the same rules.
export const FLOOR = 1000, floorOf = z => Math.max(0, Math.round(z / FLOOR)), flat = z => z - floorOf(z) * FLOOR;
/** Floors above the ground, in each building's own metres. y: height of the floor; w, d: how far you can walk; room: the walls inside. */
export const LEVELS = { hebei: [{ y: 5.5, w: 23, d: 19.2, room: { w: 17, d: 12 } }, { y: 9.9, w: 16.8, d: 11.8 }] };
/** Stairs from floor f to f + 1. They rise towards the smaller x or z. */
export const STAIRS = [
  { b: "hebei", f: 0, axis: "x", x0: -1, x1: 8, z0: -8.8, z1: -6.7, y0: 0.06, y1: 5.5, top: { x: -3.6, z: -2.6 }, sign: { x: 9.5, z: -8.7 } },
  { b: "hebei", f: 1, axis: "z", x0: -8.3, x1: -6.5, z0: -3, z1: 4.4, y0: 5.5, y1: 9.9, sign: { x: -7.4, z: 5.8 } },
];
// ---------- the Iowa island ----------
// It floats far to the east, so nobody on it is near, seen from or heard in the city. ISLE.x is added to every number below.
export const ISLE = { id: "iowa", zh: "爱荷华岛", en: "Iowa Island", x: 2000, mid: -22, bounds: { x0: -89, x1: 40.4, z0: -62.5, z1: 63 }, land: { id: "iowa-land", zh: "马斯卡廷", en: "Muscatine" } };
/** The second island: the National Mall in Washington, much shortened. West is Lincoln, east is the Capitol, north the White House. */
export const MALL = { id: "dc", zh: "华盛顿岛", en: "Washington Island", x: 4000, mid: 8, bounds: { x0: -90, x1: 109, z0: -97.5, z1: 57.5 }, land: { id: "dc-land", zh: "国家广场", en: "The National Mall" } };
export const ISLES = { iowa: ISLE, dc: MALL }, isleOf = x => (x > 3000 ? "dc" : x > 1000 ? "iowa" : null);
const at = (o, dx = ISLE.x) => ({ ...o, x: o.x + dx });
// The town follows Muscatine, Iowa: the river on the east side of Second Street, the courthouse at its north end, the house on Bonnie Drive in the north-west, near the school.
export const TOWN = [
  { id: "townhall", zh: "县法院议事厅", en: "Courthouse Hall", x: 0, z: -37.5, w: 18, d: 16, rot: 0, doors: [0], door: 2.6, h: 4.8, ceil: 4.4, top: 11.5, y: 0.45, out: 1.7 },
  { id: "diner", zh: "第二街小餐馆", en: "Second Street Diner", x: -14.4, z: 23, w: 15, d: 11, rot: 1, doors: [0], door: 2.2, h: 3.5, ceil: 3.3, top: 4.4, y: 0.12, out: 1 },
  { id: "store", zh: "街角便利店", en: "Corner Store", x: -21, z: 45.4, w: 11, d: 9, rot: 1, doors: [0], door: 2, h: 3.5, ceil: 3.1, top: 4.6, y: 0.12, out: 1 },
  // step: you come in half way between two floors, as in the real house, and climb up. (y: the entry; x: its middle; z0..z1: the stairs)
  { id: "house", zh: "中美友谊屋", en: "Sino-US Friendship House", x: -33.5, z: 12.5, w: 20, d: 10.5, rot: 0, doors: [1], door: 1.5, h: 5, ceil: 2.9, top: 7, y: 1.75, out: 1.5, step: { y: 0.45, x: 1, w: 2.3, z0: 0.9, z1: 3.7 } },
  { id: "farm", zh: "农舍", en: "Farmhouse", x: -44, z: 52, w: 15, d: 10.5, rot: 2, doors: [0], door: 1.8, h: 3.5, ceil: 3.1, top: 9.5, y: 0.42, out: 2.7 },
  { id: "school", zh: "高中", en: "High School", x: -69.5, z: 11.5, w: 34, d: 21, rot: 0, doors: [0], door: 3, h: 3.6, ceil: 3.3, top: 4.7, y: 0.12, out: 1.6 },
].map(b => ({ ...at(b), isle: "iowa" })).concat([
  // run: how far the steps reach out in front of the landing; stair: half their width
  { id: "capitol", zh: "国会大厦", en: "The Capitol", x: 62, z: 0, w: 72, d: 22, rot: 3, doors: [0], door: 3, h: 7.4, ceil: 7.2, top: 9, y: 1.5, out: 3, run: 3.6, stair: 7 },
  { id: "court", zh: "最高法院", en: "The Supreme Court", x: 98, z: -17, w: 24, d: 20, rot: 3, doors: [0], door: 3, h: 6.6, ceil: 6.1, top: 9, y: 1.5, out: 4.4, run: 3.6, stair: 6 },
  { id: "lincoln", zh: "林肯纪念堂", en: "Lincoln Memorial", x: -73, z: 0, w: 22, d: 14, rot: 1, doors: [0], door: 7, h: 7.6, ceil: 7.1, top: 11, y: 2.4, out: 4.6, run: 7, stair: 9 },
  { id: "rowhouse", zh: "国会山联排屋", en: "Capitol Hill Row House", x: 68, z: -57, w: 7.6, d: 15, rot: 0, doors: [-2.1], door: 1.3, h: 3.6, ceil: 2.9, top: 10, y: 0.9, out: 0.9, run: 1.7, stair: 0.9 },
].map(b => ({ ...at(b, MALL.x), isle: "dc", h: b.h + b.y, top: b.top + b.y })));
/** Inner walls, in each building's own metres: from (x0, z0) to (x1, z1). open: door openings; pass: a hatch you see through but cannot walk through (from, to, bottom, top); glass: a window. m: what the wall is covered with on its +z or -x side, and on the other. The Blender model reads this too. */
export const PLAN = {
  // a small-town high school: a lobby with the office beside it, one long corridor of lockers, classrooms to the south, gym and cafeteria to the north
  school: [
    [-16.87, 3.4, -3.5, 3.4, { open: [[-15.4, -13.8]], glass: [[-12.6, -10.4, 1.95, 2.6]] }], [3.5, 3.4, 16.87, 3.4, { open: [[8, 9.6], [11.3, 13.1]], glass: [[4.2, 7.2, 1.95, 2.6], [13.6, 16.3, 0.9, 2.3]] }],
    [-16.87, -0.2, 16.87, -0.2, { open: [[-7.2, -5], [6.4, 8.9]], glass: [[9.5, 12.4, 0.9, 2.3]] }],
    [-9.5, 3.4, -9.5, 10.37], [-3.5, 3.4, -3.5, 10.37, { open: [[4.2, 5.8]], glass: [[6.4, 9.4, 1, 2.3]] }], [3.5, 3.4, 3.5, 10.37], [10.2, 3.4, 10.2, 10.37],
    [0.5, -10.37, 0.5, -0.2], [4.3, -10.37, 4.3, -0.2], [12.9, -2.5, 12.9, -0.2],
  ],
  // a farmhouse with a hall and stairs in the middle: kitchen on one side, living room on the other, mudroom and bathroom at the back
  farm: [
    [-1.25, -5.12, -1.25, 5.12, { open: [[1, 2.9]] }], [1.75, -5.12, 1.75, 5.12, { open: [[3.2, 4.85]] }],
    [-1.25, -2.2, 1.75, -2.2, { open: [[-1, 0.3]] }], [1.75, -1.75, 7.37, -1.75, { open: [[2.2, 3.7]] }],
  ],
  // a split-level: living, dining and kitchen in one L on the right; on the left a hallway with bedrooms and a bathroom
  house: [
    [-9.87, 0.95, -0.15, 0.95, { open: [[-7.1, -5.7], [-3.5, -1.9]] }], [-9.87, -0.95, -0.15, -0.95, { open: [[-8.2, -6.8], [-2.4, -1.1]] }],
    [-5.3, 0.95, -5.3, 5.12], [-0.15, 0.95, -0.15, 5.12], [-5.3, -5.12, -5.3, -0.95], [-3.2, -5.12, -3.2, -0.95], [-0.15, -5.12, -0.15, -0.95],
  ],
  // the wall between counter and kitchen, with the hatch the plates come through; a short passage to the restroom
  diner: [[-7.37, -2.9, 3.5, -2.9, { pass: [[-4.7, -1, 1.15, 1.95]] }], [3.5, -5.37, 3.5, -2.9], [5.3, -5.37, 5.3, -2.9], [5.3, -2.9, 7.37, -2.9]],
  store: [[3.3, -4.37, 3.3, -2.3], [3.3, -2.3, 5.37, -2.3]],
  // an entrance hall with the county's service window, then the meeting room
  townhall: [[-8.87, 4.6, 8.87, 4.6, { open: [[-1.3, 1.3]] }]],
  // the Capitol as it really lies: the House in the south wing, the Senate in the north wing, the Rotunda between them; two rooms of ours for the committee and the conference, and the President's Room on the Senate side
  capitol: [
    [15.2, -10.87, 15.2, 10.87, { open: [[-1.1, 1.1]] }], [-15.2, -10.87, -15.2, 10.87, { open: [[-1.1, 1.1]] }],
    [-15.2, 1.9, -8.6, 1.9, { open: [[-12.7, -11]] }], [-15.2, -1.9, -8.6, -1.9, { open: [[-12.7, -11]] }],
    [8.6, 1.9, 8.6, 10.87], [-8.6, 1.9, -8.6, 10.87], [-8.6, -10.87, -8.6, -1.9], [8.6, -10.87, 8.6, -1.9],
  ],
  // the Great Hall, then the courtroom
  court: [[-11.87, 3.6, 11.87, 3.6, { open: [[-1.4, 1.4]] }]],
  // one narrow house of a row: living room, dining room, kitchen, one behind the other, with the stairs along the wall
  rowhouse: [[-3.67, -3.1, 3.67, -3.1, { open: [[-0.6, 2.2]] }], [-1.75, -5.4, -1.75, -3.1], [-3.67, -5.4, -1.75, -5.4]],
};
export const building = id => BUILDINGS.find(b => b.id === id) || TOWN.find(b => b.id === id);
export function toWorld(b, x, z) {
  const [rx, rz] = [[x, z], [z, -x], [-x, -z], [-z, x]][b.rot];
  return { x: b.x + rx, z: b.z + rz };
}
export function toLocal(b, x, z) {
  const dx = x - b.x, dz = z - b.z;
  const [lx, lz] = [[dx, dz], [-dz, dx], [-dx, -dz], [dz, -dx]][b.rot];
  return { x: lx, z: lz };
}

export const boxes = [], circles = [], walls = [];   // walls: also drawn, per building
const addBox = (x0, z0, x1, z1, h = 1) => boxes.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), h });
export function localBox(b, cx, cz, w, d, h) {
  const p = toWorld(b, cx - w / 2, cz - d / 2), q = toWorld(b, cx + w / 2, cz + d / 2);
  addBox(p.x, p.z, q.x, q.z, h);
}
export const DOOR = 3.2, lintels = [];   // lintels: things overhead, from y0 up to h. Only the camera cares.
function lintel(b, cx, cz, w, d = WALL, y0 = 3.05, h = b.h || H) { localBox(b, cx, cz, w, d, h); lintels.push({ ...boxes.pop(), y0 }); }
const post = (b, x, z, r, h) => { const p = toWorld(b, x, z); circles.push({ x: p.x, z: p.z, r, h }); };
function wall(b, cx, cz, w, d, part) { const h = b.h || H; localBox(b, cx, cz, w, d, h); walls.push({ b: b.id, cx, cz, w, d, h, part }); }
for (const b of [...BUILDINGS, ...TOWN]) {
  const w2 = b.w / 2, d2 = b.d / 2;
  wall(b, 0, -d2, b.w, WALL, "back"); wall(b, -w2, 0, WALL, b.d, "side"); wall(b, w2, 0, WALL, b.d, "side");
  let from = -w2;
  const gap = b.door || DOOR;
  for (const door of [...b.doors, null]) {
    if (door !== null && b.id !== "hall") lintel(b, door, d2, gap, WALL, b.step ? b.step.y + 2.15 : b.id === "lincoln" ? 6.4 + b.y : b.id === "rowhouse" ? 2.3 + b.y : b.isle ? 2.5 + b.y : 3.05);
    const to = door === null ? w2 : door - gap / 2;
    wall(b, (from + to) / 2, d2, to - from, WALL, "front");
    from = door === null ? w2 : door + gap / 2;
  }
}
for (const id in PLAN) for (const [x0, z0, x1, z1, o] of PLAN[id]) {
  const b = building(id), along = z0 === z1, t = 0.16, piece = (a, c, top) => { const q = along ? [(a + c) / 2, z0, c - a, t] : [x0, (a + c) / 2, t, c - a]; top ? lintel(b, ...q, b.y + (b.isle === "dc" && b.id !== "rowhouse" ? 2.8 : 2.2)) : localBox(b, ...q, b.h); }; let from = along ? x0 : z0;
  for (const [a, c] of o?.open || []) { piece(from, a); piece(a, c, true); from = c; } piece(from, along ? x1 : z1);
}
// ---------- what stands outside each palace ----------
export const PORCH = { hebei: 1.4, iowa: 3, bonding: 1.3, columns: { iowa: [-6.6, -4.5, -2.4, 2.4, 4.5, 6.6] }, tower: { x: 9, z: 7.9, r: 1.5 } };
{ const b = building("hebei"); for (const s of [-1, 1]) { localBox(b, s * 6.85, 9.7, 10.5, 1.4, 5.4); localBox(b, s * 11.55, 0, 1.1, 20, 5.4); } localBox(b, 0, -9.5, 24, 1, 5.4); lintel(b, 0, 9.7, 3.2, 1.4, 3.2, 5.4); circles.push({ ...at0(toWorld(b, 7.2, 13.2)), r: 1.5, h: 3 }); }
{ const b = building("iowa"); for (const x of PORCH.columns.iowa) post(b, x, 11.6, 0.45, 6); lintel(b, 0, 10.6, 15, 3, 5.4, 8); }
{ const b = building("dc"); for (const s of [-1, 1]) { localBox(b, s * 2.15, 9.75, 1.4, 2.4, 7.2); localBox(b, s * 5, 9.55, 4.3, 2, 7.2); localBox(b, s * 8.45, 8.75, 3.1, 1, 5.3); } lintel(b, 0, 9.55, 2.9, 1.7, 5.4, 9.3); }
{ const b = building("bonding"); for (const s of [-1, 1]) localBox(b, s * 3.1, 8.75, 2.8, 1.3, 9); lintel(b, 0, 8.75, 3.4, 1.3, 6.6, 9); }
for (const s of [-1, 1]) post(building("bcea"), s * PORCH.tower.x, PORCH.tower.z, PORCH.tower.r, 18);
function at0(p) { return { x: p.x, z: p.z }; }

// ---------- furniture ----------
export const FURNITURE = [];
function thing(id, kind, x, z, w, d, h, extra = {}) {
  FURNITURE.push({ b: id, kind, x, z, w, d, h, ...extra });
  if (h) localBox(building(id), x, z, w, d, h);
}
// The Iowa Pavilion is an embassy: hay bales to sit on, one big screen, and at the back the portal to the island.
export const HAY = [[2.6, -2.4], [2.6, 0.4], [2.6, 3.2], [4.7, -1], [4.7, 1.8]];
for (const [x, z] of HAY) localBox(building("iowa"), x, z, 0.8, 1.7, 0.55);
/** Walk into the ring and you come out somewhere else. */
// cx: the middle of the half circles; step: how much each row is higher than the one before it. The lowest floor, the well, is in front of the rostrum.
// arcs: one piece of a row, from one aisle to the next: [which row, from, to] in radians, 0 is the middle aisle
const benches = rows => rows.flatMap((r, i) => { const end = Math.min(1.25, 1.05 + (r - 5) * 0.08, Math.asin(Math.min(1, 9.1 / r))), a = 0.62; return [[0.95 / r, Math.min(a - 0.7 / r, end)], [a + 0.7 / r, end]].filter(([p, q]) => (q - p) * r > 0.8).flatMap(([p, q]) => [[i, p, q], [i, -q, -p]]); });
export const HOUSE = { rows: [5, 6.35, 7.7, 9.05, 10.4, 11.75, 13.1], cx: 31.2, step: 0.15 }, SENATE = { rows: [5.2, 6.6, 8, 9.4, 10.8, 12.2], cx: -31.2, step: 0.12, seats: [6, 7, 9, 11, 9, 8] };
HOUSE.arcs = benches(HOUSE.rows);
// one hundred desks, fifty on each side: [which row, angle]
SENATE.desks = SENATE.rows.flatMap((r, i) => { const n = SENATE.seats[i], p = Math.asin(1.4 / r), q = Math.min(1.3, 1.07 + (r - 5.2) * 0.08, Math.asin(Math.min(1, 8.9 / r))); return Array.from({ length: n }, (_, k) => p + (q - p) * k / (n - 1)).flatMap(a => [[i, a], [i, -a]]); });
/** The rostrum, the same in both chambers (the Senate's is mirrored): a lower level with the lectern and the clerks' desks, an upper level with the chair, and stairs at both ends. x: metres from the middle of the Capitol; half: half its width; lift: how high above the well. */
export const ROSTRUM = { x0: 30.7, x1: 32.9, x2: 35.55, half: 4.2, low: 0.7, high: 1.4, stairs: [{ x0: 31.15, x1: 32.7, run: 1.7 }, { x0: 33.35, x1: 35.15, run: 3.2 }] };
/** Two lecterns in the well of the House, where members speak: x, z of the lectern. The speaker stands on the far side of it. */
export const WELL = [[28.9, -2.1], [28.9, 2.1]];
const wing = x => (x > 0 ? HOUSE : SENATE);
/** How far the floor of the two chambers lies below the door, at this spot in the Capitol's own metres. */
export function pit(x, z) {
  if (Math.abs(x) < 15.3) return 0; const q = wing(x), n = q.rows.length, gap = q.rows[1] - q.rows[0], well = -q.step * n, floor = -q.step * Math.max(0, Math.min(n, n - (Math.hypot(x - q.cx, z) - q.rows[0]) / gap));
  const R = ROSTRUM, ax = Math.abs(x), out = Math.abs(z) - R.half; if (ax < R.x0 || ax > R.x2) return floor;
  if (out <= 0) return well + (ax < R.x1 ? R.low : R.high);
  for (const [i, t] of R.stairs.entries()) if (ax > t.x0 && ax < t.x1 && out < t.run) return Math.max(floor, well + (i ? R.high : R.low) * (1 - out / t.run)); return floor;
}
/** Is this a place from which the whole chamber hears you? */
export const onRostrum = (x, z) => { const R = ROSTRUM, ax = Math.abs(x); return ax > R.x0 && ax < R.x2 + 0.4 && Math.abs(z) < R.half + 0.15 || x > 0 && WELL.some(([a, b]) => Math.hypot(x - a - 0.75, z - b) < 0.75); };
/** What stands along the walls of the Rotunda and the Hall of statues: who, x, z. */
export const STATUES = [["washington", 5.1, -5.1], ["lincoln", -5.1, -5.1], ["jefferson", -5.1, 5.1], ["king", 5.1, 5.1], ...[-9, -5.4, 5.4, 9].flatMap((z, i) => [["s" + i, 14.5, z], ["s" + (i + 4), 9.3, z]])];
export const PORTALS = [
  { id: "to-iowa", ...toWorld(building("iowa"), 0, -6.6), rot: building("iowa").rot, r: 1.25, to: { x: ISLE.x, z: 54.5, a: Math.PI } },
  { id: "to-dc", ...toWorld(building("dc"), 0, -5.6), rot: building("dc").rot, r: 1.25, to: { x: MALL.x + 21, z: 2.6, a: Math.PI / 2 } },
  { id: "dc-to-city", x: MALL.x + 11, z: 15.4, rot: 2, r: 1.25, to: { ...toWorld(building("dc"), 0, -0.8), a: building("dc").rot * Math.PI / 2 } },
  { id: "to-city", x: ISLE.x, z: 61, rot: 2, r: 1.25, to: { ...toWorld(building("iowa"), 0, -1.6), a: building("iowa").rot * Math.PI / 2 } },
];
for (const p of PORTALS) { const c = p.rot % 2 ? [0, 1] : [1, 0]; for (const s of [-1, 1]) circles.push({ x: p.x + c[0] * s * 1.95, z: p.z + c[1] * s * 1.95, r: 0.32, h: 4 }); }
export const portalAt = (x, z) => PORTALS.find(p => Math.hypot(p.x - x, p.z - z) < p.r) || null;
// Hebei, ground floor: a kitchen table, a paper-cut screen, a market stall, war drums, a wheat plinth, and stairs along the back wall.
{
  const b = building("hebei"), up = (f, cx, cz, w, d, h) => { localBox(b, cx, cz, w, d, LEVELS.hebei[f - 1].y + h); const q = boxes.at(-1); q.z0 += f * FLOOR; q.z1 += f * FLOOR; };
  localBox(b, -5.8, -5.2, 2.6, 1.5, 0.8); localBox(b, -9.7, -5.2, 1.6, 3.4, 1.1); localBox(b, 5.6, -4.7, 3.4, 0.4, 2.6); localBox(b, 9.7, -1, 1.7, 4.4, 1.1); localBox(b, -4.6, 6.8, 3, 1, 1.4);
  thing("hebei", "plinth", 1, -4.4, 1.3, 0.9, 1, { topic: "crop" });
  localBox(b, 3.5, -6.62, 9, 0.12, 2); localBox(b, -1.1, -7.75, 0.2, 2.2, 5);
  // floor 2: the top of the pass wall, with a room in the middle
  for (const s of [-1, 1]) { up(1, s * 11.75, 0, 0.6, 20, 1.2); up(1, 0, s * 9.85 + 0.2, 24, 0.6, 1.2); up(1, s * 8.5, 0, 0.3, 12, 3.2); up(1, s * 5.05, 6, 6.9, 0.3, 3.2); }
  up(1, -6.9, -6, 3.2, 0.3, 3.2); up(1, 2.95, -6, 11.1, 0.3, 3.2); up(1, 3.5, -6.55, 9, 0.12, 1); up(1, 8.1, -7.75, 0.12, 2.2, 1);
  up(1, -6.4, 0.7, 0.14, 7.4, 1.6); up(1, -7.4, -3.1, 1.9, 0.14, 3.2); up(1, 3, 3.7, 3.4, 0.5, 0.5);
  // floor 3: an open pavilion with a railing
  for (const s of [-1, 1]) { up(2, s * 8.4, 0, 0.16, 12, 1.05); up(2, 0, s * 5.9, 17, 0.16, 1.05); }
  up(2, -6.4, 0.7, 0.14, 7.4, 1); up(2, -7.4, 4.5, 1.9, 0.14, 1);
  for (const [x, z] of [[-1.4, -4.7], [2.4, -4.7], [6.2, -4.7], [6.4, 4.6]]) up(2, x, z, 1.3, 0.8, 0.9); up(2, 2, 0, 1.3, 1.3, 0.7); up(2, 1.6, 5.2, 0.5, 0.5, 1);
}
/** Two rooms where people take a side by standing on a mat: floor 2 in Hebei and the Town Hall in Iowa. Everybody can see the count on the board. */
export const VOTE = { id: "vote", b: "hebei", room: "hebei-2", f: 1, r: 1.35, board: { x: 2, z: -5.8 }, mats: [[-2, -1.4], [2, -0.4], [6, -1.4]].map(([x, z]) => { const p = toWorld(building("hebei"), x, z); return { lx: x, lz: z, x: p.x, z: p.z + FLOOR }; }) };
export const VOTES = [VOTE, { id: "vote-iowa", b: "townhall", room: "townhall", f: 0, r: 1.3, mats: [[-3.6, -1.1], [0, -0.3], [3.6, -1.1]].map(([x, z]) => { const p = toWorld(building("townhall"), x, z); return { lx: x, lz: z, x: p.x, z: p.z }; }) }];
// ---------- what stands on the Iowa island ----------
// Roads (x0, z0, x1, z1), fields, and solid things. The Blender model in tools/iowa uses the same numbers.
export const IOWA = {
  roads: [{ kind: "gravel", x0: -3.2, x1: 3.2, z0: 38.5, z1: 64 }, { kind: "asphalt", x0: -93, x1: 25.4, z0: 33.5, z1: 38.5 }, { kind: "asphalt", x0: -4.6, x1: 4.6, z0: -23.5, z1: 33.5 }, { kind: "walk", x0: -7.6, x1: -4.6, z0: -23.5, z1: 33.5 }, { kind: "walk", x0: 4.6, x1: 7.6, z0: -23.5, z1: 33.5 }, { kind: "walk", x0: -1.8, x1: 1.8, z0: -28.6, z1: -23.5 },
    { kind: "walk", x0: -71.5, x1: -67.5, z0: 22, z1: 33.5 }, { kind: "walk", x0: -52, x1: -49.6, z0: -10, z1: 33.5 }, { kind: "drive", x0: -48.6, x1: -44.2, z0: 8, z1: 33.5 }, { kind: "drive", x0: -44.2, x1: -31, z0: 20.4, z1: 21.8 }, { kind: "drive", x0: -33.4, x1: -31.6, z0: 18, z1: 20.4 }, { kind: "gravel", x0: -46.5, x1: -41.5, z0: 38.5, z1: 44 }, { kind: "gravel", x0: -67, x1: -61, z0: 38.5, z1: 43.4 }, { kind: "drive", x0: -16.4, x1: -4.4, z0: 38.5, z1: 51 }, { kind: "drive", x0: -64, x1: -52, z0: 28.2, z1: 33.5 },
    { kind: "walk", x0: -14.5, x1: -7.6, z0: -20, z1: -18 }, { kind: "walk", x0: 7.6, x1: 37, z0: -0.6, z1: 1.8 }, { kind: "walk", x0: 25.4, x1: 37, z0: 34.6, z1: 37.4 }, { kind: "walk", x0: 37, x1: 39.6, z0: -16, z1: 40 }, { kind: "walk", x0: 4.6, x1: 17, z0: -25.8, z1: -23.5 }],
  river: { x0: 41, x1: 103 }, creek: { x: 72, w: 62 }, gazebo: { x: -14.5, z: -19, r: 3.1, y: 0.35 },
  rail: z => 27.2 + 10.6 * (t => t * t * (3 - 2 * t))(Math.max(0, Math.min(1, (-13 - z) / 20))),   // beside the river; it swings out round the foot of the bluff
  bluff: { x: 24.5, z: -43, r: 11, top: 4.6, y: 3 },   // the lookout
  // signposts with arrows: where they stand, and what they point to
  guides: [[3.7, 40.9, ["house", "townhall", "riverside", "store"]], [8.2, 30.9, ["townhall", "riverside", "house", "school"]], [-48.9, 32.6, ["house", "school", "farm", "townhall"]], [35.9, 2.6, ["overlook", "townhall", "house", "iowa-gate"]]],
  field: { x0: -89, x1: -45, z0: -29, z1: -5 },
  corn: [[-26.5, 52.4, -4.2, 54.4], [-10, 54.4, -4.2, 57.8], [-26.5, 57.8, -4.2, 68], [4.2, 48.5, 12.4, 68], [-94, 41.5, -80.5, 68], [-94, -67, -45, -39], [-19, -67, 14, -52]],
  soy: [[-79, 60.8, -30.5, 68]],
  // solid: x0, z0, x1, z1, height
  solid: [[-19.4, -10, -7.9, 14.5, 9], [7.9, 6, 19.4, 30.5, 9], [10.5, -13.5, 25.5, -4.5, 9], [13.4, 41.6, 24.6, 62.6, 20], [25.6, 39.8, 28.8, 64, 4], [-69.9, 42.6, -58.1, 59.4, 10], [-57.3, 40.8, -54.7, 45.6, 2.6], [-63, 28.6, -53, 31.4, 3], [-4.3, 6, -2.1, 11.4, 1.9], [2.2, 17.4, 4.2, 22, 1.5], [2.1, -8.4, 4.3, -3, 1.9], [-38.6, 39.4, -36.4, 44.8, 1.9], [-78, -33.5, -56, -30.6, 2.4], [-33.2, -25.6, -24.3, -17.6, 7], [-33.2, -14, -24.3, -6, 7],
    [-42.4, 28.4, -39.2, 31, 1.2], [-43.2, 24.2, -42.4, 33, 0.5], [32, -9.4, 37, -4.6, 5], [-11.4, 41.9, -9.4, 43.1, 2], [-11.4, 47, -9.4, 48.2, 2], [-8.6, 45.8, -6.4, 50.4, 1.5], [30.4, 15.2, 33.8, 18.8, 3], [22, -61, 45, -54.6, 5]],
  round: [[-26, -47, 3.6, 16], [-75.6, 55, 2.3, 14], [-55, 57.5, 2.2, 11], [-33, 45.6, 1.1, 9], [-87.5, -17, 0.4, 6], [-46.5, -17, 0.4, 6], [-82, -31.5, 0.3, 14], [-52, -31.5, 0.3, 14], [-82, -3.3, 0.3, 14], [-52, -3.3, 0.3, 14], [6.8, -25.4, 0.2, 9], [-41.6, 23.4, 0.2, 3], [32.6, 6.6, 2.1, 5], [-5.4, 40, 0.3, 6], [-5.3, 32.4, 0.12, 3], [4.1, 39.5, 0.12, 3], [8.6, 32.9, 0.12, 3], [-7.4, 39.2, 0.12, 3], [24.9, 39.2, 0.15, 4], [-5.3, 24.8, 0.2, 1], [5.3, -2, 0.2, 1], [6.9, 14.7, 0.35, 1.4], [-7.2, 27.8, 0.3, 1], [-57, 50.4, 0.8, 1.4], [-57, 53, 0.8, 1.4], [-71.6, 45.4, 0.8, 1.4], [-71.8, 48, 0.8, 1.4], [-33, 48.2, 1.2, 0.6]],
  trees: [[-21.3, 27.5, 1.1], [-54.3, 25, 1.3], [-47.4, 2.5, 1.1], [-38, 2.2, 1.2], [-27.5, 1.6, 1.05], [-21.6, -3.5, 0.95], [-21.4, -14.5, 1.1], [-22.4, -28, 1.2], [-13.6, -26.5, 1.05], [11.5, -29, 1.1], [21.5, -20.5, 1.1], [22.6, 2.9, 0.95], [21.8, 32.2, 0.9], [-13.5, -47.5, 0.95], [-41, -36, 0.9], [-37.5, -13, 1.05], [-38.5, -24, 1], [-81, 26.5, 1.1], [-87.4, 27.5, 1], [31.2, 27.6, 1.15], [33.4, 33, 1], [31, -14, 1.1], [31.4, 11.6, 0.95], [35, 23, 1], [-76.5, 47, 1.05], [-34.4, 57.5, 1.1], [14, -36, 0.9], [33.2, 42.8, 1.1]],
};
{
  for (const b of TOWN) lintel(b, 0, 0, b.w, b.d, b.h, b.top);   // attics and roofs, so that the camera stays out of them
  const X = ISLE.x, R = IOWA.river;
  for (const [x0, z0, x1, z1] of IOWA.corn) addBox(X + x0, z0, X + x1, z1, 2.1); for (const [x0, z0, x1, z1] of IOWA.soy) addBox(X + x0, z0, X + x1, z1, 0.6); for (const [x0, z0, x1, z1, h] of IOWA.solid) addBox(X + x0, z0, X + x1, z1, h);
  for (const [x, z] of IOWA.guides) circles.push({ x: X + x, z, r: 0.14, h: 3 }); for (const [x, z, r, h] of IOWA.round) circles.push({ x: X + x, z, r, h }); for (const [x, z] of IOWA.trees) circles.push({ x: X + x, z, r: 0.45, h: 3 });
  addBox(X + R.x0 - 0.5, -70, X + R.x1, 70, 0.6);   // the Mississippi
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, g = IOWA.gazebo; circles.push({ x: X + g.x + Math.sin(a) * g.r, z: g.z + Math.cos(a) * g.r, r: 0.16, h: 4 }); }
  const T = building("townhall"), N = building("house"), D = building("diner"), F = building("farm"), S = building("school"), put = (b, l) => { for (const [x, z, w, d, h] of l) localBox(b, x, z, w, d, h + b.y); };
  for (const s of [-1, 1]) { put(T, [[s * 2.9, 8.6, 2.4, 1.1, 5]]); }   // the walls beside the big door
  put(building("store"), [[-0.9, -4.05, 8, 0.85, 2.2], [-4.95, 0.6, 0.8, 4.6, 1.2], [-1.2, -1.7, 3.6, 0.8, 1.4], [-1.2, 0.8, 3.6, 0.8, 1.4], [3.2, 0.6, 0.8, 3.4, 1.1], [4.95, 0.6, 0.6, 3.4, 1.9], [-3.4, 3.85, 1.7, 0.75, 0.95], [2.1, 4, 0.7, 0.5, 1.2]]);
  // Friendship House: the stairwell with its banister, and what stands in the rooms
  { const q = N.step, r = q.x + q.w / 2; localBox(N, r, (q.z0 + 5.25) / 2, 0.14, 5.25 - q.z0, N.y + 1);
    put(N, [[-8.9, 3.3, 1.1, 2.3, 0.6], [-6.1, 4.65, 1.4, 0.65, 0.8], [-8.6, 1.28, 1.8, 0.5, 1.3], [-0.6, 3, 0.65, 1.8, 0.9], [-4.6, 1.5, 0.6, 0.6, 0.9],
      [-8.8, -3.4, 2.1, 1.7, 0.7], [-5.65, -3.2, 0.5, 1.4, 0.9], [-1.75, -4.72, 1.7, 0.75, 0.6], [-2.85, -2.9, 0.55, 1.1, 0.9], [-0.6, -3.4, 0.75, 0.5, 0.8],
      [2.05, -4.75, 4.1, 0.75, 0.95], [1.2, -2.4, 2.4, 0.65, 0.95], [1.2, -1.85, 1.7, 0.4, 0.7], [9.5, 0.6, 0.6, 1.9, 1.5], [5.6, 4.35, 2.4, 0.95, 0.8], [8.6, 3.6, 0.9, 0.9, 0.8], [5.6, 2.2, 1.3, 0.7, 0.45], [7, -2.9, 2.1, 1.15, 0.78], [9.45, -4.3, 0.7, 1.2, 1.2]]); }
  put(T, [[0, -6, 6.6, 1.1, 1.05], [0, -3.8, 0.9, 0.6, 1.2], ...[-1, 1].flatMap(s => [[s * 5.2, 2.1, 4.8, 0.7, 0.9], [s * 5.2, 3.4, 4.8, 0.7, 0.9]]), [-8.2, 0.4, 1, 1.2, 0.9], [-6.2, 6.4, 0.8, 2.4, 1.15], [8.35, 6.3, 0.6, 2.2, 0.5], [3.1, 5.05, 1.6, 0.5, 0.5]]);
  put(D, [[-1.7, -0.8, 8.6, 0.8, 1.1], [-1.7, 0.3, 8, 0.42, 0.75], [-1.9, -2.55, 9, 0.6, 1.2], ...[-5.2, 5.2].map(x => [x, 4, 3.4, 2, 1.2]), [5.8, 0.9, 2.7, 2, 1.2], [6.5, -2.45, 1.1, 0.7, 1.6]]);
  for (const s of [-1, 1]) { put(F, [[s * 4.2, 7.8, 6.4, 0.16, 0.9]]); for (const x of [1.2, 4.4, 7.3]) post(F, s * x, 7.75, 0.14, 3.2); }
  put(F, [[-4.35, -4.6, 5.9, 0.75, 0.95], [-7, -2.4, 0.8, 1, 1.9], [-4, 0.2, 2.5, 1.35, 0.8], [-1.6, -1.2, 0.5, 1.4, 1.9], [-5.6, 6.7, 2, 0.8, 1],
    [1.22, 0.75, 1, 4.3, 3], [-0.2, -4.75, 1.7, 0.72, 0.6], [1.35, -3.2, 0.7, 0.5, 0.8], [-0.95, -3.6, 0.5, 0.7, 0.9],
    [6.6, 1.6, 1, 2.6, 0.8], [4.7, 1.6, 0.7, 1.2, 0.4], [2.15, 0.8, 0.6, 1.5, 1.2], [6.5, -1.3, 1, 0.7, 1.9], [6.3, 4.25, 0.9, 0.9, 0.8],
    [2.75, -4.75, 1.45, 0.7, 0.95], [6.65, -4.65, 1.35, 0.75, 0.9], [5.6, -2.05, 2.2, 0.45, 0.5]]);
  put(S, [...[0, 1, 2].flatMap(i => [0, 1, 2, 3].map(k => [-13.1 + i * 1.3, 5.1 + k * 1.4, 0.95, 0.62, 0.8])), [-15.3, 8.9, 0.8, 1.5, 0.8], [-11.6, 10.15, 3.6, 0.4, 0.8],   // classroom 101
    [-7.3, 6.7, 4.2, 0.65, 1.1], [-7.6, 9, 1.5, 0.75, 0.8], [-9.15, 8.6, 0.55, 2, 1.3], [-6.6, 3.75, 3, 0.5, 0.8],   // the office
    [3.15, 6.7, 0.55, 3.2, 1.9], [-3.1, 8, 0.5, 1.8, 0.5],   // the lobby
    [-8.7, 3.12, 9.7, 0.44, 1.9], [5.75, 3.12, 4.2, 0.44, 1.9], [-12, 0.1, 9, 0.44, 1.9], [2.4, 0.1, 0.9, 0.45, 1],   // lockers, water fountains
    ...[4.9, 7.1].flatMap(x => [5.7, 8.4].map(z => [x - 0.2, z, 1.2, 1.9, 0.95])), [9.2, 7.6, 0.8, 1.9, 0.95], [6.6, 10.05, 6, 0.55, 0.95],   // science
    [13.6, 7.5, 2.8, 1.9, 0.8], [16.6, 7.3, 0.45, 5.8, 1.9], [10.5, 8, 0.45, 4.4, 1.9], [15.2, 4.4, 1.6, 0.7, 0.8], [13.4, 10.1, 5, 0.45, 0.9],   // library
    [-8, -9.6, 12, 1.5, 1.3],   // gym
    ...[6.1, 9.9].flatMap(x => [-3.3, -5.9, -8.5].map(z => [x, z, 2.9, 1.5, 0.8])), [12.95, -6.4, 0.8, 7.8, 1.4], [11.9, -0.75, 0.7, 0.7, 1.1]]);   // cafeteria and its serving line
  for (const x of [-16.4, 0.05]) post(S, x, -5.2, 0.3, 4);
}
// ---------- what stands on the Washington island ----------
/** Pennsylvania Avenue: the one slanting street, from the Capitol's side to the White House. half: roadway, walk: with the pavement. u, n: along it and across it. */
export const PENN = (() => { const x0 = 47, z0 = -33, x1 = 20.4, z1 = -70.6, long = Math.hypot(x1 - x0, z1 - z0), u = [(x1 - x0) / long, (z1 - z0) / long], n = [-u[1], u[0]]; return { x0, z0, x1, z1, long, u, n, from: 6, half: 4.7, walk: 6.9, at: (s, d) => [x0 + u[0] * s + n[0] * d, z0 + u[1] * s + n[1] * d], of: (x, z) => [(x - x0) * u[0] + (z - z0) * u[1], (x - x0) * n[0] + (z - z0) * n[1]] }; })();
const road = (kind, x0, x1, z0, z1) => ({ kind, x0, x1, z0, z1 });
export const DC = {
  roads: [
    // the Mall and the south
    road("asphalt", -93, 47.4, -26, -20.4), road("asphalt", -93, 47.4, 20.4, 26), road("asphalt", 73.8, 78.4, -39, 39), road("asphalt", -13.4, -9.4, -20.4, 20.4), road("asphalt", 38.6, 47.4, -43.6, -26), road("asphalt", 47.4, 111, -43.6, -39), road("asphalt", 38.6, 47.4, 26, 43.6), road("asphalt", 47.4, 111, 39, 43.6),
    road("walk", 47.4, 111, 43.6, 45.8), road("walk", 47.4, 111, -39, -37.6), road("walk", 47.4, 111, 37.6, 39), road("walk", 57, 111, -46.9, -43.6), road("walk", -93, 47.4, -20.4, -18.6), road("walk", -93, 47.4, 18.6, 20.4), road("walk", -93, 38.6, -28.4, -26), road("walk", -93, 38.6, 26, 28),
    road("gravel", 12, 38, -9.4, -5.4), road("gravel", 12, 38, 5.4, 9.4), road("pave", 38, 48, -18.6, 18.6), road("pave", 78.4, 83, -37.6, 37.6), road("gravel", -52, -14, -8.4, -5), road("gravel", -52, -14, 5, 8.4), road("pave", -56, -51, -18.6, 18.6), road("walk", 6, 12, -9, 9), road("walk", 9, 13, 9, 18.6), road("walk", -1.2, 1.2, -20.4, -8), road("walk", 15.6, 17.6, 28, 45),
    // north of Constitution Avenue: 15th and 17th Street on both sides of the Ellipse, E Street before the White House
    road("asphalt", 8.5, 12, -71.5, -26), road("walk", 12, 13.8, -71.5, -26), road("walk", 7, 8.5, -71.5, -26), road("asphalt", -18.6, -14.8, -71.5, -26), road("walk", -21.6, -18.6, -78, -26), road("walk", -14.8, -13.4, -71.5, -26), road("asphalt", -93, 27, -75.5, -71.5), road("walk", -93, 28, -78, -75.5), road("walk", -13.4, 7, -71.5, -70),
    road("asphalt", -93, -18.6, -51.4, -47.4), road("walk", -93, -21.6, -47.4, -45.6), road("walk", -93, -21.6, -53, -51.4), road("asphalt", -40, -36.6, -71.5, -26), road("asphalt", -64.4, -61, -71.5, -26), road("walk", -36.6, -35.6, -71.5, -26), road("walk", -41, -40, -71.5, -26), road("walk", -61, -60, -71.5, -26), road("walk", -65.4, -64.4, -71.5, -26),
    // 7th Street, up to Chinatown
    road("asphalt", 48.4, 54.4, -58, -43.6), road("walk", 54.4, 56.5, -58, -46.9), road("walk", 46.2, 48.4, -58, -46.9), road("asphalt", 47.6, 56.4, -99, -58), road("walk", 44.6, 47.6, -99, -58), road("walk", 56.4, 59.6, -99, -58)],
  pool: { x0: -50, x1: -16, z0: -4, z1: 4 }, monument: { x: 0, z: 0, s: 4.4, h: 40, plaza: 9 }, basin: { x: -36, z: 45, a: 24, b: 12.4 }, river: { x0: -140, x1: -93.5 }, arch: { x: 52, z: -62.2 },
  house: { x: 0, z: -89 },   // the White House: only from the fence
  ellipse: { x: -3.2, z: -49, a: 9.4, b: 19 },
  row: { x0: 60.4, step: 7.6, n: 6, z: -57, open: 1 },
  // signposts with arrows
  guides: [[13.8, 9.9, ["capitol", "monument", "lincoln", "whitehouse"]], [48.8, -36.6, ["penn", "arch", "capitol", "court", "rowhouse"]], [-54, 9.6, ["lincoln", "basin", "monument", "capitol"]], [14.4, 29.4, ["panda", "basin", "trucks", "capitol"]], [14.6, -69.6, ["whitehouse", "penn", "monument", "arch"]]],
  // blocks of offices and museums: x0, z0, x1, z1, height, what kind. tools/dc/city.py builds them
  blocks: [[13.8, -41.5, 21.6, -29.8, 9.6, "tile"], [13.8, -60, 18.6, -43.5, 9.6, "tile"], [23.4, -39, 34, -29.8, 9.4, "archives"], [-34.8, -45, -21.8, -30.6, 7.6, "marble"], [-59.4, -45, -41.6, -31, 8.4, "plain"], [-87, -45, -66, -31, 7.4, "dome"], [-34.8, -70.6, -21.8, -53.6, 9.8, "glass"], [-59.4, -70.6, -41.6, -53.6, 9.8, "lime"], [-87, -70.6, -66, -53.6, 9.4, "concrete"], [-50, -96, -30, -80, 10.4, "mansard"], [-87, -96, -54, -80, 9.4, "lime"], [29.2, -96, 36.8, -80, 8.8, "treasury"], [5.4, -18, 12.6, -11.8, 8.2, "corona"]],
  // houses that stand along Pennsylvania Avenue: middle (metres along it, metres across it), length, depth, height, kind
  slant: [[25, -10.5, 7, 6.4, 8.6, "post"], [32, 10.7, 19, 7, 9.8, "office"]],
  // shared bicycles: x, z, direction of the row (0 runs along x), how many
  docks: [[2.6, 14.9, 1.5708, 6], [...PENN.at(13, 8.3), Math.atan2(-PENN.u[1], PENN.u[0]), 6], [-57.8, 13.6, 1.5708, 6], [81.9, -9.4, 1.5708, 6], [-16.4, 29.2, 0, 5]],
  solid: [[-10, -95, 10, -83.6, 11], [-25, -95, -10, -86, 6], [10, -95, 27, -85, 3], [-28, -78.2, 28, -77.8, 2], [-28.2, -97.5, -27.8, -78, 2], [27.8, -97.5, 28.2, -78, 2],   // the White House and its fence
    [16, -18, 37, -11.6, 10], [18, 11.8, 37, 18, 12], [88, 8, 109, 30, 12], [57, 46.4, 90, 66, 11],   // museums on the Mall, the Library of Congress, an office building of the House
    [37.4, -89, 44.4, -70.6, 9], [59.6, -89, 65.2, -70.9, 9], [106, -64.5, 109, -49.5, 9], [59.6, -97.5, 109, -89, 9], [65, -89, 109, -65, 9], [59.6, -70.9, 65.2, -65, 9], [36.8, -97.5, 44.6, -89, 9],
    [-9.4, 29.2, -4.2, 32, 3], [0.4, 29.2, 5.6, 32, 3], [6.2, 11.8, 9.4, 17.8, 1.2]],   // food trucks, the way down to the Metro
  round: [[24, 42, 6.2, 1.3], [47.9, -62.2, 0.45, 9], [56.1, -62.2, 0.45, 9], [-3.2, -49, 1.5, 1]],
  // elms along the Mall and the avenues, cherry trees round the basin
  elms: [...[-7.4, 7.4].flatMap(z => [15, 21, 27, 33].map(x => [x, z + Math.sign(z) * 3.1, 1])), ...[-10.4, 10.4].flatMap(z => [-48, -41, -34, -27, -20].map(x => [x, z, 1.1])), [-30, -14.6, 1], [-42, -15, 1.1], [-22, 14.8, 1], [-44, 14.6, 1], ...[-84, -76, -70, -56, -49.6, -44].map((x, i) => [x, -29.4, 0.62 + (i % 3) * 0.05]), ...[-35, -49, -63].flatMap(z => [[-13, z, 0.6], [6.6, z - 5, 0.6]]), ...[-84, -74, -54, -46, -28].map((x, i) => [x, -46.4, 0.58 + (i % 2) * 0.06]),
    ...[19, 24.5, 30, 35.5, 41].map(s => [...PENN.at(s, 6.5), 0.55]), ...[13, 33, 39].map(s => [...PENN.at(s, -6.5), 0.55]), [33, 34, 1], [35.4, 42, 1.1], [41, 51, 1], [4, 46, 1.1], [10, 54, 1], [-2, 54, 1.1], [97, 49.5, 1], [104, 53, 1.1], [53, 49.5, 1], [47, 54, 1], [-74, 34, 1], [-82, 46, 1.1], [-70, 52, 1]],
  cherries: Array.from({ length: 17 }, (_, i) => { const a = (i - 8) / 8 * 1.45; return [-36 + Math.sin(a) * 27.6, 45 - Math.cos(a) * 15.6, 0.9 + (i % 3) * 0.12]; }),
};
{
  const X = MALL.x, C = building("capitol"), J = building("court"), M = building("lincoln"), R = building("rowhouse"), put = (b, l) => { for (const [x, z, w, d, h] of l) localBox(b, x, z, w, d, h + b.y); };
  for (const s of [-1, 1]) localBox(R, R.doors[0] + s * 1.05, R.d / 2 + 0.55, 0.1, 0.9, R.y + 0.9);   // rails beside the top step
  for (const [x0, z0, x1, z1, h] of [...DC.solid, ...DC.blocks]) addBox(X + x0, z0, X + x1, z1, h);
  // a slanting house: a line of posts round its edge, boxes in the middle for the camera
  for (const [s, d, w, t, h] of DC.slant) { const put = (a, b, r) => { const [x, z] = PENN.at(s + a, d + b); circles.push({ x: X + x, z, r, h }); }, r = 0.6, n = Math.ceil(w / 0.8), m = Math.ceil(t / 0.8); for (let i = 0; i <= n; i++) for (const e of [-1, 1]) put((i / n - 0.5) * (w - 2 * r), e * (t / 2 - r), r); for (let i = 0; i <= m; i++) for (const e of [-1, 1]) put(e * (w / 2 - r), (i / m - 0.5) * (t - 2 * r), r); for (let a = -w / 2 + 2; a <= w / 2 - 2; a += 2) { const [x, z] = PENN.at(s + a, d); addBox(X + x - 1.8, z - 1.8, X + x + 1.8, z + 1.8, h); } }
  // bicycles in their stands, and the box where you pay
  for (const [x, z, a, n] of DC.docks) for (let i = 0; i <= n; i++) { const e = (i - n / 2) * 0.86, c = Math.cos(a), k = -Math.sin(a); for (const q of i === n ? [0] : [-0.45, 0.35]) circles.push({ x: X + x + e * c + q * k * -1, z: z + e * k + q * c, r: i === n ? 0.35 : 0.42, h: 1.2 }); }
 for (const [x, z, r, h] of DC.round) circles.push({ x: X + x, z, r, h }); for (const [x, z] of DC.guides) circles.push({ x: X + x, z, r: 0.14, h: 3 }); for (const [x, z] of [...DC.elms, ...DC.cherries]) circles.push({ x: X + x, z, r: 0.42, h: 3 });
  { const p = DC.pool, m = DC.monument; addBox(X + p.x0, p.z0, X + p.x1, p.z1, 0.4); addBox(X - m.s / 2, -m.s / 2, X + m.s / 2, m.s / 2, m.h); }
  for (let i = -5; i <= 5; i++) { const b = DC.basin, u = i / 5.6, h = b.b * Math.sqrt(1 - u * u); addBox(X + b.x + (i - 0.5) * b.a / 5.5, b.z - h, X + b.x + (i + 0.5) * b.a / 5.5, b.z + h, 0.4); }
  for (let k = 0; k < DC.row.n; k++) if (k !== DC.row.open) { const x = DC.row.x0 + k * DC.row.step; addBox(X + x - 3.8, DC.row.z - 7.5, X + x + 3.8, DC.row.z + 7.5, 10); addBox(X + x - 3.2, DC.row.z + 7.5, X + x - 1, DC.row.z + 10, 0.9); }
  // landings and the walls beside the steps: nobody falls off the front of a temple
  for (const s of [-1, 1]) localBox(C, s * 32, 11.8, 8, 1.7, C.y + 0.9);
  for (const [b, w] of [[C, 56], [J, 24], [M, 26]]) for (const s of [-1, 1]) localBox(b, s * (b.stair + w / 2) / 2, b.d / 2 + (b.out + b.run) / 2, w / 2 - b.stair, b.out + b.run, b.y + 0.9);
  for (const x of [-5.6, -3.4, 3.4, 5.6]) post(C, x, 12.9, 0.36, 9); for (const s of [-1, 1]) { for (const x of [1.7, 3.8, 5.9, 8]) post(J, s * x, 13.1, 0.42, 10); for (const x of [2.1, 4.3, 6.5, 8.6, 10.75]) post(M, s * x, 9.9, 0.5, 11); }
  for (const s of [-1, 1]) localBox(R, -2.1 + s * 0.95, 9.4, 0.1, 1.9, 1.9);
  // the Rotunda: a round wall with four openings
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, x = Math.sin(a) * 8.6, z = Math.cos(a) * 8.6; if (Math.abs(x) < 1.75 && z > 0 || Math.abs(z) < 1.9) continue; post(C, x, z, 0.72, 8); }
  for (const s of [-1, 1]) { localBox(C, s * 1.85, 9.9, 0.3, 2, 8); }
  // House: rows of benches between the aisles; Senate: one hundred desks
  for (const [i, p, q] of HOUSE.arcs) { const r = HOUSE.rows[i], n = Math.ceil((q - p) * r / 0.6), e = 0.3 / r; for (let k = 0; k <= n; k++) { const a = p + e + (q - p - 2 * e) * k / n; post(C, HOUSE.cx - Math.cos(a) * r, Math.sin(a) * r, 0.34, 2.4); } }
  for (const [i, a] of SENATE.desks) { const r = SENATE.rows[i] + 0.12; post(C, SENATE.cx + Math.cos(a) * r, Math.sin(a) * r, 0.42, 2.4); }
  // the rostrum: the desks in front of both levels, the chair, and the rails of the stairs. Its two levels are floor: people walk on them.
  for (const s of [-1, 1]) { const R = ROSTRUM, up = [R.low, R.high], well = -wing(s).step * wing(s).rows.length; put(C, [[s * (R.x0 + 0.25), 0, 0.5, 2 * R.half, well + up[0] + 0.9], [s * (R.x1 + 0.25), 0, 0.5, 2 * R.half, well + up[1] + 0.9], [s * 35.25, 0, 0.6, 0.8, well + 2.6], [s * 35.72, 0, 0.3, 2 * R.half, 4]]);
    for (const e of [-1, 1]) put(C, [[s * 31.02, e * (R.half + 0.85), 0.22, 1.7, 0.8], [s * 33.02, e * (R.half + 0.85), 0.34, 1.7, 1.2], [s * 33.2, e * (R.half + 2.45), 0.14, 1.5, 0.8], [s * 35.5, e * (R.half + 1.6), 0.6, 3.2, 1.2]]); }
  for (const [x, z] of WELL) put(C, [[x, z, 0.5, 0.7, 0.4]]);
  put(C, [[-11.9, 6.3, 2, 4.4, 0.8], [-11.9, -6.8, 1.6, 0.9, 0.8], [-14.7, -6.4, 0.4, 2.4, 2], [30.3, 3.6, 0.6, 0.7, 0.2]]);
  for (const [, x, z] of STATUES) post(C, x, z, 0.55, 3); for (const z of [-7.2, -3.6, 3.6, 7.2]) for (const x of [9.5, 14.3]) post(C, x, z, 0.36, 7); for (const s of [-1, 1]) localBox(C, s * 2.9, -6.4, 1.7, 0.5, C.y + 0.5);
  // the courtroom: the bench with nine chairs, two tables for the lawyers, the bar, rows of seats
  put(J, [[0, -7.4, 15, 1.6, 1.7], [-2.6, -3.9, 2.6, 0.9, 0.8], [2.6, -3.9, 2.6, 0.9, 0.8], [0, -4.2, 0.7, 0.6, 1.2], ...[-1, 1].flatMap(s => [[s * 6, -2.2, 9.2, 0.12, 0.9], [s * 5.4, -0.8, 7.6, 0.6, 0.9], [s * 5.4, 0.5, 7.6, 0.6, 0.9], [s * 5.4, 1.8, 7.6, 0.6, 0.9]])]); for (const s of [-1, 1]) { for (const z of [-6.6, -3.4, -0.2, 2.8]) post(J, s * 10.4, z, 0.42, 6); for (const x of [4.4, 8.4]) for (const z of [5.1, 8.4]) post(J, s * x, z, 0.42, 6); }
  // Lincoln: the seat with the figure at the back, columns that divide the chamber in three
  put(M, [[0, -4.9, 3.6, 3.4, 5.6]]); for (const s of [-1, 1]) for (const z of [-4.6, -0.4, 3.8]) post(M, s * 4.6, z, 0.45, 7);
  // the row house: stairs, sofa, table, kitchen
  put(R, [[-3.2, 1.3, 0.95, 4.4, 2.8], [2.95, 4.6, 0.95, 2.1, 0.8], [1.3, 4.6, 0.6, 1.1, 0.45], [3.35, 1.7, 0.5, 1.5, 1.9], [0.9, -0.9, 1.7, 1, 0.78], [-3.2, -2.3, 0.7, 1, 1.9], [3.3, -5.4, 0.7, 3.9, 0.95], [1.1, -5.3, 0.9, 1.9, 0.95], [-0.7, -7, 0.75, 0.7, 1.8], [-3.2, 6.2, 0.4, 1, 1]]);
}
// Assembly hall: rows of curved desks around the podium, on a floor that rises towards the doors.
export const HALL = { cz: -10, rows: [8, 11.2, 14.4, 17.6, 20.8], top: 2.6, desks: [], ramp: { x: 6, z0: 17.5, z1: 24.5 }, dais: { x: 7, z: -8.2 } };
export function hallFloor(x, z) {
  if (z < HALL.dais.z && Math.abs(x) < HALL.dais.x) return 0.65;
  return 0.3 + Math.max(0, Math.min(1, (Math.hypot(x, z - HALL.cz) - 7) / 18)) * 2.3;
}
{
  const b = building("hall");
  for (const r of HALL.rows) {
    const a0 = 1.4 / r, a1 = Math.min(1.2, Math.asin(Math.min(1, 14.3 / r)), Math.acos(Math.max(-1, -1.5 / r)));
    for (const s of [-1, 1]) {
      HALL.desks.push({ r, a0: s * a0, a1: s * a1 });
      const n = Math.ceil((a1 - a0) * r / 0.7);
      for (let i = 0; i <= n; i++) { const a = s * (a0 + (a1 - a0) * i / n), p = toWorld(b, r * Math.sin(a), HALL.cz + r * Math.cos(a)); circles.push({ x: p.x, z: p.z, r: 0.38, h: 3 }); }
    }
  }
  localBox(b, 0, -9.3, 1.3, 0.8, 1.9);                                             // podium
  for (const s of [-1, 1]) {
    localBox(b, s * 4.6, -12.6, 3.6, 0.9, 1.5);                                    // chair's tables
    localBox(b, s * 18, -0.1, 2, 35.2, 2.7); localBox(b, s * 12.5, 17.4, 13, 0.25, 3.6); localBox(b, s * 6.12, 21, 0.25, 7, 2.6);   // terrace, railings, ramp sides
  }
  localBox(b, 0, -16, 38, 2, 2.7);
}
// BCEA pavilion
for (const x of [-2.6, 2.6]) for (const z of [1.4, -1.6]) thing("bcea", "opens", x, z, 0.9, 0.9, 1, { i: (x > 0 ? 1 : 0) + (z < 0 ? 2 : 0) });
thing("bcea", "desk", 5.6, 5.4, 2.8, 0.9, 1.1);
for (const x of [-3.1, 3.1]) thing("bcea", "bench", x, -4.3, 4, 0.6, 0.5);
for (const [x, z] of [[-5.5, -3], [5.5, -3], [-5.5, 3], [5.5, 3]]) thing("bonding", "nook", x, z, 1.3, 1.3, 0.7);
thing("bonding", "hearth", 0, -7.2, 3, 0.9, 2.2);
thing("bonding", "cards", 0, 0, 0.9, 0.9, 1);

// ---------- outdoors ----------
addBox(POND.x0, POND.z0, -BRIDGE.w / 2 + 0.25, POND.z1, 0.1); addBox(BRIDGE.w / 2 - 0.25, POND.z0, POND.x1, POND.z1, 0.1);
for (const s of [-1, 1]) addBox(s * (BRIDGE.w / 2 - 0.25), 16.2, s * BRIDGE.w / 2, 29.8, 0.9);
circles.push({ x: 0, z: 0, r: 2.7, h: 1 });
for (const s of [-9.4, -4.6, 4.6, 9.4]) circles.push({ x: s, z: GATE_Z, r: 0.6, h: 5 });
export const SILO = { x: 42.6, z: -24.5, r: 2.2 }, WINDPUMP = { x: 25, z: -27 };
circles.push({ x: SILO.x, z: SILO.z, r: SILO.r, h: 9 }, { x: WINDPUMP.x, z: WINDPUMP.z, r: 1.2, h: 7 });
export const FIELDS = [{ kind: "corn", x0: 23, x1: 39, z0: -40, z1: -30 }, { kind: "wheat", x0: -40, x1: -22.5, z0: -40, z1: -25 }];
for (const f of FIELDS) addBox(f.x0, f.z0, f.x1, f.z1, f.kind === "corn" ? 2 : 0.9);
export const PATHS = [
  { x0: -2.6, x1: 2.6, z0: -12.5, z1: 57 }, { x0: -22, x1: 22, z0: -12.4, z1: -7.6 }, { x0: -22, x1: -18.4, z0: -12, z1: 26 },
  { x0: 18.4, x1: 22, z0: -12, z1: 21 }, { x0: -22, x1: 22, z0: 11.2, z1: 14.4 }, { x0: 13.5, x1: 29.4, z0: 37, z1: 42 },
  { x0: 22, x1: 39.6, z0: 1.7, z1: 5.3 }, { x0: 39.6, x1: 50.8, z0: -5.6, z1: 12.6 },
];
for (const t of TABLES) { circles.push({ x: t.x, z: t.z, r: 0.56, h: 0.8 }); for (const k of ["A", "B"]) circles.push({ x: t.seat[k].x, z: t.seat[k].z, r: 0.16, h: 0.5 }); }
for (let i = -3; i <= 3; i++) circles.push({ x: SIGN.x + Math.cos(SIGN.a) * i * 0.38, z: SIGN.z - Math.sin(SIGN.a) * i * 0.38, r: 0.12, h: 2.3 }); circles.push({ x: 40.1, z: 0.6, r: 0.2, h: 1.6 }, { x: 40.1, z: 6.4, r: 0.2, h: 1.6 }); TABLES.forEach((t, i) => circles.push({ x: t.x + (i % 2 ? 1.35 : -1.35), z: t.z, r: 0.08, h: 2.6 }));
export const TERRACE = { x0: -13.5, x1: 13.5, z0: 31, z1: 57 };
export const BANNERS = []; for (const z of [47, 41.5, 36, 31.6]) for (const s of [-1, 1]) if (!(s < 0 && z === 41.5)) BANNERS.push([s * 11.6, z]);
for (const [x, z] of BANNERS) circles.push({ x, z, r: 0.2, h: 5 });
export const PLAZA = 10;
/** The open-air cinema: a big interactive screen east of the terrace, facing west. */
export const CINEMA = { x: 31, z: 39.5, w: 19, h: 10.6, seats: [[20.6, 35.6], [20.6, 43.4], [23.8, 35.4], [23.8, 43.6]] };
addBox(CINEMA.x - 1.5, CINEMA.z - 9.8, CINEMA.x + 2.4, CINEMA.z + 9.8, 10.6); addBox(CINEMA.x - 3, CINEMA.z - 7, CINEMA.x - 1.5, CINEMA.z + 7, 0.4);
for (const [x, z] of CINEMA.seats) addBox(x - 0.35, z - 2.4, x + 0.35, z + 2.4, 0.6);
/** The Four Opens, in BCEA's own order, one at each corner of the plaza. */
export const OPENS = [["heart", -7.4, 7.4], ["mind", 7.4, 7.4], ["eye", -7.4, -7.4], ["hand", 7.4, -7.4]].map(([k, x, z]) => ({ k, x, z }));
for (const o of OPENS) circles.push({ x: o.x, z: o.z, r: 1.05, h: 3 });
export const PALMS = [[24, 6.6], [30, 6.6], [36, 6.6], [19.4, 24], [19.4, 28], [16.2, 33], [16.2, 46.5]];
for (const [x, z] of PALMS) circles.push({ x, z, r: 0.35, h: 6 });
/** A stand beside each palace that tells which real building it comes from. */
export const PLAQUES = [["hall", 9.4, 25.8], ["bcea", -4.4, 11.4], ["hebei", -4.4, 12.2], ["iowa", 4.6, 13.6], ["dc", 4.4, 12.6], ["bonding", -4.6, 11.4]].map(([id, x, z]) => ({ id, rot: building(id).rot, ...toWorld(building(id), x, z) }));
for (const p of PLAQUES) circles.push({ x: p.x, z: p.z, r: 0.45, h: 1.3 });
/** Every screen that can play films. n: the direction it faces, in quarter turns like a building. */
export const WALLS = [{ id: "plaza", x: CINEMA.x - 1.62, z: CINEMA.z, rot: 3, r: 5, at: [24.8, 39.5], w: 11.2, y: 5.9 },
  { id: "hebei", ...toWorld(building("hebei"), -10.7, 3.2), rot: (building("hebei").rot + 1) % 4, r: 2.4, at: Object.values(toWorld(building("hebei"), -8.6, 2.6)), w: 5.2, y: 2.75 },
  { id: "iowa", ...toWorld(building("iowa"), 10.7, 0.4), rot: (building("iowa").rot + 3) % 4, r: 3, at: Object.values(toWorld(building("iowa"), 6.4, 0.4)), w: 8, y: 2.95 },
  { id: "dc", ...toWorld(building("dc"), 9.62, 0.4), rot: (building("dc").rot + 3) % 4, r: 2.4, at: Object.values(toWorld(building("dc"), 7.8, 0.4)), w: 4.6, y: 2.35 },
  { id: "bonding", ...toWorld(building("bonding"), 9.7, -0.5), rot: (building("bonding").rot + 3) % 4, r: 2.6, at: Object.values(toWorld(building("bonding"), 7.8, -0.5)), w: 5.2, y: 2.75 }];
export const BENCHES = [[-7, -4, 1], [7, -4, 3], [-7, 4, 1], [7, 4, 3]];
for (const [x, z] of BENCHES) addBox(x - 0.35, z - 1.1, x + 0.35, z + 1.1, 0.6);

export const LAMPS = [[-3.6, 9.5], [3.6, 9.5], [-7.6, -13.4], [7.6, -13.4], [-3.8, 30], [3.8, 30], [-17, -6.4], [17, -6.4], [-17.2, 10], [17.2, 10]];
// Repeatable random numbers, so that every visitor sees the same trees.
export function rng(seed) { return () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296; }
export const TREES = [];
{
  const r = rng(11), near = (x, z, q, m) => x > q.x0 - m && x < q.x1 + m && z > q.z0 - m && z < q.z1 + m;
  for (let i = 0; i < 1500 && TREES.length < 78; i++) {
    const x = -48 + r() * 96, z = -54 + r() * 108, s = 0.8 + r() * 0.5;
    if (boxes.some(q => near(x, z, q, 2.1)) || PATHS.some(q => near(x, z, q, 1.6)) || Math.hypot(x, z) < PLAZA + 2 || circles.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 3)) continue;
    if (BUILDINGS.some(b => { const l = toLocal(b, x, z); return Math.abs(l.x) < b.w / 2 + 3.6 && l.z > -b.d / 2 - 3.6 && l.z < b.d / 2 + 4.5 || (b.id === "hall" ? Math.abs(l.x) < 8 : Math.abs(l.x) < 9) && l.z > 0 && l.z < b.d / 2 + 15; })) continue;
    if (Math.abs(x) < 15.5 && z > 29 || x > 12 && x < 36 && z > 28.5 && z < 51 || inland(x, z) > 0.93 || TREES.some(t => Math.hypot(t.x - x, t.z - z) < 4)) continue;
    TREES.push({ x, z, s, kind: x < -8 ? (r() < 0.45 ? "blossom" : r() < 0.6 ? "pine" : "round") : x > 8 ? (r() < 0.45 ? "maple" : "round") : "round" });
  }
  for (let i = TREES.length; i--;) if (TABLES.some(t => Math.hypot(t.x - TREES[i].x, t.z - TREES[i].z) < 7.6)) TREES.splice(i, 1);   // no leaves in front of the eyes of those who sit there
  for (const t of TREES) circles.push({ x: t.x, z: t.z, r: 0.35, h: 2 });
}

// ---------- things to use ----------
export const STATIONS = [];
const station = (type, id, b, x, z, r, f = 0) => { const p = toWorld(building(b), x, z); STATIONS.push({ type, id, x: p.x, z: p.z + f * FLOOR, r, face: 0 }); };
station("greeter", "hebei", "hebei", 4.6, 5.4, 2.6);
for (const [id, x, z, r, f] of [["breakfast", -5.8, -3.6, 2, 0], ["papercut", 5.6, -3.5, 1.9, 0], ["fair", 7.8, -1, 1.9, 0], ["drum", -4.6, 5.3, 1.9, 0], ["crop", 1, -3, 1.6, 0], ["who", 7.3, -4, 1.7, 1], ["compare", 7.3, 1.4, 2, 1], ["notice", 5.2, 4.9, 1.7, 1], ["sister", -1.4, -3.6, 1.6, 2], ["1985", 2.4, -3.6, 1.6, 2], ["students", 6.2, -3.6, 1.6, 2], ["voice", 6.4, 3.6, 1.6, 2], ["bridge", -4.6, 5, 1.7, 2]]) station("exhibit", `hebei-${id}`, "hebei", x, z, r, f);
station("vote", "vote", "hebei", 2, -4.2, 2.2, 1); station("scope", "scope", "hebei", 1.6, 4.3, 1.4, 2);
station("greeter", "iowa", "iowa", -4.4, 5.4, 2.6);
for (const p of PORTALS) STATIONS.push({ type: "portal", id: p.id, x: p.x + Math.sin(p.rot * Math.PI / 2) * 2.6, z: p.z + Math.cos(p.rot * Math.PI / 2) * 2.6, r: 2.2, face: 0 });
for (const [id, b, x, z, r] of [["room", "house", -7.3, 2.6, 1.9], ["years", "house", -1.8, 3, 1.9], ["store", "store", -0.6, 3, 1.8], ["breakfast", "house", 7, -1.5, 1.9], ["who", "townhall", -6.9, -4.1, 2.2], ["caucus", "townhall", 6.9, -4.1, 2.2], ["diner", "diner", 0.4, 1.3, 2], ["kitchen", "farm", -4, 2.2, 2], ["4h", "farm", 4.6, -0.4, 1.9], ["day", "school", -14.7, 6.4, 2.4], ["voice", "school", -1.8, 1.4, 2.2]]) station("exhibit", `iowa-${id}`, b, x, z, r);
for (const [id, x, z, r] of [["town", 5.4, 40.6, 2.8], ["land", 10.4, 42.4, 2.6], ["season", -28.2, 41.4, 2.2], ["road", 10.6, 32.2, 2.2], ["melon", 34.8, 19.6, 2.2], ["pharmacy", 6.7, 26.4, 1.9], ["house", -38.2, 30.4, 2.6], ["crop", -18.5, 56, 3], ["button", 32.6, 9.6, 2.8], ["river", 24.5, -41.5, 3], ["sister", -14.5, -18.4, 2.6], ["wind", -31.2, 43.2, 2.6], ["friday", -67, -3.4, 3]]) STATIONS.push({ type: "exhibit", id: `iowa-${id}`, x: ISLE.x + x, z, r, face: 0 });
station("vote", "vote-iowa", "townhall", 0, -2.4, 2.2); station("cards", "cards-iowa", "diner", 2.7, 2.6, 2);
station("greeter", "june", "house", 3.5, -0.6, 1.9); station("greeter", "marisol", "store", 4.3, 0.6, 2.3); STATIONS.push({ type: "greeter", id: "walt", x: ISLE.x + 30.6, z: 20.2, r: 2.4, face: 0 }); for (const [x, z] of IOWA.guides) STATIONS.push({ type: "guide", id: `guide-${x}`, x: ISLE.x + x, z, r: 2, face: 0 }); station("greeter", "nora", "diner", 3.3, -1.5, 2); station("greeter", "ray", "farm", 3, 6.4, 2.4);
// Washington: the six steps of a bill inside the Capitol, displays, people
for (const [id, b, x, z, r] of [["hopper", "capitol", 29.3, 3.7, 1.5], ["committee", "capitol", -11.8, 3.4, 1.7], ["house", "capitol", 17.2, 0, 1.8], ["senate", "capitol", -17.2, 0, 1.9], ["conference", "capitol", -9.7, 7.4, 1.7], ["president", "capitol", -11.8, -5.5, 1.9]]) station("bill", id, b, x, z, r);
for (const [id, b, x, z, r] of [["capitol", "capitol", 0, 4.4, 1.9], ["dome", "capitol", 0, 0, 1.8], ["paintings", "capitol", -4.6, -2.4, 1.8], ["statuary", "capitol", 12, 3.4, 2.2], ["senate-floor", "capitol", -28.4, 0, 2], ["court", "court", 0, 6.8, 2.4], ["argument", "court", 0, -2.9, 1.9], ["lincoln", "lincoln", 0, -1.6, 2.6], ["home", "rowhouse", 1, 0.4, 1.6]]) station("exhibit", `dc-${id}`, b, x, z, r);
for (const [id, x, z, r] of [["mall", 14.6, 4, 2.4], ["monument", 7.2, -4.2, 2.4], ["stone", 7.2, 4.2, 2.2], ["branches", 43, 9, 2.6], ["whitehouse", 0, -75.4, 3], ["arch", 45.9, -65.4, 2.4], ["penn", ...PENN.at(18.4, 5.4), 2.2], ["bikeshare", 4.9, 19, 2.2], ["triangle", 22.6, -27.4, 2.4], ["dream", -56.4, 5.4, 2.2], ["cherry", -30, 27.6, 2.6], ["panda", 16.6, 40.6, 2.4], ["library", 81.4, 12, 2.4], ["vote", 57.6, -45.2, 2], ["trucks", -1.8, 28.6, 2.4], ["metro", 11, 17.4, 1.8]]) STATIONS.push({ type: "exhibit", id: `dc-${id}`, x: MALL.x + x, z, r, face: 0 });
for (const [x, z] of DC.guides) STATIONS.push({ type: "guide", id: `dc-guide-${x}`, x: MALL.x + x, z, r: 2, face: 0 });
for (const [id, x, z] of [["dee", 13.6, 12.2], ["otis", -3.6, 28.2]]) STATIONS.push({ type: "greeter", id, x: MALL.x + x, z, r: 2.4, face: 0 }); for (const [id, b, x, z] of [["priya", "capitol", 2.9, 5.4], ["sam", "court", -4.2, 6.6], ["grace", "rowhouse", -0.4, 3]]) station("greeter", id, b, x, z, 2.2);
station("greeter", "dc", "dc", -4.4, 4.6, 2.6);
station("greeter", "bcea", "bcea", 5.6, 4.2, 2.8);
station("exhibit", "opens", "bcea", 0, -0.1, 1.9);
station("library", "start", "bcea", 0, -6.4, 2.6);
[["about", -7.4], ["chapters", 7.4]].forEach(([id, x]) => station("exhibit", id, "bcea", x, -8.4, 2.2));
[["exhibit", "timeline", -9.6, 4.8], ["library", "diplomats", -9.6, 0.4], ["library", "forums", -9.6, -4], ["exhibit", "plans", 9.6, 3.2], ["library", "summits", 9.6, -0.6], ["library", "alumni", 9.6, -4.4]].forEach(([t, id, x, z]) => station(t, id, "bcea", x, z, 2.2));
station("exhibit", "hall", "hall", 0, 12.6, 2.4);
station("cards", "cards", "bonding", 0, 0, 2.2);
for (const w of WALLS) STATIONS.push({ type: "wall", id: w.id, x: w.at[0], z: w.at[1], r: w.r, face: 0 });
for (const o of OPENS) STATIONS.push({ type: "exhibit", id: "open-" + o.k, x: o.x, z: o.z, r: 2.5, face: 0 });
for (const p of PLAQUES) STATIONS.push({ type: "exhibit", id: "arch-" + p.id, x: p.x, z: p.z, r: 2, face: 0 });
for (const t of TABLES) for (const k of ["A", "B"]) STATIONS.push({ type: "duo", id: `${t.id}-${k}`, table: t.id, side: k, x: t.x, z: t.z + (k === "A" ? -1.62 : 1.62), r: 1.25, face: 0 });
STATIONS.push({ type: "bridge", id: "bridge", x: 47.8, z: 6.3, r: 1.6, face: 0 });
for (const s of STATIONS) if (s.type === "greeter") circles.push({ x: s.x, z: s.z, r: 0.35, h: 1.7 });
export const PLACES = [
  { id: "gate", zh: "天门", en: "Sky Gate", ...SPAWN }, { id: "plaza", zh: "广场", en: "Plaza", x: 0, z: 6, a: Math.PI }, { id: "cinema", zh: "云幕影院", en: "Sky Cinema", x: 17.6, z: 39.5, a: Math.PI / 2 },
  ...["bcea", "hall", "hebei", "iowa", "dc", "bonding"].map(id => {
    const b = building(id), p = toWorld(b, 0, b.d / 2 + (id === "hall" ? 1.2 : id === "iowa" ? 4.4 : 3));
    return { id, zh: b.zh, en: b.en, ...p, a: Math.PI + b.rot * Math.PI / 2 };
  }),
  { id: "bridge", zh: "心之桥和双人桌", en: "The Bridge", x: 44.6, z: 3.5, a: Math.PI / 2 },
];

export const ISLE_PLACES = [{ id: "iowa-gate", zh: "平原路口", en: "Prairie Road", x: ISLE.x, z: 54.5, a: Math.PI }, ...TOWN.filter(b => b.isle === "iowa").map(b => { const p = toWorld(b, b.doors[0], b.d / 2 + b.out + 2.4); return { id: b.id, zh: b.zh, en: b.en, ...p, a: Math.PI + b.rot * Math.PI / 2 }; }),
  { id: "gazebo", zh: "镇中心凉亭", en: "Town Green", x: ISLE.x - 9.6, z: -19, a: -Math.PI / 2 }, { id: "riverside", zh: "河滨公园", en: "Riverside Park", x: ISLE.x + 35, z: 20.6, a: Math.PI / 2 }, { id: "overlook", zh: "观景台", en: "River Overlook", x: ISLE.x + 24.5, z: -40.4, a: Math.PI * 0.75 }, { id: "football", zh: "周五夜球场", en: "Friday Night Field", x: ISLE.x - 57, z: -3, a: Math.PI * 1.1 }].map(p => ({ ...p, isle: "iowa" }));
export const MALL_PLACES = [{ id: "dc-gate", zh: "史密森地铁口", en: "Smithsonian Station", x: MALL.x + 11.4, z: 9.8, a: 0 }, ...TOWN.filter(b => b.isle === "dc").map(b => { const p = toWorld(b, b.doors[0], b.d / 2 + b.out + b.run + 1.6); return { id: b.id, zh: b.zh, en: b.en, ...p, a: Math.PI + b.rot * Math.PI / 2 }; }),
  ...[["monument", "华盛顿纪念碑", "Washington Monument", 7.6, 0, -Math.PI / 2], ["whitehouse", "白宫围栏外", "The White House Fence", 0, -73.6, Math.PI], ["arch", "友谊牌楼", "Friendship Archway", 52, -59.4, Math.PI], ["penn", "宾夕法尼亚大道", "Pennsylvania Avenue", PENN.at(17.2, 5.2)[0], PENN.at(17.2, 5.2)[1], Math.atan2(PENN.u[0], PENN.u[1])], ["basin", "潮汐湖", "Tidal Basin", -30, 27.2, 0], ["panda", "熊猫园", "Panda Yard", 16.6, 38, Math.PI / 2], ["trucks", "餐车", "Food Trucks", -1.8, 27.4, 0]].map(([id, zh, en, x, z, a]) => ({ id, zh, en, x: MALL.x + x, z, a }))].map(p => ({ ...p, isle: "dc" }));
export const placesOf = isle => (isle === "dc" ? MALL_PLACES : isle ? ISLE_PLACES : PLACES);
/** Is there ground to stand on here? */
export const onLand = (x, z) => { const i = ISLES[isleOf(x)]; if (!i) return inland(x, z) < 1 || x > SPAN.x0 && x < spanEnd() + 0.4 && Math.abs(z - SPAN.z) < SPAN.half + 0.4; const b = i.bounds, l = x - i.x; return l > b.x0 && l < b.x1 && z > b.z0 && z < b.z1; };
/** The closest allowed spot, for the server. */
export function clampSpot(x, z) { if (x > BOUNDS.x1 && x < 1000 && Math.abs(z - SPAN.z) < 6) return { x: Math.min(x, spanEnd()), z: Math.max(SPAN.z - 5, Math.min(SPAN.z + 5, z)) }; const i = ISLES[isleOf(x)], b = i ? i.bounds : BOUNDS, o = i ? i.x : 0; return { x: Math.max(b.x0 + o, Math.min(b.x1 + o, x)), z: Math.max(b.z0, Math.min(b.z1, z)) }; }

// ---------- rules ----------
const inStairs = (x, z) => { const f = floorOf(z), y = flat(z); for (const s of STAIRS) { if (s.f !== f && s.f !== f - 1) continue; const l = toLocal(building(s.b), x, y); if (l.x < s.x0 || l.x > s.x1 || l.z < s.z0 || l.z > s.z1) continue; const t = s.axis === "x" ? (s.x1 - l.x) / (s.x1 - s.x0) : (s.z1 - l.z) / (s.z1 - s.z0); return { s, t, up: f === s.f }; } return null; };
/** Half way up the stairs a visitor belongs to the next floor; half way down, to the one below. */
export function changeFloor(x, z) { const q = inStairs(x, z); return !q ? z : q.up && q.t > 0.55 ? z + FLOOR : !q.up && q.t < 0.45 ? z - FLOOR : z; }
/** The spot just past the other end of the stairs at this point, or null. */
/** The way up that belongs to a sign on the wall at this point, or null. */
export function signTo(x, z) { for (const s of STAIRS) { if (s.f !== floorOf(z)) continue; const b = building(s.b), l = toLocal(b, x, flat(z)); if (Math.hypot(l.x - s.sign.x, l.z - s.sign.z) > 1.5) continue; const p = toWorld(b, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2); return acrossStairs(p.x, p.z + s.f * FLOOR); } return null; }
export function acrossStairs(x, z) { const q = inStairs(x, z); if (!q) return null; const { s, up } = q, a = up ? -0.9 : 0.9, l = up && s.top ? s.top : s.axis === "x" ? { x: (up ? s.x0 : s.x1) + a, z: (s.z0 + s.z1) / 2 } : { x: (s.x0 + s.x1) / 2, z: (up ? s.z0 : s.z1) + a }, p = toWorld(building(s.b), l.x, l.z); return { x: p.x, z: p.z + (s.f + (up ? 1 : 0)) * FLOOR }; }
export function groundHeight(x, z) {
  const st = inStairs(x, z); if (st) return st.s.y0 + (st.s.y1 - st.s.y0) * st.t;
  const f = floorOf(z); if (f) { for (const id in LEVELS) { const v = LEVELS[id][f - 1], l = v && toLocal(building(id), x, flat(z)); if (v && Math.abs(l.x) <= v.w / 2 + .4 && Math.abs(l.z) <= v.d / 2 + .6) return v.y; } return -60; }
  if (isleOf(x)) {
    const lx = x - ISLE.x, g = IOWA.gazebo, m = IOWA.bluff, e = Math.hypot(lx - g.x, z - g.z), u = Math.hypot(lx - m.x, z - m.z); if (isleOf(x) === "dc") { const p = Math.hypot(x - MALL.x, z), q = DC.monument.plaza; if (p < q + 4) return 0.45 * Math.min(1, (q + 4 - p) / 4); } else if (e < g.r + 0.9) return g.y * Math.min(1, (g.r + 0.9 - e) / 0.6); else if (u < m.r) return m.y * Math.min(1, (m.r - u) / (m.r - m.top));
    for (const b of TOWN) { const l = toLocal(b, x, z), f = l.z - b.d / 2, q = b.step, y = q ? q.y : b.y, c = l.x - b.doors[0]; if (Math.abs(l.x) >= b.w / 2 || l.z <= -b.d / 2) continue; if (f <= 0 && b.id === "capitol") return b.y + pit(l.x, l.z); if (f <= 0 && q) return Math.abs(l.x - q.x) > q.w / 2 || l.z < q.z0 ? b.y : l.z > q.z1 ? q.y : b.y + (q.y - b.y) * (l.z - q.z0) / (q.z1 - q.z0); if (b.id === "capitol" && f > 0 && Math.abs(l.x) > 27.6) continue; if (f <= b.out && (q ? Math.abs(c) < 1.6 : b.id !== "rowhouse" || f <= 0 || Math.abs(c) < 1.1)) return y; const run = b.run || 1.2; if (f >= b.out && f < b.out + run && Math.abs(c) < (b.stair || (b.id === "townhall" ? 1.8 : b.door / 2 + 0.7))) return y * (1 - (f - b.out) / run); } return 0;
  }
  if (x > SPAN.x0 && Math.abs(z - SPAN.z) < 6) return spanHeight(x);
  const t = (z - BRIDGE.z) / BRIDGE.half;
  if (Math.abs(x) <= BRIDGE.w / 2 && Math.abs(t) < 1) return BRIDGE.rise * (1 - t * t);
  const h = toLocal(building("hall"), x, z), ax = Math.abs(h.x);
  if (ax < 17 && Math.abs(h.z) < 15) return hallFloor(h.x, h.z);
  if (ax < 19 && h.z >= 15 && h.z < HALL.ramp.z0) return HALL.top;
  if (ax < HALL.ramp.x + 0.1 && h.z >= HALL.ramp.z0 && h.z < HALL.ramp.z1) return HALL.top * (1 - (h.z - HALL.ramp.z0) / (HALL.ramp.z1 - HALL.ramp.z0));
  return BUILDINGS.some(b => { const l = toLocal(b, x, z); return Math.abs(l.x) < b.w / 2 && Math.abs(l.z) < b.d / 2; }) ? 0.06 : 0;
}
// Solid things sorted into 2 m squares, so that one look-up replaces going through all of them.
const NONE = { boxes: [], circles: [] }; let squares = null;
const around = (x, z) => {
  if (!squares) { squares = new Map(); const put = (q, kind, x0, z0, x1, z1) => { for (let i = Math.floor((x0 - 1.2) / 2); i <= (x1 + 1.2) / 2; i++) for (let j = Math.floor((z0 - 1.2) / 2); j <= (z1 + 1.2) / 2; j++) { const k = i * 1e5 + j; if (!squares.has(k)) squares.set(k, { boxes: [], circles: [] }); squares.get(k)[kind].push(q); } }; for (const q of boxes) put(q, "boxes", q.x0, q.z0, q.x1, q.z1); for (const c of circles) put(c, "circles", c.x - c.r, c.z - c.r, c.x + c.r, c.z + c.r); }
  return squares.get(Math.floor(x / 2) * 1e5 + Math.floor(z / 2)) || NONE;
};
/** Push a visitor out of anything solid. Returns the allowed position. */
export function collide(x, z, r = BODY) {
  for (let pass = 0; pass < 3; pass++) {
    const { boxes, circles } = around(x, z); if (!boxes.length && !circles.length) break;
    for (const q of boxes) {
      const nx = Math.max(q.x0, Math.min(x, q.x1)), nz = Math.max(q.z0, Math.min(z, q.z1)), dx = x - nx, dz = z - nz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      if (d > 1e-6) { x = nx + dx / d * r; z = nz + dz / d * r; continue; }
      const out = [[x - q.x0, -1, 0], [q.x1 - x, 1, 0], [z - q.z0, 0, -1], [q.z1 - z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      x += out[1] * (out[0] + r); z += out[2] * (out[0] + r);
    }
    for (const c of circles) {
      let dx = x - c.x; const dz = z - c.z; let d = Math.hypot(dx, dz); if (d < 1e-6) dx = d = 1e-6;
      if (d < c.r + r) { x = c.x + dx / d * (c.r + r); z = c.z + dz / d * (c.r + r); }
    }
  }
  if (floorOf(z)) return { x, z };
  if (isleOf(x)) return clampSpot(x, z);
  const x0 = x, z0 = z, k = inland(x, z); if (k > ISLAND.safe) { x *= ISLAND.safe / k; z *= ISLAND.safe / k; }
  const c = clampSpot(x, z); if (x0 > BOUNDS.x1 - 0.6 && Math.abs(z0 - SPAN.z) < SPAN.half + 1.2 && x0 > c.x - 0.01) return offSpan(x0, z0); return c;
}
/** The nearest spot on the bridge: not over its side, and not past the last plank. */
function offSpan(x, z) { const e = x > SPAN.x3 ? 5 : SPAN.half, k = x < SPAN.x0 + 0.6 ? 0.9 * Math.max(0, SPAN.x0 + 0.6 - x) : 0; return { x: Math.min(x, spanEnd()), z: Math.max(SPAN.z - e - k, Math.min(SPAN.z + e + k, z)) }; }
// ---------- finding a way round walls, for "click where you want to go" ----------
const CELL = 0.5, open = new Map(), clear = (x, z) => { const st = inStairs(x, z); if (st && (st.up ? st.t > 0.66 : st.t < 0.34)) return false; if (floorOf(z) && groundHeight(x, z) < 0) return false; const p = collide(x, z); return Math.hypot(p.x - x, p.z - z) < 1e-3; };
let shun = [];   // rings that this walk must not cut through: nobody asked to be taken to another island
const ringed = (x, z) => shun.some(p => Math.hypot(p.x - x, p.z - z) < p.r + 0.12);
const cell = (i, j) => !ringed(i * CELL, j * CELL) && solidFree(i, j), solidFree = (i, j) => { const k = i * 1e5 + j; let v = open.get(k); if (v === undefined) open.set(k, v = clear(i * CELL, j * CELL)); return v; };
const straight = (a, b) => { if (floorOf(a.z) !== floorOf(b.z)) return false; const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.08); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (ringed(x, z) || !clear(x, z)) return false; } return true; };
const nearest = (x, z) => { const ci = Math.round(x / CELL), cj = Math.round(z / CELL); let best = null, bd = 1e9; for (let i = ci - 6; i <= ci + 6; i++) for (let j = cj - 6; j <= cj + 6; j++) { const d = Math.hypot(i * CELL - x, j * CELL - z); if (d < bd && cell(i, j)) { bd = d; best = [i, j]; } } return best; };
/** Corner points of a short walk from a to b, or null. When b is solid, it ends at the closest free spot. */
export function route(a, b) {
  if (isleOf(a.x) !== isleOf(b.x)) return null; shun = PORTALS.filter(p => [a, b].every(q => Math.hypot(p.x - q.x, p.z - q.z) > p.r + 0.2)); const s = nearest(a.x, a.z), g = nearest(b.x, b.z); if (!s || !g) return null;
  const end = clear(b.x, b.z) ? { x: b.x, z: b.z } : { x: g[0] * CELL, z: g[1] * CELL }; if (straight(a, end)) return [end];
  const id = (i, j) => i * 1e5 + j, gz = flat(g[1] * CELL) / CELL, far = (i, j) => Math.hypot(i - g[0], flat(j * CELL) / CELL - gz), cost = new Map([[id(...s), 0]]), from = new Map(), heap = [[0, ...s]];
  const push = q => { let n = heap.push(q) - 1; while (n) { const p = n - 1 >> 1; if (heap[p][0] <= heap[n][0]) break; [heap[p], heap[n]] = [heap[n], heap[p]]; n = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let n = 0; for (;;) { let m = 2 * n + 1; if (m >= heap.length) break; if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++; if (heap[n][0] <= heap[m][0]) break; [heap[m], heap[n]] = [heap[n], heap[m]]; n = m; } } return top; };
  while (heap.length) {
    const [, i, j] = pop(); if (i === g[0] && j === g[1]) break; const c = cost.get(id(i, j)), st = inStairs(i * CELL, j * CELL);
    if (st && Math.abs(st.t - 0.5) < 0.08) { const v = j + (st.up ? 1 : -1) * FLOOR / CELL, k = id(i, v), n = c + 0.1; if (cell(i, v) && n < (cost.get(k) ?? 1e9)) { cost.set(k, n); from.set(k, [i, j]); push([n + far(i, v), i, v]); } }
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { if (!u && !v || !cell(i + u, j + v) || u && v && !(cell(i + u, j) && cell(i, j + v))) continue; const k = id(i + u, j + v), n = c + Math.hypot(u, v); if (n < (cost.get(k) ?? 1e9)) { cost.set(k, n); from.set(k, [i, j]); push([n + far(i + u, j + v), i + u, j + v]); } }
  }
  if (!cost.has(id(...g))) return null;
  const all = [end]; for (let q = g; q; q = from.get(id(...q))) all.unshift({ x: q[0] * CELL, z: q[1] * CELL });
  const out = []; let at = { x: a.x, z: a.z }, i = 0; while (i < all.length) { let j = all.length - 1; while (j > i && !straight(at, all[j])) j--; out.push(at = all[j]); i = j + 1; } return out;
}
/** The building whose front door is a few steps away. */
export function doorAt(x, z) { if (floorOf(z)) return null; let best = null, bd = isleOf(x) ? 4.5 : 6.5; for (const p of placesOf(isleOf(x))) { const b = building(p.id); if (!b) continue; const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = b; } } return best; }
/** Buildings with several floors: one entry for each floor, from the ground up. */
export const ROOMS = { hebei: [
  { id: "hebei", b: "hebei", kind: "open", zh: "河北馆 一层", en: "Hebei Pavilion, floor 1", big: { zh: "过日子", en: "Everyday life" } },
  { id: "hebei-2", b: "hebei", kind: "meeting", zh: "河北馆 二层", en: "Hebei Pavilion, floor 2", big: { zh: "大家的事怎么定", en: "Who decides, and how" } },
  { id: "hebei-3", b: "hebei", kind: "open", zh: "河北馆 三层", en: "Hebei Pavilion, floor 3", big: { zh: "望对岸", en: "Looking across" } },
] };
const CHAMBERS = [{ id: "senate", b: "capitol", isle: "dc", kind: "open", chamber: true, zh: "参议院会场", en: "Senate Chamber" }, { id: "house-floor", b: "capitol", isle: "dc", kind: "open", chamber: true, zh: "众议院会场", en: "House Chamber" }];
/** Which room a point is in. kind "meeting": the whole room hears each other. */
export function zoneAt(x, z) {
  if (floorOf(z)) for (const id in ROOMS) { const r = ROOMS[id][floorOf(z)]; if (r) return r; }
  if (isleOf(x)) {
    for (const b of TOWN) { const l = toLocal(b, x, z); if (Math.abs(l.x) <= b.w / 2 && Math.abs(l.z) <= b.d / 2) { if (b.id === "capitol" && Math.abs(l.x) > 15.3) return { ...CHAMBERS[+(l.x > 0)], stage: onRostrum(l.x, l.z) }; return { id: b.id, b: b.id, isle: b.isle, kind: b.id === "townhall" ? "meeting" : "open", zh: b.zh, en: b.en }; } }
    if (isleOf(x) === "dc") { const l = x - MALL.x, p = PENN.of(l, z), [zh, en] = p[0] > PENN.from && p[0] < PENN.long && Math.abs(p[1]) < 7.2 ? ["宾夕法尼亚大道", "Pennsylvania Avenue"] : z < -70 && Math.abs(l) < 29 ? ["白宫南面", "South of the White House"] : z < -28.4 && l > -14 && l < 8 ? ["椭圆草坪", "The Ellipse"] : z < -28.4 && l < -14 ? ["宪法大道北", "North of Constitution Ave"] : z < -56 && l > 30 ? ["唐人街", "Chinatown"] : z < -28.4 && l < 45 ? ["联邦三角", "Federal Triangle"] : z < -43.6 && l < 57 ? ["第七街", "7th Street"] : z < -36 && l >= 47 ? ["国会山街区", "Capitol Hill"] : z > 26 && l < -8 ? ["潮汐湖", "Tidal Basin"] : z > 26 ? ["独立大道南", "South of Independence Ave"] : l < -51 ? ["林肯纪念堂前", "Before the Lincoln Memorial"] : l < -14 ? ["倒影池", "Reflecting Pool"] : l < 11 ? ["华盛顿纪念碑", "Washington Monument"] : l > 72 ? ["第一街", "First Street"] : ["国家广场", "The National Mall"]; return { id: "dc-land", isle: "dc", kind: "open", zh, en }; }
    const l = x - ISLE.x, [zh, en] = l > 25.5 && z > -30 ? ["河滨公园", "Riverside Park"] : l > 12 && z < -30 ? ["观景台", "River Overlook"] : z > 39 ? l < -30 ? ["农场", "The Farm"] : ["玉米地", "Cornfields"] : l < -44.5 ? ["学校和球场", "School and Field"] : l < -20 && z > -4 ? ["邦尼路", "Bonnie Drive"] : ["马斯卡廷", "Muscatine"]; return { id: "iowa-land", isle: "iowa", kind: "open", zh, en };
  }
  for (const b of BUILDINGS) {
    const l = toLocal(b, x, z);
    if (Math.abs(l.x) > b.w / 2 || Math.abs(l.z) > b.d / 2) continue;
    if (ROOMS[b.id]) return ROOMS[b.id][0];
    return { id: b.id, b: b.id, kind: "open", zh: b.zh, en: b.en, stage: b.id === "hall" && l.z < HALL.dais.z && Math.abs(l.x) < HALL.dais.x };
  }
  const t = tableAt(x, z); if (t) return { id: t.id, kind: "meeting", table: true, zh: "双人桌", en: "Table for two" };
  if (x > SPAN.x0 && Math.abs(z - SPAN.z) < 6) return { id: "span", kind: "open", zh: x > SPAN.x2 ? "对岸" : "心之桥", en: x > SPAN.x2 ? "The Far Shore" : "The Bridge" };
  if (x > 39.6 && z > -6 && z < 13) return { id: "park", kind: "open", zh: "桥头", en: "Foot of the Bridge" };
  return { id: "park", kind: "open", zh: z > 30 ? x > 14 ? "云幕影院" : "天门广场" : "天空园区", en: z > 30 ? x > 14 ? "Sky Cinema" : "Arrival Terrace" : "Sky Park" };
}
export const HEAR = { near: 2, join: 6.5, leave: 8.5 };
/** How loudly two people hear each other: 0 (not connected) to 1. Walls block sound. */
export function hearing(a, b, linked = false) {
  const za = zoneAt(a.x, a.z), zb = zoneAt(b.x, b.z);
  if (za.id !== zb.id) return 0;
  if (za.kind === "meeting" || za.stage || zb.stage) return 1;
  const d = Math.hypot(a.x - b.x, a.z - b.z);
  if (d >= (linked ? HEAR.leave : HEAR.join)) return 0;
  return Math.max(0.06, Math.min(1, 1 - (d - HEAR.near) / (HEAR.leave - HEAR.near)));
}

// ---------- the climb ----------
// Eight landings from the sea of clouds up to the gate, one rule on each; the ninth point is the gate itself.
export const CLIMB = Array.from({ length: 9 }, (_, i) => ({ x: [0, -4.5, 4.5, -4.5, 4.5, -4, 4, -2.5, 0][i], y: -(8 - i) * 4.6, z: 55 + (8 - i) * 11 }));

// ---------- people of the town ----------
// Each one walks a round. A stop: x, z, seconds to stay, the way to look, and what is in the hand from there on ("bag", "melon", "cup", "" for nothing, null for no change).
const E = Math.PI / 2, N = Math.PI, W = -Math.PI / 2;
export const FOLK = [
  { isle: "iowa", id: "ana", look: { shirt: "#d07f9c", hair: 1, hairColor: "#2a2220", skin: "#b57f58" }, stops: [[6.8, 26.8, 7, E, null], [6.6, 10.6, 6, E, "bag"], [-6.6, 2, 6, W, null], [-6.6, -21.5, 4, N, null], [-6.6, 29, 2, 0, ""]] },
  { isle: "iowa", id: "gus", look: { shirt: "#4a72a8", hair: 0, hairColor: "#c9c6bf" }, stops: [[29.4, 19.4, 8, E * 0.6, "melon"], [36.2, 9, 9, E, null], [36, 35.6, 3, 0, null], [9.6, 35.4, 1, W, null], [-14.4, 41.4, 2, W, ""], [-1.4, 39.8, 1, E, null]] },
  { isle: "iowa", id: "tess", look: { shirt: "#7a5fa3", hair: 3, hairColor: "#a9682a" }, stops: [[-19, 49.2, 7, 0, "cup"], [-14.6, 40.4, 2, 0, null], [-8.4, 31.4, 3, N, null], [-6.4, 10.4, 7, W, null], [-6.4, -19, 5, N, null], [-6.4, 30.6, 1, 0, ""]] },
  { isle: "iowa", id: "omar", look: { shirt: "#e0a53c", hair: 0, hairColor: "#2a2220", skin: "#83553a" }, stops: [[6.4, 18.4, 8, E, null], [6.4, -2.5, 3, N, null], [18, 0.6, 1, E, null], [36.4, -1.2, 10, E, null], [36.4, 27, 5, E, null], [22, 35.8, 1, W, null], [6.4, 31.6, 2, N, null]] },
  { isle: "iowa", id: "ruth", look: { shirt: "#3f6fa0", hair: 2, hairColor: "#d9d6d0" }, stops: [[-8.2, -17.2, 6, W, null], [-6.4, -6, 6, W, null], [-2.4, -26, 4, N, null], [6.4, -12, 3, E, null], [6.6, 10.2, 7, E, "bag"], [6.4, -20, 2, N, ""]] },
  { isle: "iowa", id: "cole", look: { shirt: "#4a5058", hair: 0, hairColor: "#d9b36a" }, stops: [[-48.4, 34.9, 5, W, null], [-50.8, 10, 4, N, null], [-50.8, 26, 2, 0, null], [-30.6, 40, 6, 0, null], [-14.6, 39.6, 5, 0, "bag"], [-26, 36, 1, W, null]] },
  { isle: "dc", id: "maya", look: { shirt: "#4b3f86", hair: 1, hairColor: "#2a2220", skin: "#83553a" }, stops: [[50, -38.3, 4, E, "cup"], [59, -44.8, 3, E, null], [78, -44.8, 5, E, ""], [79.6, -8, 5, E, null], [79.6, 12, 4, E, null], [41.4, 9.6, 5, E, null], [41.4, -12, 2, N, "cup"]] },
  { isle: "dc", id: "leo", look: { shirt: "#3f6fa0", hair: 0, hairColor: "#a9682a" }, stops: [[16, -7.4, 3, E, null], [36, -7.4, 6, E, null], [36, 7.4, 3, W, null], [16, 7.4, 3, W, null], [-14.6, 6.6, 2, W, null], [-51, 6.6, 5, W, null], [-51, -6.6, 3, E, null], [-15, -6.6, 2, E, null]] },
  { isle: "dc", id: "hana", look: { shirt: "#d07f9c", hair: 2, hairColor: "#26282b", skin: "#efc7a2" }, stops: [[-20, 27.4, 6, 0, null], [-34, 27.4, 8, 0, null], [-50, 27.4, 6, 0, null], [-7, 27.6, 7, 0, "cup"], [12, 27.4, 3, 0, null], [16.4, 38.4, 7, E, null], [6, 27.4, 1, W, ""]] },
  { isle: "dc", id: "frank", look: { shirt: "#4a5058", hair: 4, hairColor: "#c9c6bf" }, stops: [[46.2, -73, 7, W, "bag"], [46.2, -83, 4, W, null], [...PENN.at(16, 5.8), 4, N, null], [...PENN.at(42, 5.8), 3, N, null], [2, -76.4, 8, N, null], [13, -62, 3, E, null], [24, -27, 2, E, ""]] },
  { isle: "dc", id: "noor", look: { shirt: "#2f7f86", hair: 3, hairColor: "#26282b", skin: "#c68f65" }, stops: [[10.6, 1.6, 6, W, null], [11, 11.6, 3, N, null], [-1, 12.8, 5, N, null], [-12, 18, 2, W, null], [-54, 14, 3, W, null], [-54, -12, 5, W, null], [-14.6, -10.6, 2, E, null]] },
];

/** Where a visitor stands to take a shared bicycle or to bring it back. */
for (const [i, [x, z, a]] of DC.docks.entries()) { const spot = [-1.75, 1.95, -2.4, 2.6].flatMap(d => [0, 0.9, -0.9].map(e => ({ x: MALL.x + x + Math.sin(a) * d + Math.cos(a) * e, z: z + Math.cos(a) * d - Math.sin(a) * e }))).find(p => { const q = collide(p.x, p.z); return Math.hypot(q.x - p.x, q.z - p.z) < 1e-3; }); STATIONS.push({ type: "bike", id: "bike-" + i, ...spot, r: 2.7, face: 0 }); }
