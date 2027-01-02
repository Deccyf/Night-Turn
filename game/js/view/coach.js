// The early turn's teacher: one box, top right, that says one thing at a time and waits until you've done it.
const $ = id => document.getElementById(id), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const CoachUI = {
  keys() { const p = this.pad, t = !p && matchMedia('(pointer: coarse)').matches; return p ? { who: 'Push the stick left or right to see what somebody can do.', ok: 'A', nav: 'The stick or the arrows work as well.', book: 'press X', shut: 'press B', turn: 'press LB and RB', map: 'Press Y', cctv: 'Click the right stick in' } : t ? { who: 'Tap a face to see what somebody can do.', ok: 'the bubble', nav: '', book: 'tap the Notebook button', shut: 'tap Close', turn: 'drag with your finger', map: 'Tap The Line button', cctv: 'Tap the CCTV button' } : { ok: 'Space', nav: 'The arrow keys work as well.', book: 'press N, or click the Notebook button', shut: 'press Esc, or click Close', turn: 'drag with the mouse, or press Q and E', map: 'Press Tab', cctv: 'Press C' }; },
  async coach(text, ok, g) {
    let c = $('coach'); if (!text) { if (c) c.hidden = true; return; }
    if (!c) { c = document.createElement('aside'); c.id = 'coach'; c.setAttribute('aria-live', 'polite'); c.innerHTML = '<div></div><button type="button">Go home early</button>'; $('hint').after(c); c.querySelector('button').onclick = () => this.goHome?.(); }
    const d = c.firstChild; if (d.dataset.t !== text) { d.dataset.t = text; d.innerHTML = text; c.classList.remove('new'); void c.offsetWidth; c.classList.add('new'); } c.hidden = false; this.turned0 = this.sc.tyaw;
    if (!ok) return; const run = this.run; this.teach = true; while (!ok()) { await new Promise(r => setTimeout(r, 120)); if (this.run !== run) return new Promise(() => { }); } this.teach = false; c.classList.add('ok'); this.snd.tone(660, 0.18, 0.05, 'sine'); this.snd.tone(880, 0.3, 0.05, 'sine', 0.12); await new Promise(r => setTimeout(r, 750)); c.classList.remove('ok'); c.hidden = true;
  },
  bookUp() { return !!this.bookOpen; },
  // Learning to write something down. It says what to do next, ticks it off when you've done it, and says what's missing if you only got half.
  noteLesson(g, id, words, done) {
    const run = this.run, keys = g.factKeys(id).keys, got = (t, i) => keys[i].some(k => g.hasKey(t, k)), q = w => `\u201c${w}\u201d`, glow = e => { for (const x of document.querySelectorAll('.teachme')) if (x !== e) x.classList.remove('teachme'); e?.classList.add('teachme'); };
    const draw = () => {
      if (this.run !== run || done()) { clearInterval(tick); glow(null); return; }
      const K = this.keys(), open = !!this.bookOpen, v = $('note').value, book = g.s.book.filter(n => !n.struck).map(n => n.text), had = i => book.some(t => got(t, i)), all = open && words.every((w, i) => had(i) || got(v, i)), short = words.filter((w, i) => !had(i)), have = words.filter((w, i) => had(i));
      const steps = [[open, `Open your notebook: ${K.book}.`], ...words.map((w, i) => [had(i) || open && got(v, i), `Click <em>${w}</em>.`]), [false, 'Click <em>Write it down</em>.']], next = steps.findIndex(x => !x[0]);
      this.coach(`<b>Write it down</b>${have.length ? `That\u2019s ${have.map(q).join(' and ')} written down. Now write ${short.map(q).join(' and ')} as well.` : book.length ? `You wrote ${q(esc(book.at(-1)))}. She needs you to write ${words.map(q).join(' and ')}.` : 'Ellen wants this passed on. Maureen will ask you about it at two o\u2019clock. Ellen\u2019s waiting while you do it, but on nights, nobody waits.'}<ol>${steps.map((x, i) => `<li class="${x[0] ? 'done' : i === next ? 'next' : ''}">${x[1]}</li>`).join('')}</ol>`);
      glow(!open ? $('bookbtn') : all ? $('notego') : [...document.querySelectorAll('#chips button')].find(b => words.some((w, i) => !had(i) && !got(v, i) && b.textContent === w)));
    }, tick = setInterval(draw, 150); draw();
  },
  nudge() { const c = $('coach'); if (!c || c.hidden) return; c.classList.remove('nudge'); void c.offsetWidth; c.classList.add('nudge'); this.snd.tone(330, 0.12, 0.04, 'sine'); },
  turned() { return Math.abs(this.sc.tyaw - this.turned0) > 0.5; }, where() { return this.sc.map; }, camera() { return !!this.sc.pip; },
  // Leaving part way: put everything on the screen away. Whatever was waiting for an answer never gets one.
  clearAll() {
    this.nowShut?.();
    this.hideLine(0); this._hq = []; this._go = null; this.snd.bossBeat?.(null); clearTimeout(this._h);
    this.run++; for (const k of ['bubble', 'choose', 'panel', 'hint', 'book', 'coach', 'order', 'card', 'mail', 'todo', 'team', 'pick', 'pausecard', 'elsewhere', 'boss', 'bname']) { const e = $(k); if (e) e.hidden = true; } $('day')?.remove(); $('page')?.remove(); $('ledger')?.remove(); document.body.classList.remove('ledger'); $('caption').textContent = ''; { const l = $('lids'); if (l) l.className = ''; } if (this.napping) this.snd.volume(this.set.volume);
    const sc = this.sc; if (this.stormy) this.nightFx('stormout'); this.night(false); sc.firstPerson(false); sc.clearReach(); sc.active(null); sc.inYard = false; sc.closePlace(); sc.fx.fade = 1; clearInterval(this._pl); sc.gateWant = 0; sc.ccHold = null; sc.ccMe = false; sc.ccStare = 0; sc.flick = null; sc.shake = 0; sc.fx.crunch = 0; sc.rotTo(0, 9); sc.ttilt = 0.74; document.body.classList.remove('yard', 'atgate', 'cc', 'atdesk', 'early', 'place'); if (this._yaw != null) { sc.tyaw = this._yaw; this._yaw = null; }
    this.napping = this.lagging = this.fp = false; this.falsePaused = this.gatePip = this.tileDone = null; this.oldN = 0; this.tiles = null; this.scopes = []; this.waitPress = null; this.onCancel = null; this.bookOpen = false; this.bookDone = null; this.teach = false; this.now = null; this.sc.pip = false; this.pipBox(); this.g = null;
  },
};
