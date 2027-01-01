// Plays the early turn in the real page, doing what the yellow box says, and photographs every step. node tools/earlyweb.mjs [W H]
import { chromium } from 'playwright-core'; import { serve } from './serve.mjs';
const [, , W = 1280, H = 720] = process.argv, port = 8600 + Math.floor(Math.random() * 90), srv = await serve(port), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } }), errs = []; p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1]));
await p.addInitScript(() => { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 140); if (!localStorage.getItem('nightturn.settings')) localStorage.setItem('nightturn.settings', JSON.stringify({ instant: 1, volume: 0, quality: 'low' })); });
const ready = () => p.waitForFunction(() => window.__nt && document.querySelector('#menu nav button'), null, { timeout: 200000 });
await p.goto(`http://localhost:${port}/`); await ready(); await p.waitForTimeout(1500); await p.screenshot({ path: 'shots/e-00-menu.png' }); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.fill('#myname', 'Sam Carter'); await p.keyboard.press('Enter');
let n = 0, last = '', t0 = Date.now(), quiet = 0; const shot = async k => p.screenshot({ path: `shots/e-${String(++n).padStart(2, '0')}-${k}.png` });
while (Date.now() - t0 < 1200000) {
  const s = await p.evaluate(() => { const $ = i => document.getElementById(i), v = i => $(i) && !$(i).hidden; return { end: !!document.querySelector('.endcard'), coach: v('coach') ? $('coach').firstChild.innerText.replace(/\n/g, ' | ') : '', teach: __nt.ui.teach, bubble: v('bubble') ? $('who').textContent + ': ' + $('text').textContent : '', choose: v('choose') ? [...document.querySelectorAll('#choose .opts button')].map(b => b.innerText) : null, panel: v('panel'), tiles: !!__nt.ui.tiles, book: __nt.ui.bookOpen, tokens: __nt.ui.now?.tokens?.length || 0, noted: __nt.g?.noted?.(501) }; });
  if (s.end) { await shot('end'); console.log('FINISHED', Math.round((Date.now() - t0) / 1000) + 's'); break; }
  if (s.coach && s.coach !== last) { last = s.coach; console.log('*', s.coach); await p.waitForTimeout(400); await shot('step'); }
  if (s.teach) { const k = /Looking/.test(s.coach) ? 'KeyQ' : /The Line/.test(s.coach) ? 'Tab' : /camera/.test(s.coach) ? 'KeyC' : /Put it away/.test(s.coach) ? 'Escape' : null; if (k) await p.keyboard.press(k); await p.waitForTimeout(900); continue; }
  if (s.choose) { await p.waitForTimeout(400); const i = Math.max(0, s.choose.findIndex(t => /seaside|Cold Ashing|umbrella in it|Take the umbrella|end peg/.test(t))); console.log('  >', s.choose[i]); await p.keyboard.press('Digit' + (i + 1)); }
  else if (s.tiles) { await shot('tiles'); await p.evaluate(() => { const t = __nt.ui.tiles.sort((a, b) => Math.hypot(a.x - 22, a.z - 6) - Math.hypot(b.x - 22, b.z - 6))[0]; __nt.ui.cur = t; }); await p.keyboard.press('Enter'); }
  else if (s.panel) { await shot('panel'); await p.locator('#panel button:not([disabled])').first().click({ timeout: 4000 }).catch(() => {}); }
  else if (s.bubble && s.tokens && !s.noted && /Ellen/.test(s.bubble)) { await p.keyboard.press('KeyN'); await p.waitForTimeout(300); for (const c of await p.locator('#chips button').all()) await c.click(); await shot('notebook'); await p.click('#notego'); await p.waitForTimeout(500); await shot('written'); }
  else if (s.bubble) { await p.keyboard.press('Space'); quiet = 0; }
  await p.waitForTimeout(260); if (errs.length) { console.log('ERRORS', errs); break; }
}
await p.click('.endcard .main').catch(() => {}); await p.waitForTimeout(1500); await p.screenshot({ path: 'shots/e-98-menu.png' }); console.log(await p.evaluate(() => localStorage.getItem('nightturn.early')));
// and leaving half way through
await p.click('#menu nav button >> text=Choose a night'); await p.waitForTimeout(500); await p.screenshot({ path: 'shots/e-99-list.png' }); await p.keyboard.press('Digit1'); await p.waitForTimeout(3000); await p.click('#coach button').catch(e => console.log('NO LEAVE BUTTON')); await p.waitForTimeout(1500); console.log('after leaving:', await p.evaluate(() => [document.body.className, document.querySelectorAll('#menu nav button').length, localStorage.getItem('nightturn.early')]), errs);
await b.close(); srv.close(); process.exit(errs.length ? 1 : 0);
