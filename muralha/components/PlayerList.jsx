import React from "react";
import PlayerSeat from "./PlayerSeat.jsx";

export default function PlayerList({ room }) {
  return (
    <div className="row players">
      {room.players.map((_, index) => (
        <PlayerSeat key={index} room={room} index={index} />
      ))}
    </div>
  );
}
