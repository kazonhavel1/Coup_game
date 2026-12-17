import { createServer } from "node:http";
import attachGame from "../game.cjs";

const server = createServer((req, res) => {
  res.writeHead(200, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify({ service: "muralha", transport: "websocket" }));
});
attachGame(server);
export default server;
