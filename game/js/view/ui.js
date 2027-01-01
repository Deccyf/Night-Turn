// Everything on top of the maps. This is the player's side of the rules in core/game.js.
import { clock } from '../core/game.js';
import { PEOPLE, TEAM } from '../content/people.js';
import { ABILITIES, ROOM } from '../core/abilities.js';
import { SPOTS } from '../core/map.js';
import { portrait } from './portrait.js';
import { FACES } from './look.js';
import { habit } from '../content/mind.js';
import { word } from '../content/trust.js';
import { keyboard, controller, looksLikePS } from './controls.js';
import { STATIONS, roomCentre } from './scene.js';
import { GateUI } from './gate.js';
import { DayUI } from './day.js';
import { NightUI } from './nights.js';
import { CoachUI } from './coach.js';
import { AwakeUI } from './awake.js';

const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const FILLER = ['at', 'on', 'the', 'is', 'and'];

export class UI {
  constructor(scene, sound, set) {
    this.sc = scene; this.snd = sound; this.set = set; this.scope = null; this.scopes = []; this.busy = 0; this.g = null; this.bookOpen = false;
    this.sc.onStep = id => { const f = this.sc.people.get(id), g = f?.g.position; this.snd.from(g && [g.x + 12.5, g.z + 6.5], () => this.snd.step(0.07)); }; this.snd.ears = p => this.sc.hear(p); this.sc.onMap = m => this.lookedAway(m); this.sc.onPass = p => { if (this.titleOn || this.sc.map !== 'room') return; this.snd.passing(p.lit ? 1 : 0.7, 210 / p.v); }; $('ccbtn').onclick = () => this.cctv(); this.last = performance.now(); this.g_ = 0; this.run = 0;
    $('bookbtn').onclick = () => this.toggleBook(); $('mapbtn').onclick = () => this.toggleMap(); $('elsewhere').onclick = () => this.toggleMap(); $('setbtn').onclick = () => this.settings();
    $('rl').onclick = () => this.sc.rotate(Math.PI / 4); $('rr').onclick = () => this.sc.rotate(-Math.PI / 4); $('bookclose').onclick = () => this.closeBook();
    $('noteform').onsubmit = e => { e.preventDefault(); this.submitNote(); };
    $('bubble').onclick = e => { e.stopPropagation(); this.advance(); };
    $('hint').onclick = () => this.hideHint();
    this.applySettings();
  }
  // One sitting. If you leave part way through, whatever was still waiting stops for good, and can't turn up later in a different night.
  session() {
    const ui = this, me = ++this.run, never = new Promise(() => { }), kept = new Map();
    return new Proxy(ui, { get(t, k) { const v = t[k]; if (typeof v !== 'function') return v; let f = kept.get(k); if (!f || f.of !== v) { f = (...a) => ui.run === me ? v.apply(ui, a) : never; f.of = v; kept.set(k, f); } return f; } });
  }
  applySettings() {
    const r = document.documentElement; r.style.setProperty('--ts', this.set.text / 100 * (innerWidth >= 1500 && innerHeight >= 800 ? 1.22 : 1)); if (!this.rs) { this.rs = 1; addEventListener("resize", () => this.applySettings()); } r.classList.toggle('calmflash', !!this.set.flash); $('caption').hidden = !this.set.captions;
  }

  // ---------- focus: one system for mouse, keys and controller ----------
  push(node, first) { if (node === $('choose')) this.chMap = this.sc.map; if (this.scopes.at(-1) !== node) this.scopes.push(node); (first || this.items(node)[0])?.focus({ preventScroll: false }); }
  pop(node) { this.scopes = this.scopes.filter(n => n !== node); const t = this.scopes.at(-1); if (t) (this.items(t).find(x => x.dataset.last) || this.items(t)[0])?.focus(); else document.activeElement?.blur?.(); }
  items(n) { return [...n.querySelectorAll('button:not([disabled]),input,select')].filter(b => b.offsetParent); }
  nav(d) { const n = this.scopes.at(-1); if (!n) return false; const l = this.items(n); if (!l.length) return false; const i = l.indexOf(document.activeElement); l[(i + d + l.length) % l.length].focus(); this.snd.burst?.(1500, 0.012, 0.04); return true; }
  key(k) {
    if (this.lagging || this.napping) return;
    if (this.falsePaused) return this.falsePaused({});
    if ((k === 'confirm' || /^\d$/.test(k)) && !this.bookOpen && !this.settingsOpen && !this.tiles && this.elsewhere()) return this.toggleMap();
    if ((k === 'confirm' || /^\d$/.test(k)) && !this.bookOpen && !this.settingsOpen && !$('choose').hidden && $('choose').classList.contains('hold')) return; // still pressing Space from the last bubble
    if (k === 'confirm') { const n = this.scopes.at(-1), a = document.activeElement; if (this.tiles) return this.pickCursor(); if (n && n.contains(a) && a.click) return a.click(); if (this.waitPress) return this.advance(); if (n) return this.items(n)[0]?.focus(); return; }
    if (k === 'cancel') { if (this.tiles) return this.endTiles(null); if (this.bookOpen) return this.closeBook(); if (this.settingsOpen) return this.closeSettings(); if (this.onCancel) return this.onCancel(); return this.settings(); }
    if (this.settingsOpen && this.page === 'lic' && (k === 'up' || k === 'down')) { $('settings').querySelector('.lic').scrollBy(0, k === 'up' ? -90 : 90); return; }
    if (['up', 'down', 'left', 'right'].includes(k)) { if (this.tiles) return this.moveCursor(k); return this.nav(k === 'up' || k === 'left' ? -1 : 1); }
    if (this.settingsOpen && ['cctv', 'book', 'map', 'move'].includes(k)) return;
    if (k === 'cctv') return this.cctv(); if (k === 'book') return this.toggleBook(); if (k === 'map') return this.toggleMap(); if (k === 'settings') return this.settingsOpen ? this.closeSettings() : this.settings();
    if (k === 'move') return $('panel').querySelector('[data-cmd=move]:not([disabled])')?.click();
    if (/^\d$/.test(k)) { const n = this.scopes.at(-1); const b = n && n.querySelector(`[data-n="${k}"]:not([disabled])`); b?.click(); }
  }
  tap(px, py) { if (this.tiles) { const t = this.sc.pickTile(px, py); if (t) this.endTiles(t); return; } this.advance(); }
  hover(px, py) { if (this.tiles) { const t = this.sc.pickTile(px, py); if (t) { this.cur = t; this.sc.setCursor(t); } } }

  // ---------- state on screen ----------
  sync(g) {
    if (g.dead) return; this.g = g; this.mug(g); const late = g.s.chapter >= 4 && g.s.power !== 'main'; if (late !== !!this.isNight) this.night(late); this.sc.sync(g); $('clock').textContent = g.s.flags.clock || clock(g.s.t); document.body.dataset.level = g.level; document.body.dataset.power = g.s.power;
    $('todo').classList.toggle('board', !!this.onBoard(g)); if (this.onBoard(g)) { $('todo').innerHTML = this.boardHtml(g); $('todo').hidden = false; } else $('todo').innerHTML = g.s.todo.map(t => `<li class="${t.done ? 'done' : ''} ${t.k || ''}">${esc(t.text)}</li>`).join(''); if (!this.onBoard(g)) $('todo').hidden = !g.s.todo.length;
    this.order(g); this.drawTeam(g); this.drawBook(); if (g.s.chapter >= 4 && !['none'].includes(this.snd.want)) this.mood(g);
  }
  mood(g) { const r = g.s.relief; if (g.s.chapter === 6) return; this.snd.scene(!r.on ? this.snd.want : ['control', 'desk'].includes(r.room) ? 'near' : ['main', 'half'].includes(g.s.power) ? 'night' : 'dark'); }
  // How they feel about you: a bar each, never a number.
  drawTeam(g) {
    const box = $('team'), on = !this.titleOn && g.s.chapter >= 1 && !g.s.over && this.sc.map === 'room'; box.hidden = !on; if (!on) return;
    if (!box.children.length || this._tg !== g) { this._tg = g; box.innerHTML = TEAM.map(id => `<li data-id="${id}"><span class="face"></span><div><b>${PEOPLE[id].first}</b><i><u></u></i></div></li>`).join(''); }
    for (const id of TEAM) { const u = g.s.units[id], li = box.querySelector(`[data-id=${id}]`), t = Math.round(u.trust), k = u.gone || u.left || u.outside ? 'gone' : u.fading ? 'fading' : t < 24 ? 'low' : t < 42 ? 'mid' : 'ok'; if (li.dataset.k !== k) { li.dataset.k = k; li.querySelector('.face').innerHTML = u.gone ? '' : this.photo(id, k === 'low' ? 'cold' : 'calm', {}); li.querySelector('b').textContent = u.gone ? '\u00a0' : PEOPLE[id].first; } li.querySelector('u').style.width = (u.gone || u.left ? 0 : Math.max(3, t)) + '%'; li.setAttribute('aria-label', u.gone ? 'nobody' : u.left ? PEOPLE[id].first + ' went home' : `${PEOPLE[id].first}: ${word(u)}`); }
  }
  trust(id, d, g) {
    if (Math.abs(d) < 0.6) return; this.drawTeam(g); const li = $('team').querySelector(`[data-id=${id}]`); if (!li) return; li.classList.remove('up', 'down'); void li.offsetWidth; li.classList.add(d > 0 ? 'up' : 'down'); clearTimeout(li._t); li._t = setTimeout(() => li.classList.remove('up', 'down'), 1900); if (Math.abs(d) > 3) this.hint('trust');
  }
  sawOther() { return !!this.sc.sawOther && this.sc.t - this.sc.sawOther < 75; }
  me(g) { return g.s.flags.nameless ? '\u2003\u2003\u2003' : g.first; }
  order(g) {
    const list = g.phaseOn ? g.upcoming(this.sc.w > 1500 ? 9 : 7) : []; $('order').hidden = !list.length;
    $('order').innerHTML = list.map(x => {
      if (x.kind === 'blank') return `<li class="blank" aria-label="a line with nothing on it"></li>`;
      if (x.kind === 'event') return `<li class="event"><span class="nm">${esc(x.label)}</span><time>${clock(x.t)}</time></li>`;
      let nm = x.id === 'you' ? this.me(g) : PEOPLE[x.id].first; if (x.fading) nm = nm.split('').map((c, i) => i && (i * 7) % 5 > x.fading ? '\u00a0' : c).join('');
      return `<li class="${x.kind === 'ghost' ? 'ghost' : ''} ${x.frozen ? 'frozen' : ''}" style="--c:${PEOPLE[x.id].colour}"><span class="dot"></span><span class="nm">${esc(nm)}</span><time>${clock(x.t)}</time></li>`;
    }).join('');
  }
  // Painted faces where they exist, printed like a tired staff pass.
  photo(who, mood, x) {
    if (who === 'z19') return '<span class="ph st19"></span>'; const m = { steady: 'calm', calm: 'calm', unsure: 'unsure', shaken: 'scared', scared: 'scared', cold: 'cold', talk: 'talk' }[mood] || 'calm', src = !x.hidden && (FACES[who + '_' + m] || FACES[who + '_calm']); if (!src) return portrait(who, mood, x);
    const b = FACES[who + '_' + m] ? m : 'calm', d = () => (-Math.random() * 7).toFixed(2) + 's', im = (c, n, st = '') => FACES[who + '_' + n] ? `<img class="${c}" src="${FACES[who + '_' + n]}" alt="" style="${st}">` : '';
    return `<span class="ph ${m}${x.wrong ? ' wrong' : ''}" style="--d:${d()};--e:${d()};--v:${(4 + Math.random() * 3).toFixed(1)}s"><span class="br"><img src="${src}" alt="">${b === 'calm' ? im('tk', 'talk') : ''}${x.wrong ? '' : im('lk', b + 'look') + im('bl', b + 'blink')}</span>${this.set.scares ? `<img class="gh" src="${FACES[who + '_wrong'] || src}" alt="">` : ''}</span>`;
  }
  face(who, mood, x = {}) { if (who === 'you') return this.photo('you', this.g?.level || 'unsure', x); if (!mood) { const u = this.g?.s.units[who]; mood = u && u.fear > 60 ? 'scared' : u && u.fear > 35 ? 'unsure' : 'calm'; } const u = this.g?.s.units[who]; return this.photo(who, mood, { ...x, wrong: x.wrong || (u?.wrong && this.g.s.t % 3 < 1) }); }

  frame() { this.swimFrame(); this.screens(); this.placeHint(); this.placeBubble(); this.placeLabels(); this.pulse(); }
  // The yellow note steps aside for the list of actions, and for a question: to the right of it if there's room, or above it.
  placeHint() {
    const h = $('hint'); if (h.hidden) return; const pr = h.offsetParent.getBoundingClientRect(), L = h.offsetLeft, T = h.offsetTop, w = h.offsetWidth, ht = h.offsetHeight; let x = 0, y = 0;
    for (const id of ['panel', 'choose']) { const p = $(id); if (p.hidden) continue; const a = p.getBoundingClientRect(), l = a.left - pr.left, r = a.right - pr.left, t = a.top - pr.top; if (T + ht <= t - 6 || L >= r || L + w <= l) continue; if (r + 12 + w <= this.sc.w - 12) x = Math.max(x, r + 12 - L); else if (t - 8 - ht >= 60) y = t - 8 - ht - T; }
    h.style.translate = x || y ? `${Math.round(x)}px ${Math.round(y)}px` : '';
  }
  placeBubble() {
    const b = $('bubble'); if (b.hidden) return; const W = this.sc.w, H = this.sc.h, w = b.offsetWidth, h = b.offsetHeight, v = this.anchor?.(); const right = this.bookOpen && W > 900 ? 380 : 0;
    let x, y, tail = false; if (v && this.sc.fpk < 0.3) { const p = this.sc.project(v); x = p.x; y = p.y; tail = !p.off && x > 0 && x < W - right && y > 0 && y < H; }
    const L = 12; if (!tail) { x = (W - right) / 2; y = H * 0.44; }
    let bx = Math.max(L, Math.min(W - right - w - 12, x - w * 0.42)); let by = y - h - 20, up = false; const dream = tail && b.classList.contains('dream'); if (by < 64 || dream) { by = Math.min((dream ? this.sc.project(v.clone().setY(v.y - 1.5)).y : y) + 26, H - h - 90); up = true; } // what you're only imagining goes underneath, so you can see it
    const co = $('coach'); if (co && !co.hidden) { const r = co.getBoundingClientRect(), q = this.sc.r?.domElement?.getBoundingClientRect?.() || { left: 0, top: 0 }, cl = r.left - q.left - 14, cb = r.bottom - q.top + 12; if (bx + w > cl && by < cb) { if (cl - w >= L) bx = cl - w; else by = Math.max(by, cb); tail = tail && x > bx + 20 && x < bx + w - 20 && y > by + h; } }
    const hn = $('hint'); if (!hn.hidden) { const r = hn.getBoundingClientRect(), q = hn.offsetParent.getBoundingClientRect(), hl = r.left - q.left, hr = r.right - q.left + 12, ht = r.top - q.top, hb = r.bottom - q.top + 12; if (bx < hr && bx + w > hl && by < hb && by + h > ht) { if (hr + w <= W - right - 12) bx = hr; else by = hb; tail = tail && x > bx + 20 && x < bx + w - 20 && (up ? y < by : y > by + h); } } // or the yellow note
    const bd = $('todo'); if (!bd.hidden && bd.classList.contains('board') && !b.classList.contains('dream')) { const r = bd.getBoundingClientRect(), q = this.sc.r?.domElement?.getBoundingClientRect?.() || { left: 0, top: 0 }, bl = r.left - q.left - 10, bb = r.bottom - q.top + 10; if (bx + w > bl && by < bb && bl - w >= L) { bx = bl - w; tail = tail && x > bx + 20 && x < bx + w - 20; } } // never over the board
    const cc = $('pip'); if (!cc.hidden) { const pl = W - 14 - cc.offsetWidth, pt = H - 74 - cc.offsetHeight; if (bx + w > pl - 10 && by + h > pt - 10) { if (pl - 22 - w >= L) bx = pl - 22 - w; else by = Math.max(12, pt - h - 22); tail = tail && x > bx + 20 && x < bx + w - 20; } }
    b.style.transform = `translate(${Math.round(bx)}px,${Math.round(by)}px)`; const t = $('tail'); t.style.display = tail ? '' : 'none'; t.style.left = Math.max(18, Math.min(w - 34, x - bx - 8)) + 'px'; t.className = up ? 'up' : '';
  }
  placeLabels() {
    const box = $('labels'), on = this.sc.map === 'line' && this.sc.fpk < 0.1; box.hidden = !on; if (!on || !this.g) return;
    if (!box.children.length) { STATIONS.forEach((n, i) => { const e = el('span', 'st', esc(n)); e.dataset.i = i; box.append(e); }); box.append(Object.assign(el('span', 'st', 'Eastmere depot'), { id: 'lbdepot' })); for (let i = 1; i <= 13; i++) box.append(Object.assign(el('span', 'rd'), { id: 'rd' + i })); for (let i = 0; i < 6; i++) box.append(Object.assign(el('span', 'tr'), { id: 'tr' + i })); }
    const put = (e, v, s = '') => { const p = this.sc.project(v); e.style.transform = `translate(-50%,-50%) translate(${p.x | 0}px,${p.y | 0}px)`; };
    for (const e of box.querySelectorAll('.st[data-i]')) { const v = this.sc.stationPos[+e.dataset.i].clone(); v.y = 0.1; v.z = 2; put(e, v); e.classList.toggle('out', !!this.g?.s.line.dark?.includes(+e.dataset.i)); } { let h = $('lbhalt'); if (!h) { h = Object.assign(el('span', 'st halt', 'Tarrow Halt'), { id: 'lbhalt' }); box.append(h); } if (this.g?.s.line.halt) { const v = this.sc.stationPos[5].clone(); v.x += 0.6 * 6.4; v.y = 0.1; v.z = 2; h.hidden = false; put(h, v); } else h.hidden = true; }
    const d = this.sc.depotPos.clone(); d.z = 9.6; d.y = 0; put($('lbdepot'), d);
    const roads = this.g.s.line.roads; for (let i = 1; i <= 13; i++) { const e = $('rd' + i), R = this.sc.roads[i]; e.hidden = !R.t.visible; e.textContent = `${i}  ${roads[i] && R.u.visible ? roads[i] : '\u2013'}`; put(e, R.pos.clone().add({ x: -0.9, y: 0, z: 0 })); }
    const run = [...this.g.s.line.trains.map(t => ({ id: t.id, state: t.state, m: this.sc.lineTrains.get(t.id) })), ...this.sc.traffic.list.map(a => ({ id: a.id, state: 'run', m: a.m }))].filter(x => x.m?.visible !== false && x.m && Math.abs(x.m.position.x + 1) < 17.4);
    for (let i = 0; i < 6; i++) { const e = $('tr' + i), x = run[i]; if (!x) { e.textContent = ''; continue; } if (e.textContent !== x.id) e.textContent = x.id; e.className = 'tr ' + x.state; put(e, x.m.position.clone().add({ x: 0, y: 1.1, z: -0.6 })); }
  }
  caption(t, k = '') { if (!this.set.captions) return; const c = $('caption'); c.textContent = `[${t}]`; c.className = k; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; clearTimeout(this._cap); this._cap = setTimeout(() => { c.textContent = ''; }, 4200); }
  hint(id) {
    const pad = this.pad, H = {
      notes: ['Write it down', pad ? 'Press X to open the notebook while somebody is talking. Pick out the details that matter.' : 'Press N (or the Notebook button) while somebody is talking. Pick out the details that matter, or type your own.'],
      turn: ['Taking turns', pad ? 'Each turn, a person can move once and do one thing. LB and RB turn the map. Y looks at The Line.' : 'Each turn, a person can move once and do one thing. Q and E turn the map, R and F tilt it. Tab looks at The Line.'],
      light: ['The turn order', 'Look down the list on the left. Somebody has a turn and no name.'],
      trust: ['They\u2019re making up their minds about you', 'Each bar is how far somebody trusts you. When it runs low, they stop doing what you ask and do what they think best.'],
      gate: ['Somebody at the gate', 'You can ask them two things, look at them on the camera, or make them wait while somebody checks. It all takes minutes. Then it\u2019s up to you.'],
      board: ['The board', 'Each fault says when it gets worse. On anybody\u2019s turn, pick one up. People are quicker at their own sort of job. On your turn you can also let one go.'],
      mug: ['You\u2019re getting tired', 'The mug by the clock is how awake you are. Choose Coffee on your turn. It takes eight minutes to make and a while to work, so have one before you need it. There’s food in your drawer, too.'],
      when: ['Which night is it from?', 'Something from another night is word for word what was said then. Something from tonight will have changed. Your old notebooks are in your notebook, along the top.'],
      oldbooks: ['Your other three notebooks', 'Open your notebook, and you\u2019ll find them along the top. You can read them. You can\u2019t write in them.'],
      dry: ['There’s one too many', 'It’s been raining all night. Everybody who’s really come in from outside is wet, and casts a shadow.'],
      showout: ['Somebody’s in here', 'Stand within three squares of them on anybody\u2019s turn, and choose \u201cShow them out\u201d.'],
      director: ['You\u2019ve been warned', 'If they lose faith in you again, you\u2019ll be sent home. Listen to them, keep your word, and don\u2019t guess.'],
      rub: ['It can rub things out', 'What you write about somebody keeps them here, once. After that you\u2019ll have to write it again.'],
      fade: ['Somebody is fading', 'On your turn, choose \u201cWrite them back\u201d. You need their full name and one true thing they told you. You have three turns.'],
    }[id]; if (!H || (this.hinted ||= {})[id]) return; this.hinted[id] = 1; $('hint').innerHTML = `<b>${H[0]}</b><span>${H[1]}</span><i>${pad ? '' : 'Click to close'}</i>`; $('hint').hidden = false; clearTimeout(this._h); this._h = setTimeout(() => this.hideHint(), 14000);
  }
  hideHint() { $('hint').hidden = true; }
  async card(c, g) {
    this.snd.scene('none'); $('card').innerHTML = `<div><time>${c.time}</time><h2>${esc(c.title)}</h2>${c.sub ? `<p>${esc(c.sub)}</p>` : ''}${c.n && g && !g.s.over ? '<small>Saved</small>' : ''}</div>`; $('card').hidden = false; $('card').classList.remove('out'); this.sc.show('room'); this.sc.focus([18, 7], 25);
    await this.wait(c.sub ? 4200 : 2600, true); $('card').classList.add('out'); await sleep(700); $('card').hidden = true;
  }
  wait(ms, skip) { return new Promise(r => { const t = setTimeout(done, ms); const self = this; function done() { clearTimeout(t); if (self.waitPress === done) self.waitPress = null; r(); } if (skip) this.waitPress = done; }); }
  music(n) { this.snd.scene(n); }
  async map(m, g, st) { if (this.sc.map === m) { if (m === 'line' && st != null) this.sc.focusStation(st, 26); return; } this.sc.show(m); if (m === 'line' && st != null) this.sc.focusStation(st, 26); this.mapLabel(); await sleep(420); }
  mapLabel() { if (this.g) this.drawTeam(this.g); $('ccbtn').hidden = this.sc.map !== 'room'; $('mapbtn').querySelector('span').textContent = this.sc.map === 'room' ? 'The Line' : 'The Room'; document.body.dataset.map = this.sc.map; }
  toggleMap() { if (this.sc.fp || !$('card').hidden || this.titleOn) return; if (this.tiles) this.endTiles(null); this.sc.show(this.sc.map === 'room' ? 'line' : 'room'); this.chose = this.sc.map === 'line'; if (this.sc.map === 'line') this.sc.focusStation(2, 32); this.mapLabel(); this.snd.click(); }

  // ---------- speech bubbles ----------
  say(o, g) {
    return new Promise(async res => {
      const run = this.run, b = $('bubble'), atGate = o.style === 'gate', st = atGate || o.style === 'help' ? 'phone' : o.style || 'speech', plain = o.text.replace(/\[\[|\]\]/g, ''); const tk = [...o.text.matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1].replaceAll('{full}', g.s.name)), sp_ = o.who && o.who !== 'you' && o.who !== 'relief' && !o.nobody && !o.noFace ? PEOPLE[o.who].full : ''; if (tk.length && sp_ && !tk.includes(sp_)) tk.push(sp_); this.now = { tokens: tk, who: o.who }; this.drawChips(); if (this.bookOpen) this.drawBook();
      const unit = o.who && g.s.units[o.who], vis = g.s.visitors.find(v => v.id === o.who);
      if (o.who === 'relief' || o.at === 'desk') this.anchor = () => null;
      else if (Array.isArray(o.at)) { await this.map('room', g); this.anchor = () => this.sc.at(o.at); }
      else if ((st === 'phone' || st === 'radio') && o.who !== 'you') this.anchor = () => this.sc.map === 'line' ? this.sc.linePos(o.who) : this.sc.phonePos();
      else if (st === 'tannoy') this.anchor = () => null;
      else if (unit || vis) this.anchor = () => this.sc.map === 'room' ? this.sc.headOf(o.who) : null;
      else this.anchor = () => null;
      if (Array.isArray(o.at)) this.sc.focus(o.at); else if (this.sc.map === 'room' && (unit || vis) && st === 'speech') { const p = this.sc.headOf(o.who); if (p) { const q = this.sc.project(p); if (q.x < 180 || q.x > this.sc.w - (this.bookOpen ? 420 : 60) || q.y < 160 || q.y > this.sc.h - 150) this.sc.focus((unit || vis).pos); } }
      const nm = o.who === 'you' ? this.me(g) : o.who === 'relief' || !o.who || o.nobody ? '' : PEOPLE[o.who].first;
      b.className = `${st} ${o.wrong ? 'clean' : ''}`; b.hidden = false; const six = g.s.chapter === 6 && !g.s.over, live = g.s.chapter >= 4 && g.s.power !== 'main', real = !o.wrong && o.who !== 'relief'; this.grime(!real || g.s.over ? 0 : six ? 0.3 + Math.random() * 0.15 : live ? 0.25 + Math.random() * 0.3 + this.sc.rot * 0.4 : g.s.chapter >= 3 ? 0.06 : 0); this.sc.talking = o.who; const flips = real && !g.s.over && (live ? 0.5 : six ? 0.12 : g.s.chapter === 1 ? 0.10 : 0.2) > Math.random() ? 4 + Math.floor(Math.random() * Math.max(6, plain.length - 12)) : -1;
      $('face').innerHTML = o.who === 'relief' ? portrait('relief') : o.nobody || !o.who ? '' : this.face(o.who, o.who === 'you' ? null : o.mood, { hidden: o.noFace, wrong: o.wrong && st === 'phone' && !o.text }); $('face').hidden = !o.who || o.nobody;
      $('who').textContent = nm; $('via').textContent = o.via ? o.via : atGate ? 'at the gate' : { phone: 'on the phone', tannoy: 'over the speakers', radio: 'on the radio' }[st] || ''; const box = $('text'); box.textContent = ''; const tx = el('span'), rest = el('span', 'rest', esc(plain)); box.append(tx, rest); $('more').hidden = true; this.placeBubble();
      if ((st === 'phone' || st === 'radio') && o.who !== 'you' && !o.wrong) this.snd.static(st === 'radio' ? 0.9 : 0.35);
      this.sayMap = this.sc.map; this.sayWho = nm || (st === 'tannoy' ? 'The speakers' : 'Somebody'); let typing = true, full = () => { typing = false; };
      const end = () => { this.waitPress = null; b.hidden = true; this.sc.talking = null; this.now = null; this.drawChips(); if (this.bookMode === 'note' && this.bookOpen) this.drawBook(); res(); };
      if (o.ms) { this.waitPress = null; this.caption(st === 'phone' ? 'nothing on the line' : 'no sound at all', 'dark'); await sleep(o.ms); if (this.run !== run) return; return end(); }
      this.waitPress = () => { if (typing) full(); };
      const sp = o.slow ? 170 : this.set.instant ? 0 : 21; b.classList.toggle('saying', !!sp); for (let i = 0; i < plain.length && typing; i++) { if (i === flips) this.flip(live); this.put(tx, plain[i], real && (this.g_ > 0.6 || o.mood === 'scared')); rest.textContent = plain.slice(i + 1); if (sp) { if (i % 2 === 0 && plain[i] !== ' ') this.snd.tick(o.who); await sleep(/[.,?!]/.test(plain[i]) ? sp * 5 : sp); while (this.run === run && (this.paused || this.elsewhere('say'))) await sleep(80); if (this.run !== run) return; } }
      typing = false; b.classList.remove('saying'); rest.textContent = ''; if (tx.textContent !== plain) { tx.textContent = ''; for (const c of plain) this.put(tx, c, real && this.g_ > 0.6); }
      // Tired: two words land the wrong way round, and put themselves right while you're looking. Never a name or a number.
      if (g.woozy > 0.02 && this.set.woozy && real && !o.finish && !o.swap && o.who !== 'you' && Math.random() < 0.05 + g.woozy * 0.17) { const w = plain.split(' '), ok = x => /^[a-z\u2019]{3,}$/.test(x), at = w.map((x, i) => i).filter(i => i > 0 && i < w.length - 2 && ok(w[i]) && ok(w[i + 1])); if (at.length) { const i = at[Math.floor(Math.random() * at.length)], v = [...w]; [v[i], v[i + 1]] = [v[i + 1], v[i]]; tx.textContent = v.join(' '); setTimeout(() => { if (!b.hidden && tx.textContent === v.join(' ')) { tx.textContent = plain; this.snd.burst(5200, 0.02, 0.03); } }, 1300); } }
      if (o.finish) { await sleep(900); this.snd.scene('none'); this.caption('that wasn\u2019t your voice', 'dark'); const s = el('em', 'theirs'); tx.append(s); for (const c of o.finish) { s.textContent += c; await sleep(110); } if (this.run !== run) return; }
      if (o.swap) setTimeout(() => { if (!b.hidden && tx.textContent.includes(o.swap[0])) { tx.textContent = tx.textContent.replace(o.swap[0], o.swap[1]); this.snd.burst(4200, 0.03, 0.05); } }, 1500);
      $('more').hidden = false; this.waitPress = end;
      if (o.teach) this.hint(o.teach);
    });
  }
  // ---------- spotless, then rotten ----------
  put(tx, c, uneasy) { if (!uneasy || c === ' ' || Math.random() > 0.3) { tx.append(c); return; } const i = document.createElement('i'); i.textContent = c; i.style.cssText = `--r:${((Math.random() - 0.5) * 9).toFixed(1)}deg;--y:${((Math.random() - 0.5) * 3).toFixed(1)}px;--d:${(Math.random() * 3).toFixed(2)}s`; tx.append(i); }
  grime(v) { this.g_ = v; $('bubble').style.setProperty('--g', v.toFixed(2)); $('bubble').classList.toggle('foul', v > 0.6); }
  // The bubble turns over, and sometimes the whole room goes with it.
  async flip(live) {
    const calm = this.set.flash, was = this.g_, to = was > 0.5 ? (live ? 0.2 : 0.12) : 1; if (calm) { this.grime(to); return; } this.snd.flip(to > 0.5); this.sc.fx.crunch = 0.5; this.grime(to); const world = live && Math.random() < 0.45; if (world) this.sc.rotTo(to > 0.5 ? 1 : 0, 4);
    if (!live) { await sleep(130); this.grime(was); this.sc.fx.crunch = 0; return; } await sleep(110); this.sc.fx.crunch = 0; if (Math.random() < 0.4) { await sleep(420 + Math.random() * 900); this.grime(was); this.snd.flip(false); if (world) this.sc.rotTo(0.15, 1.4); }
  }
  night(on) { this.isNight = on; document.body.classList.toggle('late', on); this.sc.stare = 0; if (!on) { this.sc.pip = false; this.pipBox(); } }
  awake() { this.last = performance.now(); if (this.idle) { this.idle = 0; this.sc.stare = 0; this.sc.ccStare = 0; } }
  // Look at the other map and come back, and they've all turned round.
  lookedAway(m) { const g = this.g; if (m !== 'room' || !g || g.s.chapter < 4 || !g.s.relief.on || g.s.power === 'main') return; this.away = (this.away || 0) + 1; if (this.away > 1 && Math.random() > 0.45) return; this.sc.stare = 1; this.snd.soft(); if (this.away === 1) this.caption('they were all looking at you', 'dark'); setTimeout(() => { if (!this.idle) this.sc.stare = 0; }, 1500); }
  pulse() {
    const n = performance.now(), g = this.g, late = g && g.s.chapter >= 4 && g.s.relief.on && g.s.power !== 'main' && !this.titleOn; if (n - (this._p || 0) < 500) return; this._p = n; this.pipBox(); if (!late) { this.snd.dread?.(g && !this.titleOn && g.s.chapter === 1 ? 0.12 : 0.05); return; }
    const near = { roof: 0.25, stairs: 0.45, corridor: 0.7, kitchen: 0.75, equip: 0.6, control: 1, desk: 1 }[g.s.relief.room] || 0.3; this.snd.dread?.(near); if (near > 0.65 && Math.random() < 0.05) { const p = this.spot(g.s.relief.room); this.snd.from(p, () => Math.random() < 0.5 ? this.snd.whisper(6) : this.snd.creak()); }
    if (n - this.last > 42000 && !this.paused && !$('panel').hidden) this.falsePause();
    if (n - this.last > 21000 && !this.idle && !this.paused) { this.idle = 1; this.sc.stare = 1; this.sc.ccStare = 1; this.caption('nobody is moving', 'dark'); }
    if (this.sc.sawOther && !this.other) { this.other = 1; this.snd.far(); this.caption('a phone, ringing, a long way off', 'dark'); }
    if (!this.set.flash && Math.random() < 0.012 && !this.sc.fp) { this.sc.rotTo(0.7 + Math.random() * 0.3, 0.35); setTimeout(() => { if (!this.held) this.sc.rotTo(0.1, 0.8); }, 3500 + Math.random() * 5000); }
  }
  spot(r) { return SPOTS[{ roof: 'reliefRoof', stairs: 'reliefStairs', corridor: 'reliefCorridor', control: 'reliefControl', kitchen: 'reliefKitchen', equip: 'reliefEquip', desk: 'reliefDesk' }[r]] || SPOTS.reliefControl; }
  laid(k) { if ((this.g?.s.lock?.[k] || 0) <= (this.g?.s.t ?? 0)) return false; this.snd.tick?.(); this.caption('you put that down till ten to five', 'soft'); return true; }
  cctv() { if (this.titleOn || !this.g) return; if (!this.sc.pip) { if (this.laid('cctv')) return; habit(this.g, 'cctv', 2); } this.sc.pip = !this.sc.pip; this.snd.click(); this.pipBox(); if (this.sc.pip && this.g.s.power === 'off' && !this.seenCC) { this.seenCC = 1; this.caption('the camera sees in the dark', 'soft'); } }
  pipBox() { const b = $('pip'), on = this.sc.pip && this.sc.map === 'room' && !this.bookOpen; if (b.hidden === !on || b.hidden !== !on) b.hidden = !on; if (!on) return; const W = this.sc.w, pw = this.pipK() * W; b.style.width = pw + 'px'; b.style.height = pw * 9 / 16 + 'px'; $('pipname').textContent = this.sc.ccName || ''; $('piptime').textContent = $('clock').textContent; }
  // The clock forgets itself and tells you what time it really is.
  async realTime(ms = 2600) { const c = $('clock'), d = new Date(), was = c.textContent; c.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); c.classList.add('real'); await sleep(ms); c.classList.remove('real'); c.textContent = this.g ? clock(this.g.s.t) : was; }
  async notYours() { this.titleOn = true; this.snd.scene('none'); $('card').innerHTML = '<div><time>05:59</time></div>'; $('card').hidden = false; $('card').classList.remove('out'); await sleep(2600); this.snd.steps(6, 0.2, 0.7); await sleep(4600); $('card').innerHTML = '<div><time>05:59</time><p>Not yet.</p></div>'; await sleep(2400); $('card').hidden = true; }
  // What you're in the middle of belongs to one screen. Look at the other one and it waits.
  elsewhere(k) { const m = this.sc.map; if (this.sc.fp) return false; return k === 'say' ? !$('bubble').hidden && this.sayMap && this.sayMap !== m : k === 'choose' ? !$('choose').hidden && this.chMap && this.chMap !== m : k === 'panel' ? !$('panel').hidden && m !== 'room' : this.elsewhere('say') || this.elsewhere('choose') || this.elsewhere('panel'); }
  screens() {
    const a = this.elsewhere('say'), c = this.elsewhere('choose'), p = this.elsewhere('panel'), e = $('elsewhere'), cc = !$('pip').hidden; $('bubble').classList.toggle('away', !!a); $('choose').classList.toggle('away', !!c); $('panel').classList.toggle('away', !!p); document.body.classList.toggle('cc', cc);
    const t = this.titleOn ? '' : a ? `${this.sayWho} ${this.sayWho === 'You' || this.sayWho === this.g?.first ? 'are' : 'is'} talking in ${this.sayMap === 'room' ? 'the room' : 'The Line'}` : c ? 'You\u2019ve something to decide' : p ? 'It\u2019s somebody\u2019s turn' : ''; if (e.dataset.t !== t) { e.dataset.t = t; e.innerHTML = t ? `<span>${esc(t)}</span><kbd>${this.pad ? 'Y' : 'Tab'}</kbd><span>to go back</span>` : ''; } e.hidden = !t;
    if (this._aw && !c && !p) { const n = this.scopes.at(-1); if (n && !n.contains(document.activeElement)) this.items(n)[0]?.focus(); } this._aw = c || p;
  }
  advance() { if (this.elsewhere('say')) return this.toggleMap(); if (this.settingsOpen || this.bookOpen && this.bookMode !== 'note') return; const f = this.waitPress; if (f) f(); }

  // ---------- choices ----------
  choose(o, g) { this.asking = o;
    return new Promise(res => {
      const p = $('choose'); let ms = 0, last = performance.now(), live = true; const tick = () => { const n = performance.now(); if (!this.bookOpen && !this.paused && !document.hidden) ms += n - last; last = n; if (live) requestAnimationFrame(tick); }; tick();
      p.className = o.kind === 'big' ? 'big' : ''; p.innerHTML = `<div class="q"><span class="face">${this.face('you')}</span><p>${esc(o.prompt || '')}</p></div>`;
      const list = el('div', 'opts'); let num = 0; o.options.forEach((x, i) => { const own = !x.notyours && ++num, b = el('button', x.notyours ? 'notyours' : '', `${own ? `<kbd>${own}</kbd>` : '<kbd></kbd>'}<span>${esc(x.text)}</span>${x.backed ? '<i>in your notebook</i>' : ''}`); if (own) b.dataset.n = own; b.onclick = () => this.slowly(() => { live = false; p.hidden = true; this.pop(p); this.snd.click(); this.onCancel = null; res({ id: x.id, ms }); }, b); list.append(b); }); p.append(list); p.hidden = false; this.push(p); if (this.set.instant !== 2) { p.classList.add('hold'); setTimeout(() => p.classList.remove('hold'), 260); }
    });
  }
  list(prompt, items, cancel) {
    return new Promise(res => {
      const p = $('choose'); p.className = 'list'; p.innerHTML = `<div class="q"><p>${esc(prompt)}</p></div>`; const done = v => { p.hidden = true; this.pop(p); this.onCancel = null; res(v); };
      const l = el('div', 'opts'); items.forEach((x, i) => { const b = el('button', '', `<kbd>${i + 1}</kbd><span>${esc(x.name)}${x.text ? `<small>${esc(x.text)}</small>` : ''}</span>`); b.dataset.n = i + 1; b.onclick = () => { this.snd.click(); done(x.id); }; l.append(b); }); if (cancel) { const b = el('button', 'quiet', '<span>Not now</span>'); b.onclick = () => done(null); l.append(b); this.onCancel = () => done(null); } p.append(l); p.hidden = false; this.push(p);
    });
  }
  async pickPlace(l) { this.sc.show('line'); this.sc.focusStation(2, 30); this.mapLabel(); const r = await this.list('Who do you ring?', l.map(x => ({ id: x.id, name: x.name })), true); if (!r) { this.sc.show('room'); this.mapLabel(); } else { this.snd.gate(425, 0.35, 0.03, 0); await sleep(500); } return r; }
  pickPerson(ids, prompt) { return this.list(prompt, ids.map(id => ({ id, name: PEOPLE[id].first })), true); }
  pickRoom(ids, prompt) { return this.list(prompt, ids.map(id => ({ id, name: ROOM[id].replace(/^the /, 'The ') })), true); }
  async learn(u, pair, g) { this.snd.soft(); return this.list(u.id === 'you' ? 'You\u2019ve got the hang of something. Which?' : `${PEOPLE[u.id].first} has worked something out. Which one tonight?`, pair.map(a => ({ id: a.id, name: a.name, text: a.text }))); }
  async handover(o, g) {
    this.snd.scene('near'); this.bookPeek = true; this.sayMap = this.sc.map; this.sayWho = 'It'; const b = $('bubble'), tx = $('text'); this.anchor = () => null; b.className = 'relief'; b.hidden = false; $('face').innerHTML = portrait('relief'); $('face').hidden = false; $('who').textContent = ''; $('via').textContent = ''; $('more').hidden = true;
    const a = [...o.q], sh = a.map(c => c === ' ' ? ' ' : '\u2009_\u2009'); tx.textContent = ''; await sleep(1500); tx.textContent = sh.join(''); const ord = a.map((_, i) => i).filter(i => a[i] !== ' ').sort((x, y) => ((x * 7919) % 101) - ((y * 7919) % 101)); for (const i of ord) { sh[i] = a[i]; tx.textContent = sh.join(''); this.snd.tick('relief'); await sleep(this.set.instant ? 30 : 95); }
    const id = await new Promise(res => { const p = $('choose'); p.className = 'relief'; p.innerHTML = `<div class="q"><span class="face">${this.face('you')}</span><p>It\u2019s waiting. You can look at your notebook.</p></div>`; const l = el('div', 'opts'); o.options.forEach((x, i) => { const bt = el('button', '', `<kbd>${i + 1}</kbd><span>${esc(x)}</span>`); bt.dataset.n = i + 1; bt.onclick = () => { p.hidden = true; this.pop(p); res(x); }; l.append(bt); }); p.append(l); p.hidden = false; this.push(p); p.classList.add('hold'); setTimeout(() => p.classList.remove('hold'), 600); });
    b.hidden = true; return id;
  }

  // ---------- a turn ----------
  turn(u, o, g) {
    return new Promise(res => {
      if (this.sc.map !== 'room' && !this.chose) { this.sc.show('room'); this.mapLabel(); } // a phone call can leave you looking at the wrong map
      this.sc.active(u.id); if (this.sc.map === 'room' && this._turn !== u.id + g.s.t) this.sc.focus(u.pos); this._turn = u.id + g.s.t; this.order(g);
      const p = $('panel'), you = u.id === 'you', nm = you ? this.me(g) : PEOPLE[u.id].first, done = v => { p.hidden = true; this.pop(p); this.onCancel = null; this.sc.clearReach(); this.snd.click(); res(v); };
      p.innerHTML = `<header><span class="face">${this.face(u.id)}</span><div><b>${esc(nm)}</b><small>${esc(you ? 'Duty controller' : PEOPLE[u.id].role)} \u00b7 ${esc(ROOM[g.roomOf(u)] || '')}</small>${you ? '' : `<small class="tr${u.trust < 24 ? ' low' : ''}">${esc(word(u))}</small>`}</div></header>`;
      const add = (cmd, html, dis, fn, desc, cls = '') => { const b = el('button', cls, html); b.dataset.cmd = cmd; b.disabled = !!dis; b.onclick = () => { b.dataset.last = 1; you ? this.slowly(fn, b) : fn(); }; const show = () => { const e = $('desc'); if (e) e.textContent = desc || ''; }; b.onfocus = b.onmouseenter = show; says.push(desc || ''); p.append(b); return b; };
      const says = []; const n = () => p.querySelectorAll('button').length + 1, k = i => `<kbd>${i}</kbd>`;
      const mv = g.only && !o.canMove ? null : add('move', `${k(n())}<span>Move</span><i>1 min</i>`, !o.canMove || !o.reach.length, async () => { p.classList.add('dim'); const t = await this.tilePick(o.reach, u); p.classList.remove('dim'); if (t) done({ type: 'move', to: [t.x, t.z] }); else mv.focus(); }, 'Walk up to six squares. Click a square, or use the arrow keys.');
      for (const a of o.abilities) add('act', `${k(n())}<span>${esc(a.name)}</span><i>${a.min} min</i>`, !o.canAct || a.why, () => done({ type: 'act', id: a.id }), a.text, a.why ? 'no' : '').title = a.why || a.text;
      if (u.wrong) add('wrong', `<kbd> </kbd><span>${u.wrong}</span><i></i>`, false, () => { u.wrong = null; this.snd.soft(); this.caption('nobody taught them that', 'dark'); this.turnAgain(u, o, g, res, p); }, 'You don\u2019t remember this one.', 'odd');
      if (you) for (const x of g.team().filter(x => x.fading)) add('rota', `${k(n())}<span>Write ${esc(PEOPLE[x.id].first)} back</span><i>${x.fading} ${x.fading === 1 ? 'turn' : 'turns'} left</i>`, false, () => done({ type: 'rota', who: x.id }), 'Their full name, and one true thing they told you.', 'urgent');
      p.querySelectorAll('button').forEach((b, i) => { if (i < 9 && b.dataset.cmd !== 'wrong') b.dataset.n = i + 1; });
      add('end', `<kbd></kbd><span>Finish turn</span><i></i>`, false, () => done({ type: 'end' }), 'Let the clock move on.', 'quiet');
      const d = el('p'); d.id = 'desc'; p.append(d); p.hidden = false; this.push(p, this.items(p)[0]);
      const why = o.abilities.filter(a => a.why && o.canAct); if (why.length) { p.querySelectorAll('button.no').forEach((b, i) => { const s = el('small', '', esc(why[i]?.why || '')); b.querySelector('span').append(s); }); }
      { const now = d.textContent; let h = 0; d.style.minHeight = ''; for (const t of says) { d.textContent = t; h = Math.max(h, d.getBoundingClientRect().height); } d.textContent = now; d.style.minHeight = Math.ceil(h) + "px"; } // room for the longest one, so that the buttons never move while you're pointing at them
    });
  }
  turnAgain(u, o, g, res, p) { p.hidden = true; this.pop(p); this.turn(u, o, g).then(res); }
  tilePick(reach, u) {
    if (this.sc.map !== 'room') { this.sc.show('room'); this.mapLabel(); this.sc.focus(u.pos); }
    return new Promise(res => { this.tiles = reach; this.sc.showReach(reach); this.cur = { x: u.pos[0], z: u.pos[1] }; this.sc.setCursor(this.cur); this.tileDone = res; document.activeElement?.blur(); $('pick').hidden = false; });
  }
  moveCursor(k) { const [dx, dz] = this.sc.screenDir(k), c = this.cur; let best = null, bd = 1e9; for (const t of this.tiles) { const x = t.x - c.x, z = t.z - c.z, a = x * dx + z * dz, off = Math.abs(x * dz) + Math.abs(z * dx); if (a <= 0) continue; const d = a + off * 2.2; if (d < bd) { bd = d; best = t; } } if (best) { this.cur = best; this.sc.setCursor(best); } }
  pickCursor() { const t = this.tiles.find(t => t.x === this.cur.x && t.z === this.cur.z); if (t) this.endTiles(t); }
  endTiles(t) { this.tiles = null; this.sc.clearReach(); $('pick').hidden = true; const f = this.tileDone; this.tileDone = null; f?.(t); }
  async walk(u, p) { if (this.sc.map === 'room') { this.sc.focus(p[p.length - 1]); await this.sc.walk(u.id, p); } }
  async tooFar(u) { this.sc.active(u.id); this.caption(`${PEOPLE[u.id].first} is too far away to hear you`); if (this.sc.map === 'room') this.sc.focus(u.pos); await sleep(750); }
  async clock(a, b) { const n = Math.min(12, Math.ceil(b - a)); for (let i = 1; i <= n; i++) { $('clock').textContent = clock(a + (b - a) * i / n); await sleep(b - a > 15 ? 60 : 26); } const tr = this.g?.woozy; if (tr && Math.random() < tr * 0.12) { $('clock').textContent = clock(b - 1); await sleep(700); $('clock').textContent = clock(b); } }
  async leave(id, g) { const v = g.s.visitors.find(v => v.id === id); if (!v) return; const f = await import('../core/map.js'); const p = f.path(g.grid(), v.pos, [6, 6]); if (p) { const w = this.sc.walk(id, p); await Promise.race([w, sleep(2300)]); } this.snd.door(); this.caption('the stairwell door, closing'); }

  // ---------- the notebook ----------
  toggleBook() { if (this.titleOn || !this.g) return; if (this.bookOpen) return this.closeBook(); if (this.laid('book')) return; habit(this.g, 'book', 0.3); this.openBook('note'); }
  openBook(mode, prompt) {
    this.bookMode = mode; this.bookOpen = true; $('book').hidden = false; $('book').classList.toggle('ask', mode !== 'note'); $('bookprompt').textContent = prompt || ''; $('bookprompt').hidden = !prompt; $('notego').textContent = mode === 'note' ? 'Write it down' : 'Write it'; this.drawBook(); this.drawChips(); this.push($('book')); $('note').focus(); this.snd.pen();
  }
  closeBook() { if (!this.bookOpen) return; this.oldN = 0; this.bookOpen = false; $('book').hidden = true; $('note').value = ''; this.pop($('book')); const f = this.bookDone; this.bookDone = null; this.bookMode = null; f?.(null); }
  book(why, g) { return new Promise(res => { this.bookDone = () => res(); this.openBook('note', 'Maureen\u2019s waiting. Pick out what matters, or type it yourself.'); }); }
  drawChips() { const c = $('chips'), t = this.kept = this.now?.tokens?.length ? this.now.tokens : this.kept || []; const on = this.now ? this.now.tokens : (this.bookPrompted ? t : []); const use = this.bookMode === 'note' && !this.now && this.bookDone ? t : on; c.innerHTML = ''; for (const w of use) { const b = el('button', '', esc(w)); b.type = 'button'; b.onclick = () => { const i = $('note'); i.value = (i.value ? i.value.trimEnd() + ' ' : '') + w; i.focus(); }; c.append(b); } $('chipbox').hidden = !use.length; }
  drawBook() {
    if (!this.g || !this.bookOpen) return; this.drawVisit(); this.drawOld(); const s = this.g.s, l = $('lines'), hard = !this.g.D.ink; l.innerHTML = '';
    if (this.oldN && s.night === 4) return this.oldLines(l);
    for (let i = 0; i < Math.max(30, s.book.length); i++) { const n = s.book[i], li = el('li', n ? (n.rubbed ? 'rubbed' : n.struck ? 'struck' : hard || n.ink ? 'ink' : 'pencil') : ''); if (n) { const b = el('button', '', `<time>${clock(n.t)}</time><span>${esc(n.text)}</span>`); b.type = 'button'; b.onclick = () => { if (this.bookMode !== 'note') { const f = $('note'); f.value = (f.value ? f.value.trimEnd() + ' ' : '') + n.text; f.focus(); return; } this.askStrike(i, li); }; li.append(b); } l.append(li); }
    const last = l.children[Math.max(0, s.book.length - 1)]; if (last && s.book.length > 8) l.scrollTop = last.offsetTop - 200; $('left').textContent = s.book.length > 30 ? 'There are 31 lines' : `${30 - s.book.length} lines left`;
  }
  askStrike(i, li) { const n = this.g.s.book[i]; if (n.struck || li.querySelector('.sk')) return; const d = el('div', 'sk', `<span>${this.g.s.relief.on ? 'Strike it out? It buys time. You can\u2019t undo it.' : 'Strike it out? You can\u2019t undo it.'}</span>`), y = el('button', '', 'Strike it out'), no = el('button', '', 'Keep it'); y.type = no.type = 'button'; y.onclick = () => { this.g.strike(i); this.drawBook(); }; no.onclick = () => d.remove(); d.append(y, no); li.append(d); y.focus(); }
  submitNote() {
    const v = $('note').value.trim(); if (!v) return; if (this.bookMode !== 'note') { const f = this.bookDone; this.bookDone = null; $('note').value = ''; this.bookOpen = false; $('book').hidden = true; this.pop($('book')); this.bookMode = null; this.snd.pen(); f?.(v); return; }
    const G = this.g, low = v.toLowerCase().replace(/\W+/g, ' ').trim(), say = t => { $('bookprompt').textContent = t; $('bookprompt').hidden = false; }; if (G.s.book.length >= 30) { say('The notebook\u2019s full. Thirty lines, and that\u2019s all of them.'); this.caption('the notebook is full'); return; }
    if (this.twice !== low) { const h = G.hits(v); if (G.s.book.some(n => !n.struck && n.text.toLowerCase().replace(/\W+/g, ' ').trim() === low) || h.length && h.every(id => G.noted(id))) { if (this.bookDone) return this.closeBook(); this.twice = low; say('You\u2019ve got that already. Enter again to write it anyway.'); return; } } this.twice = null; $('bookprompt').hidden = true; G.write(v); if (G.s.book.length === 25) this.caption('five lines left'); $('note').value = ''; this.snd.pen(); this.drawBook(); if (this.bookDone) setTimeout(() => this.closeBook(), 500); else $('note').focus();
  }
  ask(prompt) { return new Promise(res => { this.bookDone = v => res(v); this.openBook('ask', prompt); }); }
  truth(id, g) { return this.ask(`Say something true that ${PEOPLE[id].first} has told you. Type it, or pick a line.`); }
  write(kind, prompt) { return this.ask(prompt); }
  pickNote(g) { return this.list('Which line? You can\u2019t undo it.', g.s.book.map((n, i) => ({ id: i, n })).filter(x => !x.n.struck && x.n.ink).slice(-9).map(x => ({ id: x.id, name: x.n.text, text: clock(x.n.t) })), true); }
  rota(u, g) { return this.ask(`Write ${PEOPLE[u.id].first} back onto the rota. Their full name, and one true thing they told you.`); }

  // ---------- things that happen ----------
  fx(n, x) {
    if (this.gateFx(n, x) || this.nightFx(n, x) || this.awakeFx(n, x)) return;
    const S = this.snd, f = (c, ms) => { if (this.set.flash && c !== 'dim') return; document.body.classList.add('fx-' + c); setTimeout(() => document.body.classList.remove('fx-' + c), ms); };
    if (n === 'ring') { S.ring(); this.caption(x === 'desk' ? 'your desk phone is ringing' : 'a phone is ringing'); } else if (n === 'rota') { this.sc.focus([24, 2], 13); } else if (n === 'collapse') { S.heart(4); this.caption('your heart'); f('dim', 1800); }
    else if (n === 'secret') { S.tone(392, 1.6, 0.05, 'sine', 0, 392); S.tone(523.3, 2.2, 0.04, 'sine', 0.5, 523.3); this.caption('something, somewhere, notices', 'soft'); }
    else if (n === 'learn') { S.tone(587, 0.5, 0.05, 'sine', 0, 587); S.tone(880, 0.8, 0.04, 'sine', 0.14, 880); }
    else if (n === 'lightsout') { S.powerdown(); this.caption('the lights go out', 'dark'); f('dim', 1000); if (!this.set.flash) { this.sc.flick = 'control'; setTimeout(() => { this.sc.flick = null; }, 900); } }
    else if (n === 'emptychair') { this.sc.show('room'); this.mapLabel(); this.sc.focus(SPOTS.duty, 13); this.sc.rotTo(0.5, 0.25); S.scene('dark'); this.caption('your chair, turning', 'dark'); }
    else if (n === 'repeat') { S.flip(true); this.sc.show('room'); this.mapLabel(); this.sc.rotTo(0, 9); this.sc.focus(SPOTS.duty, 15); S.scene('calm'); this.caption('it\u2019s warm. The clock\u2019s gone back', 'soft'); }
    else if (n === 'repeatend') { S.flip(true); this.sc.fx.crunch = 0.6; setTimeout(() => { this.sc.fx.crunch = 0; }, 260); this.sc.rotTo(0.5, 6); setTimeout(() => this.sc.rotTo(0.15, 0.5), 1600); }
    else if (n === 'borrow') { S.breath(); this.caption('that wasn\u2019t you', 'dark'); }
    else if (n === 'missed') { if (x === 'phone') { S.ring(); } else if (x === 'book') { S.pen(); S.pen(); } else S.breath(); this.sc.rotTo(0.5, 0.6); setTimeout(() => this.sc.rotTo(0.12, 0.4), 2600); }
    else if (n === 'cctvyou') { this.sc.show('room'); this.mapLabel(); this.sc.pip = true; this.sc.ccHold = 0; this.sc.ccStare = 1; this.sc.ccMe = true; this.pipBox(); S.static(0.7); this.caption('there\u2019s somebody sitting in your chair on the camera. They look up', 'dark'); setTimeout(() => { this.sc.ccMe = false; this.sc.ccStare = 0; this.sc.ccHold = null; S.static(0.9); }, 3400); }
    else if (n === 'ringfar') { S.from(roomCentre(x), () => S.ring()); this.caption('a phone, ringing in the kitchen'); this.sc.show('room'); this.mapLabel(); this.sc.focus(roomCentre(x), 18); }
    else if (n === 'ringat') { S.from(x, () => S.ring()); this.sc.show('room'); this.mapLabel(); this.sc.focus(x, 15); }
    else if (n === 'ringout') { S.ring(); this.caption('ringing. Nobody picks up'); }
    else if (n === 'radio') { S.radio(); this.caption('the radio'); }
    else if (n === 'zsignal') { S.tone(70, 1.4, 0.12, 'sine', 0, 46); this.caption('a signal changes, on its own', 'dark'); }
    else if (n === 'above') { S.step(0.2); S.step(0.24, 0.9); S.step(0.2, 1.8); this.caption('footsteps, overhead', 'dark'); this.sc.focus([3, 5], 17); }
    else if (n === 'forged') { S.pen(); S.pen(); if (!this.set.flash) this.sc.rotTo(0.6, 0.6); setTimeout(() => this.sc.rotTo(0.15, 0.4), 2600); }
    else if (n === 'forgedstruck') { S.pen(); this.caption('the ink comes off on your thumb', 'dark'); }
    else if (n === 'youfade') { S.breath(); S.heart(4); this.caption('you can see the desk through your hands', 'dark'); this.sc.show('room'); this.mapLabel(); this.sc.focus(SPOTS.duty, 14); this.sc.rotTo(0.8, 0.3); setTimeout(() => this.sc.rotTo(0.3, 0.3), 5000); }
    else if (n === 'doorsteps') { S.from([15, 6], () => S.steps(3, 0.2, 0.5)); this.caption('footsteps, and a wet umbrella'); }
    else if (n === 'ending') { S.scene('none'); this.sc.focus([18, 7], 20); }
    else if (n === 'keith') { this.sc.rotTo(0, 0.4); S.breath(); this.sc.focus([18, 7], 14); this.caption('somebody, getting their breath back', 'soft'); }
    else if (n === 'taken') { S.scene('none'); S.breath(); this.sc.rotTo(1, 0.6); setTimeout(() => this.sc.rotTo(0, 3), 1700); this.caption('nothing at all', 'dark'); }
    else if (n === 'reads') { this.readNotes(); } else if (n === 'realtime') { this.realTime(); } else if (n === 'glimpse') { if (!this.set.flash) { this.sc.rotTo(1, 12); this.snd.flip(true); setTimeout(() => { this.sc.rotTo(0, 12); this.snd.flip(false); }, 420); } } else if (n === 'blackout') { S.powerdown(); this.caption('everything stops humming', 'dark'); } else if (n === 'batterydead') { this.sc.rotTo(1, 0.4); setTimeout(() => this.sc.rotTo(0.35, 0.3), 5200); this.realTime(); S.powerdown(); this.caption('the emergency lights die', 'dark'); } else if (n === 'mainsback') { this.sc.rotTo(0, 2.5); S.powerup(); this.caption('the humming comes back'); } else if (n === 'door') { S.door(); this.caption('a door, close by', 'dark'); } else if (n === 'stair') { S.step(0.12); this.caption('one footstep', 'dark'); }
    else if (n === 'scare') { S.scare(); f('jolt', 420); } else if (n === 'click') { S.click(); this.caption('the line goes dead'); } else if (n === 'deadair') { S.scene('none'); this.caption('every line goes silent', 'dark'); } else if (n === 'strike') S.pen(); else if (n === 'mark') { this.sc.show('room'); this.mapLabel(); this.sc.focus(roomCentre(x), 16); }
  }
  async relief(k, x, g) {
    const S = this.snd, R = r => ROOM[r] || '', steps = (r, n) => S.from(this.spot(r), () => S.steps(n, { stairs: 0.12, corridor: 0.2, kitchen: 0.2, equip: 0.18, control: 0.3 }[r] || 0.12));
    if (k === 'move') { steps(x, x === 'control' ? 5 : 4); this.caption(x === 'stairs' ? 'footsteps on the stairs, coming down' : `footsteps in ${R(x)}`, 'dark'); this.sync(g); this.sc.rotTo({ stairs: 0.25, corridor: 0.5, kitchen: 0.6, control: 0.9 }[x] || 0.3, 0.35); if (x === 'control') { this.sc.show('room'); this.mapLabel(); this.sc.focus([17, 7], 15); this.sc.stare = 0; await sleep(2300); } else await sleep(1100); }
    else if (k === 'back') { this.sc.rotTo(0.1, 0.6); steps(x, 3); this.caption(`footsteps, going away`, 'dark'); this.sync(g); await sleep(900); } else if (k === 'flicker') { this.sc.flick = x; S.burst(3000, 0.1, 0.08); S.burst(3000, 0.05, 0.08, 0.25); this.caption(`the lights in ${R(x)} flicker`, 'dark'); await sleep(this.set.flash ? 300 : 900); this.sc.flick = null; }
    else if (k === 'lightsout') { S.from(roomCentre(x), () => { S.burst(1800, 0.05, 0.2); S.creak(); }); if (!this.set.flash) { this.sc.fx.crunch = 0.35; setTimeout(() => { this.sc.fx.crunch = 0; }, 180); } this.caption(`the lights go out in ${R(x)}`, 'dark'); this.sync(g); this.sc.show('room'); this.mapLabel(); this.sc.focus(roomCentre(x)); await sleep(1200); } else if (k === 'lightson') { S.click(); S.powerup(); this.caption(`the lights come on in ${R(x)}`); this.sync(g); this.sc.focus(roomCentre(x)); await sleep(900); }
    else if (k === 'torch') { this.caption('the torch dims, then steadies', 'dark'); S.click(); await sleep(700); } else if (k === 'torchout') { this.caption('the torch goes out', 'dark'); S.click(); this.sync(g); await sleep(900); }
    else if (k === 'desk') { if (!x) return; S.steps(3, 0.34, 0.8); this.caption('footsteps, right behind the desk', 'dark'); this.sc.show('room'); this.mapLabel(); this.sc.relief.position.copy(this.sc.at([19, 7], 1.05)); this.sc.relief.visible = true; this.sc.rotTo(1, 0.5); this.sc.firstPerson(true); this.sc.active(null); S.breath(); await sleep(2400); }
    else if (k === 'empty') { S.burst(260, 0.5, 0.12, 0, 'lowpass'); this.caption('your chair creaks', 'dark'); this.sc.focus(SPOTS.duty, 15); await sleep(1400); }
    else if (k === 'gone') { this.sc.rotTo(x ? 0 : 0.4, 0.5); if (x) { S.steps(5, 0.18, 0.4); this.caption('footsteps, all the way back up', 'dark'); await sleep(700); } this.sc.firstPerson(false); this.sync(g); await sleep(900); }
    else if (k === 'train') { this.sc.firstPerson(false); this.sc.show('line'); this.mapLabel(); this.sc.focusStation(2, 24); await sleep(1100); S.tone(70, 0.8, 0.2, 'sine', 0, 40); this.sync(g); this.caption(`road ${x.road} is empty`, 'dark'); await sleep(1700); this.sc.show('room'); this.mapLabel(); }
    else if (k === 'ability') { S.soft(); this.caption(`${x.who === 'you' ? 'you have' : PEOPLE[x.who].first + ' has'} forgotten how to: ${x.name.toLowerCase()}`, 'dark'); await sleep(2200); }
    else if (k === 'rub') { S.pen(); S.breath(); this.sc.firstPerson(false); this.sc.show('room'); this.mapLabel(); this.caption(x === 'you' ? 'your own name has been rubbed out of your notebook' : `your line about ${PEOPLE[x].first} has been rubbed out`, 'dark'); this.hint('rub'); await sleep(2600); }
    else if (k === 'fade') { S.breath(); this.sc.firstPerson(false); this.sync(g); this.sc.show('room'); this.mapLabel(); this.sc.focus(g.unit(x).pos, 13); this.caption(`you can see the wall through ${PEOPLE[x].first}`, 'dark'); this.hint('fade'); await sleep(2400); }
    else if (k === 'saved') { S.powerup(); this.sync(g); this.sc.focus(g.unit(x).pos, 14); this.caption(`${PEOPLE[x].first} breathes out`); await sleep(1300); } else if (k === 'notsaved') { this.caption('the ink won\u2019t take', 'dark'); await sleep(1100); }
    else if (k === 'lost') { S.scene('none'); this.sc.focus(g.unit(x).pos, 13); await sleep(700); this.sync(g); this.caption('an empty chair', 'dark'); await sleep(1700); this.mood(g); }
  }
  // It has been reading over your shoulder.
  async readNotes() {}
  async line(k, x, g) { if (k === 'zmoves') { this.sc.show('line'); this.mapLabel(); this.sc.focusStation(2, 24); this.caption('5Z19 is moving', 'dark'); this.snd.tone(60, 1.6, 0.16, 'sawtooth', 0, 48); await sleep(1500); } }
  async first(on, g) { this.sc.firstPerson(!!on); this.sc.active(null); await sleep(on ? 1700 : 900); }
  async finale(o, g) {
    const sc = this.sc; if (o.knew) { this.caption('a chair turns'); this.snd.burst(300, 0.6, 0.08, 0, 'lowpass'); const c = sc.chairs.crew; for (let i = 0; i <= 50; i++) { c.rotation.y = i / 50 * Math.PI * 0.8; await sleep(34); } await sleep(900); return; }
    this.snd.scene('none'); await sleep(this.set.scares === false ? 600 : 2600); sc.relief.position.copy(sc.at([19, 8], 1.0)); sc.relief.position.x += 0.35; sc.relief.position.z += 0.2; sc.relief.visible = true;
    if (this.set.scares === false) { this.caption('somebody is standing in front of you', 'dark'); this.snd.soft(); } else { this.snd.scare(); this.caption('a sudden loud noise', 'dark'); if (!this.set.flash) sc.shake = 0.05; } await sleep(700); sc.shake = 0; await sleep(700);
  }

  // ---------- title, name, settings, end ----------
  title(opts) {
    this.titleOn = true; document.body.classList.add('title'); return new Promise(res => { const m = $('menu'); m.innerHTML = `<div class="ttl"><h1>Night Turn</h1><p>${esc(this.tagline || '')}</p></div><nav></nav>`; const n = m.querySelector('nav'); for (const o of opts) { const b = el('button', o.main ? 'main' : '', `<span>${esc(o.name)}</span>${o.text ? `<small>${esc(o.text)}</small>` : ''}`); b.onclick = () => { this.snd.start(); if (o.id === 'settings') return this.settings(this.pad ? 'pad' : 'opt'); m.hidden = true; this.pop(m); this.titleOn = false; document.body.classList.remove('title'); res(o.id); }; n.append(b); } m.hidden = false; this.push(m); if (this.install) this.addInstall(); });
  }
  addInstall() { const n = document.querySelector('#menu nav'); if (!n || $('installbtn')) return; const b = el('button', '', '<span>Install as an app</span><small>Its own window and icon on this computer</small>'); b.id = 'installbtn'; b.onclick = () => this.install(); n.append(b); }
  name(def) {
    return new Promise(res => { const m = $('menu'); m.innerHTML = `<form class="rota"><h2>Night turn</h2><table><tr><th>Duty controller</th><td><input id="myname" maxlength="28" autocomplete="off" spellcheck="false" aria-label="Your first name and surname" placeholder="First name and surname"></td></tr><tr><th>Signed on</th><td>21:52</td></tr><tr><th>Fleet</th><td>G. Tull</td></tr><tr><th>Crew</th><td>P. Raman</td></tr><tr><th>Information</th><td>C. Reeve</td></tr><tr><th>&nbsp;</th><td></td></tr></table><p id="namemsg">Write your name on the rota. It doesn\u2019t have to be your real one.</p><button class="main">Sign on</button></form>`; m.hidden = false; document.body.classList.add('title'); this.titleOn = true; this.push(m, $('myname')); $('myname').value = def || ''; m.querySelector('form').onsubmit = e => { e.preventDefault(); const v = $('myname').value.trim().replace(/\s+/g, ' '); if (v.split(' ').length < 2) { $('namemsg').textContent = 'First name and surname, please. The rota needs both.'; $('myname').focus(); return; } m.hidden = true; this.pop(m); this.titleOn = false; document.body.classList.remove('title'); res(v); }; });
  }
  // What you press lights up on the controls page.
  lit(kind, id, on) { if (this.settingsOpen) document.querySelectorAll(`#settings [data-${kind}="${id}"]`).forEach(x => x.classList.toggle('on', !!on)); }
  sticks(a) { if (!this.settingsOpen || this.page !== 'pad') return; ['l', 'r'].forEach((k, i) => { const e = document.querySelector(`#settings [data-stick=${k}]`), x = a[i * 2] || 0, y = a[i * 2 + 1] || 0; if (e) e.style.transform = Math.hypot(x, y) > 0.12 ? `translate(${x * 11}px,${y * 11}px)` : ''; }); }
  settings(tab) {
    if (this.settingsOpen) return; this.settingsOpen = this.paused = true; const s = $('settings'), S = this.set; const row = (id, label, opts, val, z = '') => `<div class="row"><span id="l_${id}${z}">${label}</span><div role="group" aria-labelledby="l_${id}${z}">${opts.map(([v, t]) => `<button data-k="${id}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${t}</button>`).join('')}</div></div>`;
    const pick = `<nav class="tabs" role="group" aria-label="Settings pages">${[['opt', 'Options'], ['key', 'Keyboard and mouse'], ['pad', 'Controller'], ['warn', 'What\u2019s in it'], ['lic', 'Credits']].map(([k, t]) => `<button data-tab="${k}">${t}</button>`).join('')}</nav>`;
    s.innerHTML = `${pick}<section data-page="opt">${row('difficulty', 'Difficulty', [['easy', 'Gentle'], ['normal', 'Normal'], ['hard', 'Harsh']], S.difficulty)}${row('text', 'Text size', [[90, 'Small'], [100, 'Normal'], [120, 'Large'], [145, 'Largest']], S.text)}${row('instant', 'Text appears', [[0, 'Letter by letter'], [1, 'All at once']], S.instant)}${row('captions', 'Sound captions', [[1, 'On'], [0, 'Off']], S.captions)}${row('scares', 'Jump scares', [[1, 'On'], [0, 'Off']], S.scares ? 1 : 0)}${row('flash', 'Flashing', [[0, 'Normal'], [1, 'Reduced']], S.flash)}${row('woozy', 'When you\u2019re tired', [[1, 'Blur and lag'], [0, 'No blur or lag']], S.woozy ? 1 : 0)}${row('quality', 'Picture', [['ultra', 'Highest'], ['high', 'High'], ['low', 'Lower, for slower PCs']], S.quality)}${document.fullscreenEnabled ? row('full', 'Full screen', [[0, 'Off'], [1, 'On']], document.fullscreenElement ? 1 : 0) : ''}${row('speed', 'Speed counter', [[0, 'Off'], [1, 'On']], S.speed ? 1 : 0)}${row('volume', 'Volume', [[0, 'Off'], [35, 'Low'], [70, 'Medium'], [100, 'Full']], S.volume)}${row('music', 'Piano', [[1, 'On'], [0, 'Off']], S.music ?? 1)}</section><section data-page="key" class="ctl" hidden>${keyboard()}</section><section data-page="pad" class="ctl" hidden></section><section data-page="lic" class="inside" hidden><pre class="lic" tabindex="0" aria-label="Credits and licences"></pre></section><section data-page="warn" class="inside" hidden><p><b>This is a horror game for adults.</b> It has sustained dread, darkness, being watched, people disappearing, sudden loud noises and flashing light. When you\u2019re tired in the game, the picture goes in and out of focus.</p><p>There\u2019s no gore, and nobody is hit by a train.</p>${row('scares', 'Jump scares', [[1, 'On'], [0, 'Off']], S.scares ? 1 : 0, '2')}${row('flash', 'Flashing', [[0, 'Normal'], [1, 'Reduced']], S.flash, '2')}${row('woozy', 'When you\u2019re tired', [[1, 'Blur and lag'], [0, 'No blur or lag']], S.woozy ? 1 : 0, '2')}<p class="small">With jump scares off, the night is just as long and just as unkind. It only stops shouting.</p></section><div class="foot"><p id="setsay"></p>${this.goHome && !this.titleOn ? `<button id="setleave">${this.g?.s.flags.early ? 'Go home early' : 'Leave the night'}</button>` : ''}<button class="main" id="setdone">Done</button></div>`;
    const page = k => { this.page = k; s.classList.toggle('wide', k === 'key' || k === 'pad'); s.querySelectorAll('[data-page]').forEach(x => { x.hidden = x.dataset.page !== k; }); s.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tab === k)); $('setsay').textContent = { opt: '', warn: '', lic: '', key: 'Press a key and it lights up.', pad: this.padId ? 'Press a button and it lights up.' : 'Plug in a controller and press a button.' }[k]; if (k === 'lic' && !this.licText) fetch('licences.txt').then(r => r.text()).then(t => { this.licText = t; }).catch(() => { this.licText = 'The credits are in licences.txt, next to the game.'; }).finally(() => { const e = $('settings').querySelector('.lic'); if (e) e.textContent = this.licText; }); else if (k === 'lic') s.querySelector('.lic').textContent = this.licText; if (k === 'pad') { const z = s.querySelector('[data-page=pad]'), draw = m => { this.glyphs = m; z.innerHTML = `${controller(m)}<div class="gl" role="group" aria-label="Button names">${[['xbox', 'A B X Y'], ['ps', '\u2715 \u25CB \u25A1 \u25B3']].map(([v, t]) => `<button data-gl="${v}" aria-pressed="${v === m}">${t}</button>`).join('')}</div>`; z.querySelectorAll('[data-gl]').forEach(b => b.onclick = () => { draw(b.dataset.gl); z.querySelector(`[data-gl=${b.dataset.gl}]`).focus(); }); }; draw(this.glyphs || (looksLikePS(this.padId) ? 'ps' : 'xbox')); } };
    s.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => page(b.dataset.tab)); page(tab || 'opt'); this.unsafe(s);
    s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; let v = b.dataset.v; if (!['difficulty', 'quality'].includes(k)) v = +v; if (k === 'scares') v = !!v; if (k === 'full') { (v ? document.documentElement.requestFullscreen() : document.exitFullscreen())?.catch?.(() => { }); s.querySelectorAll('[data-k=full]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; } S[k] = v; s.querySelectorAll(`[data-k="${k}"]`).forEach(x => x.setAttribute('aria-pressed', x.dataset.v === b.dataset.v)); if (k === 'quality') this.sc.setQuality(v); if (k === 'volume') this.snd.volume(v); if (k === 'music') this.snd.scene(this.snd.want); if (k === 'difficulty' && this.g) this.g.setDifficulty(v); this.applySettings(); this.store?.(); });
    $('setdone').onclick = () => this.closeSettings(); { const l = $('setleave'); if (l) l.onclick = () => { if (l.dataset.sure) { this.closeSettings(); this.goHome?.(); return; } l.dataset.sure = 1; clearTimeout(this._us); l.textContent = 'Yes, go to the menu'; $('setsay').textContent = this.g?.s.flags.early ? 'You can come back to it, but it starts again from the beginning.' : 'This chapter will start again from the beginning when you come back.'; }; } s.hidden = false; this.push(s);
  }
  // Later on, stopping the game doesn't stop everything. It only looks; it never costs you anything.
  unsafe(s) {
    const g = this.g; clearTimeout(this._us); if (this.titleOn || !g || g.s.over || ![4, 5].includes(g.s.chapter) || !g.s.relief.on) return; const n = this._un = (this._un || 0) + 1, on = f => () => { if (this.settingsOpen) f(); };
    if (n >= 2) { const r = el('div', 'row', `<span></span><div><button>On</button><button>On</button></div>`), at = s.querySelectorAll('[data-page=opt] .row')[4]; at?.after(r); r.querySelectorAll('button').forEach(b => b.onclick = () => { this.snd.breath(); r.firstChild.textContent = g.s.name; setTimeout(() => { r.remove(); }, 900); }); }
    this._us = setTimeout(on(() => { this.snd.steps(5, 0.16, 0.8); $('setsay').textContent = 'It doesn\u2019t stop when you stop.'; if (n >= 3) { const d = $('setdone'); d.textContent = 'Not yet'; setTimeout(() => { d.textContent = 'Done'; }, 1700); } }), 3800);
  }
  // Leave it alone long enough and it pauses itself.
  falsePause() {
    const g = this.g; if (this.fp || this.titleOn || this.settingsOpen || this.bookOpen || this.tiles || !g || !g.phaseOn || ![4, 5].includes(g.s.chapter) || !g.s.relief.on || g.s.relief.room === 'control') return; this.fp = true;
    const c = $('pausecard'); c.hidden = false; this.snd.scene('none'); setTimeout(() => this.snd.steps(9, 0.2, 0.62), 1500); setTimeout(() => { c.classList.add('by'); }, 2600);
    const go = e => { e.preventDefault?.(); e.stopPropagation?.(); removeEventListener('keydown', go, true); removeEventListener('pointerdown', go, true); c.hidden = true; c.classList.remove('by'); this.falsePaused = null; this.mood(g); this.caption('you didn\u2019t pause it', 'dark'); }; this.falsePaused = go;
    setTimeout(() => { addEventListener('keydown', go, true); addEventListener('pointerdown', go, true); }, 700);
  }
  closeSettings() { clearTimeout(this._us); this.settingsOpen = this.paused = false; $('settings').hidden = true; this.pop($('settings')); }
  // The last page. It doesn't say how you did.
  async ending(o, g) {
    const played = Math.max(1, Math.round(((g.s.played || 0) + (performance.now() - (g.lap || performance.now()))) / 60000)), book = o.book.filter(n => n.text); this.onEnd?.(o.id); await sleep(900); this.snd.scene(o.time === '06:00' ? 'morning' : 'none');
    const lines = book.map(n => `<li class="${n.rubbed ? 'rubbed' : n.struck ? 'struck' : ''}"><time>${clock(n.t)}</time>${esc(n.text)}</li>`).join('');
    await this.end(`<div class="fin"><time>${o.time}</time><h2>${esc(o.title)}</h2><p>${esc(o.text)}</p></div><div class="log"><h3>The log for the night</h3>${lines ? `<ol>${lines}</ol>` : '<p class="blankpage"></p>'}</div><p class="small">Your night took ${played} minutes.${this.seen ? ` Endings seen: ${this.seen()} of ${this.total || 9}.` : ''}</p>`);
  }
  end(html) { this.titleOn = true; return new Promise(res => { const m = $('menu'); m.innerHTML = `<div class="endcard">${html}<button class="main">Back to the start</button></div>`; m.hidden = false; document.body.classList.add('title'); this.push(m, m.querySelector('.main')); m.querySelector('.main').onclick = () => { m.hidden = true; this.pop(m); res(); }; }); }
}
Object.assign(UI.prototype, GateUI, DayUI, NightUI, CoachUI, AwakeUI);
