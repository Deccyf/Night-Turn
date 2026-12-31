// Photographs the world round the building. node tools/worldshots.mjs [W H] [only, or a comma list]
import { chromium } from 'playwright-core'; import { serve } from './serve.mjs';
const port = 9000 + Math.floor(Math.random() * 90), srv = await serve(port), [, , W = 1280, H = 720, only] = process.argv;
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } }), errs = []; p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1])); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text().slice(0, 600)));
await p.addInitScript(() => { localStorage.setItem('nightturn.settings', JSON.stringify({ instant: 1, volume: 0 })); window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 120); });
await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.__nt && document.querySelector('#menu nav button'), null, { timeout: 200000 });
await p.evaluate(async () => { const { Game } = await import('/js/core/game.js'), ui = __nt.ui; document.getElementById('menu').hidden = true; ui.titleOn = false; document.body.classList.remove('title');
  window.fresh = (ch, t, night) => { const g = window.G = __nt.g = new Game(ui, { seed: 5, name: 'Sam Carter' }); g.s.night = night || 1; g.s.chapter = ch; g.s.t = t; g.s.visitors = []; ui.g = g; ui.sync(g); return g; };
  window.view = (yaw, tilt, x, z, zoom) => { const s = __nt.scene; s.yaw = s.tyaw = yaw; s.tilt = s.ttilt = tilt; s.ttarget.set(x, 0, z); s.target.copy(s.ttarget); s.zoom = s.tzoom = zoom; }; window.pass = x => { const p = __nt.scene.passing[0]; p.on = true; p.lit = true; p.v = 0.1; p.x = x; p.t.visible = true; }; });
const run = async (n, f, wait = 4500) => { if (only && !only.split(",").some(o => n.includes(o))) return; await p.evaluate(f); await p.waitForTimeout(wait); await p.screenshot({ path: `shots/w-${n}.png` }); console.log(n, errs.splice(0)); };
await run('1-default', () => { fresh(1, 40); view(0.63, 0.74, 4, 0, 24); pass(-4); }, 6500);
await run('2-wide', () => { fresh(1, 40); view(0.63, 0.6, 0, 0, 46); pass(8); });
await run('3-street', () => { fresh(1, 40); view(0.63 + Math.PI, 0.6, 0, 4, 40); });
await run('4-low', () => { fresh(1, 40); view(0.2, 0.36, 0, -4, 38); pass(0); });
await run('4b-roof', () => { const g = fresh(5, 380); g.s.flags.roof = true; g.s.power = 'half'; g.s.units.you.pos = [2, 2]; __nt.ui.sync(g); __nt.scene.focus([2, 2], 34); }, 9000);
await run('5-dawn', () => { const g = fresh(6, 450); g.s.dawn = 1; __nt.ui.sync(g); view(0.63, 0.55, 0, 0, 44); pass(10); }, 9000);
await run('6-dark', () => { const g = fresh(4, 300); g.s.power = 'off'; g.s.relief.on = true; __nt.ui.sync(g); view(0.63, 0.6, 0, 0, 40); }, 7000);
await b.close(); srv.close(); process.exit(0);
