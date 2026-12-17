const brasilia = require("./brasilia.cjs");
const { randomInt } = require("node:crypto");
function record(r, kind, message, actor = null, target = null, details = {}) {
  const entry = {
    seq: ++r.serial,
    match: r.match?.id ?? null,
    at: brasilia(),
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
const roles = ["Duque", "Capitão", "Assassino", "Condessa", "Embaixador"];
function draw(r) {
  return r.deck.splice(randomInt(r.deck.length), 1)[0];
}

const live = (r, i) => r.players[i]?.hand?.length > 0;
function update(r, sameExchange = false) {
  r.seq = (r.seq || 0) + 1;
  const wait =
    r.phase === "react" ||
    r.phase === "counter" ||
    (r.phase === "guard" && r.action === 7)
      ? 12000
      : 40000;
  r.unlock =
    Date.now() +
    (r.phase === "end" || r.lastActor === null || sameExchange ? 0 : r.pace);
  r.until = r.unlock + wait;
}
function continueAfter(r, step) {
  if (step === "effect") return effect(r);
  if (step === "defense") return defense(r);
  return next(r);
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
  if (!live(r, i)) return continueAfter(r, after);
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
    r.match.end = brasilia();
    r.match.status = "finished";
    record(r, "win", r.players[r.winner].name + " venceu!", r.winner);
    r.waiting = [];
    r.phase = "end";
    return update(r);
  }
  continueAfter(r, after);
}
function effect(r) {
  const p = r.players[r.turn],
    t = r.players[r.target];
  if ([0, 5, 7].includes(r.action)) {
    const n = { 0: 3, 5: 1, 7: 2 }[r.action];
    const source = { 0: "Taxas", 5: "Renda", 7: "Ajuda Externa" }[r.action];
    p.coins += n;
    r.bank = Math.max(0, r.bank - n);
    record(
      r,
      "coins",
      p.name + " · " + source + " · +" + n + (n === 1 ? " moeda." : " moedas."),
      r.turn,
      null,
      { amount: n, action: r.action },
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
  if (r.action === 2) return lose(r, r.target, "next");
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
  if (k < 0) return lose(r, a, counter ? "effect" : "next");
  const old = p.hand[k];
  p.hand[k] = draw(r);
  r.deck.push(old);
  lose(r, i, counter ? "next" : "defense");
}
function act(r, i, k, t) {
  if (!r.waiting?.includes(i) || !Number.isInteger(k) || r.winner != null)
    return;
  r.lastActor = i;
  const p = r.players[i];
  if (r.phase === "turn") {
    if (![0, 1, 2, 4, 5, 6, 7].includes(k) || (p.coins >= 10 && k !== 6))
      return;
    const targeted = [1, 2, 6].includes(k);
    if (targeted && (!Number.isInteger(t) || t === i || !live(r, t))) return;
    if (k === 1 && r.players[t].coins < 2) return;
    const cost = k === 2 ? 3 : k === 6 ? 7 : 0;
    if (p.coins < cost) return;
    p.coins -= cost;
    r.bank += cost;
    r.action = k;
    r.target = targeted ? t : null;
    if (k === 5) return effect(r);
    if (k === 7) {
      record(r, "aid", p.name + " pediu Ajuda Externa.", i);
      return react(r, i, null, "guard");
    }
    record(
      r,
      k === 6 ? "coup" : k === 2 ? "attack" : "declare",
      p.name +
        (k === 6 ? " deu um Golpe de Estado" : " declarou " + roles[k]) +
        (targeted ? " contra " + r.players[t].name : "") +
        ".",
      i,
      r.target,
      { cost, action: k },
    );
    if (k === 6) return lose(r, t, "next");
    return react(r, i, k, "react");
  }
  if (r.phase === "lose" || r.phase === "swap") {
    if (!p.hand[k] && p.hand[k] !== 0) return;
    if (r.phase === "lose") return reveal(r, i, k);
    r.deck.push(p.hand.splice(k, 1)[0]);
    if (p.hand.length + p.dead.length > 2) return update(r, true);
    record(r, "swap", p.name + " comprou e devolveu 2 cartas.", i);
    return next(r);
  }
  if (r.phase === "guard") {
    if (k === -1) {
      if (r.action === 7) {
        record(r, "pass", p.name + " não bloqueou a Ajuda Externa.", i, r.turn);
        r.waiting = r.waiting.filter((j) => j !== i);
        if (r.waiting.length) return update(r);
      } else record(r, "accept", p.name + " aceitou a ação.", i, r.turn);
      return effect(r);
    }
    if (!(r.action === 7 ? [0] : r.action === 2 ? [3] : [1, 4]).includes(k))
      return;
    record(r, "block", p.name + " bloqueou com " + roles[k] + ".", i, r.turn, {
      role: k,
    });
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
      p.coins >= 7
        ? 6
        : p.coins >= 3 && has(2)
          ? 2
          : has(0)
            ? 0
            : r.players[t].coins >= 2 && has(1)
              ? 1
              : randomInt(2)
                ? 7
                : 5,
      t,
    );
  }
  if (r.phase === "guard")
    return act(
      r,
      i,
      (r.action === 7 ? [0] : r.action === 2 ? [3] : [1, 4]).find(
        (k) => p.hand.includes(k) || !randomInt(7),
      ) ?? -1,
    );
  if (["lose", "swap"].includes(r.phase)) return act(r, i, 0);
  act(r, i, !randomInt(6) ? -2 : -1);
}

function advance(r, bot) {
  if (bot != null) return auto(r, bot);
  record(
    r,
    "timeout",
    "Tempo esgotado.",
    r.waiting.length === 1 ? r.waiting[0] : null,
    null,
    { waiting: [...r.waiting] },
  );
  if (["react", "counter"].includes(r.phase)) return accept(r);
  if (r.phase === "guard" && r.action === 7) return effect(r);
  auto(r, r.waiting[0]);
}
module.exports = { record, act, next, advance, draw };
