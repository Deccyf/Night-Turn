// NIGHTS THREE AND FOUR, drawn: the board, the storm, the platform that isn't on the map, and the room slipping between nights.
import * as THREE from '../../vendor/three.min.js';
import { clock } from '../core/game.js';
import { PEOPLE } from '../content/people.js';
import { mins } from '../content/board.js';
const $ = id => document.getElementById(id), sx = i => (i - 2.5) * 6.4, sleep = ms => new Promise(r => setTimeout(r, ms));

// If somebody who's free would be a good bit quicker at it, it says so.
const quicker = (g, i, u) => { const m = mins(i, u), b = ['you', 'graham', 'priya', 'callum'].map(id => g.unit(id)).filter(x => x.active && x !== u && !x.job && g.state(x).ok).map(x => [mins(i, x), x]).sort((a, b) => a[0] - b[0])[0]; return b && b[0] <= m - 3 ? `. ${b[1].id === 'you' ? 'You\u2019d' : PEOPLE[b[1].id].first + '\u2019d'} do it in ${b[0]}` : ''; };
export const NightScene = {
  buildNights() {
    const g = this.line, M = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o }), glow = document.createElement('canvas'); glow.width = glow.height = 64; const k = glow.getContext('2d'), gr = k.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = gr; k.fillRect(0, 0, 64, 64); this.glowT = new THREE.CanvasTexture(glow);
    this.alarms = Array.from({ length: 8 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowT, color: '#ff4a30', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); s.visible = false; g.add(s); return s; });
    // It's out past the last station, where the map is all sea.
    const H = this.haltG = new THREE.Group(), box = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); H.add(m); return m; }; box(2.0, 0.2, 0.6, 0, 0.05, 0.66, '#5a544a'); box(2.0, 0.012, 0.04, 0, 0.158, 0.39, '#b89a3a'); box(0.7, 0.16, 0.02, 0, 0.52, 0.86, '#28406a'); for (const x of [-0.8, 0.8]) { box(0.02, 0.62, 0.02, x, 0.42, 0.84, '#2c2e30'); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowT, color: '#ffc27a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(x, 0.74, 0.8); s.scale.setScalar(0.9); H.add(s); }
    for (let i = 0; i < 11; i++) box(0.045, 0.17 + (i % 3) * 0.015, 0.035, -0.85 + i * 0.165 + (i % 2) * 0.03, 0.24, 0.52 + (i % 4) * 0.06, '#0a090c'); H.position.set(sx(5.6), 0, 0); H.visible = false; g.add(H);
  },
  // One umbrella, dark blue.
  brolly(s) {
    if (!s?.flags.shelter) { if (this.umb) this.umb.visible = false; return; } if (!this.umb) { const u = this.umb = new THREE.Group(), top = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.34, 8), new THREE.MeshBasicMaterial({ color: '#141f3a' })), under = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.32, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#0b1222', side: THREE.BackSide })), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6), new THREE.MeshBasicMaterial({ color: '#5a4028' })); top.position.y = 0.2; under.position.y = 0.19; pole.position.y = -0.6; u.add(top, under, pole); this.room.add(u); }
    const a = this.people.get('ivy'), b = this.people.get('keith'); this.umb.visible = !!a && !!b; if (a && b) { this.umb.position.lerpVectors(a.g.position, b.g.position, 0.5); this.umb.position.y += 2.1; }
  },
  // A train that isn't booked. It's too long, its lights are the wrong colour, and everybody on it is standing up.
  phantom(where) {
    if (!this.ghostG) {
      const mk = (parent, scale, n, y) => { const G = new THREE.Group(); for (let i = 0; i < n; i++) { const t = this.train(G, 6.6); t.position.x = -i * 6.62; t.traverse(o => { if (o.userData.win) o.material.color.set('#c8321c'); else if (o.material) o.material.color.set(o.userData.fix ? '#1b1618' : '#2c2022'); }); if (scale > 2) for (let k = 0; k < 21; k++) for (const z of [0.14, -0.14]) { const f = 0.07 + 0.86 * ((k % 7) + 0.5) / 7, X = -3.28 + Math.floor(k / 7) * 2.2 + 2.16 * f; if (Math.abs(f - 0.27) < 0.065 || Math.abs(f - 0.73) < 0.065) continue; const h = 0.044 + ((k * 7 + i * 3) % 5) * 0.003, m = new THREE.Mesh(new THREE.PlaneGeometry(0.036, h), new THREE.MeshBasicMaterial({ color: '#050405', side: THREE.DoubleSide })); m.position.set(X + ((k * 5 + i) % 3 - 1) * 0.014, 0.18 + h / 2, z); t.add(m); const d = new THREE.Mesh(new THREE.CircleGeometry(0.013, 10), m.material); d.position.set(m.position.x, 0.18 + h + 0.008, z * 1.002); t.add(d); } G.add(t); } G.scale.setScalar(scale); G.visible = false; parent.add(G); return G; };
      this.ghostG = this.wT ? mk(this.wT, 9, 5) : null; this.ghostL = mk(this.line, 1, 3);
    }
    if (where === 'line' || !this.ghostG) this.ghostLx = 0; else { this.ghostX = -150; for (const p of this.passing || []) { p.wait = Math.max(p.wait, 40); } }
  },
  phantomFrame(dt) {
    if (this.ghostX != null && this.ghostG) { this.ghostX += dt * 34; const G = this.ghostG; G.visible = this.map === 'room' && !this.fp; G.position.set(this.ghostX, -2.58 + Math.sin(this.t * 9) * 0.02, -16.5); if (this.ghostX > 430) { this.ghostX = null; G.visible = false; } }
    // On The Line it doesn't bother with the track.
    if (this.ghostLx != null && this.ghostL) { this.ghostLx += dt * 1.15; const G = this.ghostL, x = this.ghostLx; G.visible = this.map === 'line'; G.position.set(22 - x, 0.02, 13 - x * 0.62); G.rotation.y = Math.PI - 0.555; if (x > 62) { this.ghostLx = null; G.visible = false; } }
  },
  nightsFrame() {
    if (this.map === 'room') this.brolly(this.g?.s);
    const s = this.g?.s, tr = s?.line.trouble || [], t = this.t; if (this.map !== 'line' && !this.inset) return; if (!this.alarms) this.buildNights(); this.alarms.forEach((a, i) => { const on = tr[i] != null; a.visible = on; if (on) { a.position.set(sx(tr[i]) + 0.2, 1.35, 0.4); a.scale.setScalar(1.1 + (this.opts.flash ? 0.1 : Math.sin(t * 5 + i) * 0.45)); } }); this.haltG.visible = !!s?.line.halt;
  },
  // A flash outside. Everything's lit for an instant, and then it isn't.
  bolt() { if (this.opts.flash) return; this.boltT = 0.42; },
  boltFrame(dt) { if (!(this.boltT > 0)) return; this.boltT -= dt; const k = this.boltT > 0.3 || (this.boltT > 0.12 && this.boltT < 0.2) ? 1 : 0, U = this.worldMat?.uniforms; if (U) for (const v of U.uRooms.value) v.y = k ? 9 : 1; if (this.boltT <= 0 && U) for (const v of U.uRooms.value) v.y = 1; },
};

const E = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
export const NightUI = {
  // A piece of paper held up in front of you: your own notebook, or the phone log. It waits until you hand it back.
  paper(o) {
    return new Promise(res => {
      if (this.bookOpen) this.closeBook(); $('page')?.remove(); const d = document.createElement('div'); d.id = 'page'; d.className = o.kind; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', o.title);
      d.innerHTML = `<div class="sheet"><h2>${E(o.title)}</h2>${o.sub ? `<p>${E(o.sub)}</p>` : ''}${o.rows ? `<table>${o.rows.map(r => `<tr><th>${E(r[0])}</th><td>${E(r[1])}</td></tr>`).join('')}</table><i class="rule"></i>` : `<ol>${o.lines.map(l => `<li class="${l.on ? 'on' : ''}"><time>${E(l.time)}</time><span>${E(l.text)}</span></li>`).join('')}</ol>`}${o.foot ? `<p class="sig">${E(o.foot)}</p>` : ''}<button type="button" class="main">${E(o.button)}</button></div>`;
      $('card').after(d); const b = d.querySelector('button'), on = d.querySelector('.on') || (o.foot ? d.querySelector('ol li:last-child') : null), done = () => { this.onCancel = null; this.pop(d); d.remove(); this.snd.pen?.(); res(); };
      this.snd.pen?.(); this.onCancel = done; b.onclick = done; this.push(d, b); if (on) on.parentNode.scrollTop = on.offsetTop - on.parentNode.offsetTop - 90;
    });
  },
  // Five lines: one each, and one that's nobody's. Whatever's waiting goes underneath.
  onBoard(g) { return g.s.night === 3 && (g.s.board || []).length > 0 && [11, 12, 14].includes(g.s.part) && !g.s.over; },
  boardHtml(g) {
    const s = g.s, B = s.board, row = id => { const u = s.units[id]; if (!u?.active) return ''; const i = B.find(x => x.state === 'on' && x.who === id); return `<li class="ln ${i ? 'on' : 'free'}" style="--c:${PEOPLE[id].colour}"><b>${E(id === 'you' ? g.first : PEOPLE[id].first)}</b><span>${i ? E(i.name + ', ' + i.place) : u.job === 'coffee' ? 'Making a coffee' : 'Free'}</span><time>${i ? clock(i.end) : u.job === 'coffee' && s.brew ? clock(s.brew.t) : ''}</time></li>`; }, last = B.filter(i => i.state === 'given').at(-1), wait = B.filter(i => i.state === 'open').sort((a, b) => a.at - b.at), lost = B.filter(i => i.state === 'gone').length, no = B.filter(i => i.state === 'dropped').length;
    return ['graham', 'priya', 'callum', 'you'].map(row).join('') + (s.flags.fifth ? `<li class="ln fifth ${last ? 'did' : ''}"><b></b><span>${last ? E(last.name + ', ' + last.place) : 'Available'}</span><time>${last ? 'Done' : ''}</time></li>` : '') + `<li class="hd">${wait.length ? 'Waiting' : 'Nothing waiting'}${lost ? `<i>${lost} lost</i>` : ''}${no ? `<i>${no} let go</i>` : ''}</li>` + wait.map(i => `<li class="wt ${i.at - s.t <= 6 ? 'soon' : ''}"><span>${E(i.name + ', ' + i.place)}</span><time>${clock(i.at)}</time></li>`).join('');
  },
  // The platform that isn't on the map, seen from the map.
  async halt(on, g) { const sc = this.sc; if (on) { sc.show('line'); this.mapLabel(); this.snd.burst(120, 2.4, 0.16, 0, 'lowpass'); sc.focusStation(5.35, 13); await sleep(2600); } else { await sleep(300); sc.show('room'); this.mapLabel(); await sleep(420); } },
  pickIncident(l, u, g) { return this.list(!u ? 'Which one do we let go?' : u === 'fifth' ? 'Which one does the fifth line take?' : u === 'lend' ? 'Which one do they help with?' : u.id === 'you' ? 'Which one do you pick up?' : `Which one does ${PEOPLE[u.id].first} pick up?`, l.slice(0, 8).map(i => ({ id: i.id, name: `${i.name}, ${i.place}`, text: u === 'lend' ? `${i.who === 'you' ? 'You\u2019re' : PEOPLE[i.who].first + '\u2019s'} on it till ${clock(i.end)}` : `Gets worse at ${clock(i.at)}${u && u !== 'fifth' ? `. About ${mins(i, u)} minutes for ${u.id === 'you' ? 'you' : PEOPLE[u.id].first}${quicker(g, i, u)}` : u === 'fifth' ? '. No time at all' : ''}` })), true); },
  oldbook(n) { this.oldWant = n; },
  async twinOut(u) { const p = this.g && [[20, 9], [16, 7], [15, 6], [9, 7], [4, 7], [3, 6]], w = this.sc.walk('v:' + u.id, p, { down: true }); this.sc.focus([12, 7]); await Promise.race([w, new Promise(r => setTimeout(r, 7000))]); },
  // Night Four: the other three notebooks, to read and not to write in.
  olds() { const out = [null]; let b = this.g.s.before; for (let n = this.g.s.night === 5 ? 4 : 3; n >= 1; n--) { out[n] = b || null; b = b?.before; } return out; },
  drawOld() {
    const e = $('oldbooks'), on = this.g.s.night >= 4; e.hidden = !on; $('book').classList.toggle('old', on && !!this.oldN); if (!on) return; const mk = (n, t) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = (this.oldN || 0) === n ? 'on' : ''; b.setAttribute('aria-pressed', (this.oldN || 0) === n); b.onclick = () => { this.oldN = n; this.snd.click(); this.drawBook(); e.children[n]?.focus(); }; return b; };
    e.replaceChildren(mk(0, 'Tonight'), mk(1, 'One'), mk(2, 'Two'), mk(3, 'Three'), ...(this.g.s.night === 5 ? [mk(4, 'Four')] : []));
  },
  oldLines(l) {
    const b = this.olds()[this.oldN]?.book || []; $('left').textContent = b.length ? `Night ${['', 'One', 'Two', 'Three', 'Four'][this.oldN]}. You can\u2019t write in this one` : '';
    if (!b.length) { const li = document.createElement('li'); li.className = 'none'; li.textContent = 'There\u2019s nothing written in this one.'; l.append(li); return; }
    for (const n of b) { const li = document.createElement('li'); li.className = 'ink'; const t = document.createElement('time'), s = document.createElement('span'), w = document.createElement('div'); w.className = 'ro'; t.textContent = clock(n.t); s.textContent = n.text; w.append(t, s); li.append(w); l.append(li); }
  },
  nightFx(n, x) {
    const S = this.snd, sc = this.sc, thunder = v => { S.burst(90, 2.6, 0.5 * v, 0.3 + Math.random() * 0.8, 'lowpass'); S.burst(60, 3.4, 0.4 * v, 0.9 + Math.random(), 'lowpass'); };
    if (n === 'storm') { this.stormy = x; S.wind?.(x); clearInterval(this._st); this._st = setInterval(() => { if (this.titleOn || !this.stormy) return clearInterval(this._st); if (document.hidden || Math.random() > 0.34) return; sc.bolt(); thunder(0.5 + this.stormy * 0.2); }, 9000); sc.bolt(); thunder(1); }
    else if (n === 'stormout') { this.stormy = 0; S.wind?.(0); clearInterval(this._st); }
    else if (n === 'alarm') { for (let i = 0; i < 3; i++) { S.tone(880, 0.16, 0.05, 'square', i * 0.34); S.tone(660, 0.16, 0.05, 'square', i * 0.34 + 0.17); } this.caption('something in the building is bleeping', 'soft'); }
    else if (n === 'given') { S.tone(523, 0.5, 0.05, 'sine'); S.tone(659, 0.6, 0.05, 'sine', 0.16); S.tone(784, 1.1, 0.05, 'sine', 0.32); this.caption('a small, pleasant noise', 'soft'); }
    else if (n === 'radiohiss') { S.static(2.6); this.caption('the radio, open, with nobody on it', 'dark'); }
    else if (n === 'slip') { S.burst(500, 0.25, 0.2, 0, 'lowpass'); S.tone(70, 0.9, 0.12, 'sawtooth', 0, 45); if (!this.set.flash) { sc.fx.crunch = 0.9; setTimeout(() => { sc.fx.crunch = 0; }, 420); } $('clock').classList.add('real'); setTimeout(() => $('clock').classList.remove('real'), 900); }
    else if (n === 'phantom') { sc.phantom(x); if (x === 'room') { if (sc.map === 'room') { const z = sc.tzoom; sc.focus([16, -6], 25); setTimeout(() => { if (this.g && sc.map === 'room') sc.focus([19, 8], z); }, 6200); } S.burst(70, 9, 0.34, 0.2, 'lowpass'); S.burst(210, 7, 0.1, 1.2, 'lowpass'); S.tone(311, 2.6, 0.035, 'sawtooth', 2.2, 262); S.tone(392, 2.6, 0.03, 'sawtooth', 2.2, 330); } }
    else if (n === 'help') { S.tone(740, 0.35, 0.05, 'sine'); S.tone(554, 0.5, 0.05, 'sine', 0.34); S.static(1.2); this.caption(`the ${x.replace(',', ' at')} is calling`, 'soft'); }
    else if (n === 'helpoff') { S.static(0.3); S.tone(554, 0.3, 0.04, 'sine', 0.1); }
    else if (n === 'message') { S.burst(2400, 0.5, 0.06); S.tone(1000, 0.4, 0.05, 'sine', 0.5); this.caption('an answering machine, with a tape in it', 'soft'); }
    else if (n === 'keypad') { [697, 770, 697, 852].forEach((f, i) => { S.tone(f, 0.11, 0.05, 'sine', i * 0.24); S.tone(f + 520, 0.11, 0.04, 'sine', i * 0.24); }); this.caption('somebody, at the gate, pressing four numbers', 'soft'); }
    else return false; return true;
  },
};
