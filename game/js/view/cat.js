// THE CAT, as you see her. content/cat.js says where she ought to be, and this walks her there, a desk at a time.
// The other one's in here too. It has no shadow, it isn't in the floor, and it's gone in a few seconds.
import * as THREE from '../../vendor/three.min.js';
import * as M from '../core/map.js';
import { personMaterial } from './look.js';
import { AT, catSees } from '../content/cat.js';
const wx = x => x - M.W / 2 + 0.5, wz = z => z - M.H / 2 + 0.5, V3 = (x, y, z) => new THREE.Vector3(x, y, z), at = k => V3(wx(AT[k][0]), AT[k][1], wz(AT[k][2]));
const CW = 1.08, CH = 0.90, MID = 0.2246, SIZE = 1.3, ROW = { sit: 0, loaf: 1, wash: 2, arch: 3, walk: 4 }; // the size of one drawing, and how far up it the floor is: see art/cat.py
const geo = () => { const g = new THREE.PlaneGeometry(CW, CH); g.translate(0, MID, 0); return g; };
// Somewhere for the other one to be: sat still, or walking from one place to another.
const STRAY = [[[17, 0, 7]], [[22, 0, 7]], [[18, 0, 10.4]], [[23, 0, 10.6]], [[16, 0, 6]], [[18.9, 0.655, 8.1]], [[12, 0, 6.4]], [[8, 0, 6.6]], [[15, 0, 7], [18.6, 0, 7]], [[23.4, 0, 7], [19.6, 0, 7]], [[17, 0, 10.6], [21, 0, 10.6]], [[13, 0, 6.6], [9.4, 0, 6.6]]];

export const CatScene = {
  catMake(stray) {
    const g = new THREE.Group(), m = personMaterial(this.art.people.tannoy), u = m.uniforms; u.uEyes = { value: 0 }; u.uRim.value = 1.5; u.uS.value = SIZE;
    // her eyes catch the light: anything in the picture that's that yellow-green
    m.fragmentShader = m.fragmentShader.replace('uniform vec3 uL;', 'uniform vec3 uL;uniform float uEyes;').replace('gl_FragColor=vec4(c,uA', 'float ey=smoothstep(.16,.34,min(t.r,t.g)-t.b)*step(t.r*.95,t.g);c+=ey*uEyes*vec3(.62,.80,.16);gl_FragColor=vec4(c,uA');
    const mesh = new THREE.Mesh(this.cgeo ||= geo(), m); mesh.frustumCulled = false; mesh.renderOrder = 2; g.add(mesh); g.visible = false; this.room.add(g); return { id: 'tannoy', cat: true, stray, noShadow: stray, g, mesh, u, face: [0, 1], pose: 'sit', drop: 0, light: new THREE.Color('#888'), next: 0 };
  },
  // Called every time the rules say something's changed.
  catSync(g, cut, fresh) {
    if (fresh && this.stray) { this.stray.g.visible = false; this.stray.path = null; } const c = g.s.cat; let f = this.tannoy; if (!c || !this.art.people.tannoy) { if (f) { f.g.visible = false; f.path = null; f.at = null; } return; } f = this.tannoy ||= this.catMake(false);
    f.sleep = !!c.sleep; f.see = catSees(g); if (f.at === c.at) { if (cut && f.path) { f.path = null; f.g.position.copy(at(c.at)); } return; }
    if (cut || !f.g.visible || !f.at) { f.g.position.copy(at(c.at)); f.path = null; } else this.catWalk(f, c.at, g); f.at = c.at; f.g.visible = true; f.face = [0, 1]; f.pose = f.sleep && !f.path ? 'loaf' : 'sit'; f.next = this.t + 2.5; f.light.copy(this.lightAt(f.g.position.x, f.g.position.z + 0.5, AT[c.at][3], f.light)); if (!f.path) f.u.uL.value.copy(f.light);
  },
  // Down off whatever she's on, across the floor and round anybody in the way, and up again.
  catWalk(f, k, g) {
    const p = f.g.position, here = [Math.round(p.x + 12.5), Math.round(p.z + 6.5)], from = p.y > 0.1 && f.at ? AT[f.at][4] : here, to = AT[k][4], full = new Set([...Object.values(g.s.units).filter(u => u.active), ...g.s.visitors].map(u => u.pos.join())), w = (x, z) => full.has(x + ',' + z) && !(x === to[0] && z === to[1]) && !(x === from[0] && z === from[1]) ? 'wall' : false;
    const q = M.path(g.grid(), from, to, w) || M.path(g.grid(), from, to); if (!q) { f.g.position.copy(at(k)); f.path = null; return; }
    const l = [p.clone()], add = v => { if (v.distanceTo(l[l.length - 1]) > 0.05) l.push(v); }, side = s => V3(wx(s[0]) + 0.3, 0, wz(s[1]) - 0.1); q.forEach((s, i) => add(i === 0 && p.y > 0.1 ? side(s) : i === q.length - 1 ? side(s) : V3(wx(s[0]), 0, wz(s[1])))); add(at(k));
    f.path = l.slice(1).map((b, i) => { const a = l[i], jump = Math.abs(a.y - b.y) > 0.1, d = Math.hypot(b.x - a.x, b.z - a.z); return { a, b, jump, d, secs: jump ? 0.42 : Math.max(0.08, d / 2.5) }; }); f.k = 0; f.gone_ = 0;
  },
  // One frame of each of them. mi is how many shadows have been used so far.
  catFrame(dt, camA, ct, st, mi, le, men) {
    const t = this.t, S = this.stray; if (S) this.strayFrame(S, dt);
    for (const f of [this.tannoy, this.stray]) {
      if (!f?.g.visible) continue; let row = ROW[f.pose] ?? 0, fd = 0; const see = f.stray ? null : S?.g.visible && this.squareOf(f)[0] > 14 === this.squareOf(S)[0] > 14 ? [S.g.position.x, S.g.position.z] : f.see && [wx(f.see[0]), wz(f.see[1])];
      if (f.path) {
        const s = f.path[0]; f.k += dt / s.secs; if (f.k >= 1) { f.g.position.copy(s.b); f.path.shift(); f.k = 0; f.gone_ += s.d; if (!f.path.length) { f.path = null; f.next = t + 2 + Math.random() * 2; f.face = f.stray ? f.face : [Math.random() < 0.5 ? 0.5 : -0.5, 1]; } }
        else { f.g.position.lerpVectors(s.a, s.b, f.k); if (s.jump) f.g.position.y += Math.sin(Math.PI * f.k) * 0.22; if (s.d > 0.02) f.face = [s.b.x - s.a.x, s.b.z - s.a.z]; row = s.jump ? 5 : 4 + Math.floor((f.gone_ + s.d * f.k) * 5.5) % 4; }
      } else if (see) { f.face = [see[0] - f.g.position.x, see[1] - f.g.position.z]; row = ROW.arch; if (!f.arched) { f.arched = true; this.onHiss?.(f.g.position); } }
      else if (!f.stray) {
        f.arched = false; if (t > f.next) { const q = f.sleep ? 0 : Math.random(); f.pose = f.sleep ? 'loaf' : f.pose === 'sit' ? (q < 0.45 ? 'wash' : q < 0.7 ? 'loaf' : 'sit') : 'sit'; f.next = t + (f.pose === 'wash' ? 2.6 + Math.random() * 3 : f.pose === 'loaf' ? 14 : 4 + Math.random() * 7); f.turn = f.pose === 'sit' ? Math.floor(Math.random() * 3) - 1 : 0; } row = ROW[f.pose]; fd = f.pose === 'sit' ? f.turn || 0 : 0;
      }
      const K = f.facing ? 0 : ((Math.round((camA - Math.atan2(f.face[0], f.face[1]) - fd * Math.PI / 4) / (Math.PI / 4)) % 8) + 8) % 8, u = f.u; u.uCell.value.set(K, row); u.uTilt.value.set(ct, st); u.uFwd.value.set(Math.sin(camA), 0, Math.cos(camA)); u.uGone.value = f.fade || 0; u.uS.value = SIZE * (row === 1 ? 1 + 0.008 * Math.sin(t * 1.3) : 1);
      const sq = this.squareOf(f), r = (this.g && M.roomAt(this.g.grid(), ...sq)) || 'control'; this.lightAt(f.g.position.x, f.g.position.z + (f.g.position.y > 0.3 ? 1 : 0), r, f.light); if (f.stray) { f.light.r = f.light.r * 0.8 + 0.05; f.light.g = f.light.g * 0.85 + 0.065; f.light.b = f.light.b * 0.95 + 0.085; } u.uL.value.lerp(f.light, f.stray ? 1 : le); u.uEyes.value = f.stray ? 2.6 * (1 - (f.fade || 0)) : this.night ? 0.55 : 0.1;
      if (mi < 8 && !f.noShadow) men[mi++].set(f.g.position.x, f.g.position.z, f.g.position.y > 0.3 ? 0.25 : 1, 0.28);
    } return mi;
  },
  cats() { return [this.tannoy, this.stray].filter(f => f?.g.visible); },

  // ---------- the other one ----------
  // Somewhere you can see, with nobody stood on it. Comes back with where it is, or nothing if there isn't anywhere.
  strayIn(n) {
    if (this.hidden() || this.place || this.fp || !this.art.people.tannoy) return null; const ok = p => { const v = V3(wx(p[0]), p[1] + 0.3, wz(p[2])).project(this.cam); return Math.abs(v.x) < 0.72 && v.y < 0.55 && v.y > -0.5 && v.z < 1 && ![...this.people.values(), this.tannoy].some(f => f?.g.visible && Math.hypot(f.g.position.x - wx(p[0]), f.g.position.z - wz(p[2])) < 1.05); };
    const far = s => Math.hypot(wx(s[0][0]) - this.target.x, wz(s[0][2]) - this.target.z), l = STRAY.filter(s => s !== this.wasAt && s.every(ok)).sort((a, b) => far(a) - far(b)).slice(0, 4), s = l[Math.floor(Math.random() * l.length)]; if (!s) return null; this.wasAt = s; const f = this.stray ||= this.catMake(true), v = s.map(p => V3(wx(p[0]), p[1], wz(p[2])));
    f.g.position.copy(v[0]); f.g.visible = true; f.life = 0; f.fade = 1; f.facing = false; f.pose = 'sit'; f.path = null; f.len = v[1] ? v[0].distanceTo(v[1]) / 1.5 + 0.9 : 5.2; const a = this.yaw + Math.PI * (0.75 + Math.random() * 0.5); f.face = [Math.sin(a), Math.cos(a)];
    if (v[1]) { const d = v[0].distanceTo(v[1]); f.path = [{ a: v[0], b: v[1], jump: false, d, secs: d / 1.5 }]; f.k = 0; f.gone_ = 0; } f.u.uL.value.setRGB(0.05, 0.06, 0.08); return [v[0].x + 12.5, v[0].z + 6.5];
  },
  // It comes in like damp, has its back to you, turns round and looks at you, and then it isn't there.
  strayFrame(f, dt) { if (!f.g.visible) return; f.life += dt; const k = f.life; f.fade = k < 0.9 ? 1 - k / 0.9 : k > f.len - 1 ? Math.min(1, (k - f.len + 1) / 1) : 0; if (!f.path && k > f.len * 0.36) f.facing = true; if (k >= f.len || this.hidden()) { f.g.visible = false; f.path = null; } },
};

export const CatUI = {
  catFx(n, x) {
    const S = this.snd; if (n === 'miaow') S.miaow(x === 'bag' ? 'bag' : null); else if (n === 'purr') S.purr(); else if (n === 'pendrop') { S.burst(2600, 0.03, 0.10, 0.9); S.burst(3400, 0.02, 0.07, 1.02); S.burst(2900, 0.02, 0.05, 1.11); } else return false; return true;
  },
  // Something's gone wrong, and there's a cat.
  stray(g) {
    setTimeout(() => { if (g.dead || g.s.over || document.body.classList.contains('atdesk') || this.titleOn) return; const p = this.sc.strayIn(); setTimeout(() => { if (g.dead || g.s.over) return; this.snd.from(p, () => this.snd.miaow('far')); if (!$('caption').textContent) this.caption(p ? 'a miaow, over the speakers' : 'a miaow, a long way off', 'soft'); }, 1300); }, 700);
  },
};
const $ = id => document.getElementById(id);
