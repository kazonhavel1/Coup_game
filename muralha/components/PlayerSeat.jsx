import React from "react";
import { names, portraits } from "../gameData.js";

export default function PlayerSeat({ room, index: i }) {
  const { players, turn, me } = room;
  const x = players[i];
  return (
    <div
      key={
        i +
        "-" +
        room.match +
        "-" +
        (x.count === 0
          ? "out"
          : room.log[0]?.actor === i || room.log[0]?.target === i
            ? room.log[0].seq
            : "idle")
      }
      className={
        (turn === i ? "active " : "") +
        (x.count === 0
          ? "fallen"
          : room.log[0]?.actor === i
            ? "pulse"
            : room.log[0]?.target === i
              ? "target"
              : "")
      }
    >
      <span className="seatName" title={x.name}>
        {x.name}
        {i === me ? " • você" : x.away ? " • offline" : x.bot ? " • IA" : ""}
      </span>
      <b>
        {turn == null
          ? x.away
            ? "Reconectando"
            : "Pronto"
          : x.coins + " moedas"}
      </b>
      {turn != null && (
        <span className="influence">
          {[0, 1].map((slot) => {
            const role = x.dead[slot],
              revealed = role != null;
            const label = revealed
              ? "Revelada: " + names[role]
              : "Carta oculta";
            return (
              <img
                key={slot}
                src={revealed ? portraits[role] : "/art/verso.jpg"}
                className={revealed ? "revealed" : ""}
                alt={label}
                title={label}
              />
            );
          })}
        </span>
      )}
      {x.dead?.length > 0 && (
        <span className="casualties">
          {x.dead.map((k) => names[k]).join(" · ")}
        </span>
      )}
    </div>
  );
}
