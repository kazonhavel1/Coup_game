const { createClient } = require("@libsql/client");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const schema = [
  "CREATE TABLE IF NOT EXISTS live_rooms(code TEXT PRIMARY KEY, version TEXT NOT NULL, expires INTEGER NOT NULL, state TEXT)",
  "CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,room_code TEXT NOT NULL,created_at TEXT NOT NULL,closed_at TEXT)",
  "CREATE TABLE IF NOT EXISTS matches(id TEXT PRIMARY KEY,session_id TEXT NOT NULL REFERENCES sessions(id),started_at TEXT NOT NULL,finished_at TEXT,status TEXT NOT NULL,winner_seat INTEGER)",
  "CREATE TABLE IF NOT EXISTS participants(match_id TEXT NOT NULL REFERENCES matches(id),seat INTEGER NOT NULL,player_id TEXT,name TEXT NOT NULL,is_bot INTEGER NOT NULL,taken_over INTEGER NOT NULL,PRIMARY KEY(match_id,seat))",
  "CREATE TABLE IF NOT EXISTS events(session_id TEXT NOT NULL REFERENCES sessions(id),seq INTEGER NOT NULL,match_id TEXT REFERENCES matches(id),at TEXT NOT NULL,kind TEXT NOT NULL,actor INTEGER,target INTEGER,player_id TEXT,message TEXT NOT NULL,details TEXT NOT NULL,PRIMARY KEY(session_id,seq))",
  "CREATE INDEX IF NOT EXISTS event_match ON events(match_id,seq)",
  "CREATE INDEX IF NOT EXISTS player_history ON participants(player_id,match_id)",
];
module.exports = function openAudit() {
  const {
    TURSO_DATABASE_URL: url,
    TURSO_AUTH_TOKEN: authToken,
    VERCEL,
  } = process.env;
  const temporary = !!VERCEL && !url;
  const file =
    process.env.AUDIT_FILE ||
    join(temporary ? "/tmp" : __dirname, "muralha.sqlite");
  let db, ready;
  function connect() {
    if (!db)
      db = createClient(
        url ? { url, authToken } : { url: pathToFileURL(file).href },
      );
    return (ready ??= db.batch(schema, "write").catch((e) => {
      ready = null;
      throw e;
    }));
  }
  function save(r, previous, version) {
    const batch = [];
    const add = (sql, ...args) => batch.push({ sql, args });
    if (previous === null)
      add(
        "UPDATE live_rooms SET state=NULL WHERE expires<? AND state IS NOT NULL",
        Date.now(),
      );
    // The NOT NULL guard aborts the whole batch on a concurrent write.
    add(
      `INSERT INTO live_rooms(code,version,expires,state) VALUES(?,?,?,?)
    ON CONFLICT(code) DO UPDATE SET
      version=CASE WHEN version=? OR version=excluded.version OR (expires<? AND ? IS NULL) THEN excluded.version ELSE NULL END,
      expires=excluded.expires,state=excluded.state`,
      r.code,
      version,
      r.closed ? 0 : Date.now() + 86400000,
      r.closed
        ? null
        : JSON.stringify({
            ...r,
            match: r.match ? { ...r.match, dirty: false } : null,
            pending: [],
          }),
      previous,
      Date.now(),
      previous,
    );
    add(
      "INSERT INTO sessions VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET closed_at=excluded.closed_at",
      r.id,
      r.code,
      r.created,
      r.closed ?? null,
    );
    if (r.match) {
      const m = r.match;
      add(
        "INSERT INTO matches VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET finished_at=excluded.finished_at,status=excluded.status,winner_seat=excluded.winner_seat",
        m.id,
        r.id,
        m.start,
        m.end ?? null,
        m.status,
        r.winner ?? null,
      );
      if (m.dirty) {
        m.dirty = false;
        r.players.forEach((p, i) =>
          add(
            "INSERT INTO participants VALUES(?,?,?,?,?,?) ON CONFLICT(match_id,seat) DO UPDATE SET taken_over=excluded.taken_over",
            m.id,
            i,
            p.playerId,
            p.name,
            Number(!p.playerId),
            Number(!!p.takenOver),
          ),
        );
      }
    }
    for (const e of r.pending.splice(0)) {
      add(
        "INSERT INTO events VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(session_id,seq) DO NOTHING",
        r.id,
        e.seq,
        e.match,
        e.at,
        e.kind,
        e.actor,
        e.target,
        e.playerId,
        e.message,
        JSON.stringify(e.details),
      );
    }
    return async () => {
      await connect();
      await db.batch(batch, "write");
    };
  }
  async function load(code, version = "") {
    await connect();
    const { rows } = await db.execute({
      sql: "SELECT version,state FROM live_rooms WHERE code=? AND version<>? AND (expires>? OR state IS NULL AND ?<>'')",
      args: [code, version, Date.now(), version],
    });
    if (!rows.length) return null;
    return {
      version: rows[0].version,
      state: rows[0].state
        ? JSON.parse(rows[0].state)
        : { closed: true, code, players: [] },
    };
  }
  return { temporary, save, load, shared: !!url || !!process.env.SHARED_ROOMS };
};
