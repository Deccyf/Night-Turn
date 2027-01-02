// Turns one saved play log into the short version that the playtest board keeps: scores, playtime, how far they got, and what went wrong.
// No page in here, so node can check it: node tools/board/check.mjs some-play-log.json
export const CH = ['Last early turn', 'Handover', 'Last trains', 'The old unit calls in', 'Lights out', 'Erased', 'First train', 'The gate', 'Good reasons', 'One more than you\u2019ve got', 'Signing out', 'Weather warning', 'All at once', 'The long one', 'Pick up the pieces', 'Last of four', 'Out of order', 'The message', 'Six o\u2019clock'];
export const NIGHT = ['', 'One: Handover', 'Two: Visitors', 'Three: Disruption', 'Four: Last of Four'], FIRST = [0, 1, 7, 11, 15], LAST = [0, 6, 10, 14, 18];
export const nightOf = n => n < 1 ? 0 : n < 7 ? 1 : n < 11 ? 2 : n < 15 ? 3 : 4;
export const BOSS = { rest: 'won', held: 'part won', in: 'lost', caught: 'won', loose: 'lost', fixed: 'won', stopped: 'lost', handed: 'won', kept: 'lost' };
const DIFF = { easy: 'Gentle', normal: 'Normal', hard: 'Harsh' }, PIC = { low: 'Lower', high: 'High', ultra: 'Highest' };
const str = (x, n = 120) => String(x ?? '').slice(0, n), num = x => Number.isFinite(+x) ? +x : 0, mid = l => l.length ? [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)] : 0;
export const secs = s => s < 60 ? `${Math.round(s)} seconds` : `${Math.floor(s / 60)} min ${Math.round(s % 60) ? Math.round(s % 60) + ' s' : ''}`.trim();
export const hash = t => { let a = 5381, b = 52711; for (const c of String(t)) { const k = c.codePointAt(0); a = (a * 33 ^ k) >>> 0; b = (b * 31 + k) >>> 0; } return a.toString(36) + b.toString(36); };
const card = c => { const m = /ANGLE \([^,]*,\s*([^,(]+(?:\([RTM]+\)[^,(]*)*)/.exec(c); return str((m ? m[1] : c).replace(/\((R|TM|C)\)/gi, '').replace(/\s*(Direct3D|OpenGL|vs_).*$/i, '').replace(/\s+/g, ' ').trim(), 60) || 'Not known'; };
// Chapter number from a "part" line. Older logs didn't write the number down, so go by the title, and then by which night it was.
const chap = e => { if (Number.isInteger(e[5]) && e[5] > 0) return e[5]; const i = CH.indexOf(e[4]); if (i >= 0) return i; const [n, c] = String(e[2]).split('.').map(Number); return n === 1 && c >= 1 && c <= 6 ? c : n > 1 && c >= 7 && c <= 18 ? c : -1; };
export function digest(raw) {
  if (!raw || raw.v !== 1 || !Array.isArray(raw.sits)) throw new Error('not a play log');
  const sits = raw.sits.filter(s => s && Array.isArray(s.ev) && s.ev.length), D = { id: str(raw.id || hash((sits[0]?.at || '') + (sits[0]?.card || '') + (raw.who || '')), 24).replace(/[^\w-]/g, ''), name: str(raw.who || '', 24).trim() || 'No name', first: str(sits[0]?.at, 16), last: str(sits.at(-1)?.at, 16), mins: 0, early: 0, nights: {}, chapters: {}, stop: null, sits: [], issues: [], think: [], book: [] };
  let open = null, n = -1, took = 0; const bad = {}, put = (k, kind, text, size, o) => { const was = bad[k]; if (was) { was.times++; if (size > was.size) Object.assign(was, { size, text, ...o }); } else bad[k] = { k: hash(k), kind, text, size, times: 1, n, ...o }; };
  const shutCh = () => { if (n >= 0 && took > 5) (D.chapters[n] ||= []).push(Math.round(took / 6) / 10); took = 0; };
  for (const S of sits) {
    let prev = num(S.ev[0][0]), away = false, play = 0; const fps = [];
    for (const e of S.ev) {
      if (!Array.isArray(e)) continue; const t = num(e[0]), d = away ? 0 : Math.max(0, Math.min(t - prev, 180)); prev = t; play += d; took += d; if (open) open.s += d; const k = e[1];
      if (k === 'away') away = true; else if (k === 'back') away = false;
      else if (k === 'part') {
        const c = chap(e); if (c < 0) continue; if (c === 0) { shutCh(); n = 0; D.early++; open = null; continue; } if (c === n && open) continue;
        shutCh(); n = c; const w = nightOf(c); if (!open || open.w !== w || c === FIRST[w]) { open = { w, s: 0 }; } open.n = c; open.clock = str(e[3], 5); (D.nights[w] ||= { tries: [], reach: 0 }).reach = Math.max(D.nights[w].reach, c);
      } else if (k === 'end') {
        const o = e[5] || {}, sc = o.score || {}, w = nightOf(n) || num(String(e[2]).split('.')[0]) || 1; shutCh(); (D.nights[w] ||= { tries: [], reach: n }).tries.push({ at: str(S.at, 16), end: str(o.title || e[4], 40), total: num(sc.total), e: num(sc.end), team: num(sc.team), notes: num(sc.notes), boss: num(sc.boss), how: BOSS[sc.how] || '', diff: DIFF[o.diff] || '', mins: Math.round((open?.s || 0) / 60), wrote: num(o.notes), useful: num(o.useful) }); D.nights[w].reach = LAST[w]; open = null; n = -1;
      } else if (k === 'fps') fps.push([num(e[2]), num(e[3])]);
      else if (k === 'err') put(`err:${str(e[2], 160)}|${str(e[3], 40)}`, 'broke', `${str(e[2], 160)}${e[3] ? ` (${str(e[3], 40)})` : ''}`, 1, { n });
      else if (k === 'pause' && num(e[2]) >= 45) { const m = { crew: 'while giving out jobs', ask: 'at a question', story: 'while people were talking' }[e[3]] || 'with nothing on the screen to answer'; put(`pause:${n}:${e[3]}`, 'stuck', `Stopped ${m}`, num(e[2]), { n, took: num(e[2]) }); }
      else if (k === 'ans' && num(e[4]) >= 30) put(`ask:${str(e[2], 40)}`, 'slow', e[5] ? `Slow to answer \u201c${str(e[5], 90)}\u201d` : `Slow to answer a question (${str(e[2], 40)})`, num(e[4]), { n, took: num(e[4]), pick: str(e[6], 70) });
      else if (k === 'goend' && num(e[2]) >= 100) put(`go:${n}`, 'slow', 'Took a long time giving out jobs', num(e[2]), { n, took: num(e[2]) });
      else if (k === 'think') D.think.push({ n: chap([0, 0, e[2], '', '', 0]) > 0 ? chap([0, 0, e[2], '', '', 0]) : n, clock: str(e[3], 5), text: str(e[4], 300) });
      else if (k === 'book' && Array.isArray(e[2])) D.book = e[2].slice(0, 40).map(b => ({ t: str(b[0], 5), x: str(b[1], 160), sure: b[2] ? 1 : 0, out: b[3] ? 1 : 0 }));
    }
    const avg = mid(fps.map(f => f[0])), low = mid(fps.map(f => f[1])), pic = PIC[S.set?.quality] || str(S.set?.quality, 12), gpu = card(str(S.card, 120)); D.mins += play / 60;
    D.sits.push({ at: str(S.at, 16), mins: Math.round(play / 60), card: gpu, screen: str(S.screen, 24), pic, diff: DIFF[S.set?.difficulty] || '', fps: avg, low });
    if (avg && avg < 50) put('fps', 'slowpc', `Ran at about ${avg} frames a second`, 100 - avg, { n: -1, fps: avg, low, card: gpu, pic });
  }
  shutCh(); D.mins = Math.round(D.mins); for (const k in D.chapters) D.chapters[k] = mid(D.chapters[k]);
  for (const N of Object.values(D.nights)) { N.tries = N.tries.slice(-12); N.best = Math.max(0, ...N.tries.map(t => t.total)); N.mins = N.tries.length ? N.tries[N.tries.map(t => t.total).indexOf(N.best)].mins : 0; }
  if (open) { D.stop = { n: open.n, clock: open.clock }; if (!D.nights[open.w].tries.length) put(`stop:${open.n}`, 'left', 'Hasn\u2019t finished the night', 1, { n: open.n }); }
  const W = { broke: 5, slowpc: 4, left: 3, stuck: 2, slow: 1 }; D.issues = Object.values(bad).sort((a, b) => W[b.kind] - W[a.kind] || b.size - a.size).slice(0, 50); D.sits = D.sits.slice(-30); D.think = D.think.slice(-60); D.total = Object.values(D.nights).reduce((t, N) => t + N.best, 0); return D;
}
