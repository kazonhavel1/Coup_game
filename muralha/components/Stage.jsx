import React, { useEffect, useState } from "react";
import { symbols } from "../gameData.js";

export default function Stage({ room }) {
  const latest = room.log[0];
  const previous = React.useRef(0);
  const [events, show] = useState([]);

  useEffect(() => {
    const fresh = room.log.filter((e) => e.seq > previous.current).reverse();
    if (fresh.length) {
      previous.current = latest.seq;
      show((old) =>
        [
          ...old.filter((e) => Date.now() - e.arrived < 900),
          ...fresh.map((e) => ({ ...e, arrived: Date.now() })),
        ].slice(-4),
      );
    }
  }, [latest.seq]);
  useEffect(() => {
    if (latest.kind === "win") return;
    const timer = setTimeout(() => show([]), 3500);
    return () => clearTimeout(timer);
  }, [latest.seq]);
  if (!events.length) return null;
  return (
    <div className="stage" aria-live="polite">
      {events.map((e, index) => (
        <div
          key={e.seq}
          className={"cue " + e.kind}
          style={{ animationDelay: index * 0.14 + "s" }}
        >
          <i>{symbols[e.kind] || "◆"}</i>
          {e.message}
        </div>
      ))}
    </div>
  );
}
