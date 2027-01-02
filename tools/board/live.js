// Gets the play logs out of the owner's database, using the Cloudflare connector in his own Claude account.
// The tool that reads it is meant for looking at tables, so it cuts anything longer than 300 letters short, and it only gives back 20 rows.
// So everything's asked for in small pieces, as plain hex that nothing on the way can change, and put back together here.
import { clean } from './digest.js';
export const DB = '6635a499-bbbd-4594-b212-05404e4c8182', SERVER = 'Cloudflare', TOOL = 'd1_studio';
const CELL = 280, ROWS = 20, ID = /^[a-z2-9]{24}$/;
// sql has to give back one piece of text. wide is how many pieces there are to a row.
export const piece = (sql, from, wide) => `WITH RECURSIVE t(x) AS MATERIALIZED (SELECT hex(CAST((${sql}) AS BLOB))), r(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM r WHERE i < ${ROWS - 1}) SELECT i, length(x) AS n, ${Array.from({ length: wide }, (_, c) => `substr(x, ${1 + from + c * CELL} + i * ${wide * CELL}, ${CELL}) AS c${c}`).join(', ')} FROM t, r WHERE ${from} + i * ${wide * CELL} < length(x) ORDER BY i`;
// The answer might be in any of these places. The right one has every piece in it, and none of them cut short.
function rowsIn(r) {
  const l = [r?.structuredContent, r?.payload, ...(r?.content || []).map(c => c?.text)], out = []; let err = '';
  for (let v of l) { if (typeof v === 'string') try { v = JSON.parse(v); } catch { continue; } const a = v?.answer || v?.result || v; if (typeof a?.error === 'string') err = a.error; if (Array.isArray(a?.rows)) out.push(a.rows.map(x => Array.isArray(x) ? x : (a.columns || Object.keys(x)).map(k => x[k]))); } if (!out.length && err) throw Object.assign(new Error(err), { code: 'tool_error' }); return out; // it says what's wrong in an ordinary answer
}
async function text(call, sql, o) {
  let hex = '', all = null; while (all === null || hex.length < all) {
    const wide = o.wide, r = await call(piece(sql, hex.length, wide)).catch(e => { if (e?.code === 'response_too_large' && o.wide > 2) { o.wide = Math.ceil(o.wide / 2); return null; } throw e; }); if (!r) continue;
    let got = null, n = 0; for (const rows of rowsIn(r)) { n = +rows[0]?.[1] || 0; const s = rows.map(x => x.slice(2, 2 + wide).map(c => c ?? '').join('')).join(''), want = Math.min(n - hex.length, ROWS * wide * CELL); if (s.length === want && /^[0-9A-F]*$/.test(s)) { got = s; break; } }
    if (got === null) { if (rowsIn(r).some(x => !x.length)) return ''; if (o.wide > 2) { o.wide = Math.ceil(o.wide / 2); continue; } throw new Error('The play logs came back in bits.'); }
    if (all !== null && n !== all) throw Object.assign(new Error('Somebody sent one while it was looking.'), { again: true }); all = n; hex += got;
  }
  return new TextDecoder().decode(Uint8Array.from(hex.match(/../g) || [], h => parseInt(h, 16)));
}
// have: what the page has already, by id, as { at, d }. Comes back with everybody who's in there now, and only asks for the ones that have changed.
export async function look(call, have = new Map(), again = 2) {
  const o = look.o ||= { wide: 20 }; try {
    const l = JSON.parse(await text(call, 'SELECT json_group_array(json_array(id, at)) FROM players', o) || '[]').filter(x => ID.test(x[0])), out = new Map(), need = []; for (const [id, at] of l) { const h = have.get(id); h && h.at === at ? out.set(id, h) : need.push(id); }
    for (let i = 0; i < need.length; i += 10) { const got = JSON.parse(await text(call, `SELECT json_group_array(json_array(id, at, json(data))) FROM players WHERE id IN (${need.slice(i, i + 10).map(x => `'${x}'`).join(', ')})`, o) || '[]'); for (const [id, at, raw] of got) { const d = clean(raw); if (d && d.id === id) out.set(id, { at, d }); } }
    return out;
  } catch (e) { if (/no such table/i.test(e?.message || '')) return new Map(); if (e?.again && again) return look(call, have, again - 1); throw e; } // no table means that nobody's ever sent one
}

// The other way in: the same board on an ordinary web page, with the owner's secret code on the end of the address. Nobody gets anything without it.
export const INBOX = 'https://night-turn.declanfinch777.workers.dev/';
export async function web(code) {
  const r = await fetch(INBOX, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ see: code }), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw Object.assign(new Error(await r.text().catch(() => '')), { code: r.status === 403 ? 'wrong_link' : 'later' });
  const out = new Map(); for (const [id, at, raw] of await r.json()) { const d = clean(raw); if (d && d.id === id) out.set(id, { at, d }); } return out;
}
// What's been sorted, and who's been taken off, is kept in this browser instead.
export function shelf() {
  const K = 'nt.board', all = (() => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } })(), subs = {}, tell = c => subs[c]?.({ docs: Object.entries(all[c] || {}).map(([id, v]) => ({ id, data: () => v })) }), keep = c => { localStorage.setItem(K, JSON.stringify(all)); tell(c); };
  return { collection: c => ({ onSnapshot(f) { subs[c] = f; tell(c); } }), doc(p) { const [c, id] = p.split('/'); return { async set(v) { (all[c] ||= {})[id] = v; keep(c); }, async delete() { if (all[c]) delete all[c][id]; keep(c); } }; } };
}
