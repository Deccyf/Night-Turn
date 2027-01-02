// THE GATE, drawn: a real gate in the yard, a camera over it, whoever's standing there, and the signing-in book.
import * as THREE from '../../vendor/three.min.js';
import * as M from '../core/map.js';
import { clock } from '../core/game.js';
import { PEOPLE } from '../content/people.js';
import { heads } from '../content/gate.js';
const $ = id => document.getElementById(id), wx = x => x - 12.5, wz = z => z - 6.5, Y = -2.7, sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const GATE_CAM = ['gate', new THREE.Vector3(wx(4.75), -0.62, wz(16.6)), new THREE.Vector3(wx(3.32), -1.86, wz(19.35)), 'GATE', 44];

export const GateScene = {
  buildGate() {
    const G = this.gateG = new THREE.Group(), mat = c => new THREE.MeshBasicMaterial({ color: c }), box = (p, w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); p.add(m); return m; };
    // rough lamplight, painted in by distance from the lamp
    const lit = (x, k = 1) => new THREE.Color('#4b443c').multiplyScalar(k * (0.5 + 0.7 / (1 + Math.abs(x - 4.2)))).getStyle();
    this.leaves = [[2, 1], [5, -1]].map(([hx, dir]) => { const L = new THREE.Group(); L.position.set(wx(hx), Y, wz(18.6)); for (let i = 0; i <= 7; i++) box(L, 0.028, 1.75, 0.028, dir * (0.05 + i * 0.2), 0.95, 0, lit(hx + dir * i * 0.2)); for (const y of [0.16, 1.0, 1.72]) box(L, 1.48, 0.045, 0.035, dir * 0.75, y, 0, lit(hx + dir * 0.7, 1.15)); L.userData.dir = dir; G.add(L); return L; });
    for (const x of [1.92, 5.08]) box(G, 0.16, 2.05, 0.16, wx(x), Y + 1.0, wz(18.6), lit(x, 1.2)); box(G, 0.13, 0.24, 0.05, wx(5.08), Y + 1.25, wz(18.5), '#8d8a80'); this.bell = box(G, 0.04, 0.04, 0.02, wx(5.08), Y + 1.2, wz(18.7), '#c0382a');
    const sh = document.createElement('canvas'); sh.width = sh.height = 64; const q = sh.getContext('2d'), h = q.createRadialGradient(32, 32, 2, 32, 32, 31); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.55, 'rgba(0,0,0,.86)'); h.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = h; q.fillRect(0, 0, 64, 64); const st = new THREE.CanvasTexture(sh); this.gShade = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 2.5), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false })); this.gShade.rotation.set(-Math.PI / 2, 0, 1.68); this.gShade.position.set(wx(3.5) - 0.95, Y + 0.17, wz(19.36)); this.gShade.renderOrder = 1; G.add(this.gShade);
    const rn = 260, p = new Float32Array(rn * 6); for (let i = 0; i < rn; i++) { const x = wx(-1 + Math.random() * 10), y = Y + Math.random() * 4.4, z = wz(14.5 + Math.random() * 8); p.set([x, y, z, x - 0.02, y - 0.24, z], i * 6); } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.gRain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#b8c4d0', transparent: true, opacity: 0.34 })); G.add(this.gRain);
    this.gateOpen = 0; this.gateWant = 0; this.room.add(G); G.visible = false;
  },
  gateSync(s) {
    if ((s.night || 1) < 2 || s.night === 3) { if (this.gateG) this.gateG.visible = false; return; } if (!this.gateG) this.buildGate(); this.gateG.visible = true; const w = s.atGate; this.gShade.visible = !!w && !w.false && !w.noShadow; this.gRain.visible = !(s.dawn > 0.6); this.bell.material.color.set(w ? '#ff5a3a' : '#5a1a14'); if (!w) return;
    const put = (key, art, x, z, dark) => { let f = this.people.get(key); if (!f) { f = this.makeFigure(art); f.id = key; this.room.add(f.g); this.people.set(key, f); } f.g.visible = true; f.yard = dark ? 0.12 : 1; f.unit = null; f.noShadow = true; f.pose = 'stand'; f.face = [0, -1]; f.g.position.set(wx(x), Y, wz(z)); f.gone = 0; };
    if (w.id === 'catt') { put('g:catt', 'catt', 3.5, 19.25); return; } put('g:' + w.id, w.id, 3.5, 19.25);
    if (w.group) ['joel', 'bea', 'lisle', 'hanne', 'you'].forEach((a, i) => put('g:x' + i, a, 1.9 + i * 0.85 + (i > 2 ? 0.5 : 0), 20.2 + (i % 2) * 0.5, true));
  },
  gateFrame(dt) { if (!this.gateG?.visible) return; this.gateOpen += (this.gateWant - this.gateOpen) * Math.min(1, dt * 2.4); for (const L of this.leaves) L.rotation.y = L.userData.dir * this.gateOpen * 1.5 + (this.gateWant ? Math.sin(this.t * 2.1 + L.userData.dir) * 0.05 * this.gateWant : 0); if (this.gRain.visible) this.gRain.position.y = -((this.t * 7) % 0.6); },
};

// How a cat signs in.
const PAW = ' <em class="paw">and Tannoy <svg viewBox="0 0 24 22" aria-hidden="true"><ellipse cx="12" cy="15.4" rx="5.4" ry="4.5"/><ellipse cx="4.3" cy="9.6" rx="2.1" ry="2.8" transform="rotate(-24 4.3 9.6)"/><ellipse cx="9.1" cy="5.2" rx="2.2" ry="3" transform="rotate(-8 9.1 5.2)"/><ellipse cx="15" cy="5.2" rx="2.2" ry="3" transform="rotate(8 15 5.2)"/><ellipse cx="19.7" cy="9.6" rx="2.1" ry="2.8" transform="rotate(24 19.7 9.6)"/></svg></em>';
export const GateUI = {
  // Somebody at the button: the camera cuts to them.
  async gate(v, g) { this.hideLine(0); this.gatePip ??= [this.sc.pip, this.sc.ccHold]; if (this.sc.map !== 'room') { this.sc.show('room'); this.mapLabel(); } this.sc.pip = true; this.sc.ccHold = 4; this.sc.gateSync(g.s); this.pipBox(); document.body.classList.add('atgate'); await sleep(500); },
  // The gate gets a bigger picture than the other cameras.
  pipK() { const W = this.sc.w; return this.sc.inset ? Math.min(0.42, 460 / W) : this.sc.ccHold === 4 ? Math.min(0.46, 600 / W) : Math.min(0.42, 420 / W); },
  async gateEnd(r, g) { if (r === 'up') { this.sc.gateWant = 1; await sleep(700); setTimeout(() => { if (!this.g?.s.flags.gateLoose) this.sc.gateWant = 0; }, 2200); } const p = this.gatePip; this.gatePip = null; setTimeout(() => { if (this.gatePip) return; this.sc.pip = p?.[0] || false; this.sc.ccHold = p?.[1] ?? null; document.body.classList.remove('atgate'); this.pipBox(); }, r === 'up' ? 500 : 900); },
  // Out in the yard yourself.
  async yard(on, g) { this.sc.inYard = on; document.body.classList.toggle('yard', on); this.gatePip = null; this.sc.pip = false; this.sc.ccHold = null; this.pipBox(); this.sc.gateSync(g.s); if (on) { if (this._yaw == null) this._yaw = this.sc.tyaw; this.sc.rotTo(0, 9); this.sc.focus([4.6, 17.4], 11.5); this.sc.tyaw = -0.62; this.sc.ttilt = 0.36; if (['four', 'dry'].includes(g.s.over)) { this.sc.focus([6, 17], 15); this.sc.ttilt = 0.66; } } else { if (this._yaw != null) { this.sc.tyaw = this._yaw; this._yaw = null; } this.sc.focus([19, 8], 22); this.sc.ttilt = 0.72; } await sleep(on ? 900 : 300); },
  async guest(id, p) { if (this.sc.map === 'room') this.sc.focus(p[p.length - 1]); await Promise.race([this.sc.walk(id, p), sleep(600 + p.length * 420)]); },
  focus(pos, z = 13) { if (this.sc.map === 'room') this.sc.focus(pos, z); },
  // The signing-in book, under your own notes. It doesn't add up for you.
  drawVisit() {
    const box = $('visit'), s = this.g?.s, l = (s?.visit || []).filter(e => !e.hide); if (!box) return; box.hidden = !l.length || this.bookMode !== 'note'; if (box.hidden) return; const n = l.length + 1;
    box.innerHTML = `<h3>Signing-in book</h3><ol>${l.map(e => `<li><span class="nm">${esc(e.id === 'you' ? s.name : e.name)}${e.id === 'callum' && !e.false && s.flags.catIn ? PAW : ''}</span><time>${clock(e.t)}</time><time class="out">${e.out != null && !e.alone ? clock(e.out) : '\u2013'}</time></li>`).join('')}${s.part >= 10 && s.flags.lineNo ? `<li class="none"><span class="nm">${s.flags.named ? 'Keith Tarrow' : ''}</span><time>21:46</time><time class="out">${s.flags.named ? clock(Math.max(s.t, 424)) : ''}</time></li>` : ''}</ol>`;
  },
  // The same book, big, when it's what everybody's looking at. What you decide gets written in it while you watch.
  async ledger(g, o) {
    let d = $('ledger'); if (!o) { if (!d) return; d.classList.add('off'); document.body.classList.remove('ledger'); await sleep(320); d.remove(); return; }
    const s = g.s, f = s.flags, l = (s.visit || []).filter(e => !e.hide), fresh = !d; if (fresh) { d = document.createElement('div'); d.id = 'ledger'; $('game').append(d); document.body.classList.add('ledger'); this.hideLine?.(0); this.snd.burst(700, 0.18, 0.1); this.snd.burst(1400, 0.1, 0.05, 0.12); }
    const row = (i, nm, t, out, c = '') => `<li class="${c}"><i>${i}</i><span>${nm}</span><time>${t}</time><time class="o">${out}</time></li>`, w = e => o.mark && e.n === o.at ? ' fresh' : '';
    d.innerHTML = `<h3>Signing-in book</h3><div class="hd"><i></i><span>Name</span><span>In</span><span>Out</span></div><ol>${l.map((e, i) => row(i + 1, esc(e.id === 'you' ? s.name : e.name) + (e.id === 'callum' && !e.false && f.catIn ? PAW : ''), clock(e.t), e.put === 'gone' ? clock(e.wroteAt ?? s.t) : e.put === 'here' ? 'still here' : e.put === 'never' ? '' : e.out != null && !e.alone ? clock(e.out) : '', `${e.n === o.at ? 'on' : ''}${e.put ? ' ' + e.put : ''}${w(e)}`)).join('')}${f.lineNo && o.blank ? row(l.length + 1, f.named ? 'Keith Tarrow' : o.blank === 'mine' ? esc(s.name) : '', '21:46', '', `on odd ${o.blank === true ? '' : o.blank}${o.blank !== true ? ' fresh' : ''}`) : ''}</ol>`;
    d.querySelector('li.on')?.scrollIntoView({ block: 'nearest' }); if (o.mark) { if (o.mark === 'never') this.snd.burst(2400, 0.5, 0.05); else this.snd.pen(); await sleep(1100); } else await sleep(fresh ? 420 : 160);
  },
  gateFx(n, x) {
    const S = this.snd, sc = this.sc; const buzz = at => { S.tone(196, 0.5, 0.09, 'sawtooth', at); S.tone(98, 0.5, 0.07, 'square', at); S.burst(900, 0.5, 0.03, at); };
    if (n === 'buzz') { buzz(0); if (x === 2) buzz(0.85); this.caption(x === 2 ? 'the gate bell. twice' : 'the gate bell', 'soft'); sc.fx.crunch = 0.15; setTimeout(() => { sc.fx.crunch = 0; }, 160); }
    else if (n === 'gateopen') { S.burst(260, 0.18, 0.3, 0, 'lowpass'); S.tone(120, 0.7, 0.03, 'sawtooth', 0.1, 210); sc.gateWant = 1; clearTimeout(this._gw); this._gw = setTimeout(() => { sc.gateWant = 0; }, 3600); }
    else if (n === 'gatebang') { for (const t of [0, 1.3, 2.1]) { S.burst(180, 0.25, 0.3, t, 'lowpass'); S.tone(330, 0.8, 0.02, 'square', t, 300); } sc.gateWant = 0.7; }
    else if (n === 'sign') { S.pen(); this.drawVisit(); }
    else if (n === 'owl') { S.tone(392, 0.5, 0.05, 'sine', 0, 370); S.tone(392, 0.9, 0.06, 'sine', 0.75, 350); this.caption('a very small, cross noise from inside the cables', 'soft'); }
    else if (n === 'owlout') { if (this.set.scares) { S.scare(); if (!this.set.flash) { sc.fx.crunch = 0.8; setTimeout(() => { sc.fx.crunch = 0; }, 300); } } S.burst(1200, 0.5, 0.2); S.tone(900, 0.7, 0.08, 'sawtooth', 0.1, 520); }
    else if (n === 'scratch') { for (let i = 0; i < 9; i++) S.burst(2200 + Math.random() * 900, 0.07, 0.08, i * 0.16 + (i > 4 ? 0.7 : 0)); }
    else if (n === 'piano') { const key = (f, at, v = 0.055) => { for (const [m, a] of [[1, 1], [2, 0.45], [3.01, 0.2], [4.03, 0.08]]) S.tone(f * m, 1.9 / m + 0.3, v * a, 'sine', at); S.burst(900, 0.03, 0.03, at); }; if (x === 0) { key(215, 0); key(219.5, 1.6); } else if (x === 1) { key(207, 0.4); } else if (x === 2) [[220, 0], [262, 0.42], [330, 0.84], [440, 1.26], [392, 1.9], [330, 2.32], [294, 2.74], [220, 3.2]].forEach(([f, t]) => key(f, t, 0.045)); else for (let i = 0; i < 6; i++) key(205, i * 0.8, 0.05); }
    else if (n === 'crowd') { S.steps(9, 0.13, 0.24); this.caption('a lot of wet feet on the stairs', 'soft'); }
    else if (n === 'flicker1') { sc.flick = 'control'; S.burst(3000, 0.1, 0.06); setTimeout(() => { sc.flick = null; }, 500); }
    else if (n === 'unguest') { S.burst(5200, 0.05, 0.12); S.burst(400, 0.3, 0.12, 0.04, 'lowpass'); if (!this.set.flash) { sc.fx.crunch = 0.4; setTimeout(() => { sc.fx.crunch = 0; }, 140); } }
    else if (n === 'step1') S.step(0.24); else return false; return true;
  },
};
