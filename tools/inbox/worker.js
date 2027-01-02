// THE INBOX. The game sends the short version of somebody's play log here, and it goes in the owner's own database for his playtest board.
// It runs on Cloudflare's free plan. It only takes things in: there's no way to read anything back out of it. It doesn't keep anybody's address.
// The id is a long random one that only the player's own browser knows, so nobody can change or delete somebody else's.
import { clean } from '../../game/js/view/digest.js';
const MAX = 40000, SITE = 'https://deccyf.github.io', DAY = 864e5, ID = /^[a-z2-9]{24}$/;
export const TABLE = 'CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, made INTEGER NOT NULL, at INTEGER NOT NULL, data TEXT NOT NULL)';
export default {
  // The first thing that ever arrives finds there's no table yet, so it makes one and has another go.
  async fetch(q, env) { const again = q.clone(); try { return await take(q, env); } catch (e) { if (!/no such table/.test(String(e))) return new Response('Something went wrong.', { status: 500 }); await env.DB.prepare(TABLE).run(); return take(again, env); } },
};
async function take(q, env) {
    const from = q.headers.get('origin') || '', ok = from === (env.SITE || SITE), say = (n, t) => new Response(t, { status: n, headers: { 'access-control-allow-origin': env.SITE || SITE, 'cache-control': 'no-store', 'content-type': 'text/plain;charset=utf-8', 'x-content-type-options': 'nosniff' } });
    if (q.method !== 'POST') return say(405, 'This is where Night Turn sends play logs. There\u2019s nothing to see here.'); if (!ok) return say(403, 'Only the game can send things here.');
    if (+q.headers.get('content-length') > MAX) return say(413, 'Too big.'); const t = await q.text(); if (t.length > MAX) return say(413, 'Too big.'); let b; try { b = JSON.parse(t); } catch { return say(400, 'Not a play log.'); }
    if (Array.isArray(b?.gone)) { const l = b.gone.filter(x => ID.test(x)).slice(0, 10); if (l.length) await env.DB.batch(l.map(x => env.DB.prepare('DELETE FROM players WHERE id = ?').bind(x))); return say(200, 'Deleted.'); }
    const d = clean(b?.d), now = Date.now(); if (!d || !ID.test(d.id)) return say(400, 'Not a play log.');
    if (!await env.DB.prepare('SELECT 1 FROM players WHERE id = ?').bind(d.id).first()) { const n = await env.DB.prepare('SELECT COUNT(*) AS every, COALESCE(SUM(made > ?), 0) AS today FROM players').bind(now - DAY).first(); if (n.every >= 3000 || n.today >= 300) return say(429, 'Full up for now.'); } // so nobody can fill it with rubbish
    await env.DB.prepare('INSERT INTO players (id, made, at, data) VALUES (?1, ?2, ?2, ?3) ON CONFLICT (id) DO UPDATE SET at = excluded.at, data = excluded.data').bind(d.id, now, JSON.stringify(d)).run(); return say(200, 'Thank you.');
}
