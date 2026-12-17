import React from "react";
import Chronicle from "./Chronicle.jsx";

export default function Lobby({ room, size, setSize, onStart }) {
  const { players, turn, me, winner } = room;
  return (
    <div className="lobby">
      {room.host === me ? (
        <>
          {turn == null && (
            <p>
              Compartilhe o código com seus amigos. Bots ocupam as vagas
              restantes ao iniciar.
            </p>
          )}
          <label>
            Total de jogadores
            <select
              value={Math.max(size, players.length)}
              onChange={(e) => setSize(+e.target.value)}
            >
              {[2, 3, 4, 5, 6]
                .filter((n) => n >= players.length)
                .map((n) => (
                  <option key={n}>{n}</option>
                ))}
            </select>
          </label>
          <button
            className="red"
            disabled={Boolean(room.pauseUntil)}
            onClick={() => onStart(Math.max(size, players.length))}
          >
            {turn == null ? "Iniciar partida" : "Jogar novamente"}
          </button>
        </>
      ) : (
        <p>Aguardando o anfitrião iniciar.</p>
      )}
      {winner != null && <Chronicle log={room.log} />}
    </div>
  );
}
