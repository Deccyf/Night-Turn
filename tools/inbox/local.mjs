// The inbox, running on this computer, with a small database in memory. Used by check.mjs and tools/sendcheck.mjs.
import http from 'http'; import { DatabaseSync } from 'node:sqlite'; import worker, { TABLE } from './worker.js';
export function inbox(site, bare) {
  const db = new DatabaseSync(':memory:'); if (!bare) db.exec(TABLE);
  const prep = sql => { let s_; const st = { get: (...a) => (s_ ||= db.prepare(sql)).get(...a), run: (...a) => (s_ ||= db.prepare(sql)).run(...a) }; const o = { a: [], bind(...a) { return { ...o, a }; }, async first() { return st.get(...this.a) ?? null; }, async run() { return st.run(...this.a); } }; return o; };
  const env = { SITE: site, DB: { prepare: prep, batch: async l => { for (const s of l) await s.run(); } } };
  return { db, env, send: (body, o = {}) => worker.fetch(new Request('https://inbox.test/', { method: o.method || 'POST', headers: { origin: o.from ?? site, ...(o.headers || {}) }, body: o.method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body) }), env), rows: () => db.prepare('SELECT * FROM players').all().map(r => ({ ...r, data: JSON.parse(r.data) })),
    listen: port => new Promise(res => { const s = http.createServer(async (q, r) => { const b = []; for await (const c of q) b.push(c); const x = await worker.fetch(new Request('http://localhost' + q.url, { method: q.method, headers: Object.fromEntries(Object.entries(q.headers).filter(([k]) => ['origin', 'content-type'].includes(k))), body: ['GET', 'HEAD'].includes(q.method) ? undefined : Buffer.concat(b) }), env); r.writeHead(x.status, Object.fromEntries(x.headers)); r.end(await x.text()); }).listen(port, () => res(s)); }) };
}
