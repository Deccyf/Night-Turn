// THE ROOM: a grid. Rooms are rectangles, doors are single squares in the walls.
export const W = 26, H = 14;
export const ROOMS = {
  roof:    { x0: 1,  z0: 1, x1: 4,  z1: 2,  name: 'Roof', closed: true },
  stairs:  { x0: 1,  z0: 4, x1: 4,  z1: 9,  name: 'Stairwell' },
  corridor:{ x0: 6,  z0: 6, x1: 13, z1: 7,  name: 'Corridor' },
  control: { x0: 15, z0: 2, x1: 24, z1: 11, name: 'Control room' },
  equip:   { x0: 6,  z0: 9, x1: 9,  z1: 12, name: 'Equipment room' },
  kitchen: { x0: 11, z0: 9, x1: 13, z1: 12, name: 'Kitchen' },
};
export const DOORS = [
  { x: 5,  z: 6, a: 'stairs',   b: 'corridor', id: 'stairDoor' },
  { x: 14, z: 6, a: 'corridor', b: 'control',  id: 'controlDoor' },
  { x: 7,  z: 8, a: 'corridor', b: 'equip',    id: 'equipDoor' },
  { x: 12, z: 8, a: 'corridor', b: 'kitchen',  id: 'kitchenDoor' },
];
// The door that was never there.
export const FALSE_DOOR = { x: 14, z: 10, a: 'kitchen', b: 'control', id: 'falseDoor' };

// Furniture: blocks walking. tall = blocks sight too.
export const FURNITURE = [
  { x: 19, z: 8, w: 3, d: 1, kind: 'desk', id: 'duty' },
  { x: 17, z: 4, w: 2, d: 1, kind: 'desk', id: 'fleet' },
  { x: 20, z: 4, w: 2, d: 1, kind: 'desk', id: 'crew' },
  { x: 23, z: 4, w: 2, d: 1, kind: 'desk', id: 'info' },
  { x: 24, z: 9, w: 1, d: 2, kind: 'cabinet' },
  { x: 6,  z: 11, w: 1, d: 2, kind: 'rack', tall: true },
  { x: 8,  z: 11, w: 1, d: 2, kind: 'rack', tall: true },
  { x: 11, z: 12, w: 3, d: 1, kind: 'counter' },
  { x: 1,  z: 4, w: 2, d: 6, kind: 'stairflight' },
  { x: 1,  z: 1, w: 1, d: 1, kind: 'chair', roof: true },
  { x: 4,  z: 1, w: 1, d: 1, kind: 'plant', roof: true },
];
export const SPOTS = {
  duty: [20, 9], fleet: [17, 5], crew: [20, 5], info: [23, 5],
  kitchen: [12, 10], corridor: [9, 7], corridorEnd: [7, 6], panel: [9, 10], landing: [3, 6], door: [16, 6],
  visitor: [21, 9], torch: [16, 10], ladder: [3, 4], roof: [2, 2],
  reliefStairs: [3, 8], reliefCorridor: [7, 7], reliefControl: [16, 6], reliefKitchen: [13, 10], reliefEquip: [7, 10], reliefDesk: [20, 7], reliefRoof: [3, 2],
};

const key = (x, z) => x + ',' + z;
export const ROOF_Y = 3.22, high = (x, z) => z >= 14 ? -2.7 : x < 5 && z <= 3 ? ROOF_Y : 0; // the yard, the roof, the floor
export function buildGrid(falseDoor, roof) {
  const g = new Map();
  for (const [id, r] of Object.entries(ROOMS)) {
    if (r.closed && !roof) continue;
    for (let x = r.x0; x <= r.x1; x++) for (let z = r.z0; z <= r.z1; z++) g.set(key(x, z), { x, z, room: id, walk: true, tall: false });
  }
  for (const d of falseDoor ? [...DOORS, FALSE_DOOR] : DOORS) g.set(key(d.x, d.z), { x: d.x, z: d.z, room: d.b, door: d.id, walk: true, tall: false });
  if (roof) g.set(key(3, 3), { x: 3, z: 3, room: 'roof', door: 'ladder', walk: true, tall: false });
  for (const f of FURNITURE) for (let x = f.x; x < f.x + f.w; x++) for (let z = f.z; z < f.z + f.d; z++) {
    const t = g.get(key(x, z)); if (t) { t.walk = false; t.tall = !!f.tall; t.furn = f.kind; }
  }
  return g;
}
export const tileAt = (g, x, z) => g.get(key(x, z));
export const roomAt = (g, x, z) => g.get(key(x, z))?.room;

export function reach(grid, from, steps, blocked = () => false) {
  const seen = new Map([[key(...from), 0]]), q = [from], out = [];
  while (q.length) {
    const [x, z] = q.shift(), d = seen.get(key(x, z));
    if (d >= steps) continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz, k = key(nx, nz), t = grid.get(k);
      if (!t || !t.walk || seen.has(k)) continue;
      if (blocked(nx, nz) === 'wall') continue;
      seen.set(k, d + 1); q.push([nx, nz]);
      if (!blocked(nx, nz)) out.push({ x: nx, z: nz, d: d + 1 });
    }
  }
  return out;
}
export function path(grid, from, to, blocked = () => false) {
  const prev = new Map([[key(...from), null]]), q = [from];
  while (q.length) {
    const [x, z] = q.shift();
    if (x === to[0] && z === to[1]) break;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz, k = key(nx, nz), t = grid.get(k);
      if (!t || !t.walk || prev.has(k) || blocked(nx, nz) === 'wall') continue;
      prev.set(k, [x, z]); q.push([nx, nz]);
    }
  }
  if (!prev.has(key(...to))) return null;
  const out = []; let c = to;
  while (c) { out.unshift(c); c = prev.get(key(...c)); }
  return out;
}
// Can someone on square a see square b? Walls and tall racks stop it.
export function sees(grid, a, b) {
  let [x0, z0] = a; const [x1, z1] = b;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) * 2;
  for (let i = 1; i < n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), z = Math.round(z0 + (z1 - z0) * i / n);
    if ((x === x0 && z === z0) || (x === x1 && z === z1)) continue;
    const t = grid.get(key(x, z));
    if (!t || t.tall) return false;
  }
  return true;
}
export const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
