// game/js/view/digest.js
var str = (x, n = 120) => String(x ?? "").slice(0, n);
var num = (x) => Number.isFinite(+x) ? +x : 0;
function clean(x) {
  const o = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {}, a = (v, n) => Array.isArray(v) ? v.slice(0, n) : [], i = (v, lo = 0, hi = 1e5) => Math.max(lo, Math.min(hi, Math.round(num(v) * 10) / 10)), on = (v) => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v) ? v : "", d = o(x), id = str(d.id, 40).replace(/[^\w-]/g, ""), ch = (v) => Math.round(i(v, -1, 18));
  if (!id) return null;
  const nights = {}, chapters = {};
  for (const w of [1, 2, 3, 4]) {
    const N = o(d.nights)[w];
    if (N) nights[w] = { tries: a(o(N).tries, 12).map(o).map((t) => ({ at: on(t.at), end: str(t.end, 40), total: i(t.total, 0, 1e3), e: i(t.e, 0, 400), team: i(t.team, 0, 200), notes: i(t.notes, 0, 200), boss: i(t.boss, 0, 200), how: str(t.how, 10), diff: str(t.diff, 10), mins: i(t.mins), wrote: i(t.wrote, 0, 99), useful: i(t.useful, 0, 99) })), reach: ch(o(N).reach), best: i(o(N).best, 0, 1e3), mins: i(o(N).mins) };
  }
  for (let n = 0; n <= 18; n++) if (o(d.chapters)[n]) chapters[n] = i(d.chapters[n], 0, 600);
  return {
    id,
    name: str(d.name, 28).trim() || "No name",
    first: on(d.first),
    last: on(d.last),
    mins: i(d.mins),
    early: i(d.early, 0, 99),
    nights,
    chapters,
    stop: d.stop ? { n: ch(o(d.stop).n), clock: str(o(d.stop).clock, 5) } : null,
    sits: a(d.sits, 30).map(o).map((s) => ({ at: on(s.at), mins: i(s.mins), card: str(s.card, 60), screen: str(s.screen, 24), pic: str(s.pic, 12), diff: str(s.diff, 10), fps: i(s.fps, 0, 999), low: i(s.low, 0, 999) })),
    issues: a(d.issues, 50).map(o).filter((e) => ["broke", "slowpc", "left", "stuck", "slow"].includes(e.kind) && /^\w{4,16}$/.test(e.k)).map((e) => ({ k: e.k, kind: e.kind, text: str(e.text, 220), size: i(e.size), times: i(e.times, 1, 999), n: ch(e.n), ...e.took ? { took: i(e.took) } : {}, ...e.pick ? { pick: str(e.pick, 70) } : {}, ...e.kind === "slowpc" ? { fps: i(e.fps, 0, 999), low: i(e.low, 0, 999), card: str(e.card, 60), pic: str(e.pic, 12) } : {} })),
    think: a(d.think, 60).map(o).map((t) => ({ n: ch(t.n), clock: str(t.clock, 5), text: str(t.text, 300) })),
    book: a(d.book, 40).map(o).map((b) => ({ t: str(b.t, 5), x: str(b.x, 160), sure: b.sure ? 1 : 0, out: b.out ? 1 : 0 })),
    total: i(d.total, 0, 4e3)
  };
}

// tools/inbox/worker.js
var MAX = 4e4;
var SITE = "https://deccyf.github.io";
var DAY = 864e5;
var ID = /^[a-z2-9]{24}$/;
var TABLE = "CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, made INTEGER NOT NULL, at INTEGER NOT NULL, data TEXT NOT NULL)";
var worker_default = {
  // The first thing that ever arrives finds there's no table yet, so it makes one and has another go.
  async fetch(q, env) {
    const again = q.clone();
    try {
      return await take(q, env);
    } catch (e) {
      if (!/no such table/.test(String(e))) return new Response("Something went wrong.", { status: 500 });
      await env.DB.prepare(TABLE).run();
      return take(again, env);
    }
  }
};
async function take(q, env) {
  const from = q.headers.get("origin") || "", ok = from === (env.SITE || SITE), say = (n, t2) => new Response(t2, { status: n, headers: { "access-control-allow-origin": env.SITE || SITE, "cache-control": "no-store", "content-type": "text/plain;charset=utf-8", "x-content-type-options": "nosniff" } });
  if (q.method !== "POST") return say(405, "This is where Night Turn sends play logs. There’s nothing to see here.");
  if (!ok) return say(403, "Only the game can send things here.");
  if (+q.headers.get("content-length") > MAX) return say(413, "Too big.");
  const t = await q.text();
  if (t.length > MAX) return say(413, "Too big.");
  let b;
  try {
    b = JSON.parse(t);
  } catch {
    return say(400, "Not a play log.");
  }
  if (Array.isArray(b?.gone)) {
    const l = b.gone.filter((x) => ID.test(x)).slice(0, 10);
    if (l.length) await env.DB.batch(l.map((x) => env.DB.prepare("DELETE FROM players WHERE id = ?").bind(x)));
    return say(200, "Deleted.");
  }
  const d = clean(b?.d), now = Date.now();
  if (!d || !ID.test(d.id)) return say(400, "Not a play log.");
  if (!await env.DB.prepare("SELECT 1 FROM players WHERE id = ?").bind(d.id).first()) {
    const n = await env.DB.prepare("SELECT COUNT(*) AS every, COALESCE(SUM(made > ?), 0) AS today FROM players").bind(now - DAY).first();
    if (n.every >= 3e3 || n.today >= 300) return say(429, "Full up for now.");
  }
  await env.DB.prepare("INSERT INTO players (id, made, at, data) VALUES (?1, ?2, ?2, ?3) ON CONFLICT (id) DO UPDATE SET at = excluded.at, data = excluded.data").bind(d.id, now, JSON.stringify(d)).run();
  return say(200, "Thank you.");
}
export {
  TABLE,
  worker_default as default
};
