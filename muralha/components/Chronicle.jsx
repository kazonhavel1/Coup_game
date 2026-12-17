import React from "react";
import { symbols } from "../gameData.js";

const timeZone = "America/Sao_Paulo";
const clock = new Intl.DateTimeFormat("pt-BR", {
  timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
export default function Chronicle({ log }) {
  return (
    <aside>
      <small>HISTÓRICO · BRASÍLIA</small>
      <ol>
        {log.map((e) => (
          <li key={e.seq} className={"event " + e.kind}>
            <i>{symbols[e.kind] || "◆"}</i>
            <div>
              <time
                dateTime={e.at}
                title={new Date(e.at).toLocaleString("pt-BR", { timeZone })}
              >
                {clock.format(new Date(e.at))}
              </time>
              {e.message}
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}
