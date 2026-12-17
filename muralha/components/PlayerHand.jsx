import React from "react";
import { names, portraits } from "../gameData.js";

export default function PlayerHand({ room }) {
  const mine = room.players[room.me];
  return (
    <div className={room.turn === room.me ? "personal current" : "personal"}>
      <div className="balance">
        <span className="ownName">{mine.name} · Você</span>
        <b>◉ {mine.coins} moedas</b>
      </div>
      <div className="hands">
        {mine.hand.map((id, k) => (
          <figure
            className="card"
            key={k + "-" + id}
            style={{ "--delay": k * 0.12 + "s" }}
          >
            <img src={portraits[id]} alt="" />
            <figcaption>{names[id]}</figcaption>
          </figure>
        ))}
      </div>
      {!mine.count && <p className="defeat">Você foi eliminado</p>}
      {mine.dead.length > 0 && (
        <span className="lost">
          Perdeu {mine.dead.map((id) => names[id]).join(" · ")}
        </span>
      )}
    </div>
  );
}
