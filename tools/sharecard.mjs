// Makes game/share.jpg, the picture that shows when somebody shares the link. node tools/sharecard.mjs
import { chromium } from 'playwright-core'; import { serve } from './serve.mjs'; const srv = await serve(9412);
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1200, height: 630 } }); let bad = 0; p.on('pageerror', e => { bad++; console.log('ERR', e.message); });
await p.addInitScript(() => { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 60); localStorage.setItem('nightturn.settings', JSON.stringify({ instant: 1, quality: 'high', volume: 0 })); });
await p.goto('http://localhost:9412/'); await p.waitForFunction(() => window.__nt && document.querySelector('#menu nav button'), null, { timeout: 200000 });
await p.evaluate(async () => {
  const { Game } = await import('/js/core/game.js'), ui = __nt.ui, m = document.getElementById('menu'); m.hidden = true; ui.pop(m); ui.titleOn = false; document.body.classList.remove('title');
  const g = window.G = __nt.g = new Game(ui.session(), { seed: 5, name: 'Sam Carter' }); g.clearHooks(); Object.assign(g.s, { power: 'emergency', chapter: 4, t: 160, energy: 100 }); ui.sync(g); __nt.scene.focus([17.6, 9.2], 12.6);
  const st = document.createElement('style'); st.textContent = `#game>*:not(#c):not(#vig){visibility:hidden!important}#c{filter:brightness(1.75) contrast(1.04)}#vig{opacity:.4}
    #share{position:fixed;inset:0;z-index:99;background:linear-gradient(90deg,#0b0a0ef5 0%,#0b0a0ecc 30%,#0b0a0e40 52%,#0b0a0e00 66%);color:#efe7d6;display:flex;flex-direction:column;justify-content:center;padding:0 0 10px 72px}
    #share h1{font:500 148px/.9 Alegreya,Georgia,serif;letter-spacing:-.015em;margin:0}#share p{font:400 35px/1.3 "Alegreya Sans",sans-serif;color:#d9cfbb;margin:34px 0 0;max-width:12.5em}`; document.head.append(st);
  const d = document.createElement('div'); d.id = 'share'; d.innerHTML = '<h1>Night<br>Turn</h1><p>You can\u2019t leave<br>until you\u2019re relieved.</p>'; document.body.append(d); await document.fonts.ready;
});
const f0 = await p.evaluate(() => __nt.scene.fr); await p.waitForFunction(f => __nt.scene.fr > f + 45, f0, { timeout: 120000 }); await p.screenshot({ path: 'game/share.jpg', type: 'jpeg', quality: 86 }); await b.close(); srv.close?.(); process.exit(bad ? 1 : 0);
