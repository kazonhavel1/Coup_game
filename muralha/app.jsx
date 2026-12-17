import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";

import Notifications, {
  notifyError,
  GameBoundary,
} from "./components/Notifications.jsx";
import { names } from "./gameData.js";
import Chronicle from "./components/Chronicle.jsx";
import Stage from "./components/Stage.jsx";
import Home from "./components/Home.jsx";
import PlayerList from "./components/PlayerList.jsx";
import Lobby from "./components/Lobby.jsx";
import GameTable from "./components/GameTable.jsx";
import DecisionPanel from "./components/DecisionPanel.jsx";
import TurnGuide from "./components/TurnGuide.jsx";
import Rules from "./components/Rules.jsx";

const socket = io({
  autoConnect: false,
  path: "/api/socket",
  addTrailingSlash: false,
  transports: ["websocket"],
});

function identity() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  const key = Array.from(bytes, (n) => n.toString(16).padStart(2, "0")).join(
    "",
  );
  try {
    const old = localStorage.getItem("muralha-key");
    if (old) return old;
    localStorage.setItem("muralha-key", key);
  } catch {}
  return key;
}
const key = identity();
const storageKey = "muralha-seat";
function loadSeat() {
  try {
    return JSON.parse(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}
let ticket = loadSeat();
function remember(value) {
  try {
    if (value) localStorage.setItem(storageKey, JSON.stringify(value));
    else if (loadSeat()?.token === ticket?.token)
      localStorage.removeItem(storageKey);
  } catch {}
  ticket = value;
}

function App() {
  const [online, setOnline] = useState(socket.connected);
  const [room, setRoom] = useState(null);
  const [restoring, setRestoring] = useState(Boolean(ticket));
  const [retry, setRetry] = useState(false);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [size, setSize] = useState(3);
  const [target, setTarget] = useState(-1);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let offline = false;
    let auditWarning;
    let offset = 0;
    function restore() {
      if (!ticket) return;
      setRestoring(true);
      setRetry(false);
      socket.emit("resume", ticket);
    }

    function connectionError(message) {
      setOnline(false);
      if (!offline) notifyError(message, "Erro de conexão");
      offline = true;
    }
    const handlers = {
      ticket: remember,
      expired(text) {
        remember(null);
        setRestoring(false);
        setRoom(null);
        notifyError(text, "Retomada da partida");
      },
      syncError(text) {
        setRetry(Boolean(ticket));
        notifyError(text, "Erro de sincronização");
      },
      state(next) {
        if (!next) ticket = null;
        if (next) offset = next.serverNow - Date.now();
        setRestoring(false);
        setRetry(false);
        setRoom(next);
        if (next?.audit && auditWarning !== next.audit)
          notifyError(next.audit, "Histórico da partida");
        auditWarning = next?.audit;
        setNow(Date.now() + offset);
      },
      notice(message) {
        notifyError(message, "Aviso da sala");
      },
      connect() {
        setOnline(true);
        offline = false;
        restore();
      },
      connect_error() {
        connectionError("Servidor indisponível. Tentando conectar novamente…");
      },
      disconnect() {
        setRestoring(Boolean(ticket));
        setRoom(null);
        auditWarning = undefined;
        connectionError("Conexão perdida. Tentando reconectar…");
      },
    };
    const unexpected = () =>
      notifyError(
        "Tente novamente. Se o erro continuar, recarregue a página.",
        "Erro inesperado",
      );
    window.addEventListener("error", unexpected);
    window.addEventListener("unhandledrejection", unexpected);
    for (const [event, handler] of Object.entries(handlers))
      socket.on(event, handler);
    socket.connect();
    const timer = setInterval(() => setNow(Date.now() + offset), 100);
    return () => {
      clearInterval(timer);
      socket.disconnect();
      window.removeEventListener("error", unexpected);
      window.removeEventListener("unhandledrejection", unexpected);
      for (const [event, handler] of Object.entries(handlers))
        socket.off(event, handler);
    };
  }, []);
  const { players, turn, me, winner } = room || {};
  const paused = Boolean(room?.pauseUntil);
  const cooling = !paused && room?.unlock > now;
  const ready = !paused && !cooling && room?.waiting?.includes(me);
  function leave() {
    remember(null);
    setRestoring(false);
    setRetry(false);
    setRoom(null);
    if (socket.connected) socket.emit("leave");
  }
  const title =
    turn == null
      ? "Reúna o conselho"
      : winner != null
        ? players[winner].name + " venceu!"
        : {
            turn:
              turn === me ? "Sua vez de agir" : "Vez de " + players[turn].name,
            guard:
              room.action === 7
                ? players[turn].name + " pediu Ajuda Externa"
                : "Bloquear " + names[room.action] + " ou aceitar?",
            react:
              players[room.actor].name +
              " declarou " +
              names[room.role] +
              (room.target != null
                ? " contra " + players[room.target].name
                : ""),
            counter:
              players[room.actor].name + " bloqueou com " + names[room.role],
            lose: ready
              ? "Escolha a carta que vai perder"
              : "Revelando uma carta",
            swap: ready
              ? players[me].hand.length - players[me].count === 2
                ? "Devolva 2 cartas, uma por vez"
                : "Devolva mais 1 carta"
              : "Troca de cartas",
          }[room.phase];
  const enter = (code) => socket.emit("enter", { name, code, key });
  return (
    <main
      className={room ? (turn == null ? "room" : "room playing") : "landing"}
    >
      <header>
        <span className="crest">
          <img src="/art/logo.jpg?v=317990270D" alt="Muralha" />
        </span>{" "}
        <span className="brand-name">CONSELHO DAS SOMBRAS</span>
        <TurnGuide room={room} now={now} />
        {(room || restoring) && <button onClick={leave}>Sair</button>}
      </header>
      {restoring ? (
        <section role="status">
          <h2>Reconectando à sala {ticket?.code}</h2>
          <p>Vamos recuperar sua mão e suas moedas.</p>
          {retry && online && (
            <button
              onClick={() => {
                setRetry(false);
                socket.emit("resume", ticket);
              }}
            >
              Tentar novamente
            </button>
          )}
        </section>
      ) : !room ? (
        <Home
          online={online}
          name={name}
          setName={setName}
          code={code}
          setCode={setCode}
          enter={enter}
        />
      ) : (
        <article>
          <small>SALA　{room.code}</small>
          {room.audit && <p className="warning">{room.audit}</p>}
          {turn == null && (
            <p className="warning">
              Depois que a partida começar, ninguém mais poderá entrar. Aguarde
              todos os amigos antes de iniciar.
            </p>
          )}
          <h2
            key={winner != null ? "end" : room.phase}
            className={
              winner == null ? "" : winner === me ? "victory" : "defeat"
            }
          >
            {paused
              ? "Aguardando reconexão · " +
                Math.max(0, Math.ceil((room.pauseUntil - now) / 1000)) +
                " s"
              : cooling
                ? "Próxima decisão em " +
                  Math.ceil((room.unlock - now) / 1000) +
                  " s"
                : winner != null
                  ? winner === me
                    ? "Vitória!"
                    : "Derrota · " + title
                  : title}
          </h2>
          {(turn == null || winner != null) && <PlayerList room={room} />}
          {winner != null && <Stage key={room.match} room={room} />}
          {turn == null || winner != null ? (
            <Lobby
              onStart={(total) => socket.emit("start", total)}
              room={room}
              size={size}
              setSize={setSize}
            />
          ) : (
            <>
              <div className="table" key={room.match}>
                <GameTable room={room} />
                <div className="controls">
                  <DecisionPanel
                    onMove={(action, victim) =>
                      socket.emit("move", room.seq, action, victim)
                    }
                    room={room}
                    now={now}
                    ready={ready}
                    target={target}
                    setTarget={setTarget}
                  />
                  <Chronicle log={room.log} />
                </div>
              </div>
            </>
          )}
        </article>
      )}

      <Rules />
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <>
    <Notifications />
    <GameBoundary>
      <App />
    </GameBoundary>
  </>,
);
