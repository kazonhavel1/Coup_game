const { mkdtempSync } = require("node:fs");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
delete process.env.TURSO_DATABASE_URL;
delete process.env.TURSO_AUTH_TOKEN;
delete process.env.VERCEL;
process.env.AUDIT_FILE = join(
  mkdtempSync(join(tmpdir(), "muralha-")),
  "audit.sqlite",
);
const db = require("@libsql/client").createClient({
  url: require("node:url").pathToFileURL(process.env.AUDIT_FILE).href,
});
const { io } = require("socket.io-client"),
  assert = require("node:assert/strict");
const proc = require("./game.cjs")(require("node:http").createServer(), {
  pace: 0,
}).listen(31987);
const clients = [0, 1].map(() =>
  io("http://localhost:31987", {
    path: "/api/socket",
    addTrailingSlash: false,
    transports: ["websocket"],
  }),
);
const timeout = setTimeout(() => {
  proc.close();
  process.exit(1);
}, 20000);
let step = 0;
let joined = false,
  blocked = false,
  challenged = false;
clients[0].on("connect", () => clients[0].emit("enter", { name: "A" }));
clients.forEach((s, i) =>
  s.on("state", async (r) => {
    assert(!r.audit);
    assert(!JSON.stringify(r).includes("playerId"));
    if (r.turn == null) {
      if (!joined) {
        joined = true;
        clients[1].emit("enter", { name: "B", code: r.code });
      } else if (!i) s.emit("start", 2);
      return;
    }
    const p = r.players[i],
      other = r.players[1 - i];
    assert.equal(other.hand, null);
    assert.equal(p.count + p.dead.length, 2);
    if (r.phase !== "swap" || r.turn !== i)
      assert.equal(p.hand.length + p.dead.length, 2);
    if (r.winner != null) {
      if (i) return;
      assert(blocked && challenged);
      assert.equal(r.players[1 - r.winner].count, 0);
      const rows = async (sql) => (await db.execute(sql)).rows;
      const [match] = await rows("SELECT * FROM matches");
      assert.equal(match.id, r.match);
      assert.equal(match.status, "finished");
      assert.equal(match.winner_seat, r.winner);
      assert(match.finished_at);
      const players = await rows("SELECT * FROM participants");
      assert.equal(players.length, 2);
      assert(players.every((x) => x.player_id && !x.is_bot));
      const events = await rows("SELECT * FROM events ORDER BY seq");
      assert(events.length > 15);
      for (const kind of ["start", "challenge", "block", "loss", "win"])
        assert(events.some((e) => e.kind === kind));
      assert(events.every((e, i) => e.seq === i + 1));
      assert.equal(r.log.length, 15);
      assert(!JSON.stringify(events).includes("hand"));
      db.close();
      clearTimeout(timeout);
      clients.forEach((c) => c.close());
      proc.close();
      console.log("OK");
      return;
    }
    if (!r.waiting.includes(i)) return;
    // Verify the card guide before continuing with the contested theft.
    const script = [
      [0, "turn", 0],
      [1, "react", -1],
      [1, "turn", 4],
      [0, "react", -1],
      [1, "swap", 0],
      [1, "swap", 0],
      [0, "turn", 2],
      [1, "react", -1],
      [1, "guard", 3],
      [0, "counter", -1],
      [1, "turn", 1],
      [0, "react", -1],
      [0, "guard", -1],
      [0, "turn", 4],
      [1, "react", -1],
      [0, "swap", 0],
      [0, "swap", 0],
      [1, "turn", 0],
      [0, "react", -1],
    ];
    if (step < script.length) {
      const [actor, phase, action] = script[step];
      assert.equal(i, actor);
      assert.equal(r.phase, phase);
      if (step === 2) assert.equal(other.coins, 5);
      if (step === 4 || step === 5) assert.equal(p.hand.length, 8 - step);
      if (step === 6) {
        assert.equal(other.coins, 2);
        assert.equal(other.count, 2);
      }
      if (step === 7) assert.equal(other.coins, 2);
      // Invalid commands sent before the valid one must leave the sequence intact.
      const invalid = (k, t = 1 - i) => s.emit("move", r.seq, k, t);
      if (step === 0) {
        invalid(2); // Only two coins.
        invalid(6);
        invalid(3); // Defensive role.
        invalid(1, i);
        invalid(1, 99);
        s.emit("move", r.seq - 1, 5, 1 - i);
      }
      if (phase === "react" || phase === "counter") invalid(3);
      if (phase === "swap") {
        invalid(-1);
        invalid(p.hand.length);
      }
      if (step === 8) {
        invalid(1);
        invalid(4);
      }
      if (step === 9) assert.equal(r.role, 3);
      if (step === 12) invalid(3);
      if (step === 13) {
        assert.equal(p.coins, 0);
        assert.equal(other.coins, 4);
      }
      if (step === 17) {
        assert.equal(other.coins, 0);
        invalid(1);
      }
      if (step === 18) assert.equal(r.role, 0);
      step++;
      s.emit("move", r.seq, action, 1 - i);
      return;
    }
    let k = -1;
    if (r.phase === "turn") k = !blocked ? 1 : p.coins >= 7 ? 6 : 5;
    if (r.phase === "guard") {
      blocked = true;
      k = 4;
    }
    if (r.phase === "counter") {
      challenged = true;
      k = -2;
    }
    if (r.phase === "lose") k = 0;
    s.emit("move", r.seq, k, 1 - i);
  }),
);
