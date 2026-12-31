// Installing from an ordinary web page, such as GitHub Pages. Inside Claude there's a different way, in main.js.
export function webInstall(ui) {
  if (!/(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)) return;
  const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l); const i = document.createElement('link'); i.rel = 'icon'; i.href = 'icons/icon-192.png'; document.head.append(i);
  try { navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch { /* still plays without it */ }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ui.install = async () => { document.getElementById('installbtn')?.remove(); ui.install = null; await e.prompt(); }; if (ui.titleOn) ui.addInstall?.(); });
}
