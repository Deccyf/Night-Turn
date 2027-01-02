// Settings and controls: one page that never changes shape. The pages are stops on a line down the left, and the way back is always at the top of it.
import { keyboard, controller, looksLikePS } from './controls.js';
import { CHANGES, day } from '../content/changes.js';
const $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }, esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const PAGES = [['opt', 'Options'], ['key', 'Keyboard and mouse'], ['pad', 'Controller'], ['warn', 'Content warning'], ['log', 'Play log'], ['new', 'Change log'], ['lic', 'Credits']], ONOFF = [[1, 'On'], [0, 'Off']];
const ROW = {
  difficulty: ['Difficulty', [['easy', 'Gentle'], ['normal', 'Normal'], ['hard', 'Harsh']]], scares: ['Jump scares', ONOFF], flash: ['Flashing', [[0, 'Normal'], [1, 'Reduced']]], woozy: ['When you\u2019re tired', [[1, 'Blur and lag'], [0, 'Neither']]],
  text: ['Text size', [[90, 'Small'], [100, 'Normal'], [120, 'Large'], [145, 'Largest']]], instant: ['Text appears', [[0, 'Letter by letter'], [1, 'All at once']]], flow: ['Conversations', [[0, 'Wait for me'], [1, 'Carry on by themselves']]], pencil: ['Show what\u2019s worth writing down', [[1, 'Yes'], [0, 'No']]], captions: ['Sound captions', ONOFF],
  volume: ['Volume'], music: ['Piano', ONOFF], quality: ['Quality', [['auto', 'Automatic'], ['low', 'Lower'], ['high', 'High'], ['ultra', 'Highest']]], full: ['Full screen', ONOFF], speed: ['Speed counter', ONOFF], log: ['Keep a play log', ONOFF], send: ['Send it to the person who made the game', [[1, 'Yes'], [0, 'No']]],
};
const GROUPS = [[['The night', ['difficulty', 'scares', 'flash', 'woozy']], ['Sound', ['volume', 'music']]], [['Words', ['text', 'instant', 'flow', 'pencil', 'captions']], ['Picture', ['quality', 'full', 'speed']]]];
// What each one does, in plain words. It shows along the bottom when you're on it.
const HELP = {
  difficulty: { easy: 'Gentle: everything comes at you more slowly, and you stay awake for longer.', normal: 'Normal: if you take good notes, you\u2019ll usually get out. It\u2019ll usually cost you something.', hard: 'Harsh: everything comes at you faster, and you tire more quickly.' },
  scares: 'With these off, the night is just as long and just as unkind. It only stops shouting.', flash: 'Reduced takes out the flickering lights and sudden flashes.', woozy: 'The picture drifts and your hands slow down when you need a coffee. You can turn that off. You\u2019ll still get tired.',
  text: 'How big the words are, everywhere in the game.', instant: 'Whether people\u2019s words arrive one letter at a time, or all together.', flow: 'Whether you click for each line, or people just talk. Anything worth writing down always waits for you.', pencil: 'Puts a small pencil next to anything that\u2019s worth putting in your notebook. Turn it off if you\u2019d rather work that out for yourself.', captions: 'Tells you in words about sounds that matter, like footsteps or a phone ringing.',
  volume: 'How loud everything is.', music: 'The piano on the menu, and near the end of a night.', quality: 'Automatic finds the best picture your computer can keep smooth, and remembers it. Choose one of the others and it stays there.', full: 'Fills the whole screen. Your browser may ask you to press Esc to come back out.', speed: 'Shows how many pictures a second you\u2019re getting. 60 is smooth.', send: 'Say no, and it stops sending. It also deletes what you\u2019ve already sent.', log: 'Turn this off, and it stops writing things down. What\u2019s already there stays until you clear it.',
};
const SAY = { key: 'Press a key and it lights up. Point at a line to see which keys do it.', opt: 'Point at anything to see what it does.', warn: 'You can change these whenever you like, even part way through a night.', lic: 'The full licences are further down the page.', log: 'It helps whoever\u2019s making the game to see where people get stuck.', new: `You\u2019re playing version ${CHANGES[0].v}, from ${day(CHANGES[0].on)}.` };

export const SettingsUI = {
  row(k, z = '') {
    const [label, opts] = ROW[k], S = this.set, v = k === 'full' ? (document.fullscreenElement ? 1 : 0) : ['scares', 'woozy', 'speed'].includes(k) ? (S[k] ? 1 : 0) : ['music', 'log'].includes(k) ? S[k] ?? 1 : S[k], id = `l_${k}${z}`;
    if (k === 'volume') return `<div class="row" data-row="volume"><span id="${id}">${label}</span><div class="sw vol" role="group" aria-labelledby="${id}"><button data-vol="-10" aria-label="Quieter">\u2212</button><i class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-labelledby="${id}">${'<b></b>'.repeat(10)}</i><button data-vol="10" aria-label="Louder">+</button></div></div>`;
    return `<div class="row" data-row="${k}"><span id="${id}">${label}</span><div class="sw" role="group" aria-labelledby="${id}">${opts.map(([x, t]) => `<button data-k="${k}" data-v="${x}" aria-pressed="${String(v) === String(x)}">${t}</button>`).join('')}</div></div>`;
  },
  settings(tab) {
    if (this.settingsOpen) return; this.settingsOpen = this.paused = true; const s = $('settings'), skip = k => k === 'full' && !document.fullscreenEnabled, back = !this.pad ? 'Esc' : looksLikePS(this.padId) ? '\u25CB' : 'B';
    s.innerHTML = `<div class="rail"><button id="setback"><b aria-hidden="true">\u2190</b><span>Back</span><kbd>${back}</kbd></button><nav class="stops" aria-label="Settings pages">${PAGES.map(([k, t]) => `<button data-tab="${k}"><i></i><span>${t}</span></button>`).join('')}</nav>${this.goHome && !this.titleOn ? `<button id="setleave">${this.g?.s.flags.early ? 'Go home early' : 'Leave the night'}</button>` : ''}</div>
      <div class="desk"><div class="inner">
        <section data-page="opt" class="cols">${GROUPS.map(c => `<div>${c.map(([h, l]) => `<h3>${h}</h3>${l.filter(k => !skip(k)).map(k => this.row(k)).join('')}`).join('')}</div>`).join('')}</section>
        <section data-page="key" class="ctl" hidden>${keyboard()}</section><section data-page="pad" class="ctl" hidden></section>
        <section data-page="warn" class="read" hidden><p><b>This is a horror game for adults.</b> It has sustained dread, darkness, being watched, people disappearing, sudden loud noises and flashing light. When you\u2019re tired in the game, the picture goes in and out of focus.</p><p>There\u2019s no gore, and nobody is hit by a train.</p><h3>Things you can turn down</h3>${['scares', 'flash', 'woozy'].map(k => this.row(k, '2')).join('')}</section>
        <section data-page="log" class="read" hidden></section>
        <section data-page="lic" hidden><div class="lic read" tabindex="0" aria-label="Credits and licences"></div></section>
        <section data-page="new" hidden><div class="lic read news" tabindex="0" aria-label="Change log">${CHANGES.map(c => `<article><header><b>${c.v}</b><time datetime="${c.on}">${day(c.on)}</time></header><div><h3>${esc(c.t)}</h3><ul>${c.l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></article>`).join('')}</div></section>
      </div><p id="setsay" aria-live="polite"></p></div>`;
    s.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (this.page === b.dataset.tab && b.matches(':focus-visible')) return this.intoPage(); this.setPage(b.dataset.tab); });
    s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => this.choose_(b)); s.querySelectorAll('[data-vol]').forEach(b => b.onclick = () => this.volume_((+this.set.volume || 0) + +b.dataset.vol)); s.querySelectorAll('.meter').forEach(m => m.onclick = e => { const r = m.getBoundingClientRect(); this.volume_(Math.ceil((e.clientX - r.left) / r.width * 10) * 10); });
    s.querySelectorAll('.row').forEach(r => { r.onmouseenter = r.onfocusin = () => this.help(r); }); s.onfocusin = e => { const r = e.target.closest('.row'); if (r) this.help(r); };
    s.querySelectorAll('[data-lit]').forEach(l => { const on = v => l.dataset.lit.split(' ').forEach(k => s.querySelectorAll(`.kb [data-key="${k}"]`).forEach(x => x.classList.toggle('hint', v))); l.onmouseenter = () => on(true); l.onmouseleave = () => on(false); });
    $('setback').onclick = () => this.closeSettings(); { const l = $('setleave'); if (l) l.onclick = () => { if (l.dataset.sure) { this.closeSettings(); this.goHome?.(); return; } l.dataset.sure = 1; clearTimeout(this._us); l.textContent = 'Yes, go to the menu'; $('setsay').textContent = this.g?.s.flags.early ? 'You can come back to it, but it starts again from the beginning.' : 'This chapter will start again from the beginning when you come back.'; }; }
    this.meter(); this.setPage(tab || 'opt'); this.unsafe(s); s.hidden = false; this.push(s, s.querySelector(`[data-tab=${this.page}]`));
  },
  setPage(k) {
    const s = $('settings'); if (k === 'log') { const z = s.querySelector('[data-page=log]'); z.innerHTML = this.logPage(); z.querySelectorAll('[data-k]').forEach(b => b.onclick = () => this.choose_(b)); z.querySelectorAll('.row').forEach(r => { if (r.dataset.row) r.onmouseenter = r.onfocusin = () => this.help(r); }); this.logKeys(z); } this.page = k; s.querySelectorAll('[data-page]').forEach(x => { x.hidden = x.dataset.page !== k; }); s.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tab === k)); s.querySelector('.inner').scrollTop = 0; s.querySelector(`[data-tab=${k}]`).scrollIntoView({ block: 'nearest', inline: 'center' });
    $('setsay').textContent = k === 'pad' ? (this.padId ? 'Press a button and it lights up.' : 'Plug in a controller and press a button.') : SAY[k]; if (k === 'lic') this.credits(); if (k === 'pad') this.drawPad(this.glyphs || (looksLikePS(this.padId) ? 'ps' : 'xbox'));
  },
  drawPad(m) {
    this.glyphs = m; const z = $('settings').querySelector('[data-page=pad]'); z.innerHTML = `${controller(m)}<div class="row"><span id="l_gl">The names on your buttons</span><div class="sw gl" role="group" aria-labelledby="l_gl">${[['xbox', 'A B X Y'], ['ps', '\u2715 \u25CB \u25A1 \u25B3']].map(([v, t]) => `<button data-gl="${v}" aria-pressed="${v === m}">${t}</button>`).join('')}</div></div>`;
    z.querySelectorAll('[data-gl]').forEach(b => b.onclick = () => { this.drawPad(b.dataset.gl); z.querySelector(`[data-gl=${b.dataset.gl}]`).focus(); });
  },
  async credits() {
    if (!this.licText) { try { this.licText = await fetch('licences.txt').then(r => r.text()); } catch { this.licText = 'The credits are in licences.txt, next to the game.'; } } const e = $('settings').querySelector('.lic'); if (!e || e.childElementCount) return;
    const NAME = { three: 'Three.js', alegreya: 'Alegreya', 'alegreya-sans': 'Alegreya Sans', kalam: 'Kalam' }, [top, ...rest] = this.licText.split(/^==== (.+) ====$/m), P = t => t.trim().split(/\n\s*\n|\n(?=[A-Z])/).map(x => `<p>${esc(x.replace(/\n/g, ' '))}</p>`).join('');
    let h = P(top.replace(/^NIGHT TURN:.*\n/, '')); for (let i = 0; i < rest.length; i += 2) h += `<h3>${esc(NAME[rest[i]] || rest[i])}</h3><pre>${esc(rest[i + 1].trim())}</pre>`; e.innerHTML = h;
  },
  choose_(b) {
    const s = $('settings'), S = this.set, k = b.dataset.k; let v = b.dataset.v; if (!['difficulty', 'quality'].includes(k)) v = +v; if (k === 'scares') v = !!v; const mark = () => s.querySelectorAll(`[data-k="${k}"]`).forEach(x => x.setAttribute('aria-pressed', x.dataset.v === b.dataset.v));
    this.snd.click(); if (k === 'full') { (v ? document.documentElement.requestFullscreen() : document.exitFullscreen())?.catch?.(() => { }); mark(); return; }
    S[k] = v; mark(); if (k === 'quality') this.sc.setQuality(v); if (k === 'music') this.snd.scene(this.snd.want); if (k === 'difficulty' && this.g) this.g.setDifficulty(v); if (k === 'scares' && this.g) this.g.opts.scares = v; this.applySettings(); this.store?.(); if (k === 'send') (this.plog)?.tell(!!v); this.help(b.closest('.row'));
  },
  volume_(v) { v = Math.max(0, Math.min(100, Math.round(v / 10) * 10)); this.set.volume = v; this.snd.volume(v); this.snd.click(); this.meter(); this.store?.(); },
  meter() { const n = Math.round((+this.set.volume || 0) / 10); document.querySelectorAll('#settings .meter').forEach(m => { m.setAttribute('aria-valuenow', n * 10); [...m.children].forEach((b, i) => b.classList.toggle('on', i < n)); }); },
  help(r) { const k = r?.dataset.row, h = HELP[k]; if (!h || $('setleave')?.dataset.sure) return; $('setsay').textContent = typeof h === 'string' ? h : h[this.set[k]]; },
  closeSettings() { clearTimeout(this._us); this.settingsOpen = this.paused = false; $('settings').hidden = true; this.pop($('settings')); },
  // ---------- getting about with the arrows or a controller: up and down between rows, left and right to change one ----------
  intoPage() { const s = $('settings'), p = s.querySelector(`[data-page=${this.page}]`), t = p.querySelector('.row [aria-pressed=true]') || p.querySelector('.row button') || p.querySelector('.lic'); t?.focus(); return !!t; },
  setNav(k) {
    const s = $('settings'), a = document.activeElement, rail = [...s.querySelectorAll('.rail button')], tick = () => this.snd.burst?.(1500, 0.012, 0.04), tab = () => { s.querySelector(`[data-tab=${this.page}]`).focus(); tick(); }, i = rail.indexOf(a);
    if (i >= 0 || !s.contains(a)) { if (k === 'right') { if (this.intoPage()) tick(); return; } if (k === 'left') return; const n = rail[Math.max(0, Math.min(rail.length - 1, i + (k === 'up' ? -1 : 1)))]; if (n === a) return; n.focus(); tick(); if (n.dataset.tab) this.setPage(n.dataset.tab); return; }
    if (a.classList.contains('lic')) { if (k === 'left') return tab(); if (k !== 'right') a.scrollBy(0, k === 'up' ? -90 : 90); return; }
    const row = a.closest('.row'); if (!row) return tab(); const rows = [...s.querySelectorAll('.row')].filter(r => r.offsetParent), at = row.getBoundingClientRect(), land = r => { (r.querySelector('[aria-pressed=true]') || r.querySelector('[data-vol="10"]') || r.querySelector('button,input'))?.focus(); r.scrollIntoView({ block: 'nearest' }); tick(); };
    if (k === 'up' || k === 'down') { const d = k === 'up' ? -1 : 1, next = rows.map(r => [r, r.getBoundingClientRect()]).filter(([r, b]) => r !== row && b.left < at.right && b.right > at.left && (b.top - at.top) * d > 2).sort((x, y) => (x[1].top - y[1].top) * d)[0]; if (next) land(next[0]); else if (k === 'up') s.querySelector('.inner').scrollTop = 0; return; }
    const d = k === 'left' ? -1 : 1; if (a.dataset.vol) { const v = +this.set.volume || 0; if (d > 0 && v < 100 || d < 0 && v > 0) { row.querySelector(`[data-vol="${d * 10}"]`).click(); row.querySelector(`[data-vol="${d * 10}"]`).focus(); return; } }
    else { const l = [...row.querySelectorAll('button')], n = l[l.indexOf(a) + d]; if (n) { n.focus(); tick(); if (n.dataset.k && n.dataset.k !== 'full') n.click(); return; } } // a button that isn't a setting waits to be pressed
    const side = rows.map(r => [r, r.getBoundingClientRect()]).filter(([, b]) => d > 0 ? b.left >= at.right - 4 : b.right <= at.left + 4).sort((x, y) => Math.abs(x[1].top - at.top) - Math.abs(y[1].top - at.top))[0]; if (side) land(side[0]); else if (d < 0) tab();
  },
  // Later on, stopping the game doesn't stop everything. It only looks; it never costs you anything.
  unsafe(s) {
    const g = this.g; clearTimeout(this._us); if (this.titleOn || !g || g.s.over || ![4, 5].includes(g.s.chapter) || !g.s.relief.on) return; const n = this._un = (this._un || 0) + 1, on = f => () => { if (this.settingsOpen) f(); };
    if (n >= 2) { const r = el('div', 'row', '<span></span><div class="sw"><button>On</button><button>On</button></div>'), at = s.querySelector('[data-page=opt] [data-row=woozy]'); at?.after(r); r.querySelectorAll('button').forEach(b => b.onclick = () => { this.snd.breath(); r.firstChild.textContent = g.s.name; setTimeout(() => { r.remove(); }, 900); }); }
    this._us = setTimeout(on(() => { this.snd.steps(5, 0.16, 0.8); $('setsay').textContent = 'It doesn\u2019t stop when you stop.'; if (n >= 3) { const d = $('setback').querySelector('span'); d.textContent = 'Not yet'; setTimeout(() => { d.textContent = 'Back'; }, 1700); } }), 3800);
  },
};
