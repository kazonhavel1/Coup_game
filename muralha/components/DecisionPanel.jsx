import React from "react";
import { names, desc } from "../gameData.js";

export default function DecisionPanel({
  room,
  now,
  ready,
  target,
  setTarget,
  onMove,
}) {
  const { players, me } = room;
  const mine = players?.[me],
    victims =
      players
        ?.map((x, i) => i)
        .filter((i) => i !== me && players[i].count > 0) || [],
    victim = victims.includes(target) ? target : victims[0];
  const move = (k) => onMove(k, victim);
  const label = (k) =>
    k === 5
      ? "Trabalhar"
      : k === 6
        ? "Exílio"
        : names[k] + (mine.hand.includes(k) ? " · Sua carta" : " · Blefe");

  return (
    <div className="decision">
      <div className="balance">
        <small>{ready ? "SUA DECISÃO" : "EM ANDAMENTO"}</small>
        <b>◷ {Math.max(0, Math.ceil((room.until - now) / 1000))} s</b>
      </div>
      {ready ? (
        <div className="moves">
          {room.phase === "turn" ? (
            <>
              <label>
                Alvo de extorsão, assassinato ou exílio
                <select
                  value={victim}
                  onChange={(e) => setTarget(+e.target.value)}
                >
                  {victims.map((i) => (
                    <option key={i} value={i}>
                      {players[i].name} · {players[i].coins} moedas
                    </option>
                  ))}
                </select>
              </label>
              {[5, 0, 1, 2, 4, 6].map((k) => (
                <button
                  key={k}
                  disabled={
                    (k === 1 && players[victim].coins < 2) ||
                    (k === 2 && mine.coins < 3) ||
                    (k === 6 && mine.coins < 8)
                  }
                  onClick={() => move(k)}
                >
                  {label(k)}
                  <span>
                    {k === 1 && players[victim].coins < 2
                      ? "O alvo precisa ter pelo menos 2 moedas."
                      : desc[k]}
                  </span>
                </button>
              ))}
            </>
          ) : ["lose", "swap"].includes(room.phase) ? (
            mine.hand.map((id, k) => (
              <button key={k} onClick={() => move(k)}>
                {room.phase === "lose" ? "Revelar " : "Devolver "}
                {names[id]}
              </button>
            ))
          ) : (
            <>
              {room.phase === "guard" ? (
                (room.action === 2 ? [3] : [1, 4]).map((k) => (
                  <button key={k} onClick={() => move(k)}>
                    Bloquear · {label(k)}
                  </button>
                ))
              ) : (
                <button className="red" onClick={() => move(-2)}>
                  Contestar {names[room.role]}
                </button>
              )}
              <button onClick={() => move(-1)}>
                {room.phase === "guard" ? "Aceitar ação" : "Passar"}
              </button>
            </>
          )}
        </div>
      ) : (
        <p>
          {mine.count
            ? "Aguarde a decisão dos demais."
            : "Você foi eliminado. Acompanhe o restante da partida."}
        </p>
      )}
    </div>
  );
}
