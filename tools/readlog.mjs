// Reads a play log that somebody's saved from Settings, and says in plain words what happened. node tools/readlog.mjs night-turn-play-log.json [all]
import fs from 'fs';
const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), all = process.argv[3] === 'all', NM = { you: 'you', graham: 'Graham', priya: 'Priya', callum: 'Callum', y: 'you', g: 'Graham', p: 'Priya', c: 'Callum' }, PART = { '1.1': 'One: Handover', '1.2': 'One: chapter 2', '1.3': 'One: chapter 3', '1.4': 'One: Lights out', '1.5': 'One: Erased', '1.6': 'One: First train', '1.0': 'The early turn' };
const m = s => s < 60 ? Math.round(s) + 's' : `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, '0')}s`, med = l => l.length ? [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)] : 0, tot = l => l.reduce((a, b) => a + b, 0), name = k => PART[k] || `Night ${k.replace('.', ', chapter ')}`;
for (const [i, S] of D.sits.entries()) {
  const E = S.ev; if (!E.length) continue; console.log(`\n===== Sitting ${i + 1}: ${S.at.replace('T', ' ')}, ${m(E.at(-1)[0] - E[0][0])} =====\n${S.card}\n${S.screen}, picture on ${S.set.quality}, difficulty ${S.set.difficulty}`);
  const fps = E.filter(e => e[1] === 'fps'); if (fps.length) console.log(`Frame rate: usually ${med(fps.map(e => e[2]))}, slowest moments ${med(fps.map(e => e[3]))}. Worst half minute: ${Math.min(...fps.map(e => e[2]))}.`);
  const parts = []; let cur = null; const open = (k, t) => { cur = { k, t, e: [] }; parts.push(cur); };
  for (const e of E) { if (e[1] === 'part') { const k = e[2]; if (!cur || cur.k !== k) open(k, e[0]); } (cur || (open('-', e[0]), cur)).e.push(e); }
  for (const [n, p] of parts.entries()) {
    const end = parts[n + 1]?.t ?? E.at(-1)[0], of = k => p.e.filter(e => e[1] === k), goes = of('goend'), dos = of('do').filter(e => e[3] !== 'end'), says = of('say'), ans = of('ans'), used = {}; for (const d of dos) used[NM[d[2]] || d[2]] = (used[NM[d[2]] || d[2]] || 0) + 1; if (p.k === '-') continue;
    console.log(`\n${name(p.k)}: ${m(end - p.t)}`); if (goes.length) console.log(`  ${goes.length} goes, about ${m(med(goes.map(e => e[2])))} each (longest ${m(Math.max(...goes.map(e => e[2])))}), ${(dos.length / goes.length).toFixed(1)} jobs a go. ${Object.entries(used).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    const idle = {}; for (const g of goes) for (const c of g[3] || '') idle[NM[c]] = (idle[NM[c]] || 0) + 1; if (goes.length && Object.keys(idle).length) console.log(`  Left with nothing to do: ${Object.entries(idle).map(([k, v]) => `${k} ${v} times`).join(', ')}`);
    if (says.length) console.log(`  ${says.length} lines, ${m(tot(says.map(e => e[3])))} of talking. ${ans.length} choices, ${m(tot(ans.map(e => e[4])))} deciding. ${of('note').length} notes.`);
    const slow = [...ans.filter(e => e[4] > 20).map(e => [e[4], `choice "${e[2]}" (they picked "${e[3]}")`]), ...says.filter(e => e[3] > 15).map(e => [e[3], `${NM[e[2]] || e[2] || 'a voice'}: "${e[4]}\u2026"`])].sort((a, b) => b[0] - a[0]).slice(0, all ? 99 : 4); for (const [t, w] of slow) console.log(`  Took a while (${m(t)}): ${w}`);
    for (const e of of('pause')) console.log(`  Stopped for ${m(e[2])}${e[3] === 'crew' ? ' while giving out jobs' : e[3] === 'ask' ? ' at a choice' : e[3] === 'story' ? ' while people were talking' : ''}`);
    const rel = of('relief').filter(e => e[2] === 'desk').length; if (rel) console.log(`  The Relief got to the desk ${rel} time${rel > 1 ? 's' : ''}`);
    for (const e of of('boss').filter((e, i, l) => l[i + 1]?.[2] !== e[2] || i === l.length - 1)) console.log(`  Boss "${e[2]}": got to round ${e[3]}, score ${e[4]}`);
    for (const e of of('end')) console.log(`  THE END: ${e[4]} at ${e[3]}. ${e[5]?.notes} notes, ${e[5]?.useful} of them useful. Confidence ${e[5]?.conf}.`); for (const e of of('left')) console.log(`  LEFT the night at ${e[3]}`);
    for (const e of of('think')) console.log(`  THEY SAID (${e[3]}): "${e[4]}"`); for (const e of of('err')) console.log(`  ERROR: ${e[2]} ${e[3] || ''}`);
  }
  const b = E.filter(e => e[1] === 'book').at(-1); if (b && all) console.log('\nTheir notebook:\n' + b[2].map(n => `  ${n[0]} ${n[2] ? ' ' : '?'} ${n[1]}${n[3] ? ' (struck out)' : ''}`).join('\n'));
  const last = E.at(-1); console.log(`\nLast thing that happened: ${last.slice(1, 5).join(' ')}`);
}
