// Does your answer get said out loud, does the bubble go by itself, and does "Carry on by themselves" work? node tools/voicecheck.mjs
import { chromium } from 'playwright-core'; import { serve } from './serve.mjs';
const port = 8700 + Math.floor(Math.random() * 90), srv = await serve(port), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let bad = 0; const ok = (t, x) => { console.log(x ? 'ok ' : 'NO ', t); if (!x) bad++; };
for (const flow of [0, 1]) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(f => { window.requestAnimationFrame = h => setTimeout(() => h(performance.now()), 110); localStorage.setItem('nightturn.settings', JSON.stringify({ volume: 0, quality: 'low', flow: f })); }, flow);
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.__nt && document.querySelector('#menu nav button'), null, { timeout: 200000 });
  await p.evaluate(async () => {
    const { Game } = await import('/js/core/game.js'), ui = __nt.ui; document.getElementById('menu').hidden = true; ui.titleOn = false; document.body.classList.remove('title'); ui.hinted = { gate: 1, notes: 1, trust: 1, light: 1, turn: 1 };
    const g = window.G = __nt.g = new Game(ui, { seed: 5, name: 'Sam Carter' }); Object.assign(g.s, { night: 1, part: 2, chapter: 2, t: 114 }); ui.sync(g); window.log = []; const t0 = performance.now(), L = x => window.log.push([Math.round(performance.now() - t0), x]);
    (async () => { await g.say('ellen', 'Is it all right if I sit in the waiting room? There’s a heater in there.', { style: 'phone' }); L('ellen done');
      await g.decide({ id: 'vc', prompt: 'Somebody ought to stay with the train.', options: [{ id: 'go', s: 'You go and get warm.', run: async () => { L('answered'); await g.say('ellen', 'Bless you, Control. I’ll be in the waiting room if you want me.', { style: 'phone' }); L('reply done'); } }, { id: 'no', s: 'Stay with it.', run: () => {} }] }); L('end'); })();
  });
  const S = () => p.evaluate(() => { const $ = i => document.getElementById(i), v = i => $(i) && !$(i).hidden; return { b: v('bubble') ? $('who').textContent + ': ' + $('text').textContent : '', c: v('choose'), log: window.log.map(x => x.join(' ')) }; });
  let own = false, keys = 0, s; const t0 = Date.now(); let held = 0;
  while (Date.now() - t0 < 200000) {
    s = await S(); if (s.log.at(-1)?.endsWith(' end')) break; if (s.b.startsWith('Sam') || /^You/.test(s.b)) { if (!own) { await p.waitForTimeout(250); await p.screenshot({ path: `shots/voice-${flow}.png` }); } own = s.b; await p.waitForTimeout(100); continue; }
    if (s.c) { await p.waitForTimeout(900); await p.keyboard.press('Digit1'); await p.waitForTimeout(200); continue; }
    if (s.b && !flow && ++held > 30) { await p.keyboard.press('Space'); keys++; held = 0; } await p.waitForTimeout(100);
  }
  console.log(s.log.join(' | ')); ok(`your answer was said: ${own}`, own); ok('the whole exchange finished', s.log.at(-1)?.endsWith(' end')); ok(flow ? 'and nobody pressed anything' : `Space was needed for other people’s lines (${keys})`, flow ? keys === 0 : keys > 0); ok('no errors ' + errs, !errs.length); await p.close();
}
console.log(bad ? bad + ' wrong' : 'All fine.'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
