// Trains on The Line. They pull away, slow for each station, wait, and carry on off the end of the map.
// Then a different train comes along with the next headcode. There are fewer as the night goes on, and none after the last one.
export const LAST = 5, OFF = 0.95, TOP = 0.052; // last station, how far past it the map ends, and top speed in stations a second
const TAKEN = new Set(['2M88', '2M94', '2M02', '2P91', '2P97', '5Z19']);
export class Traffic {
  constructor(make, drop) { this.make = make; this.drop = drop; this.list = []; this.no = { 1: 88, '-1': 91 }; this.gap = { 1: 0, '-1': 7 }; }
  code(dir) { let c; do { this.no[dir] = (this.no[dir] + 2) % 100; c = (dir > 0 ? '2M' : '2P') + String(this.no[dir]).padStart(2, '0'); } while (TAKEN.has(c)); return c; }
  // How many should be about, from the clock: minutes since 22:00
  want(min) { return min < 85 ? 2 : min < 118 ? 1 : min >= 472 ? 2 : 0; }
  clear() { for (const a of this.list) this.drop(a.m); this.list = []; this.gap = { 1: 0, '-1': 7 }; }
  // others: every other train there is, as {at, dir}, so that nothing runs into the back of anything
  frame(dt, min, story) {
    const n = this.want(min);
    for (const dir of [1, -1]) {
      if (this.list.some(a => a.dir === dir)) continue; this.gap[dir] -= dt; if (this.gap[dir] > 0 || n === 0 || n === 1 && dir < 0) continue;
      const start = dir > 0 ? -OFF : LAST + OFF; if (story.some(o => o.dir === dir && Math.abs(o.at - start) < 1.2)) { this.gap[dir] = 5; continue; }
      const mid = !this.ran?.[dir]; (this.ran ||= {})[dir] = 1; const a = { id: this.code(dir), dir, at: mid ? (dir > 0 ? 1.45 : 3.55) : start, v: mid ? TOP : 0, dwell: 0, m: this.make() }; this.list.push(a);
    }
    const all = [...story, ...this.list];
    this.list = this.list.filter(a => { if (story.some(o => o.dir === a.dir && !o.v && Math.abs(o.at - a.at) < 0.42)) { this.drop(a.m); this.gap[a.dir] = 12; return false; } step(a, dt, all, dir => dir > 0 ? LAST + OFF : -OFF); if (!a.gone) return true; this.drop(a.m); this.gap[a.dir] = 9 + Math.random() * 14; return false; });
  }
}
// Move one train. end(dir) is where it's going: a station to stay at, or off the edge.
export function step(a, dt, all, end) {
  a.v ||= 0; a.dwell ||= 0;
  if (a.dwell > 0) { a.dwell -= dt; a.v = 0; return; }
  const E = end(a.dir), next = a.dir > 0 ? Math.floor(a.at + 0.0005) + 1 : Math.ceil(a.at - 0.0005) - 1, station = next >= 0 && next <= LAST ? next : null, goal = station != null && (E - station) * a.dir >= -0.001 ? station : E, left = (goal - a.at) * a.dir;
  const ahead = all.reduce((d, o) => o !== a && o.dir === a.dir && (o.at - a.at) * a.dir > 0.01 ? Math.min(d, (o.at - a.at) * a.dir) : d, 9);
  if (left <= 0.0012) { a.at = goal; a.v = 0; if (goal === E) { if (E < 0 || E > LAST) a.gone = true; else a.stay = true; } else a.dwell = 4 + Math.random() * 3.5; return; }
  const stop = Math.min(goal === E && (E < 0 || E > LAST) ? 9 : left, Math.max(0, ahead - 0.72)), top = Math.min(TOP, Math.sqrt(2 * 0.0115 * stop) + 0.0012 * (stop > 0 ? 1 : 0)); // slow down in time to stop
  a.v = top < a.v ? top : Math.min(top, a.v + 0.0095 * dt); a.at += a.dir * Math.min(left, a.v * dt);
}
