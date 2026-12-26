// Where the planks of the bridge are kept. With DATABASE_URL: in Postgres, so that they outlast a restart or a new version. Without it: in planks.json next to the uploaded films.
import fs from "node:fs"; import path from "node:path";
const row = q => ({ n: q.n, a: q.a, b: q.b, line: q.line, task: q.task, at: q.at instanceof Date ? q.at.toISOString() : q.at, ...(q.hidden ? { hidden: true } : {}) });
const blank = q => q.hidden ? { ...q, a: "", b: "", line: "" } : q;
export function openPlanks(env, dir) {
  // planks.seed.json holds planks saved from an earlier place; it is used only when there are none yet
  const seed = () => { try { const l = JSON.parse(fs.readFileSync(new URL("./planks.seed.json", import.meta.url))); return (l.planks || l).map(row); } catch { return []; } };
  if (env.DATABASE_URL) {
    let pool; const sql = async (q, v) => { if (!pool) { pool = new (await import("pg")).default.Pool({ connectionString: env.DATABASE_URL, max: 3, connectionTimeoutMillis: 15000, idleTimeoutMillis: 30000 }); pool.on("error", e => console.error("database:", e.message)); } return (await pool.query(q, v)).rows; };
    const put = q => sql("insert into planks (a, b, line, task, at, hidden) values ($1, $2, $3, $4, $5, $6) returning *", [q.a, q.b, q.line, q.task, q.at, !!q.hidden]);
    let count = 0, line = Promise.resolve(); const turn = f => (line = line.then(f, f));   // one after the other, so that numbers follow each other
    return {
      load: () => turn(async () => { await sql("create table if not exists planks (id serial primary key, a text not null, b text not null, line text not null, task text not null, at timestamptz not null default now(), hidden boolean not null default false)"); let l = await sql("select * from planks order by id"); if (!l.length) { for (const q of seed()) await put(q); l = await sql("select * from planks order by id"); } count = l.length; return l.map((q, i) => blank(row({ ...q, n: i + 1 }))); }),
      add: q => turn(async () => { const [k] = await put(q); return row({ ...k, n: ++count }); }),
      hide: n => turn(() => sql("update planks set hidden = true, a = '', b = '', line = '' where id = (select id from planks order by id offset $1 limit 1)", [n - 1])),
      close: () => { pool?.end().catch(() => {}); },
    };
  }
  const file = path.join(dir, "planks.json"); let list = [];
  const keep = () => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file + ".new", JSON.stringify(list, null, 1)); fs.renameSync(file + ".new", file); };
  return {
    load: async () => { try { list = JSON.parse(fs.readFileSync(file)); } catch { list = seed(); } return list.map(q => ({ ...q })); },
    add: async q => { const k = row({ ...q, n: list.length + 1 }); list.push(k); keep(); return { ...k }; },
    hide: async n => { list = list.map(q => q.n === n ? { ...q, a: "", b: "", line: "", hidden: true } : q); keep(); },
    close: () => {},
  };
}
