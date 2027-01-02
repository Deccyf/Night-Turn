// Photographs the quiet goes: having a chat, getting ahead, using it, the toilet, writing somebody back, and looking things up on Night Four. node tools/quietshots.mjs [W H] [only,comma]
import { chromium } from 'playwright-core'; import { serve } from './serve.mjs';
const port = 8900 + Math.floor(Math.random() * 90), srv = await serve(port), [, , W = 1280, H = 720, only] = process.argv;
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } }), errs = []; p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1])); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text().slice(0, 300)));
await p.addInitScript(() => { localStorage.setItem('nightturn.settings', JSON.stringify({ instant: 1, volume: 0 })); window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 120); });
await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.__nt && document.querySelector('#menu nav button'), null, { timeout: 200000 });
await p.evaluate(async () => { const { Game } = await import('/js/core/game.js'), ui = __nt.ui; window.N4 = await import('/js/content/n4a.js'); window.B4 = await import('/js/content/boss4.js'); window.C = await import('/js/content/chat.js'); document.getElementById('menu').hidden = true; ui.titleOn = false; document.body.classList.remove('title'); ui.hinted = { gate: 1, notes: 1, trust: 1, board: 1, light: 1, turn: 1, mug: 1, fade: 1, rest: 1, ahead: 1, when: 1, oldbooks: 1, b4: 1 };
  window.fresh = (night, part, chapter, t, o = {}) => { ui.clearAll(); const g = window.G = __nt.g = new Game(ui.session(), { seed: 5, name: 'Sam Carter' }); Object.assign(g.s, { night, part, chapter, t, odd: { n: 9, next: 999, seen: [] }, napT: 999, mail: ['alarm', 'thanks'], ...o }); g.s.flags.mug = true; __nt.scene.staged = true; g.s.goal = 'Look after things until you\u2019re relieved'; g.phaseOn = true; __nt.scene.show('room'); ui.sync(g); return g; };
});
const run = async (n, f, wait = 4500) => { if (only && !only.split(',').some(o => n.includes(o))) return; await p.evaluate(() => __nt.ui.awake()); await p.evaluate(f); await p.waitForTimeout(wait); await p.screenshot({ path: `shots/q-${n}.png` }); console.log(n, errs.splice(0)); };
await run('panel', () => { const g = fresh(1, 2, 2, 130, { cups: 2 }); g.still = true; g.teamTurn(); });
await run('chat', () => { [...document.querySelectorAll('#panel .act')].find(b => /chat/.test(b.textContent)).click(); }, 1500);
await run('chat2', () => { document.querySelectorAll('#choose .opts button')[1].click(); }, 4200);
await run('ahead', () => { const g = fresh(1, 4, 4, 300, { power: 'emergency' }); g.s.units.priya.set = true; g.s.units.priya.taken = ['rollcall']; g.reliefStart('stairs'); g.teamTurn(); setTimeout(() => __nt.ui.crewStep(2), 2200); }, 4500);
await run('ahead2', () => { [...document.querySelectorAll('#panel .act[data-cmd=act]')][0]?.click(); }, 4500);
await run('loo', () => { const g = fresh(1, 2, 2, 130, { cups: 2 }); C.QUIET.loo.run(g, g.you); }, 6500);
await run('loo2', () => { }, 4500);
await run('loo3', () => { }, 8000);
await run('fade', () => { const g = fresh(2, 8, 4, 200, { power: 'half' }); g.s.said.push({ who: 'priya', text: 'I was opening a tin of peaches.', facts: [] }); g.s.units.priya.fading = 3; g.rota('priya'); }, 2500);
await run('fadewrong', () => { const i = document.getElementById('note'); i.value = 'Priya Raman has a pet snake'; __nt.ui.submitNote(); }, 1200);
await run('when', () => { const mk = (n, b) => ({ end: 'x', name: 'Sam Carter', told: {}, heard: [], book: [{ t: 20, text: `Night ${n} note: cows on the line` }, { t: 60, text: 'Callum says it was the third month' }], before: b }); const g = fresh(4, 16, 4, 150, { power: 'half' }); g.s.before = mk(3, mk(2, mk(1, null))); N4.whenWas(g, { id: 'gordon1', n: 1, key: [25], say: async () => { } }); }, 4000);
await run('when2', () => { [...document.querySelectorAll('#choose button')].at(-1).click(); }, 1500);
await run('when3', () => { __nt.ui.closeBook(); }, 1200);
await run('relief', () => { const mk = (n, b) => ({ end: 'x', name: 'Sam Carter', told: {}, heard: [], seen: [], book: [], before: b }); const g = fresh(4, 17, 5, 390, { power: 'main' }); g.s.before = mk(3, mk(2, mk(1, null))); B4.reliefBoss(g); }, 5000);
for (let i = 0; i < 14; i++) { if (only && !only.includes('relief')) break; await p.evaluate(() => { if (document.getElementById('panel').hidden) __nt.ui.key('confirm'); }); await p.waitForTimeout(900); }
await run('relief2', () => { }, 2000);
await b.close(); srv.close(); process.exit(0);
