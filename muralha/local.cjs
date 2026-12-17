const http = require("node:http"),
  fs = require("node:fs");
const envFile = require("node:path").join(__dirname, ".env.local");
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const server = http.createServer((req, res) => {
  const path = req.url.split("?")[0];
  const file = path === "/" ? "index.html" : path.slice(1);
  if (!/^(index\.html|app\.js|style\.css|art\/[a-z]+\.jpg)$/.test(file))
    return res.writeHead(404).end();
  fs.readFile(__dirname + "/public/" + file, (err, data) => {
    if (err) return res.writeHead(404).end();
    res.setHeader(
      "Content-Type",
      {
        html: "text/html",
        js: "text/javascript",
        css: "text/css",
        jpg: "image/jpeg",
      }[file.split(".")[1]],
    );
    res.end(data);
  });
});
require("./game.cjs")(server);
if (require.main === module)
  server.listen(process.env.PORT || 3000, "0.0.0.0", () =>
    console.log("Muralha em http://localhost:" + server.address().port),
  );
