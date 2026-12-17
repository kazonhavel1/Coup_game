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
      return room.action === 7
        ? "Bloqueie a Ajuda Externa com o Duque ou passe."
        : room.action === 2
          ? "Aceite ou bloqueie com a Condessa."
          : "Aceite ou bloqueie com Capitão ou Embaixador.";
    case "lose":
      return "Escolha uma influência para revelar.";
    case "swap":
      return me.hand.length - me.count === 2
        ? "Devolva 2 cartas, uma por vez."
        : "Devolva mais 1 carta.";
    default: {
      if (me.coins >= 10)
        return "Com 10 ou mais moedas, o Golpe de Estado é obrigatório.";
      const moves = ["Renda", "Ajuda Externa", "Duque", "Embaixador"];
      if (room.players.some((p, i) => i !== room.me && p.count && p.coins >= 2))
        moves.push("Capitão");
      if (me.coins >= 3) moves.push("Assassino");
      if (me.coins >= 7) moves.push("Golpe de Estado");
      return "Disponível agora, incluindo blefes: " + moves.join(", ") + ".";
    }
  }
}
export default function TurnGuide({ room, now }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const [actions, setActions] = useState(false);
  const [zoom, setZoom] = useState(false);
  const description = actions
    ? `Renda. ${desc[5]} Ajuda Externa. ${desc[7]} Golpe de Estado. ${desc[6]} Obrigatório com 10 ou mais moedas. Ações de personagens permitem blefe.`
    : names.map((name, i) => name + ". " + desc[i]).join(" ");
  const active = room?.turn != null && room.winner == null;
  const paused = room?.pauseUntil,
    waiting = room?.unlock > now;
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
          setActions(false);
          setZoom(false);
        }}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="guideInside">
          <div className="guideTools">
            <strong>
              {paused
                ? "Pausa"
                : waiting
                  ? "Intervalo"
                  : active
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
          <div
            className="guideTabs"
            role="group"
            aria-label="Cartas de referência"
          >
            {["Personagens", "Ações"].map((text, i) => (
              <button
                type="button"
                key={text}
                aria-pressed={actions === Boolean(i)}
                onClick={() => {
                  setActions(Boolean(i));
                  setZoom(false);
                }}
              >
                {text}
              </button>
            ))}
          </div>
          <div className="guideScroll">
            {zoom && (
              <img
                className="zoom"
                src={actions ? "/art/acoes.jpg" : "/art/resumo.jpg"}
                alt={description}
              />
            )}
            <div
              className={actions ? "guideBook turned" : "guideBook"}
              role="img"
              aria-label={description}
              aria-hidden={zoom}
            >
              <img src="/art/resumo.jpg" alt="" />
              <img className="guideRight" src="/art/acoes.jpg" alt="" />
              <div className="guideLeaf">
                <div className="guideFace">
                  <img src="/art/resumo.jpg" alt="" />
                </div>
                <div className="guideFace back">
                  <img src="/art/acoes.jpg" alt="" />
                </div>
              </div>
            </div>
          </div>
          <div className="guideCaption">
            <div aria-live="polite">
              {paused
                ? "Aguardando reconexão."
                : waiting
                  ? "Aguarde o fim da animação."
                  : decision(room)}
            </div>
            <p>Com 10 ou mais moedas, o Golpe de Estado é obrigatório.</p>
            {active && !paused && (
              <small>O relógio continua durante a consulta.</small>
            )}
          </div>
        </div>
        {open && <Notifications />}
      </dialog>
    </>
  );
}
