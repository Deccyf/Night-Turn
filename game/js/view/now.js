// WHAT NOW? One page that says what you're trying to do, what's left, and who could help. content/how.js decides what it's allowed to say.
// The same page says where you were when you come back to a night.
import { whatNow } from '../content/how.js';
import { PEOPLE, TEAM } from '../content/people.js';
const $ = id => document.getElementById(id), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fear = n => n < 20 ? 'calm' : n < 45 ? 'a bit on edge' : n < 70 ? 'frightened' : 'terrified', trust = n => n < 24 ? 'doesn\u2019t trust you' : n < 42 ? 'isn\u2019t sure about you' : n < 75 ? 'trusts you' : 'would do anything you asked';
export const NowUI = {
  get nowOpen() { const e = $('now'); return !!e && !e.hidden; },
  sheetUp(html, button) {
    const e = $('now'); return new Promise(res => {
      e.innerHTML = `<div class="sheet">${html}<button type="button" class="shut">${button}</button></div>`; e.hidden = false; this.snd.page?.(); const b = e.querySelector('.shut'), back = this.onCancel, done = () => { if (e.hidden) return; e.hidden = true; e.innerHTML = ''; this.onCancel = back; this.pop(e); this.snd.click(); res(); };
      this.nowShut = done; b.onclick = done; e.onclick = x => { if (x.target === e) done(); }; this.onCancel = done; this.push(e, b);
    });
  },
  // H. Only when it's your turn to do something, because that's the only time anybody can be stuck.
  whatNow() {
    const g = this.g; if (this.nowOpen) return this.nowShut(); if (!g || this.titleOn || this.bookOpen || this.settingsOpen || this.tiles || g.boss || !['crew', 'ask'].includes(document.body.dataset.mode)) return;
    const w = whatNow(g), left = w.jobs.filter(j => !j.done), was = w.jobs.filter(j => j.done); this.hinted && (this.hinted.now = 1); this.plog?.add?.('now', left.length);
    return this.sheetUp(`<h2>What now?</h2>${w.goal ? `<p class="goal">${esc(w.goal)}.</p>` : ''}${left.length || was.length ? `<ul class="jobs">${left.map(j => `<li><b>${esc(j.text)}</b>${j.how ? `<span>${esc(j.how)}</span>` : ''}</li>`).join('')}${was.map(j => `<li class="done"><b>${esc(j.text)}</b></li>`).join('')}</ul>` : ''}${w.mind.length ? `<h3>${left.length ? 'And keep an eye on this' : 'Worth knowing'}</h3><ul>${w.mind.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`, 'Back to it');
  },
  // Coming back to a night after a day or two.
  recap(g, title) {
    const s = g.s, goals = [...new Set(s.goals || [])].filter(t => !/relieved$/.test(t)).slice(-5), crew = TEAM.map(id => { const u = s.units[id], n = PEOPLE[id].first; return !u ? '' : !u.active ? `${n} ${u.left ? 'went home' : 'isn\u2019t here any more'}.` : `${n}\u2019s ${fear(u.fear)}, and ${trust(u.trust)}.`; }).filter(Boolean), n = s.book.filter(x => !x.struck || x.rubbed).length, sure = { steady: 'You\u2019re sounding sure of yourself.', unsure: 'You\u2019re not sounding all that sure of yourself.', shaken: 'You\u2019re sounding shaken.' }[g.level];
    return this.sheetUp(`<h2>Where you were</h2><p class="goal">${esc(title)}</p>${goals.length ? `<h3>Tonight so far</h3><ul>${goals.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<h3>In the room</h3><p>${esc([...crew, sure].join(' '))}</p><p>${n ? `You\u2019ve used ${n} of the thirty lines in your notebook. Have a quick read of it before you start.` : 'There\u2019s nothing in your notebook yet.'}</p>`, 'Carry on');
  },
};
