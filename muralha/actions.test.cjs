const { test } = require("node:test");
const assert = require("node:assert/strict");
const { act, advance } = require("./engine.cjs");

function setup(coins = 2) {
  return {
    players: ["A", "B", "C"].map((name) => ({
      name,
      coins,
      hand: [1, 2],
      dead: [],
    })),
    match: { id: "test" },
    bank: 6,
    turn: 0,
    phase: "turn",
    waiting: [0],
    serial: 0,
    seq: 1,
    pace: 0,
    log: [],
    pending: [],
  };
}
test("Renda dá uma moeda sem abrir reação", () => {
  const r = setup();
  act(r, 0, 5);
  assert.equal(r.players[0].coins, 3);
  assert.equal(r.bank, 5);
  assert.equal(r.turn, 1);
  assert.equal(r.phase, "turn");
});
test("Ajuda Externa só paga se todos passarem ou o bloqueio for um blefe", () => {
  const r = setup();
  act(r, 0, 7);
  assert.deepEqual(r.waiting, [1, 2]);
  act(r, 1, -1);
  assert.equal(r.players[0].coins, 2);
  act(r, 2, 3);
  assert.equal(r.phase, "guard");
  const noBlock = structuredClone(r);
  act(noBlock, 2, -1);
  assert.equal(noBlock.players[0].coins, 4);
  assert.equal(noBlock.bank, 4);
  act(r, 2, 0);
  assert.equal(r.phase, "counter");
  const blocked = structuredClone(r);
  act(blocked, 0, -1);
  act(blocked, 1, -1);
  assert.equal(blocked.players[0].coins, 2);
  assert.equal(blocked.turn, 1);
  act(r, 0, -2);
  assert.equal(r.phase, "lose");
  act(r, 2, 0);
  assert.equal(r.players[0].coins, 4);
  assert.equal(r.players[2].dead.length, 1);
});
test("Golpe custa sete, é obrigatório a partir de dez e não tem defesa", () => {
  for (const n of [6, 7, 9, 10, 11]) {
    const r = setup(n);
    if (n >= 10)
      for (const action of [0, 1, 2, 4, 5, 7]) {
        act(r, 0, action, 1);
        assert.equal(r.seq, 1);
      }
    if (n === 11) advance(r, 0);
    else act(r, 0, 6, 1);
    if (n < 7) {
      assert.equal(r.seq, 1);
      continue;
    }
    assert.equal(r.phase, "lose");
    assert.equal(r.players[0].coins, n - 7);
    assert.equal(r.bank, 13);
    assert.equal(r.waiting[0], 1);
  }
});
test("Brasília preserva o instante e a virada de data em UTC", () => {
  const brasilia = require("./brasilia.cjs");
  const date = new Date("2026-01-01T01:10:20.123Z");
  assert.equal(brasilia(date), "2025-12-31T22:10:20.123-03:00");
  assert.equal(Date.parse(brasilia(date)), date.getTime());
});
test("Capitão verdadeiro bloqueia extorsão e troca a carta ao provar o papel", () => {
  const r = setup();
  r.deck = [4];
  act(r, 0, 1, 1);
  act(r, 1, -1);
  act(r, 2, -1);
  act(r, 1, 1);
  act(r, 0, -2);
  assert.deepEqual(r.players[1].hand, [4, 2]);
  assert.deepEqual(r.deck, [1]);
  assert.deepEqual(r.waiting, [0]);
  act(r, 0, 0);
  assert.equal(r.players[0].dead.length, 1);
  assert.deepEqual(
    r.players.map((p) => p.coins),
    [2, 2, 2],
  );
  assert.equal(r.turn, 1);
});
test("Assassino pego no blefe perde influência e não recupera o custo", () => {
  const r = setup(3);
  r.players[0].hand = [0, 1];
  act(r, 0, 2, 1);
  act(r, 1, -2);
  act(r, 0, 0);
  assert.equal(r.players[0].coins, 0);
  assert.equal(r.players[0].dead.length, 1);
  assert.equal(r.players[1].hand.length, 2);
  assert.equal(r.turn, 1);
});
