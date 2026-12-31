import { Scene } from './view/scene.js';
import { loadFaces } from './view/look.js';
import { Sound } from './view/audio.js';
import { UI } from './view/ui.js';
import { Game } from './core/game.js';
import { TEAM } from './content/people.js';
import { chapter1 } from './content/ch1.js';
import { chapter2 } from './content/ch2.js';
import { chapter3 } from './content/ch3.js';
import { chapter4 } from './content/ch4.js';
import { chapter5 } from './content/ch5.js';
import { chapter6 } from './content/ch6.js';
import { dayTwo } from './content/day.js';
import { theGate } from './content/n2a.js';
import { goodReasons } from './content/n2b.js';
import { oneMore } from './content/n2c.js';
import { signingOut } from './content/n2d.js';

const mem = { get(k) { try { return JSON.parse(localStorage.getItem('nightturn.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('nightturn.' + k, JSON.stringify(v)); } catch { /* no storage here: the game still plays */ } } };
const set = { difficulty: 'normal', text: 100, instant: 0, captions: 1, scares: true, flash: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0, quality: 'high', volume: 70, ...mem.get('settings') };
const canvas = document.getElementById('c');
let scene; const bar = document.getElementById('bar0');
loadFaces();
try { await document.fonts?.load('600 20px Alegreya').catch(() => {}); scene = await Scene.create(canvas, set, k => { if (bar) bar.style.width = Math.round(k * 100) + '%'; }); } catch (e) { document.getElementById('menu').innerHTML = '<div class="endcard"><h2>The game couldn\u2019t start</h2><p>It needs 3D graphics (WebGL). Try Chrome or Edge, with hardware acceleration switched on in its settings, then reload.</p></div>'; throw e; }
const sound = new Sound(set), ui = new UI(scene, sound, set); ui.store = () => mem.set('settings', set);

// ---------- input ----------
const KEYS = { Space: 'confirm', Enter: 'confirm', NumpadEnter: 'confirm', Escape: 'cancel', Backspace: 'cancel', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyN: 'book', KeyC: 'cctv', Tab: 'map', KeyM: 'move' };
const held = new Set();
addEventListener('pointermove', () => ui.awake()); addEventListener('pointerdown', () => ui.awake());
addEventListener('keydown', e => {
  ui.awake(); ui.lit('key', e.code === 'NumpadEnter' ? 'Enter' : e.code, 1);
  const typing = e.target.matches?.('input'); sound.start();
  if (typing) { if (e.code === 'Escape') { e.preventDefault(); ui.key('cancel'); } else if ((e.code === 'ArrowUp' || e.code === 'ArrowDown') && e.target.id === 'note') { e.preventDefault(); ui.key(KEYS[e.code]); } return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.repeat && !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { if (KEYS[e.code]) e.preventDefault(); return; }
  if (ui.settingsOpen && !KEYS[e.code] && !/\d$/.test(e.code)) return;
  if (e.code === 'KeyQ') scene.rotate(Math.PI / 4); else if (e.code === 'KeyE') scene.rotate(-Math.PI / 4);
  else if (/^(Digit|Numpad)\d$/.test(e.code)) { e.preventDefault(); ui.key(e.code.slice(-1)); } else if (KEYS[e.code]) { e.preventDefault(); ui.key(KEYS[e.code]); } else held.add(e.code);
});
addEventListener('keyup', e => { held.delete(e.code); ui.lit('key', e.code === 'NumpadEnter' ? 'Enter' : e.code, 0); }); addEventListener('blur', () => held.clear());
let drag = null;
canvas.addEventListener('pointerdown', e => { sound.start(); drag = { x: e.clientX, y: e.clientY, m: 0, b: e.button }; canvas.setPointerCapture?.(e.pointerId); });
canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; if (drag.m > 6) { if (drag.b === 2) scene.pan(-dx * 0.09, -dy * 0.09); else { scene.rotate(-dx * 0.007); scene.tiltBy(dy * 0.005); } } } else ui.hover(e.clientX - r.left, e.clientY - r.top); });
canvas.addEventListener('pointerup', e => { const r = canvas.getBoundingClientRect(), d = drag; drag = null; if (d && d.m <= 6) ui.tap(e.clientX - r.left, e.clientY - r.top); });
canvas.addEventListener('contextmenu', e => e.preventDefault()); canvas.addEventListener('wheel', e => { e.preventDefault(); scene.zoomBy(Math.sign(e.deltaY) * 0.09); }, { passive: false });
const PAD = { 11: 'cctv', 0: 'confirm', 1: 'cancel', 2: 'book', 3: 'map', 9: 'settings', 12: 'up', 13: 'down', 14: 'left', 15: 'right' }; let was = {}, stick = 0;
function pads(dt) {
  let p = null; try { p = [...(navigator.getGamepads?.() || [])].find(Boolean); } catch { return; } if (!p) { ui.padId = ''; return; } if (ui.padId !== p.id) { ui.padId = p.id; ui.glyphs = null; if (ui.settingsOpen && ui.page === 'pad') document.querySelector('#settings [data-tab=pad]')?.click(); }
  p.buttons.forEach((b, i) => { if (b.pressed && !was[i]) { ui.pad = true; if (PAD[i]) ui.key(PAD[i]); if (i === 4 && !ui.settingsOpen) scene.rotate(Math.PI / 4); if (i === 5 && !ui.settingsOpen) scene.rotate(-Math.PI / 4); } if (b.pressed !== !!was[i]) ui.lit('pad', i, b.pressed); was[i] = b.pressed; });
  const [lx = 0, ly = 0, rx = 0, ry = 0] = p.axes; ui.sticks(p.axes); if (ui.settingsOpen) { stick -= dt; if (stick <= 0 && Math.max(Math.abs(lx), Math.abs(ly)) > 0.55) { stick = 0.2; ui.key(Math.abs(lx) > Math.abs(ly) ? (lx > 0 ? 'right' : 'left') : ly > 0 ? 'down' : 'up'); } return; } if (Math.abs(rx) > 0.2) scene.rotate(-rx * dt * 2.2); if (Math.abs(ry) > 0.2) scene.tiltBy(ry * dt * 1.2); const z = (p.buttons[6]?.value || 0) - (p.buttons[7]?.value || 0); if (Math.abs(z) > 0.1) scene.zoomBy(z * dt * 1.4);
  stick -= dt; if (stick <= 0 && Math.max(Math.abs(lx), Math.abs(ly)) > 0.55) { stick = 0.2; ui.pad = true; ui.key(Math.abs(lx) > Math.abs(ly) ? (lx > 0 ? 'right' : 'left') : ly > 0 ? 'down' : 'up'); }
}
let last = performance.now(), fps = 60, slow = 0, told = 0;
// If it can't keep up, it quietly draws a slightly smaller picture. The setting stays as you left it.
function pace(dt, n) {
  if (set.speed && n - told > 500) { told = n; const e = document.getElementById('speed'); e.hidden = false; e.textContent = `${Math.round(fps)} frames a second \u00b7 ${scene.lens.w} \u00d7 ${scene.lens.h}`; } else if (!set.speed) document.getElementById('speed').hidden = true;
  if (navigator.webdriver || document.hidden || dt > 0.3) return; slow = fps < 47 ? slow + dt : Math.max(0, slow - dt * 2); if (slow < 5) return; slow = 0;
  if (scene.auto > 0.6) { scene.auto *= 0.85; scene.resize(); } else if (!scene.plain) { scene.plain = true; }
}
function loop(n) { requestAnimationFrame(loop); const dt = Math.min(0.1, (n - last) / 1000); last = n; fps += (1 / Math.max(dt, 0.001) - fps) * 0.05; pads(dt); pace(dt, n); if (held.size) { const h = c => held.has(c) ? 1 : 0; scene.pan((h('KeyD') - h('KeyA')) * dt * 28, (h('KeyS') - h('KeyW')) * dt * 28); scene.tiltBy((h('KeyR') - h('KeyF')) * dt * 0.9); scene.zoomBy((h('KeyX') - h('KeyZ')) * dt * 0.9); } scene.frame(); ui.frame(); }
requestAnimationFrame(loop);

// ---------- the night ----------
const NIGHT = [[1, 'Handover', chapter1], [2, 'Last trains', chapter2], [3, 'The old unit calls in', chapter3], [4, 'Lights out', chapter4], [5, 'Erased', chapter5], [6, 'First train', chapter6], [7, 'The gate', async g => { scene.art.more(); await dayTwo(g); await theGate(g); }], [8, 'Good reasons', goodReasons], [9, 'One more than you\u2019ve got', oneMore], [10, 'Signing out', signingOut]], TOTAL = 14, FIRST = [1, 7], nightOf = n => n >= 7 ? 2 : 1, CLOCKS = ['', '22:00', '21:46'], NAMES = ['', 'Night One: Handover', 'Night Two: Visitors'];
async function night(g, from) {
  window.__nt.g = g; if (nightOf(from) === 2) scene.art.more(); const own = nightOf(from); if (FIRST.includes(from)) mem.set('chapters', Object.fromEntries(Object.entries(mem.get('chapters') || {}).filter(([k]) => nightOf(+k) !== own)));
  for (const [n, , play] of NIGHT) {
    if (n < from || g.s.over || nightOf(n) !== own) continue;
    g.lap = performance.now(); const json = g.save(); mem.set('save', { at: n, json }); mem.set('chapters', { ...mem.get('chapters'), [n]: json });
    await play(g); g.s.played = (g.s.played || 0) + performance.now() - g.lap; window.__nt.T[n] = performance.now() - g.lap;
  }
}
// What the next night will need to know about this one.
const remember = (g, id) => { const s = g.s, f = s.flags, two = s.night === 2; mem.set(two ? 'night2' : 'night1', { ...(two ? { before: s.before, gate: s.gate, tired: s.tired, robin: f.robin, eleven: f.eleven, owl: f.owl, piano: f.piano, rabbit: f.rabbit, named: !!f.named, miss: f.miss, wentDown: !!f.wentDown, wrongOne: f.wrongOne || null, gateWho: f.gateWho, gateWhy: f.gateWhy } : { honest: f.honest }), end: id, name: s.name, trust: Object.fromEntries(TEAM.map(k => [k, Math.round(s.units[k].trust)])), lost: f.lost || [], left: f.leftId || null, warned: !!f.warned, dismissed: !!f.dismissed, backed: f.backed || null, secrets: Object.keys(f.secrets || {}), graham: f.graham || null, seven: f.seven || null, toldZ: !!f.toldZ, first: f.first || null, names: f.names || null, priyaHome: !!f.priyaHome, relieved: id === 'relieved', difficulty: g.opts.difficulty, book: s.book.filter(n => !n.struck).map(n => ({ t: n.t, text: n.text })) }); };
ui.onEnd = id => { if (window.__nt.g) remember(window.__nt.g, id); mem.set('save', null); const e = mem.get('ends') || []; if (!e.includes(id)) mem.set('ends', [...e, id]); if (!mem.get('been')) mem.set('been', { seen: 0 }); }; ui.seen = () => (mem.get('ends') || []).length;
ui.total = TOTAL; const title = n => `${nightOf(n) === 2 ? 'Night Two, chapter ' + (n - 6) : 'Chapter ' + n}: ${NIGHT[n - 1][1]}`;
async function start() {
  for (;;) {
    ui.g = null; scene.g = null; scene.rotTo(0, 9); const been = mem.get('been'), sv = mem.get('save'), chs = Object.keys(mem.get('chapters') || {}), ends = mem.get('ends') || []; scene.firstPerson(false); scene.show('room'); scene.focus([14, 7], 30); document.getElementById('order').hidden = true; sound.scene('calm'); ui.night(false);
    const demo = new Game(ui, { seed: 1, name: 'Sam Carter' }); demo.s.line.trains = []; if (been) { demo.s.units.you.active = false; demo.s.relief.on = true; demo.s.relief.room = 'desk'; } scene.sync(demo); if (been) scene.relief.visible = true;
    const n1 = mem.get('night1'); ui.tagline = `${n1 ? 'Two nights so far, of four.' : 'Two nights so far, of four. The first takes about an hour.'} Best in the dark, with headphones.${ends.length ? ` Endings seen: ${ends.length} of ${TOTAL}.` : ''}`;
    const c = await ui.title([...(sv ? [{ id: 'cont', main: 1, name: 'Carry on', text: title(sv.at) }] : []), ...(n1 ? [{ id: 'two', main: !sv, name: NAMES[2], text: n1.left || n1.lost?.length ? 'They\u2019re back. They don\u2019t know you' : 'From 21:46' }] : []), { id: 'new', main: !sv && !n1, name: NAMES[1], text: n1 ? 'Work it again, from 22:00' : 'Start here. From 22:00' }, ...(n1 ? [] : [{ id: 'two', name: NAMES[2], text: 'From 21:46. Better once you\u2019ve finished Night One' }]), ...(chs.length > 1 ? [{ id: 'back', name: 'Go back to a chapter', text: 'Pick up from an earlier one' }] : []), { id: 'settings', name: 'Settings and controls' }, { id: 'credits', name: 'Credits and licences' }, ...(been && !been.seen ? [{ id: 'other', name: 'Carry on', text: 'Night of 14 March 2011, 05:59' }] : [])]);
    if (c === 'credits') { const t = await fetch('licences.txt').then(r => r.text()).catch(() => ''); await ui.end(`<h2>Credits and licences</h2><pre class="lic">${t.replace(/[&<>]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[x]))}</pre>`); continue; }
    if (c === 'other') { mem.set('been', { seen: 1 }); await ui.notYours(); continue; }
    if (c === 'cont' || c === 'back') {
      let n = sv?.at, json = sv?.json; if (c === 'back') { n = +await ui.list('Which chapter?', chs.map(k => ({ id: k, name: title(+k) })), true); if (!n) continue; json = mem.get('chapters')[n]; }
      const g = Game.load(ui, json); g.setDifficulty(set.difficulty); g.opts.scares = set.scares; ui.hinted = {}; await night(g, n); continue;
    }
    if (c === 'two') { const g = new Game(ui, { difficulty: set.difficulty, scares: set.scares, name: n1?.name || mem.get('name') || await ui.name() }); g.s.night = 2; g.s.before = n1; ui.hinted = {}; await night(g, 7); continue; }
    const name = await ui.name(mem.get('name')); mem.set('name', name); const g = new Game(ui, { difficulty: set.difficulty, scares: set.scares, name }); ui.hinted = {}; await night(g, 1);
  }
}
// Installing: only offered where the Claude desktop app can do it.
async function offerInstall() {
  try { const d = await window.claude?.use?.('desktop'); if (!d?.install) return; if (await d.install.state() === 'available') ui.install = () => d.install.request().catch(() => {}); if (ui.titleOn && ui.install) ui.addInstall(); } catch { /* not available here */ }
}
offerInstall();
window.__nt = { scene, ui, sound, set, T: {}, get fps() { return fps; } };
start();
