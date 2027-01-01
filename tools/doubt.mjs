// Plays the three endings that might not have happened, in the real page, and photographs them. node tools/doubt.mjs [word|rang|days] [which answers: first|last]
import { chromium } from 'playwright-core'; import { serve } from './serve.mjs';
const port = 8800 + Math.floor(Math.random() * 90), srv = await serve(port), [, , only, way = 'first', W = 1280, H = 720] = process.argv; let bad = 0;
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } }), errs = []; p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1])); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text().slice(0, 300)));
await p.addInitScript(() => { localStorage.setItem('nightturn.settings', JSON.stringify({ instant: 1, volume: 0, quality: 'low' })); window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 110); });
await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.__nt && document.querySelector('#menu nav button'), null, { timeout: 200000 });
await p.evaluate(async () => { const { Game } = await import('/js/core/game.js'), ui = __nt.ui; document.getElementById('menu').hidden = true; ui.titleOn = false; document.body.classList.remove('title'); ui.hinted = { gate: 1, notes: 1, trust: 1, showout: 1, board: 1, when: 1, oldbooks: 1, light: 1, turn: 1 };
  ui.settings('opt'); ui.closeSettings(); // Settings leaves things behind on the screen object, and a name clash here once broke an ending
  window.play = async (k, off) => {
    const g = window.G = __nt.g = new Game(ui, { seed: 5, name: 'Sam Carter' }), s = g.s, T = { word: [1, 6, 476, '05:58'], rang: [3, 14, 464, '05:44'], days: [4, 18, 479, '05:59'] }[k]; Object.assign(s, { night: T[0], part: T[1], t: T[2], chapter: T[0] === 1 ? 6 : 5, dawn: 0.7 }); g.heard([6, 2, 9, 27, 29, 22]);
    s.t = 0; for (const [t, x] of [[-7, 'Sam Carter signed on 21:52'], [3, 'Eastmere 12 roads all full'], [20, 'Priya counts the stairs, 14'], [80, 'unit eleven Cold Ashing flat batteries'], [190, 'Keith?'], [290, 'unit sixteen road three']]) { s.t = t; g.write(x); } s.t = T[2]; ui.sync(g); window.fin = 0; for (let i = 0; i < 40; i++) s.said.push({ who: ['wendy', 'len', 'ellen'][i % 3], style: 'phone', text: 'x', facts: [] });
    if (k === 'word') { s.flags.copyWon = true; s.flags.first = 'late'; s.flags.variant = 'door'; (await import('/js/content/endings.js')).endings(g, 'word').then(() => { window.fin = 1; }); }
    if (k === 'rang') { s.flags.wasted = 2; s.flags.ellen = 'safe'; (await import('/js/content/n3b.js')).ending3(g).then(() => { window.fin = 1; }); }
    if (k === 'days') { s.flags.pair = true; s.flags.slips = 3; s.early = { done: true, off }; (await import('/js/content/n4b.js')).ending4(g, 'daysoff').then(() => { window.fin = 1; }); }
  }; });
for (const k of only && only !== 'all' ? [only] : ['word', 'rang', 'days']) {
  await p.evaluate(k => { window.play(k, 'shed'); }, k); let n = 0, last = '', same = 0; const t0 = Date.now();
  while (Date.now() - t0 < 420000) {
    const s = await p.evaluate(() => { const $ = i => document.getElementById(i), v = e => e && !e.hidden, d = $('day'); return { end: document.querySelector('.endcard')?.innerText.replace(/\n+/g, ' | '), page: $('page')?.innerText.replace(/\n+/g, ' | '), day: d && !d.classList.contains('out') ? [d.querySelector('time').textContent, d.querySelector('p').textContent, d.querySelectorAll('.opts button').length].join(' | ') : '', dayn: d ? d.querySelectorAll('.opts button').length : 0, choose: v($('choose')) ? [$('choose').querySelector('.q')?.innerText, ...[...document.querySelectorAll('#choose .opts button')].map(x => x.innerText)].join(' | ').replace(/\n/g, ' ') : '', opts: v($('choose')) ? document.querySelectorAll('#choose .opts button').length : 0, hold: $('choose').classList.contains('hold'), bubble: v($('bubble')) ? $('who').textContent + ': ' + $('text').textContent : '', cap: $('caption').textContent, clock: $('clock').textContent }; });
    const now = s.end || s.page || s.day || s.choose || s.bubble || s.cap; if (now !== last) { same = 0; last = now; console.log(k, s.clock, now.slice(0, 190)); await p.waitForTimeout(700); if (s.page || s.end || s.choose || s.day || n < 3) await p.screenshot({ path: `shots/db-${k}-${way}-${String(++n).padStart(2, '0')}.png` }); } else if (++same > 90) { console.log('STUCK at', last); bad++; break; }
    if (s.end) { await p.click('.endcard .main'); await p.waitForTimeout(600); break; }
    if (s.page) await p.click('#page button'); else if (s.dayn) await p.keyboard.press(way === 'last' ? 'Digit' + s.dayn : 'Digit1'); else if (s.opts && !s.hold) await p.keyboard.press(way === 'last' ? 'Digit' + s.opts : 'Digit1'); else if (s.day) await p.mouse.click(20, 700); else if (s.bubble) await p.keyboard.press('Space');
    await p.waitForTimeout(350); if (errs.length) { console.log('ERRORS', errs); bad++; break; }
  }
  await p.evaluate(() => { const m = document.getElementById('menu'); m.hidden = true; m.innerHTML = ''; __nt.ui.titleOn = false; document.body.classList.remove('title'); });
}
console.log(bad ? 'PROBLEMS' : 'All fine.'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
