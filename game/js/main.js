import { Scene } from './view/scene.js'; import { Pace } from './view/pace.js'; import { forcedOvertime, whichOne, oneOfYou } from './content/n5.js';
import { loadFaces } from './view/look.js';
import { Sound } from './view/audio.js';
import { UI } from './view/ui.js';
import { Game } from './core/game.js';
import { record, chain } from './core/record.js';
import { webInstall } from './install.js';
import { chapter1 } from './content/ch1.js';
import { chapter2 } from './content/ch2.js';
import { chapter3 } from './content/ch3.js';
import { chapter4 } from './content/ch4.js';
import { chapter5 } from './content/ch5.js';
import { chapter6 } from './content/ch6.js';
import { dayTwo, dayThree, dayFour } from './content/day.js';
import { earlyTurn } from './content/early.js';
import { theGate } from './content/n2a.js';
import { goodReasons } from './content/n2b.js';
import { oneMore } from './content/n2c.js';
import { signingOut } from './content/n2d.js';
import { weatherWarning, allAtOnce } from './content/n3a.js';
import { theLongOne, pickUp } from './content/n3b.js';
import { lastOfFour, outOfOrder } from './content/n4a.js';
import { theMessage, sixOClock } from './content/n4b.js';

const mem = { get(k) { try { return JSON.parse(localStorage.getItem('nightturn.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('nightturn.' + k, JSON.stringify(v)); } catch { /* no storage here: the game still plays */ } } };
const set = { difficulty: 'normal', text: 100, instant: 0, flow: 0, pencil: 1, captions: 1, scares: true, woozy: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1, flash: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0, quality: 'auto', volume: 70, music: 1, ...mem.get('settings') };
if (set.quality === 'high' && !mem.get('pace')) set.quality = 'auto'; // it used to be High for everybody, whether they'd chosen it or not
const canvas = document.getElementById('c');
let scene; const bar = document.getElementById('bar0');
loadFaces();
try { await document.fonts?.load('600 20px Alegreya').catch(() => {}); scene = await Scene.create(canvas, set, k => { if (bar) bar.style.width = Math.round(k * 100) + '%'; }); } catch (e) { document.getElementById('menu').innerHTML = '<div class="endcard"><h2>The game couldn\u2019t start</h2><p>' + (document.createElement('canvas').getContext('webgl2') ? 'Some of its files didn\u2019t arrive. Check your internet connection, then reload the page.' : 'It needs 3D graphics (WebGL). Try Chrome or Edge, with hardware acceleration switched on in its settings, then reload.') + '</p></div>'; throw e; }
const sound = new Sound(set), ui = new UI(scene, sound, set); ui.store = () => mem.set('settings', set);

// ---------- input ----------
const KEYS = { Space: 'confirm', Enter: 'confirm', NumpadEnter: 'confirm', Escape: 'cancel', Backspace: 'cancel', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyN: 'book', KeyC: 'cctv', Tab: 'map', KeyM: 'move', KeyH: 'now' };
const held = new Set();
// Moving the mouse over something chooses it, so there's only ever one thing lit up.
addEventListener('pointermove', e => { ui.awake(); if (e.pointerType !== 'mouse' || !(e.movementX || e.movementY) || ui.tiles) return; const b = e.target.closest?.('#panel button, #choose button, #menu button, #day button'); if (b && !b.disabled && document.activeElement !== b) b.focus({ preventScroll: true }); }); addEventListener('pointerdown', () => ui.awake());
addEventListener('keydown', e => {
  ui.awake(); ui.lit('key', e.code === 'NumpadEnter' ? 'Enter' : e.code, 1);
  const typing = e.target.matches?.('input'); sound.start();
  if (typing && e.code === 'Space' && e.target.id === 'note' && ui.bookMode === 'note' && !e.target.value.trim()) { e.preventDefault(); if (!e.repeat) ui.advance(); return; } // nothing written yet, so Space still means "next"
  if (typing) { if (e.code === 'Escape') { e.preventDefault(); ui.key('cancel'); } else if ((e.code === 'ArrowUp' || e.code === 'ArrowDown') && (e.target.id === 'note' || ui.settingsOpen)) { e.preventDefault(); ui.key(KEYS[e.code]); } return; }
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
const PAD = { 8: 'now', 11: 'cctv', 0: 'confirm', 1: 'cancel', 2: 'book', 3: 'map', 9: 'settings', 12: 'up', 13: 'down', 14: 'left', 15: 'right' }; let was = {}, stick = 0;
function pads(dt) {
  let p = null; try { p = [...(navigator.getGamepads?.() || [])].find(Boolean); } catch { return; } if (!p) { ui.padId = ''; return; } if (ui.padId !== p.id) { ui.padId = p.id; ui.glyphs = null; if (ui.settingsOpen && ui.page === 'pad') document.querySelector('#settings [data-tab=pad]')?.click(); }
  p.buttons.forEach((b, i) => { if (b.pressed && !was[i]) { ui.pad = true; if (PAD[i]) ui.key(PAD[i]); if (i === 4 && !ui.settingsOpen) scene.rotate(Math.PI / 4); if (i === 5 && !ui.settingsOpen) scene.rotate(-Math.PI / 4); } if (b.pressed !== !!was[i]) ui.lit('pad', i, b.pressed); was[i] = b.pressed; });
  const [lx = 0, ly = 0, rx = 0, ry = 0] = p.axes; ui.sticks(p.axes); if (ui.settingsOpen) { stick -= dt; if (stick <= 0 && Math.max(Math.abs(lx), Math.abs(ly)) > 0.55) { stick = 0.2; ui.key(Math.abs(lx) > Math.abs(ly) ? (lx > 0 ? 'right' : 'left') : ly > 0 ? 'down' : 'up'); } return; } if (Math.abs(rx) > 0.2) scene.rotate(-rx * dt * 2.2); if (Math.abs(ry) > 0.2) scene.tiltBy(ry * dt * 1.2); const z = (p.buttons[6]?.value || 0) - (p.buttons[7]?.value || 0); if (Math.abs(z) > 0.1) scene.zoomBy(z * dt * 1.4);
  stick -= dt; if (stick <= 0 && Math.max(Math.abs(lx), Math.abs(ly)) > 0.55) { stick = 0.2; ui.pad = true; ui.key(Math.abs(lx) > Math.abs(ly) ? (lx > 0 ? 'right' : 'left') : ly > 0 ? 'down' : 'up'); }
}
let last = performance.now(), told = 0; const pacer = new Pace(scene, mem), fit = () => { if (!navigator.webdriver && pacer.on) { pacer.done = false; pacer.use(); } }; scene.onAuto = fit; fit();
function pace(dt, n) {
  if (set.speed && n - told > 500) { told = n; const e = document.getElementById('speed'); e.hidden = false; e.textContent = `${Math.round(pacer.fps)} frames a second \u00b7 ${scene.lens.w} \u00d7 ${scene.lens.h}`; } else if (!set.speed) document.getElementById('speed').hidden = true;
  if (!navigator.webdriver && !document.hidden) pacer.tick(dt);
}
function loop(n) { requestAnimationFrame(loop); const real = (n - last) / 1000, dt = Math.min(0.1, real); last = n; pads(dt); pace(real, n); if (held.size) { const h = c => held.has(c) ? 1 : 0; scene.pan((h('KeyD') - h('KeyA')) * dt * 28, (h('KeyS') - h('KeyW')) * dt * 28); scene.tiltBy((h('KeyR') - h('KeyF')) * dt * 0.9); scene.zoomBy((h('KeyX') - h('KeyZ')) * dt * 0.9); } scene.frame(); ui.frame(); }
requestAnimationFrame(loop);

// ---------- the night ----------
const NIGHT = [[1, 'Handover', chapter1], [2, 'Last trains', chapter2], [3, 'The old unit calls in', chapter3], [4, 'Lights out', chapter4], [5, 'Erased', chapter5], [6, 'First train', chapter6], [7, 'The gate', async g => { scene.art.more(); await dayTwo(g); await theGate(g); }], [8, 'Good reasons', goodReasons], [9, 'One more than you\u2019ve got', oneMore], [10, 'Signing out', signingOut],
  [11, 'Weather warning', async g => { await dayThree(g); await weatherWarning(g); }], [12, 'All at once', allAtOnce], [13, 'The long one', theLongOne], [14, 'Pick up the pieces', pickUp],
  [15, 'Last of four', async g => { scene.art.more(); await dayFour(g); await lastOfFour(g); }], [16, 'Out of order', outOfOrder], [17, 'The message', theMessage], [18, 'Six o\u2019clock', sixOClock], [19, 'Forced overtime', forcedOvertime], [20, 'Which one\u2019s Control?', whichOne], [21, 'One of you', oneOfYou]];
const TOTAL = 27, FIRST = [0, 1, 7, 11, 15, 19], nightOf = n => n >= 19 ? 5 : n >= 15 ? 4 : n >= 11 ? 3 : n >= 7 ? 2 : 1, WORD = ['', 'One', 'Two', 'Three', 'Four', 'Five'], NAMES = ['', 'Night One: Handover', 'Night Two: Visitors', 'Night Three: Disruption', 'Night Four: Last of Four', 'Night Five: Forced Overtime'];
async function night(g, from) {
  window.__nt.g = g; if (nightOf(from) % 2 === 0 || nightOf(from) === 5) scene.art.more(); const own = nightOf(from); if (FIRST.includes(from)) mem.set('chapters', Object.fromEntries(Object.entries(mem.get('chapters') || {}).filter(([k]) => nightOf(+k) !== own)));
  for (const [n, , play] of NIGHT) {
    if (n < from || g.s.over || nightOf(n) !== own) continue;
    g.lap = performance.now(); const json = g.save(); mem.set('save', { at: n, json }); mem.set('chapters', { ...mem.get('chapters'), [n]: json });
    await play(g); g.s.played = (g.s.played || 0) + performance.now() - g.lap; window.__nt.T[n] = performance.now() - g.lap;
  }
}
const remember = (g, id) => mem.set('night' + (g.s.night || 1), record(g, id));
ui.onEnd = id => { if (window.__nt.g?.s.night === 5) { const w = mem.get('fifth') || { ends: [] }; mem.set('save', null); mem.set('fifth', { ends: [...new Set([...w.ends, id])], name: id === 'came' ? window.__nt.g.s.name : w.name || null }); return; } if (window.__nt.g) remember(window.__nt.g, id); mem.set('save', null); const e = mem.get('ends') || []; if (!e.includes(id)) mem.set('ends', [...e, id]); if (!mem.get('been')) mem.set('been', { seen: 0 }); }; ui.seen = () => (mem.get('ends') || []).length;
ui.total = TOTAL; const title = n => `Night ${WORD[nightOf(n)]}, chapter ${n - FIRST[nightOf(n)] + 1}: ${NIGHT[n - 1][1]}`;
// Plays until it ends, or until you leave from Settings. Leaving gives null.
async function sitting(g, played) { const r = await Promise.race([played.then(x => x ?? true), new Promise(res => { ui.goHome = () => res(null); })]); ui.goHome = null; if (!r) { g.dead = true; ui.clearAll(); window.__nt.g = null; } return r; }
// Nobody's log goes anywhere until they've been told about it. New people see it on the rota, and anybody who's already signed on sees the rota again.
const asked = () => !ui.canSend() || set.send != null;
// The early turn before the nights. It's never saved: you either work it or you don't, and Maureen notices.
async function day() {
  const name = asked() && mem.get('name') || await ui.name(mem.get('name') || '', true); if (!name) return; mem.set('name', name); const g = new Game(ui.session(), { difficulty: 'easy', scares: false, name }); window.__nt.g = g; ui.hinted = { notes: 1, turn: 1, trust: 1, light: 1 };
  const r = await sitting(g, earlyTurn(g)); ui.clearAll(); window.__nt.g = null; const was = mem.get('early');
  if (!r) { if (!was) mem.set('early', { left: true }); return; } mem.set('early', { done: true, ...r, peg: r.peg || !!was?.peg }); // working it again never undoes anything
  await ui.end(`<div class="fin"><time>14:00</time><h2>Four days off</h2><p>You know how it works now. The nights are different.</p></div><div class="log"><h3>Worth remembering</h3><ol><li>Once somebody\u2019s stopped talking, you can\u2019t hear it again.</li><li>If it matters, write it down. Thirty lines a night.</li><li>Nothing happens while you\u2019re choosing. Then you carry on, and it does.</li><li>Calm people down before you need them.</li><li>Look at the camera and The Line now and then.</li></ol></div>`);
}
// A list that's part of the menu: no clock or desk buttons, and always a way back. `safe` starts you on Back.
async function menuList(q, l, safe) { ui.titleOn = true; document.body.classList.add('title'); const r = ui.list(q, l, 'Back'); if (safe) document.querySelector('#choose .quiet').focus(); const v = await r; ui.titleOn = false; document.body.classList.remove('title'); return v; }
// The rota you sign on with. content/n5.js says what else it does.
const over5 = () => [1, 2, 3, 4].every(n => mem.get('night' + n)) ? mem.get('fifth')?.name || 'open' : null;
async function sign(def) {
  const r = await ui.name(def, false, { line: over5() }); if (!r?.line) return r; mem.set('name', r.line); const past = [null, ...[1, 2, 3, 4].map(n => mem.get('night' + n))], g = new Game(ui.session(), { difficulty: set.difficulty, scares: set.scares, name: r.line });
  mem.set('fifth', { ends: [], name: null, ...mem.get('fifth') }); g.s.night = 5; g.s.before = chain(past, 4); g.s.early = mem.get('early') || { done: false }; ui.hinted = {}; await sitting(g, night(g, 19)); return null;
}
async function start() {
  for (;;) {
    ui.g = null; scene.g = null; scene.rotTo(0, 9); const been = mem.get('been'), sv = mem.get('save'), chs = Object.keys(mem.get('chapters') || {}), ends = mem.get('ends') || []; scene.firstPerson(false); scene.show('room'); scene.focus([14, 7], 30); scene.tyaw = Math.PI * 0.2; scene.ttilt = 0.74; document.getElementById('order').hidden = true; sound.scene('title'); ui.night(false);
    const demo = new Game(ui, { seed: 1, name: 'Sam Carter' }); demo.s.line.trains = []; if (been) { demo.s.units.you.active = false; demo.s.relief.on = true; demo.s.relief.room = 'desk'; } if (over5() === 'open') { demo.s.relief.on = false; Object.assign(demo.s.units.you, { active: true, noShadow: true }); for (const k of ['graham', 'priya', 'callum']) demo.s.units[k].active = false; demo.s.power = 'half'; demo.s.emOut = { stairs: true, corridor: true, kitchen: true, equip: true }; } else if (over5()) demo.s.relief.on = false; scene.sync(demo); if (been) scene.relief.visible = !over5();
    const past = [null, ...[1, 2, 3, 4].map(n => mem.get('night' + n))], n1 = past[1], done = [1, 2, 3, 4].filter(n => past[n]).length, next = [1, 2, 3, 4].find(n => !past[n]) || 0;
    ui.tagline = 'You can\u2019t leave until you\u2019re relieved.';
    const FROM = ['', '22:00', '21:46', '21:52', '21:46'], sub = n => n === 1 ? (n1 ? 'Work it again, from 22:00' : 'From 22:00. It takes about an hour') : (past[n - 1]?.left || past[n - 1]?.lost?.length) ? 'They\u2019re back. They don\u2019t know you' : `From ${FROM[n]}`;
    const early = mem.get('early'), first = !early && !done && !sv, EARLY = { id: 'early', name: 'Your last early turn', text: early?.done ? 'Work it again. It shows you how the game works' : 'How the game works. About ten minutes' };
    let c = await ui.title([...(first ? [{ ...EARLY, main: 1 }] : []), ...(sv ? [{ id: 'cont', main: 1, name: 'Carry on', text: title(sv.at) }] : []), ...(next ? [{ id: 'n' + next, main: !sv && !first, name: NAMES[next], text: sub(next) }] : []), ...(first ? [] : [EARLY]), { id: 'nights', name: 'Choose a night', text: ends.length ? `Endings seen: ${ends.length} of ${TOTAL}${mem.get('fifth')?.ends.length ? `, and ${mem.get('fifth').ends.length > 1 ? 'two that aren\u2019t' : 'one that isn\u2019t'} on the list` : ''}` : 'They\u2019re better in order' }, ...(chs.length > 1 ? [{ id: 'back', name: 'Go back to a chapter', text: 'Pick up from an earlier one' }] : []), { id: 'settings', name: 'Settings and controls' }, ...(been && !been.seen ? [{ id: 'other', name: 'Carry on', text: 'Night of 14 March 2011, 05:59' }] : [])]);
    if (c === 'nights') { c = await menuList('Which night?', [EARLY, ...[1, 2, 3, 4].map(n => ({ id: 'n' + n, name: NAMES[n], text: past[n] ? 'You\u2019ve worked this one' : n > 1 && !past[n - 1] ? `Better once you\u2019ve worked Night ${WORD[n - 1]}` : `From ${FROM[n]}` })), ...(mem.get('fifth') && past[4] ? [{ id: 'n5', name: NAMES[5], text: mem.get('fifth').name ? 'You\u2019ve worked this one' : 'Night five of four' }] : [])]); if (!c) continue; }
    if (c === 'early') { await day(); continue; }
    if (c === 'other') { mem.set('been', { seen: 1 }); await ui.notYours(); continue; }
    if (c === 'cont' || c === 'back') {
      let n = sv?.at, json = sv?.json; if (c === 'back') { n = +await menuList('Which chapter?', chs.map(k => ({ id: k, name: title(+k) }))); if (!n) continue; json = mem.get('chapters')[n]; }
      if (!asked()) { const a = await menuList('Tell the person who made this how you get on? That\u2019s your name on the rota, your scores, how long you play, what you pick, and how well it runs. You can change your mind in Settings.', [{ id: 'yes', name: 'Yes, that\u2019s fine' }, { id: 'no', name: 'No thanks', text: 'Nothing gets sent' }]); if (!a) continue; ui.tellThem(a === 'yes'); }
      const g = Game.load(ui.session(), json); g.setDifficulty(set.difficulty); g.opts.scares = set.scares; ui.hinted = {}; window.__nt.g = ui.g = g; await sitting(g, ui.recap(g, title(n)).then(() => night(g, n))); continue;
    }
    const n = +String(c).slice(1), last = past[n - 1]; if (!n) continue;
    if (sv && await menuList(`You\u2019re part way through ${title(sv.at)}. If you start a night now, you\u2019ll lose your place.`, [{ id: 'go', name: `Start Night ${WORD[n]}`, text: 'From the beginning' }], true) !== 'go') continue; // one wrong click shouldn't cost anybody half a night
    const was = last?.name || n1?.name || mem.get('name'), name = n > 1 ? asked() && was || await sign(was) : await sign(mem.get('name')); if (!name) continue; mem.set('name', name); const g = new Game(ui.session(), { difficulty: set.difficulty, scares: set.scares, name });
    if (n > 1) { g.s.night = n; g.s.before = chain(past, n - 1); } g.s.early = mem.get('early') || { done: false }; ui.hinted = {}; await sitting(g, night(g, FIRST[n]));
  }
}
// Installing: only offered where the Claude desktop app can do it.
async function offerInstall() {
  try { const d = await window.claude?.use?.('desktop'); if (!d?.install) return; if (await d.install.state() === 'available') ui.install = () => d.install.request().catch(() => {}); if (ui.titleOn && ui.install) ui.addInstall(); } catch { /* not available here */ }
}
offerInstall(); webInstall(ui);
window.__nt = { scene, ui, sound, set, T: {}, get fps() { return pacer.fps; }, pacer };
start();
