// THE PLAY LOG. What happened, and how long you took over it, so whoever's making the game can see where people get stuck.
// It's kept in this browser. Settings, "Play log", saves it as a file, if you want to give it to somebody.
// The short version (digest.js) goes to the owner's playtest board, unless you've said no. Nothing ever goes before you've been told: set.send isn't there until then.
import { clock } from '../core/game.js';
import { score } from '../content/score.js';
import { digest } from './digest.js';
// Where it goes. Blank means that it doesn't go anywhere, and nobody gets asked. Robots don't send anything, and nor does a copy that isn't on the real site.
export const INBOX = 'https://night-turn.declanfinch777.workers.dev/';
const inbox = () => globalThis.__inbox || (INBOX && /\.github\.io$/.test(location.hostname) && !navigator.webdriver ? INBOX : ''), rnd = () => [...crypto.getRandomValues(new Uint8Array(24))].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const KEY = 'nightturn.log', MAX = 1.6e6, now = () => performance.now(), r1 = n => Math.round(n * 10) / 10, $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
const PARTS = { 19: 'one', 20: 'two', 21: 'three' }, quiet5 = (k, a) => ['err', 'fps', 'away', 'back', 'pause', 'goend', 'shut', 'saved', 'left', 'settings', 'think', 'bookopen', 'bookshut'].includes(k) ? a : k === 'part' ? [a[0], a[1], `Forced overtime, part ${PARTS[a[3]] || ''}`, a[3]] : k === 'say' ? ['', a[1], '', 0] : k === 'ask' ? [a[0], a[1], 'n5', a[3]] : k === 'ans' ? ['n5', '', a[2], '', ''] : k === 'do' ? [a[0], a[1] === 'end' ? 'end' : 'job', a[2]] : k === 'go' ? a.slice(0, 5) : k === 'note' ? ['', a[1]] : k === 'boss' ? ['five', a[1], ''] : k === 'end' ? [a[0], a[1], a[2] === 'came' ? 'won' : 'lost', { ...a[3], title: a[2] === 'came' ? 'Beat it' : 'Didn\u2019t beat it' }] : null;
export class PlayLog {
  constructor(ui) {
    this.ui = ui; this.t0 = now(); this.data = load() || { v: 1, sits: [] }; this.sit = null; this.last = 0; this.dirty = false; this.busy = 0;
    setInterval(() => this.keep(), 8000); addEventListener('pagehide', () => { this.add('shut'); this.keep(); this.last_(); }); document.addEventListener('visibilitychange', () => { this.add(document.hidden ? 'away' : 'back'); if (document.hidden && now() - (this.hid ?? -1e9) > 20000) { this.hid = now(); this.last_(); } }); // a phone often never says that the page has shut, so looking away counts as well
    addEventListener('error', e => this.add('err', String(e.message).slice(0, 160), String(e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => this.add('err', String(e.reason?.message || e.reason).slice(0, 160)));
    for (const k of ['keydown', 'pointerdown']) addEventListener(k, () => this.touch(), { capture: true, passive: true });
  }
  get on() { return this.ui.set.log !== 0; }
  // One sitting: from the page opening to the page shutting. What machine it's on is only here because of the frame rate.
  start() {
    const c = this.ui.sc.r, gl = c?.getContext?.(), x = gl?.getExtension('WEBGL_debug_renderer_info'); this.sit = { at: new Date().toISOString().slice(0, 16), card: x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)).slice(0, 90) : '?', screen: `${innerWidth}x${innerHeight}@${devicePixelRatio}`, on: navigator.userAgent.replace(/^.*?\) /, '').slice(0, 80), set: { ...this.ui.set }, ev: [] }; this.data.sits.push(this.sit);
  }
  // Night Five's written down like any other, but without a word of what's in it: how long, how it ended and what it scored. Whoever reads the log might not have found it yet.
  add(k, ...a) { if (!this.on) return; if (this.ui.g?.s.night === 5) { a = quiet5(k, a); if (!a) return; } if (!this.sit) this.start(); this.sit.ev.push([r1((now() - this.t0) / 1000), k, ...a]); this.data.due = (this.data.due || 0) + 1; this.dirty = true; }
  touch() { const n = now(), gap = n - (this.lastTouch || n); this.lastTouch = n; if (gap > 20000 && !document.hidden && this.ui.g && !this.ui.titleOn) this.add('pause', Math.round(gap / 1000), document.body.dataset.mode || ''); }
  keep() {
    this.send(); if (!this.dirty) return; this.dirty = false; let t = JSON.stringify(this.data); while (t.length > MAX && this.data.sits.length > 1) { this.data.sits.shift(); t = JSON.stringify(this.data); } // the oldest sitting goes first
    try { localStorage.setItem(KEY, t); } catch { /* no room: the game matters more */ }
  }
  // The short version, without your notebook in it. Every couple of minutes, at the end of a night, and when you shut the page. If it can't get through, it tries again next time.
  get id() { if (!(this.data.id?.length >= 20)) { this.data.id = rnd(); this.dirty = true; } return this.data.id; }
  post(b) { return fetch(inbox(), { method: 'POST', body: JSON.stringify(b), keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).then(r => r.ok, () => false); }
  async send(sharp) {
    if (!inbox() || this.sending) return; const S = this.ui.set.send;
    if (S === 0 && this.data.gone?.length) { this.sending = true; const l = this.data.gone; if (await this.post({ gone: l })) { this.data.gone = this.data.gone.filter(x => !l.includes(x)); this.dirty = true; } this.sending = false; return; }
    if (S !== 1 || !this.on || !this.data.due || !sharp && now() - (this.sentAt ?? -1e9) < 120000) return; const due = this.data.due, id = this.id, d = digest({ ...this.data, who: this.who }); if (!d.early && !Object.keys(d.nights).length) return; // they've only looked at the menu
    this.sending = true; this.sentAt = now(); d.book = []; if (await this.post({ d })) { this.data.sent = [...new Set([...(this.data.sent || []), id])]; if (this.data.due === due) this.data.due = 0; this.dirty = true; } this.sending = false;
  }
  // The page is shutting, so there's no waiting for an answer. It counts as not sent, and goes again next time.
  last_() { if (!inbox() || this.ui.set.send !== 1 || !this.on || !this.data.due) return; const id = this.id, d = digest({ ...this.data, who: this.who }); if (!d.early && !Object.keys(d.nights).length) return; d.book = []; if (navigator.sendBeacon?.(inbox(), JSON.stringify({ d })) && !this.data.sent?.includes(id)) { this.data.sent = [...(this.data.sent || []), id]; this.dirty = true; this.keep(); } }
  // Changing your mind takes back what's already gone.
  tell(yes) { this.data.gone = yes ? [] : [...(this.data.sent || [])]; if (!yes) { this.data.sent = []; this.data.due = 1; } this.dirty = true; this.sentAt = null; this.send(true); }
  wipe() { const { sent, gone } = this.data; this.data = { v: 1, sits: [], ...(sent ? { sent } : {}), ...(gone ? { gone } : {}) }; this.sit = null; this.dirty = true; this.keep(); }
  // Frame rate, once every half a minute: the average, and the slowest one in a hundred.
  frame() {
    const n = now(), d = n - (this.f || n); this.f = n; if (document.hidden || d > 1000 || d <= 0) return; const F = this.fs ||= { l: [], t: n }; F.l.push(d); if (n - F.t < 30000) return;
    const l = F.l.sort((a, b) => a - b); this.fs = null; if (!this.ui.g || l.length < 20) return; this.add('fps', Math.round(1000 * l.length / l.reduce((a, b) => a + b, 0)), Math.round(1000 / l[Math.floor(l.length * 0.99)]), this.ui.sc.map, this.ui.set.quality);
  }
  get who() { return this.data.who ?? this.ui.g?.s.name ?? (() => { try { return JSON.parse(localStorage.getItem('nightturn.name')) || ''; } catch { return ''; } })(); }
  save() {
    this.add('saved'); this.data.who = this.who; this.id; this.dirty = true; this.keep(); const b = new Blob([JSON.stringify(this.data)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `night-turn-play-log${this.who ? '-' + this.who.replace(/[^\p{L}\d]+/gu, '-').slice(0, 24) : ''}-${new Date().toISOString().slice(0, 10)}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  size() { const n = this.data.sits.reduce((n, s) => n + s.ev.length, 0); return { sits: this.data.sits.length, n, mins: Math.round(this.data.sits.reduce((m, s) => m + (s.ev.at(-1)?.[0] || 0) - (s.ev[0]?.[0] || 0), 0) / 60) }; }
}
const at = g => g ? [`${g.s.night || 1}.${g.s.part || g.s.chapter}`, clock(g.s.t)] : ['-', '-'];
// Everything it listens to goes through here, so nothing else in the game has to know that it's being written down.
export function listen(UI) {
  const P = UI.prototype, wrap = (k, f) => { const was = P[k]; if (was) P[k] = function (...a) { return f.call(this, was.bind(this), ...a); }; }, L = ui => ui.plog ||= new PlayLog(ui);
  wrap('say', async function (go, o, g) { const t = now(), r = await go(o, g); if (!o.ms && !o.auto) L(this).add('say', o.who || '', Math.round((now() - t) / 100) / 10, o.text.replace(/\[\[|\]\]/g, '').slice(0, 46), o.facts?.length ? 1 : 0); return r; });
  wrap('choose', async function (go, o, g) { L(this).add('ask', ...at(g), o.id, o.options.length); const r = await go(o, g); L(this).add('ans', o.id, r.id, r1(r.ms / 1000), (o.prompt || '').slice(0, 90), (o.options.find(x => x.id === r.id)?.text || '').slice(0, 70)); return r; });
  wrap('crew', async function (go, l, g) {
    const p = L(this), f = this._lgo !== g.goNo || this._lg !== g; if (f) { this._lgo = g.goNo; this._lg = g; p.goT = now(); p.add('go', ...at(g), Math.round(g.s.conf), Math.round(g.s.energy ?? -1), l.filter(x => x.ok).map(x => x.id[0]).join(''), Object.values(g.s.units).filter(u => u.id !== 'you' && u.active).map(u => [u.id[0], Math.round(u.trust), Math.round(u.fear)]), g.s.relief.on ? g.s.relief.room : '', g.boss?.id || ''); }
    const t = now(), r = await go(l, g); p.add('do', r.unit || '', r.type === 'act' ? r.id : r.type, r1((now() - t) / 1000)); if (r.type === 'end') p.add('goend', r1((now() - p.goT) / 1000), l.filter(x => x.ok && x.canAct && x.abilities.some(a => !a.why)).map(x => x.id[0]).join('')); return r;
  });
  wrap('card', function (go, c, g) { L(this).add('part', ...at(g), c.title || '', c.n ?? -1); return go(c, g); });
  wrap('ending', function (go, o, g) { L(this).add('end', ...at(g), o.id, { conf: Math.round(g.s.conf), notes: g.s.book.length, useful: g.useful?.(), diff: g.opts.difficulty, score: score(g, o.id), title: o.title, ...g.stats }); L(this).add('book', g.s.book.map(n => [clock(n.t), n.text, n.ink ? 1 : 0, n.struck ? 1 : 0])); L(this).keep(); L(this).send(true); return go(o, g); });
  wrap('hint', function (go, id, g) { const was = this.hinted?.[id], r = go(id, g); if (!was && this.hinted?.[id]) L(this).add('hint', id); return r; });
  wrap('openBook', function (go, m, t) { L(this).add('bookopen', m); this._bt = now(); return go(m, t); }); wrap('closeBook', function (go) { if (this.bookOpen) L(this).add('bookshut', r1((now() - (this._bt || now())) / 1000)); return go(); });
  wrap('submitNote', function (go) { const n = this.g?.s.book.length, r = go(), b = this.g?.s.book; if (b && b.length > n) L(this).add('note', b.at(-1).text, b.at(-1).ink ? 1 : 0); return r; });
  wrap('toggleMap', function (go) { const r = go(); L(this).add('look', this.sc.map); return r; }); wrap('cctv', function (go) { const r = go(); L(this).add('look', this.sc.pip ? 'cctv' : 'cctv off'); return r; });
  wrap('settings', function (go, t) { L(this).add('settings'); return go(t); }); wrap('relief', function (go, k, x, g) { L(this).add('relief', k, typeof x === 'string' ? x : ''); return go(k, x, g); });
  wrap('clearAll', function (go) { if (this.g) L(this).add('left', ...at(this.g)); return go(); }); wrap('boss', function (go, v, g) { if (v) L(this).add('boss', v.id, v.round ?? 0, v.score ?? ''); return go(v, g); });
  wrap('frame', function (go) { L(this).frame(); return go(); }); wrap('falsePause', function (go) { L(this).add('falsepause'); return go(); });
}
export const LogUI = {
  canSend() { return !!inbox(); },
  tellThem(yes) { this.set.send = yes ? 1 : 0; this.store?.(); (this.plog ||= new PlayLog(this)).tell(yes); },
  logPage() {
    const n = (this.plog ||= new PlayLog(this)).size(); const go = this.canSend(); return `<p>The game writes down how long you take over things, what you choose, and how fast it runs. ${go ? 'If you\u2019ve said yes, <b>it sends the short version to the person who made it</b>: your name, your scores, how long you play, what you pick, how well it runs, and anything you write on this page. It never sends your notebook.' : '<b>It stays on this computer.</b> Nobody sees it unless you save the file and give it to them.'}</p><p>${go ? 'The file has everything in it, your notebook included' : 'It includes your notes and what you picked'}, so it gives the story away.</p>${go ? this.row('send') : ''}${this.row('log')}
      <div class="row"><span>${n.n ? `${n.mins < 1 ? 'Less than a minute' : n.mins === 1 ? 'One minute' : n.mins + ' minutes'} so far, over ${n.sits === 1 ? 'one sitting' : n.sits + ' sittings'}` : 'Nothing written down yet'}</span><div class="sw"><button id="logsave"${n.n ? '' : ' disabled'}>Save play log</button></div></div>
      <div class="row lognote"><span>Name on the file</span><input id="logwho" maxlength="24" aria-label="Name on the file" placeholder="A nickname will do" value="${esc(this.plog.who).replace(/"/g, '&quot;')}"></div>
      <h3>Something wrong? Or good?</h3><div class="row lognote"><input id="lognote" maxlength="300" aria-label="Write something about this bit" placeholder="Say what you think of this bit"><div class="sw"><button id="logadd">Add it</button></div></div><div class="row"><span>Start again with an empty one</span><div class="sw"><button id="logwipe">Clear it</button></div></div>`;
  },
  logKeys(z) {
    const say = t => { $('setsay').textContent = t; }, q = i => z.querySelector('#' + i); q('logwho').oninput = e => { this.plog.data.who = e.target.value.trim(); this.plog.dirty = true; }; q('logsave').onclick = () => { this.plog.save(); say('Saved. Look in your downloads folder for a file called night-turn-play-log.'); };
    const add = () => { const i = q('lognote'), t = i.value.trim(); if (!t) return i.focus(); this.plog.add('think', ...at(this.g), t); this.plog.keep(); this.plog.send(true); i.value = ''; say('Added. It says where you were when you wrote it.'); }; q('logadd').onclick = add; q('lognote').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); add(); } };
    q('logwipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Yes, clear it'; return; } this.plog.wipe(); this.setPage('log'); say('Cleared.'); };
  },
};
