// What you see in a showdown: its name, a line along the top with where it's got to, and what it's going to do next. The rules are in content/boss.js.
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms)), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SHAPE = { z19: '<svg viewBox="0 0 44 18"><path d="M3 15V6Q3 3 7 3H34Q40 3 42 10V15Z"/><path class="w" d="M8 6H14V10H8ZM17 6H23V10H17ZM26 6H32V10H26Z"/></svg>', self: '<svg viewBox="0 0 24 40"><path d="M12 2a5 5 0 0 1 5 5.5c0 3-1.4 4.6-2 5.3 4 1 5.6 4 5.6 8.2L19.5 38H4.5L3.4 21c0-4.2 1.6-7.2 5.6-8.2-.6-.7-2-2.3-2-5.3A5 5 0 0 1 12 2Z"/></svg>', relief: '<svg viewBox="0 0 24 40"><path d="M12 2a5 5 0 0 1 5 5.5c0 3-1.4 4.6-2 5.3 4 1 5.600 4 5.600 8.200L19.500 38H4.500L3.400 21c0-4.200 1.600-7.200 5.600-8.200-.600-.700-2-2.300-2-5.300A5 5 0 0 1 12 2Z"/></svg>' };
export const ShowdownUI = {
  async bossCard(name, sub, g) {
    this.hideHint(); this.snd.powerdown(); this.snd.tone(41, 3, 0.3, 'sine', 0.3, 36); let e = $('bname'); if (!e) { e = document.createElement('div'); e.id = 'bname'; $('bubble').before(e); }
    e.innerHTML = `<div><h2>${esc(name)}</h2><p>${esc(sub)}</p></div>`; e.hidden = false; e.className = ''; void e.offsetWidth; e.className = 'on'; this.sc.show('room'); this.sc.focus([18, 7], 25); if (!this.set.flash) { this.sc.flick = 'control'; setTimeout(() => { this.sc.flick = null; }, 700); } await this.wait(3000, true); e.className = ''; await sleep(450); e.hidden = true;
  },
  boss(v, g) {
    let b = $('boss'); if (!v) { if (b) b.hidden = true; this.snd.bossBeat?.(null); return; } if (!b) { b = document.createElement('section'); b.id = 'boss'; b.setAttribute('aria-live', 'polite'); $('bubble').before(b); }
    const n = v.track.length, at = v.track.findIndex(t => / ?here/.test(t.k)), was = b.dataset.id === v.id ? b.dataset.at : null; b.dataset.id = v.id; b.className = v.id; b.hidden = false;
    b.innerHTML = `<header><b>${esc(v.name)}</b><span>${esc(v.left || '')}</span></header><ol style="--n:${n}">${v.track.map(t => `<li class="${t.k}"><i></i><b>${esc(t.t)}</b>${t.sub ? `<small>${esc(t.sub)}</small>` : ''}</li>`).join('')}${SHAPE[v.id] ? `<li class="mark${at < 0 ? ' lost' : ''}" aria-hidden="true">${SHAPE[v.id]}</li>` : ''}</ol><p>${esc(v.next || '')}</p>`;
    const m = b.querySelector('.mark'); if (m) { const left = i => `${(i + 0.5) / n * 100}%`, to = at < 0 ? +(was ?? 0) : at; m.style.left = left(was ?? to); void m.offsetWidth; m.style.left = left(to); b.dataset.at = to; } this.snd.bossBeat?.(v.id, Math.max(0, v.near ?? (at < 0 ? 0.5 : at / (n - 1))));
  },
  pickOne(prompt, items) { return this.list(prompt, items, true); },
};
