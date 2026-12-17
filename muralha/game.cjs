const { randomInt, randomUUID, createHash } = require("node:crypto");
module.exports = function attachGame(server) {
  const io = new (require("socket.io").Server)(server, {
      path: "/api/socket",
      addTrailingSlash: false,
      transports: ["websocket"],
    }),
    rooms = new Map();
  const audit = require("./audit.cjs")();
  function record(r, kind, message, actor = null, target = null, details = {}) {
    const entry = {
      seq: ++r.serial,
      match: r.match?.id ?? null,
      at: new Date().toISOString(),
      kind,
      message,
      actor,
      target,
      details,
    };
    r.pending.push({ ...entry, playerId: r.players[actor]?.playerId ?? null });
    if (r.match) {
      r.log.unshift(entry);
      r.log.length = Math.min(15, r.log.length);
    }
  }
  function persist(r) {
    const write = audit.save(r);
    r.backlog ??= [];
    r.flush = (r.flush || Promise.resolve()).then(async () => {
      r.backlog.push(write);
      while (r.backlog.length) {
        for (let i = 0; i < 3; i++) {
          try {
            await r.backlog[0]();
            r.backlog.shift();
            break;
          } catch (error) {
            if (i === 2) {
              r.failed = true;
              console.error("Falha na auditoria", r.id, error.code);
              return;
            }
            await new Promise((resolve) => setTimeout(resolve, 250 * (i + 1)));
          }
        }
      }
      r.failed = false;
    });
    return r.flush;
  }
  const roles = ["Duque", "Capitão", "Assassino", "Condessa", "Embaixador"];
  function draw(r) {
    return r.deck.splice(randomInt(r.deck.length), 1)[0];
  }
  function send(r) {
    const done = persist(r);

    r.players.forEach((p, me) => {
      if (!p.id) return;
      const socketId = p.id;
      const payload = {
        match: r.match?.id,
        code: r.code,
        me,
        host: r.players.findIndex((x) => x.id),
        players: r.players.map((x) => ({
          name: x.name,
          bot: !x.id,
          coins: x.coins,
          dead: x.dead?.slice(),
          count: x.dead ? 2 - x.dead.length : undefined,
          hand: p === x ? x.hand?.slice() : null,
        })),
        turn: r.turn,
        bank: r.bank,
        winner: r.winner,
        log: r.log.slice(),
        phase: r.phase,
        actor: r.actor,
        role: r.role,
        target: r.target,
        action: r.action,
        waiting: r.waiting,
        until: r.until,
        seq: r.seq,
      };
      done.then(() => {
        if (p.id === socketId && rooms.get(r.code) === r)
          io.to(socketId).emit("state", {
            ...payload,
            audit: r.failed
              ? "Falha ao gravar a auditoria."
              : audit.temporary
                ? "Auditoria temporária. Configure o banco persistente."
                : null,
          });
      });
    });
  }
  const live = (r, i) => r.players[i]?.hand?.length > 0;
  function update(r) {
    clearTimeout(r.timer);
    r.seq = (r.seq || 0) + 1;
    const active = r.turn != null && r.winner == null;
    const pending = active ? r.waiting : [];
    const bot = pending.find((i) => !r.players[i].id);
    const delay = r.phase === "react" || r.phase === "counter" ? 12000 : 40000;
    r.until = Date.now() + delay;
    send(r);
    if (!active) return;
    r.timer = setTimeout(
      () => {
        if (bot != null) return auto(r, bot);
        record(
          r,
          "timeout",
          "Tempo esgotado.",
          pending.length === 1 ? pending[0] : null,
          null,
          { waiting: [...pending] },
        );
        if (r.phase === "react" || r.phase === "counter") return accept(r);
        auto(r, pending[0]);
      },
      bot != null ? 1100 : delay,
    );
  }
  function next(r) {
    r.phase = "turn";
    r.target = r.role = r.action = null;
    do {
      r.turn = (r.turn + 1) % r.players.length;
    } while (!live(r, r.turn));
    r.actor = r.turn;
    r.waiting = [r.turn];
    update(r);
  }
  function lose(r, i, after) {
    if (!live(r, i)) return after();
    r.phase = "lose";
    r.waiting = [i];
    r.after = after;
    update(r);
  }
  function reveal(r, i, k) {
    const p = r.players[i],
      card = p.hand.splice(k, 1)[0];
    p.dead.push(card);
    record(r, "loss", p.name + " perdeu " + roles[card] + ".", i, null, {
      card,
    });
    if (!p.hand.length) {
      record(r, "out", p.name + " foi eliminado.", i);
      r.bank += p.coins;
      p.coins = 0;
    }
    const left = r.players.map((_, j) => j).filter((j) => live(r, j));
    const after = r.after;
    r.after = null;
    if (left.length === 1) {
      r.winner = left[0];
      r.match.end = new Date().toISOString();
      r.match.status = "finished";
      record(r, "win", r.players[r.winner].name + " venceu!", r.winner);
      r.waiting = [];
      r.phase = "end";
      return update(r);
    }
    after();
  }
  function effect(r) {
    const p = r.players[r.turn],
      t = r.players[r.target];
    if (r.action === 0) {
      const n = 3;
      p.coins += n;
      r.bank = Math.max(0, r.bank - n);
      record(
        r,
        "coins",
        p.name + " recebeu " + n + " do tesouro.",
        r.turn,
        null,
        { amount: n },
      );
    }
    if (r.action === 1 && live(r, r.target)) {
      const n = Math.min(2, t.coins);
      p.coins += n;
      t.coins -= n;
      record(
        r,
        "coins",
        p.name + " roubou " + n + " de " + t.name + ".",
        r.turn,
        r.target,
        { amount: n },
      );
    }
    if (r.action === 2) return lose(r, r.target, () => next(r));
    if (r.action === 4) {
      p.hand.push(draw(r), draw(r));
      r.phase = "swap";
      r.waiting = [r.turn];
      return update(r);
    }
    next(r);
  }
  function defense(r) {
    if ([1, 2].includes(r.action) && live(r, r.target)) {
      r.phase = "guard";
      r.waiting = [r.target];
      return update(r);
    }
    effect(r);
  }
  function accept(r) {
    if (r.phase === "counter") next(r);
    else defense(r);
  }
  function react(r, i, role, phase) {
    r.actor = i;
    r.role = role;
    r.phase = phase;
    r.waiting = r.players.map((_, j) => j).filter((j) => j !== i && live(r, j));
    update(r);
  }
  function challenge(r, i) {
    const a = r.actor,
      p = r.players[a],
      k = p.hand.indexOf(r.role),
      counter = r.phase === "counter";
    record(
      r,
      "challenge",
      r.players[i].name +
        " contestou " +
        p.name +
        (k < 0 ? " e descobriu o blefe." : " e errou."),
      i,
      a,
      { caught: k < 0, role: r.role },
    );
    if (k < 0) return lose(r, a, () => (counter ? effect(r) : next(r)));
    const old = p.hand[k];
    p.hand[k] = draw(r);
    r.deck.push(old);
    lose(r, i, () => (counter ? next(r) : defense(r)));
  }
  function act(r, i, k, t) {
    if (!r.waiting?.includes(i) || !Number.isInteger(k) || r.winner != null)
      return;
    const p = r.players[i];
    if (r.phase === "turn") {
      if (![0, 1, 2, 4, 5, 6].includes(k)) return;
      const targeted = [1, 2, 6].includes(k);
      if (targeted && (!Number.isInteger(t) || t === i || !live(r, t))) return;
      if (k === 1 && r.players[t].coins < 2) return;
      const cost = k === 2 ? 3 : k === 6 ? 8 : 0;
      if (p.coins < cost) return;
      p.coins -= cost;
      r.bank += cost;
      r.action = k;
      r.target = targeted ? t : null;
      if (k === 5) {
        p.coins += 2;
        r.bank++;
        record(r, "coins", p.name + " trabalhou e ganhou 2 moedas.", i, null, {
          amount: 2,
        });
        return next(r);
      }
      record(
        r,
        k === 6 ? "exile" : k === 2 ? "attack" : "declare",
        p.name +
          (k === 6 ? " decretou o exílio" : " declarou " + roles[k]) +
          (targeted ? " contra " + r.players[t].name : "") +
          ".",
        i,
        r.target,
        { cost, action: k },
      );
      if (k === 6) return lose(r, t, () => next(r));
      return react(r, i, k, "react");
    }
    if (r.phase === "lose" || r.phase === "swap") {
      if (!p.hand[k] && p.hand[k] !== 0) return;
      if (r.phase === "lose") return reveal(r, i, k);
      r.deck.push(p.hand.splice(k, 1)[0]);
      if (p.hand.length + p.dead.length > 2) return update(r);
      record(r, "swap", p.name + " comprou e devolveu 2 cartas.", i);
      return next(r);
    }
    if (r.phase === "guard") {
      if (k === -1) {
        record(r, "accept", p.name + " aceitou a ação.", i, r.turn);
        return effect(r);
      }
      if (!(r.action === 2 ? [3] : [1, 4]).includes(k)) return;
      record(
        r,
        "block",
        p.name + " bloqueou com " + roles[k] + ".",
        i,
        r.turn,
        { role: k },
      );
      return react(r, i, k, "counter");
    }
    if (k === -2) return challenge(r, i);
    if (k === -1) {
      record(r, "pass", p.name + " passou.", i);
      r.waiting = r.waiting.filter((j) => j !== i);
      if (!r.waiting.length) return accept(r);
      update(r);
    }
  }
  function auto(r, i) {
    const p = r.players[i];
    if (r.phase === "turn") {
      const t = r.players
        .map((_, j) => j)
        .filter((j) => j !== i && live(r, j))
        .sort((a, b) => r.players[b].coins - r.players[a].coins)[0];
      const has = (k) => p.hand.includes(k) || !randomInt(6);
      return act(
        r,
        i,
        p.coins >= 8
          ? 6
          : p.coins >= 3 && has(2)
            ? 2
            : has(0)
              ? 0
              : r.players[t].coins >= 2 && has(1)
                ? 1
                : 5,
        t,
      );
    }
    if (r.phase === "guard")
      return act(
        r,
        i,
        (r.action === 2 ? [3] : [1, 4]).find(
          (k) => p.hand.includes(k) || !randomInt(7),
        ) ?? -1,
      );
    if (["lose", "swap"].includes(r.phase)) return act(r, i, 0);
    act(r, i, !randomInt(6) ? -2 : -1);
  }
  io.on("connection", (s) => {
    let r, p;
    function leave(reason) {
      if (!r) return;
      record(
        r,
        "leave",
        p.name + " saiu da sala.",
        r.players.indexOf(p),
        null,
        { reason: reason || "leave" },
      );
      if (r.match?.status === "playing") r.match.dirty = true;
      if (r.turn == null) r.players.splice(r.players.indexOf(p), 1);
      else p.id = null;
      if (!r.players.some((x) => x.id)) {
        clearTimeout(r.timer);
        rooms.delete(r.code);
        r.closed = new Date().toISOString();
        if (r.match?.status === "playing") {
          r.match.status = "abandoned";
          r.match.end = r.closed;
        }
        record(r, "close", "Sala encerrada.");
        persist(r);
      } else update(r);
      r = p = null;
    }
    s.on("disconnect", leave);
    s.on("leave", () => {
      leave();
      s.emit("state", null);
    });
    s.on("enter", (d) => {
      if (r || typeof d?.name !== "string") return;
      const name = d.name.trim().slice(0, 16) || "Viajante";
      let code = d.code;
      if (!code) {
        do {
          code = randomInt(100000, 1000000).toString();
        } while (rooms.has(code));
        rooms.set(code, {
          code,
          players: [],
          log: [],
          id: randomUUID(),
          created: new Date().toISOString(),
          pending: [],
          serial: 0,
        });
      }
      const room = rooms.get(code);
      if (!room)
        return s.emit("notice", "Sala não encontrada. Confira o código.");
      if (room.turn != null)
        return s.emit("notice", "A partida já começou. A sala está fechada.");
      if (room.players.length >= 6)
        return s.emit("notice", "Sala cheia. Todos os lugares estão ocupados.");
      const key =
        typeof d.key === "string" && /^[a-f0-9-]{36}$/.test(d.key)
          ? d.key
          : randomUUID();
      const playerId = createHash("sha256").update(key).digest("hex");
      r = room;
      p = { id: s.id, name, playerId };
      r.players.push(p);
      record(r, "join", name + " entrou na sala.", r.players.length - 1);
      send(r);
    });
    s.on("start", (n) => {
      if (
        !r ||
        r.players.find((x) => x.id) !== p ||
        (r.turn != null && r.winner == null) ||
        !Number.isInteger(n) ||
        n < 0 ||
        n > 6
      )
        return;
      while (r.players.length < Math.min(n, 6))
        r.players.push({ name: "Bot " + r.players.length });
      if (r.players.length < 2)
        return s.emit("notice", "Convide alguém ou adicione bots.");
      r.match = {
        id: randomUUID(),
        start: new Date().toISOString(),
        status: "playing",
        dirty: true,
      };
      for (const x of r.players) if (!x.id) x.playerId = null;
      r.deck = Array.from({ length: 15 }, (_, i) => i % 5);
      r.bank = 6;
      for (const x of r.players) {
        x.coins = 2;
        x.dead = [];
        x.hand = [draw(r), draw(r)];
      }
      r.turn = -1;
      r.winner = null;
      r.log = [];
      record(
        r,
        "start",
        "Partida iniciada · duas cartas para cada jogador.",
        r.players.indexOf(p),
      );
      next(r);
    });
    s.on("move", (seq, k, t) => {
      if (!r || seq !== r.seq)
        return s.emit("notice", "A mesa mudou. Confira a jogada atual.");
      act(r, r.players.indexOf(p), k, t);
      if (seq === r.seq)
        s.emit(
          "notice",
          "Jogada inválida. Confira o alvo, o saldo e a fase atual.",
        );
    });
  });
  return server;
};
