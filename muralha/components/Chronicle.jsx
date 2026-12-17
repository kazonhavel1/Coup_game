import React from "react";
import { symbols } from "../gameData.js";

export default function Chronicle({ log }) {
  return (
    <aside>
      <small>HISTÓRICO</small>
      <ol>
        {log.map((e) => (
          <li key={e.seq} className={"event " + e.kind}>
            <i>{symbols[e.kind] || "◆"}</i>
            {e.message}
          </li>
        ))}
      </ol>
    </aside>
  );
}
