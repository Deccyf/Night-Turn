// The bedroom: a dark wall, a gap in the curtains, and the light moving round it.
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms)), esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
export const DayUI = {
  async day(o) {
    let d = $('day'); if (!d) { d = document.createElement('div'); d.id = 'day'; d.innerHTML = '<div class="room"><i class="slit"></i><i class="wall"></i><i class="cloth a"></i><i class="cloth b"></i><i class="motes"></i><i class="hook"></i></div><time></time><p></p><div class="opts"></div>'; $('card').after(d); d.onclick = e => { if (!e.target.closest('button')) this.advance(); }; }
    const tm = d.querySelector('time'), p = d.querySelector('p'), box = d.querySelector('.opts');
    if (o.off) { d.classList.add('out'); await sleep(900); d.remove(); return; } if (o.look != null) d.dataset.look = o.look; if (o.on) { d.classList.remove('out'); d.dataset.look = o.look || ''; this.snd.scene('none'); }
    p.classList.remove('in'); box.innerHTML = ''; if (o.light != null) d.style.setProperty('--l', o.light); if (o.time) { tm.classList.remove('in'); await sleep(420); tm.textContent = o.time; tm.classList.add('in'); this.snd.tone(98, 1.4, 0.03); } await sleep(o.time ? 700 : 260);
    p.innerHTML = esc(o.text); void p.offsetWidth; p.classList.add('in'); if (/knocking/.test(o.text)) for (let i = 0; i < 9; i++) this.snd.burst(170, 0.09, 0.2, 0.3 + i * 0.42, 'lowpass'); if (/phone\u2019s ringing/.test(o.text)) this.snd.ring(); if (/not to make a noise/.test(o.text)) for (let i = 0; i < 16; i++) this.snd.burst(2100 + Math.random() * 900, 0.014, 0.035, 0.7 + i * 0.16 + Math.random() * 0.2);
    if (!o.options) { await this.wait(Math.max(2600, o.text.split(/\s+/).length * 330), true); return; }
    await sleep(500); return new Promise(res => { o.options.forEach((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.n = i + 1; b.innerHTML = `<kbd>${i + 1}</kbd>${esc(x.text)}`; b.onclick = () => { this.pop?.(box); box.innerHTML = ''; this.dayKey = null; this.snd.click(); res(x.id); }; box.append(b); }); this.push?.(box); box.querySelector('button').focus(); this.dayKey = n => box.querySelectorAll('button')[n - 1]?.click(); });
  },
};
