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
  if (room.pauseUntil)
    return (
      <div className="decision" role="status">
        <small>PARTIDA PAUSADA</small>
        <p>
          {players
            .filter((p) => p.away)
            .map((p) => p.name)
            .join(", ")}{" "}
          · aguardando retorno. O relógio está pausado.
        </p>
      </div>
    );
  if (room.unlock > now)
    return (
      <div className="decision cooldown" role="status">
        <small>INTERVALO</small>
        <p>
          {room.phase === "turn"
            ? "Próximo turno · " + players[room.turn].name
            : "Aguarde a próxima decisão"}
        </p>
        <progress
          max="2000"
          value={Math.max(0, 2000 - (room.unlock - now))}
          aria-label="Tempo de transição"
        />
      </div>
    );
  const mine = players?.[me],
    victims =
      players
        ?.map((x, i) => i)
        .filter((i) => i !== me && players[i].count > 0) || [],
    victim = victims.includes(target) ? target : victims[0];
  const move = (k) => onMove(k, victim);
  const label = (k) =>
    k === 7
      ? "Ajuda Externa"
      : k === 5
        ? "Renda"
        : k === 6
          ? "Golpe de Estado"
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
                {mine.coins >= 10
                  ? "Golpe de Estado obrigatório · escolha um alvo"
                  : "Alvo de extorsão, assassinato ou golpe"}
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
              {(mine.coins >= 10 ? [6] : [5, 7, 0, 1, 2, 4, 6]).map((k) => (
                <button
                  key={k}
                  disabled={
                    (k === 1 && players[victim].coins < 2) ||
                    (k === 2 && mine.coins < 3) ||
                    (k === 6 && mine.coins < 7)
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
                (room.action === 7
                  ? [0]
                  : room.action === 2
                    ? [3]
                    : [1, 4]
                ).map((k) => (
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
                {room.phase === "guard" && room.action !== 7
                  ? "Aceitar ação"
                  : "Passar"}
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
