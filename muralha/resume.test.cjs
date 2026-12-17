const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { once } = require("node:events");
const { mkdtempSync } = require("node:fs");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const { pathToFileURL } = require("node:url");
const { io } = require("socket.io-client");
const { createClient } = require("@libsql/client");
const attach = require("./game.cjs");
delete process.env.TURSO_DATABASE_URL;
delete process.env.TURSO_AUTH_TOKEN;
delete process.env.VERCEL;
process.env.AUDIT_FILE = join(
  mkdtempSync(join(tmpdir(), "muralha-reconnect-")),
  "test.sqlite",
);
process.env.SHARED_ROOMS = "1";
const db = createClient({ url: pathToFileURL(process.env.AUDIT_FILE).href });
async function waitFor(check) {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > 6500) throw Error("State timeout");
    await new Promise((resolve) => setTimeout(resolve, 15));
  }
}
async function host(t, options) {
  const server = attach(createServer(), options);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const peers = [];
  t.after(() => {
    peers.forEach((s) => s.close());
    server.close();
  });
  return () => {
    const s = io("http://127.0.0.1:" + server.address().port, {
      path: "/api/socket",
      addTrailingSlash: false,
      transports: ["websocket"],
      reconnection: false,
    });
    peers.push(s);
    s.on("state", (x) => {
      s.room = x;
    });
    s.on("ticket", (ticket) => (s.ticket = ticket));
    s.on("notice", (message) => (s.notice = message));
    s.on("expired", () => (s.expired = true));
    return s;
  };
}
async function start(a, b) {
  a.emit("enter", { name: "A" });
  await waitFor(() => a.room);
  if (b) {
    b.emit("enter", { name: "B", code: a.room.code });
    await waitFor(() => a.room.players.length === 2);
  }
  a.emit("start", 2);
  await waitFor(() => a.room.match && (!b || b.room?.match));
}
test("refresh across instances keeps state and only the newest socket can act", async (t) => {
  const one = await host(t),
    two = await host(t);
  const a = one(),
    b = one();
  await start(a, b);
  const ticket = a.ticket,
    hand = a.room.players[0].hand;
  const wrong = two();
  wrong.emit("resume", { ...ticket, token: require("crypto").randomUUID() });
  await waitFor(() => wrong.expired);
  assert(!wrong.room);
  a.emit("move", a.room.seq, 5);
  await waitFor(() => b.room.turn === 1);
  b.emit("move", b.room.seq, 5);
  await waitFor(() => b.notice);
  assert.match(b.notice, /Aguarde/);
  a.close();
  await waitFor(() => b.room.pauseUntil);
  const c = two();
  c.emit("resume", ticket);
  await waitFor(() => c.room && !b.room.pauseUntil);
  assert.deepEqual(c.room.players[0].hand, hand);
  assert.equal(c.room.players[0].coins, 3);
  assert.equal(c.room.players[1].hand, null);
  assert(!JSON.stringify(c.room).includes("resumeHash"));
  const data = await db.execute({
    sql: "SELECT state FROM live_rooms WHERE code=?",
    args: [ticket.code],
  });
  assert(!data.rows[0].state.includes(ticket.token));
  const d = one();
  d.emit("resume", ticket);
  await waitFor(() => d.room && c.room === null);
  await waitFor(() => Date.now() >= b.room.unlock);
  b.emit("move", b.room.seq, 5);
  await waitFor(() => d.room.turn === 0);
  assert.equal(d.room.players[1].coins, 3);
  d.emit("leave");
  await waitFor(() => !d.room);
  const rejected = one();
  rejected.emit("resume", ticket);
  await waitFor(() => rejected.expired);
  b.emit("leave");
  await waitFor(() => !b.room);
});
test("a solo player can refresh and the bot waits for the complete animation", async (t) => {
  const connect = await host(t),
    a = connect();
  await start(a);
  const before = a.room.players[0].hand,
    ticket = a.ticket;
  a.close();
  const b = connect();
  b.emit("resume", ticket);
  await waitFor(() => b.room);
  assert.deepEqual(b.room.players[0].hand, before);
  const started = Date.now();
  b.emit("move", b.room.seq, 5);
  await waitFor(() => b.room.turn === 1);
  const seq = b.room.seq;
  await waitFor(() => b.room.seq > seq);
  assert(Date.now() - started >= 2000);
  assert(b.room.players[0].coins >= 2);
  b.emit("leave");
  await waitFor(() => !b.room);
});
test("a bot yields the seat after grace and solo rooms expire", async (t) => {
  const connect = await host(t, { pace: 0, grace: 180 });
  const a = connect(),
    b = connect();
  await start(a, b);
  a.close();
  await waitFor(() => b.room.players[0].bot);
  const c = connect();
  c.emit("resume", a.ticket);
  await waitFor(() => c.room);
  assert(!c.room.players[0].bot);
  assert.equal(c.room.me, 0);
  b.close();
  c.close();
  await new Promise((resolve) => setTimeout(resolve, 400));
  const d = connect();
  d.emit("resume", a.ticket);
  await waitFor(() => d.expired);
});
test("saídas simultâneas não reabrem a mesa após a confirmação", async (t) => {
  const connect = await host(t);
  const a = connect(),
    b = connect();
  await start(a, b);
  const id = a.room.match;
  const gone = [a, b].map(
    (s) =>
      new Promise((resolve) => {
        s.on("state", (state) => {
          if (state === null) resolve();
        });
        s.emit("leave");
      }),
  );
  await Promise.all(gone);
  const deadline = Date.now() + 3000;
  while (true) {
    const { rows } = await db.execute({
      sql: "SELECT kind FROM events WHERE match_id=? AND kind IN ('leave','close') ORDER BY seq",
      args: [id],
    });
    if (rows.length === 3) {
      assert.deepEqual(
        rows.map((row) => row.kind),
        ["leave", "leave", "close"],
      );
      break;
    }
    assert.ok(Date.now() < deadline);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  assert.equal(a.room, null);
  assert.equal(b.room, null);
});
