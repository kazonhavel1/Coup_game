import React from "react";
import { portraits } from "../gameData.js";

export default function Home({ online, name, setName, code, setCode, enter }) {
  return (
    <section>
      <div className="fan" aria-hidden="true">
        {[1, 3, 2, 0, 4].map((role, i) => (
          <img
            src={portraits[role]}
            key={role}
            alt=""
            style={{ "--slot": i - 2, zIndex: 3 - Math.abs(i - 2) }}
          />
        ))}
      </div>
      <small>BLEFE E ESTRATÉGIA　 •　 2 A 6 JOGADORES</small>
      <h1>Muralha</h1>
      <p>
        Assuma uma identidade. Engane o conselho.
        <br />
        Seja o último a manter sua influência.
      </p>
      <label>
        Seu nome
        <input
          placeholder="Viajante"
          maxLength={16}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <button className="red" disabled={!online} onClick={() => enter("")}>
        {online ? "Criar sala ou jogar com bots →" : "Conectando ao servidor…"}
      </button>
      <div className="row">
        <input
          aria-label="Código da sala"
          inputMode="numeric"
          placeholder="Código da sala"
          value={code}
          onChange={(e) =>
            setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
          }
        />
        <button
          disabled={!online || code.length !== 6}
          onClick={() => enter(code)}
        >
          Entrar
        </button>
      </div>
    </section>
  );
}
