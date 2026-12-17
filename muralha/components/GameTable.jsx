import React from "react";
import PlayerSeat from "./PlayerSeat.jsx";
import PlayerHand from "./PlayerHand.jsx";
import Stage from "./Stage.jsx";

export default function GameTable({ room }) {
  const count = room.players.length;
  // Keep the clockwise order of turns, rotating the table for each viewer.
  const opponents = Array.from(
    { length: count - 1 },
    (_, i) => (room.me + i + 1) % count,
  );
  const useSides = count >= 4;
  const top = useSides ? opponents.slice(1, -1) : opponents;
  const seat = (index) => <PlayerSeat key={index} room={room} index={index} />;
  return (
    <section className="felt" aria-label="Mesa de jogo">
      <div className="seats north">{top.map(seat)}</div>
      {useSides && <div className="seats west">{seat(opponents[0])}</div>}
      <div className="pot">
        <b>
          <span aria-hidden="true">◉</span> {room.bank} <small>TESOURO</small>
        </b>
        <Stage room={room} />
      </div>
      {useSides && <div className="seats east">{seat(opponents.at(-1))}</div>}
      <PlayerHand room={room} />
    </section>
  );
}
