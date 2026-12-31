import { chromium } from 'playwright-core'; import { serve } from './serve.mjs'; import fs from 'fs';
fs.mkdirSync('shots', { recursive: true }); const srv = await serve(8123);
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push('PAGE ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (['error','warning'].includes(m.type()) && !/fonts\.g|ERR_/.test(m.text())) errs.push('CON ' + m.text()); });
const shot = n => p.screenshot({ path: `shots/${n}.png` });
await p.goto('http://localhost:8123/'); await p.waitForTimeout(2500); await shot('01-title');
await p.click('#menu nav button >> text=Start the night'); await p.waitForTimeout(400); await p.fill('#myname', 'Sam Carter'); await shot('02-name'); await p.keyboard.press('Enter'); await p.waitForTimeout(4200);
await p.keyboard.press('Space'); await p.waitForTimeout(500); await shot('03-first-bubble');
for (let i = 0; i < 6; i++) { await p.keyboard.press('Space'); await p.waitForTimeout(250); }
await shot('04'); console.log(errs.slice(0, 8), await p.evaluate(() => ({ fps: Math.round(__nt.fps), t: document.getElementById('text').textContent, book: !document.getElementById('book').hidden })));
await b.close(); srv.close();
