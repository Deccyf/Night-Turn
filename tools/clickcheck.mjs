// Does anything sit on top of the action panel's buttons? node tools/clickcheck.mjs [W H]
import { chromium } from 'playwright-core'; import { serve } from './serve.mjs';
const port = 8800 + Math.floor(Math.random() * 90), srv = await serve(port), [, , W = 960, H = 540] = process.argv;
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
await p.addInitScript(() => { localStorage.setItem('nightturn.settings', JSON.stringify({ instant: 1, volume: 0 })); window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 160); });
await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.__nt && document.querySelector('#menu nav button'), null, { timeout: 200000 });
const out = await p.evaluate(async () => {
  const { Game } = await import('/js/core/game.js'), ui = __nt.ui; document.getElementById('menu').hidden = true; ui.titleOn = false; document.body.classList.remove('title');
  const g = __nt.g = new Game(ui, { seed: 3, name: 'Sam Carter' }); g.s.chapter = 2; g.s.t = 100; g.places = () => [{ id: 'dez', name: 'Dez' }]; g.s.todo = [{ id: 'a', text: 'Get the people home from Cold Ashing' }]; g.phaseOn = true; g.s.odd = { n: 9, next: 999, seen: [] }; g.s.mail = ['alarm', 'thanks']; ui.sync(g); const res = [];
  for (const id of ['graham', 'priya', 'callum', 'you']) {
    if (id === 'graham') g.teamTurn(); await new Promise(r => setTimeout(r, 300)); document.querySelector(`#panel [data-who=${id}]`).click();
    await new Promise(r => setTimeout(r, 1500)); const moves = new Set();
    for (let k = 0; k < 12; k++) { for (const el of document.querySelectorAll('#panel .act:not([hidden])')) { const r = el.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (t && !el.contains(t) && t !== el) moves.add(id + ' covered: ' + el.innerText.split('\n')[1] + ' by ' + (t.id || t.className || t.tagName) + '/' + (t.closest('[id]')?.id)); if (r.bottom > innerHeight || r.top < 0) moves.add(id + ' off screen: ' + el.innerText.split('\n').join(' ') + ' ' + Math.round(r.top) + '-' + Math.round(r.bottom)); el._y ??= r.y; if (Math.abs(el._y - r.y) > 0.5) moves.add(id + ' moving'); } await new Promise(r => setTimeout(r, 200)); }
    res.push(...moves, id + ' done ' + document.querySelectorAll('#panel .act:not([hidden])').length + ' overflow ' + getComputedStyle(document.getElementById('panel')).overflowY + ' ' + document.getElementById('panel').scrollHeight + '/' + document.getElementById('panel').clientHeight);
  } return res; });
console.log(out.join('\n')); await b.close(); srv.close(); process.exit(0);
