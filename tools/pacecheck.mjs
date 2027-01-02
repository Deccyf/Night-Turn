// Pretends to be six different computers, and makes sure "Automatic" settles on something smooth on each of them. node tools/pacecheck.mjs
import { Pace, STEPS } from '../game/js/view/pace.js';
let bad = 0; const M = [ // name, seconds a picture takes at full size, the bit that doesn't change with size, the quickest the screen goes, and the steps it ought to end on
  ['A good graphics card (RTX 3060 Ti)', 0.004, 0.003, 1 / 60, [6]], ['A 144 Hz screen', 0.004, 0.002, 1 / 144, [6]], ['An ordinary laptop', 0.016, 0.004, 1 / 60, [2, 3]], ['An old laptop', 0.055, 0.004, 1 / 60, [0, 1]], ['Saving its battery (stuck at 30)', 0.004, 0.003, 1 / 30, [4]], ['Slow for some other reason', 0.002, 0.03, 1 / 60, [3, 4]]];
for (const [name, px, rest, vs, want] of M) {
  const store = {}, sc = { opts: { quality: 'auto' }, auto: 1, resize() { this.n = (this.n || 0) + 1; }, lens: {} }, mem = { get: k => store[k], set: (k, v) => { store[k] = v; } }; let p = new Pace(sc, mem), t = 0, slow = 0; p.use();
  const frame = () => { const cost = px * sc.auto ** 2 * (sc.plain ? 0.7 : 1) * (sc.lens.low ? 0.7 : 1) + rest; return Math.max(vs, Math.ceil(cost / vs * 0.999) * vs > vs * 1.01 ? cost : vs) * (0.97 + Math.random() * 0.06); };
  while (t < 300) { const dt = frame(); p.tick(dt); t += dt; if (t > 40 && dt > 1 / 45) slow += dt; } const changes = sc.n, ok = want.includes(p.at) && changes <= 9 && (slow < 15 || p.done || p.at === 0); if (!ok) bad++;
  const q = new Pace(sc, mem); console.log(`${ok ? 'fine ' : 'WRONG'} ${name}: picture at ${Math.round(STEPS[p.at].k * 100)}%, ${Math.round(1 / frame())} a second, ${changes - 1} changes, next time starts at ${Math.round(STEPS[q.at].k * 100)}%`);
}
console.log(bad ? `${bad} wrong` : 'All fine.'); process.exit(bad ? 1 : 0);
