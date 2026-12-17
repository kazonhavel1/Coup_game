const brasilia = require("./brasilia.cjs");
const { randomUUID, randomInt, createHash } = require("node:crypto");
const { record, next, act, advance, draw } = require("./engine.cjs");
const hash = (value) => createHash("sha256").update(value).digest("hex");
const gone = "A sala encerrou ou este lugar não está mais disponível.";

module.exports = function attachGame(
  server,
  { pace = 2000, grace = 120000 } = {},
) {
  const io = new (require("socket.io").Server)(server, {
    path: "/api/socket",
    addTrailingSlash: false,
    transports: ["websocket"],
  });
  const audit = require("./audit.cjs")();
  const rooms = new Map(),
    queues = new Map();

  const host = (r) => r.players.findIndex((p) => p.id);
  const active = (r) => r.match?.status === "playing";
  function pause(r) {
    if (r.paused) return;
    r.paused = Date.now();
  }
  function unpause(r) {
    if (!r.paused || r.players.some((p) => p.awayUntil)) return;
    if (!r.match) {
      r.paused = null;
      return;
    }
    const elapsed = Date.now() - r.paused;
    r.unlock += elapsed;
    r.until += elapsed;
    r.paused = null;
  }
  function close(r) {
    r.closed = brasilia();
    if (active(r)) {
      r.match.status = "abandoned";
      r.match.end = r.closed;
    }
    record(r, "close", "Sala encerrada.");
  }
  function expire(r) {
    let changed = false;
    for (const [i, p] of r.players.entries()) {
      if (!p.awayUntil || p.awayUntil > Date.now()) continue;
      changed = true;
      p.awayUntil = null;
      if (!r.match) {
        record(r, "leave", p.name + " não retornou ao lobby.", i);
        continue;
      }
      p.takenOver = true;
      r.match.dirty = true;
      record(r, "takeover", p.name + " está sob controle de um bot.", i);
    }
    if (changed) {
      if (!r.match) r.players = r.players.filter((p) => p.id || p.awayUntil);
      if (!r.players.some((p) => p.id || p.awayUntil)) close(r);
      else unpause(r);
      r.seq++;
    }
    return changed;
  }
  function present(r, me) {
    const p = r.players[me];
    const serverNow = Date.now();
    return {
      serverNow,
      code: r.code,
      match: r.match?.id,
      me,
      host: host(r),
      players: r.players.map((x) => ({
        name: x.name,
        bot: !x.id && !x.awayUntil,
        away: !!x.awayUntil,
        coins: x.coins,
        dead: x.dead,
        count: x.dead ? 2 - x.dead.length : undefined,
        hand: p === x ? x.hand : null,
      })),
      turn: r.turn,
      bank: r.bank,
      winner: r.winner,
      log: r.log,
      phase: r.phase,
      actor: r.actor,
      role: r.role,
      target: r.target,
      action: r.action,
      waiting: r.waiting,
      unlock: r.unlock,
      until: r.until,
      seq: r.seq,
      pauseUntil: r.paused
        ? Math.max(...r.players.map((x) => x.awayUntil || 0))
        : null,
      audit: audit.temporary
        ? "Auditoria temporária. Configure o banco persistente."
        : null,
    };
  }
  function publish(room) {
    const r = room.state;
    for (const client of room.clients) {
      // Leave clears the code immediately, while earlier writes may still be in flight.
      if (client.data.code !== r.code) continue;
      const me = r.players.findIndex((p) => p.id === client.id);
      if (me === -1 || r.closed) {
        room.clients.delete(client);
        client.data.code = null;
        if (client.connected) {
          client.emit("state", null);
          client.emit("notice", "Seu lugar foi retomado em outra conexão.");
        }
      } else if (client.connected) client.emit("state", present(r, me));
    }
    schedule(room);
  }
  function schedule(room) {
    clearTimeout(room.timer);
    const r = room.state;
    if (r.closed) {
      rooms.delete(r.code);
      return;
    }
    if (!room.clients.size && !r.paused) {
      rooms.delete(r.code);
      return;
    }
    if (!active(r) && !r.paused) return;
    const bot = r.waiting?.find((i) => !r.players[i].id);
    const deadline = r.paused
      ? Math.min(
          ...r.players.filter((p) => p.awayUntil).map((p) => p.awayUntil),
        )
      : bot != null
        ? Math.max(
            r.unlock,
            Date.now() + (r.unlock > Date.now() ? r.pace : 100),
          )
        : r.until;
    const version = room.version;
    room.timer = setTimeout(
      () =>
        queue(r.code, async () => {
          if (room.version !== version || rooms.get(r.code) !== room) return;
          await change(room, (draft) => {
            if (draft.paused) {
              if (expire(draft)) return true;
              schedule(room);
              return false;
            }
            if (draft.seq !== r.seq) return false;
            if (Date.now() < deadline) {
              schedule(room);
              return false;
            }
            advance(draft, bot);
            return true;
          });
        }),
      Math.max(1, deadline - Date.now()),
    );
    room.timer.unref();
  }
  function queue(code, task) {
    const pending = (queues.get(code) || Promise.resolve())
      .then(task)
      .catch((err) => {
        console.error("Falha de sincronização", err.code || err.name);
        const room = rooms.get(code);
        if (room) {
          for (const s of room.clients)
            s.emit("notice", "Falha de sincronização. Tentando novamente.");
          setTimeout(() => {
            if (rooms.get(code) === room) schedule(room);
          }, 2000).unref();
        }
      })
      .finally(() => {
        if (queues.get(code) === pending) queues.delete(code);
      });
    queues.set(code, pending);
    return pending;
  }
  function track(state, version = null) {
    const room = { state, version, clients: new Set() };
    rooms.set(state.code, room);
    return room;
  }
  async function find(code) {
    const local = rooms.get(code);
    if (local) return local;
    const data = await audit.load(code);
    if (!data?.state || data.state.closed) return null;
    return track(data.state, data.version);
  }
  // Serialize commands locally. Concurrent instances use the version guard in the same batch as the audit.
  async function change(room, mutate, onCommit) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const draft = structuredClone(room.state);
      if (!mutate(draft)) {
        if (!room.clients.size && !room.timer) rooms.delete(draft.code);
        return false;
      }
      const version = randomUUID();
      const write = audit.save(draft, room.version, version);
      try {
        await write();
      } catch (error) {
        const newer = await audit
          .load(draft.code, room.version)
          .catch(() => null);
        if (newer?.version === version) {
          /* committed but response lost */
        } else if (newer) {
          room.state = newer.state;
          room.version = newer.version;
          publish(room);
          if (room.state.closed || room.state.id !== draft.id) return false;
          continue;
        } else if (attempt < 2) {
          await new Promise((resolve) =>
            setTimeout(resolve, 250 * (attempt + 1)),
          );
          continue;
        } else throw error;
      }
      room.version = version;
      room.state = draft;
      onCommit?.(draft);
      publish(room);
      return true;
    }
    throw Error("Concurrent update");
  }

  function submit(s, code, task) {
    return queue(code, async () => {
      try {
        await task();
      } catch (e) {
        if (s.connected)
          s.emit(
            "syncError",
            "Não foi possível sincronizar a sala. Tente novamente.",
          );
        throw e;
      }
    });
  }
  function bind(s, room) {
    s.data.code = room.state.code;
    room.clients.add(s);
    if (!s.connected) leave(s, false);
  }
  function leave(s, explicit) {
    const code = s.data.code;
    if (!code) return;
    s.data.code = null;
    queue(code, async () => {
      const room = rooms.get(code);
      if (!room) return;
      room.clients.delete(s);
      await change(room, (r) => {
        const i = r.players.findIndex((x) => x.id === s.id);
        if (i < 0) return false;
        const p = r.players[i];
        p.id = null;
        if (!explicit && (active(r) || r.turn == null)) {
          p.awayUntil = Date.now() + grace;
          pause(r);
          record(r, "disconnect", p.name + " perdeu a conexão.", i);
        } else {
          p.resumeHash = null;
          record(r, "leave", p.name + " saiu da sala.", i);
          if (r.turn == null) r.players.splice(i, 1);
          else if (active(r)) {
            p.takenOver = true;
            r.match.dirty = true;
          }
          if (!r.players.some((x) => x.id || x.awayUntil)) close(r);
        }
        r.seq++;
        return true;
      });
    });
  }
  io.on("connection", (s) => {
    const notice = (text) => s.emit("notice", text);
    s.on("disconnect", () => leave(s, false));
    s.on("leave", () => {
      leave(s, true);
      s.emit("state", null);
    });
    s.on("enter", (data) => {
      if (s.data.code || s.data.joining || typeof data?.name !== "string")
        return;
      const code = data.code || randomInt(100000, 1000000).toString();
      if (typeof code !== "string" || !/^\d{6}$/.test(code))
        return notice("Código de sala inválido.");
      s.data.joining = true;
      submit(s, code, async () => {
        let room = await find(code);
        if (!room && data.code)
          return notice("Sala não encontrada. Confira o código.");
        if (room && !data.code)
          return notice("Código em uso. Tente criar a sala novamente.");
        room ??= track({
          code,
          players: [],
          log: [],
          id: randomUUID(),
          created: brasilia(),
          pending: [],
          serial: 0,
          seq: 0,
          pace,
        });
        const key =
          typeof data.key === "string" && /^[a-f0-9-]{36}$/.test(data.key)
            ? data.key
            : randomUUID();
        const token = randomUUID();
        await change(
          room,
          (r) => {
            if (r.turn != null) {
              notice("A partida já começou. A sala está fechada.");
              return false;
            }
            if (r.players.length >= 6) {
              notice("Sala cheia. Todos os lugares estão ocupados.");
              return false;
            }
            const name = data.name.trim().slice(0, 16) || "Viajante";
            r.players.push({
              id: s.id,
              name,
              playerId: hash(key),
              resumeHash: hash(token),
            });
            record(r, "join", name + " entrou na sala.", r.players.length - 1);
            return true;
          },
          (r) => {
            bind(s, room);
            s.emit("ticket", { code, token });
          },
        );
      }).finally(() => {
        s.data.joining = false;
      });
    });
    s.on("resume", (ticket) => {
      if (s.data.code || s.data.joining) return;
      const fail = () => s.emit("expired", gone);
      if (
        typeof ticket?.code !== "string" ||
        !/^\d{6}$/.test(ticket.code) ||
        typeof ticket.token !== "string" ||
        ticket.token.length !== 36
      )
        return fail();
      const digest = hash(ticket.token);
      s.data.joining = true;
      submit(s, ticket.code, async () => {
        const room = await find(ticket.code);
        if (!room) return fail();
        const ok = await change(
          room,
          (r) => {
            if (r.closed) return false;
            if (!r.players.some((p) => p.resumeHash === digest)) return false;
            expire(r);
            if (r.closed) return true;
            const i = r.players.findIndex((p) => p.resumeHash === digest);
            if (i < 0) return false;
            const p = r.players[i];
            p.id = s.id;
            p.awayUntil = null;
            unpause(r);
            r.seq++;
            record(r, "resume", p.name + " voltou à sala.", i);
            return true;
          },
          (r) => {
            if (!r.closed) bind(s, room);
          },
        );
        if (!ok || room.state.closed) fail();
      }).finally(() => {
        s.data.joining = false;
      });
    });
    function withSeat(mutate) {
      const code = s.data.code;
      if (!code) return;
      submit(s, code, async () => {
        const room = rooms.get(code);
        if (!room) return;
        await change(room, (r) => {
          const i = r.players.findIndex((x) => x.id === s.id);
          if (i < 0 || r.closed || !s.connected) return false;
          return mutate(r, i);
        });
      });
    }
    s.on("start", (n) =>
      withSeat((r, i) => {
        if (r.paused) {
          notice("Aguardando o retorno dos jogadores.");
          return false;
        }
        if (
          host(r) !== i ||
          active(r) ||
          !Number.isInteger(n) ||
          n < 0 ||
          n > 6
        )
          return false;
        while (r.players.length < n)
          r.players.push({ name: "Bot " + r.players.length });
        if (r.players.length < 2) {
          notice("Convide alguém ou adicione bots.");
          return false;
        }
        r.match = {
          id: randomUUID(),
          start: brasilia(),
          status: "playing",
          dirty: true,
        };
        r.deck = Array.from({ length: 15 }, (_, i) => i % 5);
        r.bank = 6;
        for (const p of r.players) {
          if (!p.id) {
            p.playerId = null;
            p.resumeHash = null;
          }
          p.takenOver = false;
          p.coins = 2;
          p.dead = [];
          p.hand = [draw(r), draw(r)];
        }
        r.turn = -1;
        r.winner = null;
        r.log = [];
        r.lastActor = null;
        r.paused = null;
        record(
          r,
          "start",
          "Partida iniciada · duas cartas para cada jogador.",
          i,
        );
        next(r);
        return true;
      }),
    );
    s.on("move", (seq, k, t) =>
      withSeat((r, i) => {
        if (seq !== r.seq) {
          notice("A mesa mudou. Confira a jogada atual.");
          return false;
        }
        if (r.paused || Date.now() < r.unlock) {
          notice("Aguarde a liberação da mesa.");
          return false;
        }
        act(r, i, k, t);
        if (seq === r.seq) {
          notice("Jogada inválida. Confira o alvo, o saldo e a fase atual.");
          return false;
        }
        return true;
      }),
    );
  });
  if (audit.shared) {
    const poll = setInterval(() => {
      for (const [code, room] of rooms) {
        if (queues.has(code) || !room.clients.size) continue;
        queue(code, async () => {
          const newer = await audit.load(code, room.version);
          if (!newer) return;
          room.state = newer.state;
          room.version = newer.version;
          publish(room);
        });
      }
    }, 800);
    poll.unref();
    server.on("close", () => clearInterval(poll));
  }
  server.on("close", () => {
    for (const r of rooms.values()) clearTimeout(r.timer);
    rooms.clear();
  });
  return server;
};
