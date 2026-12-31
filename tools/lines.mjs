// Every spoken line and every choice, in order, so they can be read as a script. node tools/lines.mjs [file]
import fs from 'fs'; const dir = 'game/js/content/', want = process.argv[2];
for (const f of fs.readdirSync(dir).filter(f => !want || f.startsWith(want))) {
  const src = fs.readFileSync(dir + f, 'utf8').split('\n'); console.log('\n##### ' + f);
  src.forEach((l, i) => { const re = /'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g; let m; const out = []; while ((m = re.exec(l))) { const t = (m[1] ?? m[2]).replace(/\\u([0-9a-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\[\[|\]\]/g, ''); if (/\s/.test(t) && t.length > 7 || /^[A-Z][a-z]+[.?!]$/.test(t)) { const who = l.slice(0, m.index).match(/say\('(\w+)', $/)?.[1] || l.slice(0, m.index).match(/(\w+): $/)?.[1] || ''; out.push((who ? who + ': ' : '') + t); } } if (out.length) console.log((i + 1) + '| ' + out.join('\n    ')); });
}
