// Your team's go. One panel for all four of you: hand the jobs out in any order you like, and then carry on. Nothing else happens until you do.
import { PEOPLE, TEAM } from '../content/people.js';
import { ROOM, ABILITIES, STARTING } from '../core/abilities.js';
import { helps } from '../content/how.js';
import { partner } from '../content/teamwork.js';
const $ = id => document.getElementById(id), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const ALL = ['you', ...TEAM];
// What it says under somebody's name when they can't take an order, and what you could do about it.
const CANT = {
  'Too scared to move': ['Scared', 'Too scared to move. Somebody needs to get close and calm them down.'], 'Listening to something in the kitchen': ['Listening', 'Listening to something in the kitchen. Somebody needs to get close and talk to them.'],
  'Too far away to hear you': ['Too far', 'Too far away to hear you. Get closer, or sound surer of yourself.'], 'Not waiting to be asked': ['Cross', 'Not waiting to be asked. They don\u2019t trust you enough for that.'],
  'Not listening to you': ['Cross', 'Not listening to you. They don\u2019t trust you enough.'], 'Making a coffee': ['Coffee', 'Making a coffee.'], 'Nearly done': ['Busy', 'Nearly done with the last one.'], 'Not just now': ['', ''], 'There\u2019s no time': ['', 'There\u2019s no time.'],
};
const names = l => l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;

export const CrewUI = {
  crew(list, g) {
    return new Promise(res => {
      if (this.sc.map !== 'room' && !this.chose) { this.sc.show('room'); this.mapLabel(); } // a phone call can leave you looking at the wrong map
      const p = $('panel'), by = id => list.find(x => x.id === id), can = x => !!x && x.ok && x.canAct && x.abilities.some(a => !a.why), fresh = this._go !== g.goNo || this._goG !== g, first = l => l.find(can) || l.find(x => x.ok && x.canMove) || l.find(x => x.ok);
      if (fresh) { this._go = g.goNo; this._goG = g; this.sel = g.only && by(g.onlyWho) ? g.onlyWho : first(list)?.id || 'you'; this.sc.home(); }
      else if (!by(this.sel)?.canAct || !by(this.sel)) { const i = ALL.indexOf(this.sel), on = [...ALL.slice(i + 1), ...ALL.slice(0, i)].map(by).find(can); if (on) this.sel = on.id; } // that one's sorted, so on to the next
      let over = false, says = []; const done = v => { if (over) return; over = true; if (this.tiles) this.endTiles(null); p.hidden = true; this.pop(p); this.onCancel = null; this.crewStep = this.crewPick = null; this.sc.clearReach(); this.snd.click(); res(v); }; // a go can only end once
      const fading = g.team().filter(x => x.fading), me = by('you'), easy = g.still && !g.only && !fading.length && !g.s.relief.on && !g.s.todo.some(t => !t.done); // nothing needs doing, and it says so
      const spare = easy && list.some(x => x.ok && x.canAct && x.abilities.some(a => !a.why && ['natter', 'spares', 'ringround', 'scripts'].includes(a.id))); // it's quiet, but there's something worth doing with it
      const pick = id => { if (over || id === this.sel || !by(id)) return; if (this.tiles) this.endTiles(null); this.sel = id; this.snd.burst?.(1500, 0.012, 0.04); draw(); };
      const draw = (at) => {
        const x = by(this.sel) || list[0], u = x.u, you = x.id === 'you'; says = []; p.innerHTML = ''; p.classList.remove('dim'); this.sc.active(x.id); this.sc.focus(u.pos, 0, true);
        // the four of you
        const tabs = el('div', 'crew'); tabs.setAttribute('role', 'tablist');
        for (const id of ALL) {
          const u = g.s.units[id], y = by(id); if (!u) continue; if (!y || u.ghost || u.gone) { if (u.gone || u.ghost) tabs.append(el('span', 'who none', '<span class="face"></span><b>\u00a0</b>')); else tabs.append(el('span', 'who away', `<span class="face">${this.photo(id, 'calm', {})}</span><b>${PEOPLE[id].first}</b><em>${u.left ? 'Gone home' : u.nipped ? 'Toilet' : 'Outside'}</em>`)); continue; }
          const nm = id === 'you' ? this.me(g) : PEOPLE[id].first, k = can(y) || g.only === 'carry' ? 'ready' : y.ok ? y.canAct ? 'idle' : 'done' : 'cant', st = k === 'done' ? u.set && g.s.night !== 3 ? 'One more' : 'Done' : k === 'cant' ? (CANT[y.why]?.[0] ?? y.why.replace(/^Busy /, '')) : '';
          const b = el('button', `who ${k}${u.fading ? ' fading' : ''}${u.set ? ' set' : ''}`, `<span class="face">${this.face(id)}</span><b>${esc(nm)}</b>${id === 'you' ? '' : `<i class="bar" data-k="${u.trust < 24 ? 'low' : u.trust < 42 ? 'mid' : 'ok'}"><u style="width:${Math.max(4, Math.round(u.trust))}%"></u></i>`}<em>${esc(st)}</em>`);
          b.type = 'button'; b.tabIndex = -1; b.dataset.who = id; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', id === x.id); b.setAttribute('aria-label', `${nm || 'You'}${st ? ', ' + st : ''}`); b.onclick = () => pick(id); tabs.append(b);
        }
        p.append(tabs); if (g.lastOut?.text && !g.only && !g.boss) p.append(el('p', 'came', `<b>${esc((g.lastOut.who === 'you' ? 'Your ' : PEOPLE[g.lastOut.who].first + '\u2019s ') + g.lastOut.name)}:</b> ${esc(g.lastOut.text.replace(/^(Everybody|You|The|There|That|It)\b/, c => c.toLowerCase()))}`)); // what came of the last thing anybody did
        const act = (cmd, html, fn, desc, cls = '') => { const b = el('button', 'act ' + cls, html); b.type = 'button'; b.dataset.cmd = cmd; b.onclick = () => you && cmd !== 'end' ? this.slowly(fn, b) : fn(); b.onfocus = b.onmouseenter = () => { const e = $('desc'); if (e) e.textContent = desc || ''; }; says.push(desc || ''); p.append(b); return b; };
        // somebody's fading: that comes before anything else, whoever you're looking at
        let n = 0; const no = [];
        if (me?.ok) for (const f of fading) act('rota', `<kbd>${++n}</kbd><span>Write ${esc(PEOPLE[f.id].first)} back</span><i>${f.fading} ${f.fading === 1 ? 'go' : 'goes'} left</i>`, () => done({ type: 'rota', who: f.id, unit: 'you' }), 'Their full name, and one true thing they\u2019ve told you. Anything they\u2019ve really said will do.', 'urgent').dataset.n = n;
        p.append(el('p', 'where', `<span>${esc(you ? 'Duty controller' : PEOPLE[u.id].role)}</span><span>${esc((ROOM[g.roomOf(u)] || '').replace(/^the /, 'The '))}</span>`));
        if (g.only === 'carry') p.append(el('ul', 'whys can', STARTING[x.id].filter(a => ABILITIES[a] && a !== 'challenge').map(a => `<li><b>${esc(ABILITIES[a].name)}</b> ${esc(ABILITIES[a].text)}</li>`).join(''))); // the early turn: a look at what everybody's for
        else if (!x.ok) p.append(el('p', 'cant', esc(CANT[x.why]?.[1] ?? x.why + '.')));
        else if (!x.canAct && x.jobs.length) p.append(el('p', 'cant done', esc('Done: ' + x.jobs.at(-1).replace(/^./, c => c.toLowerCase()) + '.')));
        if (x.ok && !x.canAct && u.set && x.jobs.length && !g.only && g.s.night !== 3) act('ahead', `<kbd>${++n}</kbd><span>Use the extra go</span><i>ready</i>`, () => done({ type: 'ahead', unit: x.id }), `${PEOPLE[u.id].first} got ahead earlier, so that\u2019s one more go, straight away. It only works once.`, 'ahead').dataset.n = n;
        else if (x.canAct) for (const a of x.abilities) { if (a.why) { no.push(a); continue; } const k = ++n < 10 ? n : 0, job = helps(g, a.id), two = partner(g, x.id, a.id, list), tn = two && (two.who === 'you' ? 'your' : PEOPLE[two.who].first + '\u2019s'), b = act('act', `<kbd>${k || ''}</kbd><span>${esc(a.name)}${two?.done ? `<small class="two">goes with ${esc(tn)} ${esc(two.name)}</small>` : job ? `<small class="job">${esc(job)}</small>` : ''}</span><i>${a.min && !a.boss ? a.min + ' min' : ''}</i>`, () => done({ type: 'act', id: a.id, unit: x.id }), a.text + (two ? ` ${two.done ? 'It goes with' : 'It goes well with'} ${tn} ${two.name}. ${two.text}` : '')); if (k) b.dataset.n = k; }
        if (u.wrong && x.ok) act('wrong', `<kbd></kbd><span>${u.wrong}</span><i></i>`, () => { u.wrong = null; this.snd.soft(); this.caption('nobody taught them that', 'dark'); draw(); }, 'You don\u2019t remember this one.', 'odd');
        if (x.canMove && x.reach.length) { const mv = act('move', `<kbd>${this.pad ? '' : 'M'}</kbd><span>Move</span><i>1 min</i>`, async () => { if (this.tiles) return this.endTiles(null); p.classList.add('dim'); const t = await this.tilePick(x.reach, u); p.classList.remove('dim'); if (t) done({ type: 'move', to: [t.x, t.z], unit: x.id }); else if (!over) mv.focus(); }, 'Walk up to six squares. Click a square, or use the arrow keys.'); }
        for (const a of u.taken || []) if (ABILITIES[a] && x.ok && !g.boss) no.push({ name: ABILITIES[a].name, why: 'Forgotten. That went when something was at your desk' }); // so that it doesn't just vanish
        // what they can't do just now is one quiet line. Open it, and it says why.
        if (no.length && !g.only) { const b = el('button', 'notnow', `<span>Not now: ${esc(names(no.map(a => a.name.replace(/^./, c => c.toLowerCase()))))}</span>`); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.onclick = () => { this.whys = !this.whys; show(); }; const ul = el('ul', 'whys', no.map(a => `<li><b>${esc(a.name)}</b> ${esc(a.why)}</li>`).join('')); const show = () => { ul.hidden = !this.whys; b.setAttribute('aria-expanded', String(!!this.whys)); }; show(); p.append(b, ul); }
        const d = el('p'); d.id = 'desc'; p.append(d);
        const free = list.filter(y => can(y)).map(y => y.id === 'you' ? 'you' : PEOPLE[y.id].first); free.sort((a, b) => (a === 'you') - (b === 'you'));
        const end = act('end', `<kbd>${this.pad ? '' : 0}</kbd><span>Carry on${free.length && free.length < list.filter(y => y.ok).length ? `<small>${esc(names(free).replace(/^you$/, 'You'))} could still do something</small>` : easy && free.length ? spare ? '<small>It\u2019s quiet. Have a chat, or get ahead</small>' : '<small>Nothing needs doing just now</small>' : ''}</span>`, () => done({ type: 'end' }), 'Let the clock move on.', 'end' + (free.length && (!easy || spare) ? '' : ' now')); end.dataset.n = 0; if (g.only && g.only !== 'carry') end.hidden = true;
        { const now = d.textContent; let h = 0; for (const t of says) { d.textContent = t; h = Math.max(h, d.getBoundingClientRect().height); } d.textContent = now; d.style.minHeight = Math.ceil(h) + 'px'; } // room for the longest one, so that the buttons never move while you're pointing at them
        if (p.hidden) return; (at === 'end' || !x.ok && !fading.length ? end : this.items(p)[0])?.focus({ preventScroll: true });
      };
      this.crewStep = d => { const l = list.map(x => x.id); pick(l[(l.indexOf(this.sel) + d + l.length) % l.length]); };
      this.crewPick = (px, py) => { let best = null, bd = 46; for (const x of list) { const h = this.sc.headOf(x.id); if (!h) continue; const q = this.sc.project(h.setY(h.y - 0.6)), k = Math.hypot(q.x - px, q.y - py); if (k < bd) { bd = k; best = x.id; } } if (best) pick(best); return !!best; };
      p.hidden = false; p.classList.toggle('in', fresh); this.order(g); draw(); this.push(p, null); if (!list.some(can) || easy && !spare && fresh) p.querySelector('.end')?.focus({ preventScroll: true }); else this.items(p)[0]?.focus({ preventScroll: true });
    });
  },
  // Only what's coming: what's going to land, when you're next up, and a line with nothing on it.
  order(g) {
    const l = g.phaseOn && !g.only && !g.boss ? g.upcoming(this.sc.w > 1500 ? 6 : 5) : [], box = $('order'); box.hidden = l.length < 2;
    box.innerHTML = l.map(x => x.kind === 'blank' ? '<li class="blank" aria-label="a line with nothing on it"></li>' : x.kind === 'ghost' ? `<li class="ghost"><span class="nm">${PEOPLE[x.id].first}</span></li>` : `<li class="${x.kind}"><span class="nm">${x.kind === 'team' ? 'Your next go' : esc(x.label)}</span><time>${this.hhmm(x.t)}</time></li>`).join('');
  },
  // What's on the screen depends on what you're doing. While people are talking, that's nearly nothing.
  calm() {
    const on = k => !$(k).hidden && !$(k).classList.contains('away'), m = this.titleOn ? 'title' : on('panel') ? 'crew' : on('choose') ? 'ask' : 'story', b = document.body; if (b.dataset.mode !== m) b.dataset.mode = m;
  },
};
