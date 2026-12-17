import React, { useRef, useState } from "react";
import Notifications from "./Notifications.jsx";
import { desc, names } from "../gameData.js";

function decision(room) {
  if (!room || room.turn == null || room.winner != null)
    return "Declare um papel ou blefe. Mesmo uma ação sem bloqueio pode ser contestada se depender de uma carta.";
  const me = room.players[room.me];
  if (!me.count) return "Você foi eliminado e pode acompanhar a partida.";
  if (!room.waiting.includes(room.me)) return "Aguarde a decisão dos demais.";
  switch (room.phase) {
    case "react":
    case "counter":
      return "Você pode contestar " + names[room.role] + " ou passar.";
    case "guard":
      return room.action === 2
        ? "Aceite ou bloqueie com a Condessa."
        : "Aceite ou bloqueie com Capitão ou Embaixador.";
    case "lose":
      return "Escolha uma influência para revelar.";
    case "swap":
      return me.hand.length - me.count === 2
        ? "Devolva 2 cartas, uma por vez."
        : "Devolva mais 1 carta.";
    default: {
      const moves = ["Trabalhar", "Duque", "Embaixador"];
      if (room.players.some((p, i) => i !== room.me && p.count && p.coins >= 2))
        moves.push("Capitão");
      if (me.coins >= 3) moves.push("Assassino");
      if (me.coins >= 8) moves.push("Exílio");
      return "Disponível agora, incluindo blefes: " + moves.join(", ") + ".";
    }
  }
}
export default function TurnGuide({ room, now }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const active = room?.turn != null && room.winner == null;
  return (
    <>
      <button
        type="button"
        className="guideTrigger"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          dialog.current.showModal();
        }}
      >
        <img src="/art/resumo.jpg" alt="" />
        Resumo do turno
      </button>
      <dialog
        className="guide"
        ref={dialog}
        aria-label="Resumo do turno"
        onClose={() => {
          setOpen(false);
          setZoom(false);
        }}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="guideInside">
          <div className="guideTools">
            <strong>
              {active
                ? "⏱ " +
                  Math.max(0, Math.ceil((room.until - now) / 1000)) +
                  " s"
                : "Resumo do turno"}
            </strong>
            <button
              type="button"
              aria-pressed={zoom}
              onClick={() => setZoom(!zoom)}
            >
              {zoom ? "Reduzir" : "Ampliar"}
            </button>
            <button type="button" onClick={() => dialog.current.close()}>
              Fechar
            </button>
          </div>
          <div className="guideScroll" key={String(zoom)}>
            <img
              className={zoom ? "zoom" : ""}
              src="/art/resumo.jpg"
              alt={names.map((name, i) => name + ". " + desc[i]).join(" ")}
            />
          </div>
          <div className="guideCaption">
            <div aria-live="polite">{decision(room)}</div>
            <p>
              Trabalhar · +2 moedas. Exílio · 8 moedas por uma influência, sem
              bloqueio.
            </p>
            {active && <small>O relógio continua durante a consulta.</small>}
          </div>
        </div>
        {open && <Notifications />}
      </dialog>
    </>
  );
}
