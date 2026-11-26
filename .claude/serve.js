// Servidor local simples para visualizar o site (só para desenvolvimento)
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, ".."), port = process.env.PORT || 5500;
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".json": "application/json", ".ico": "image/x-icon", ".mp4": "video/mp4" };
// Pasta onde o navegador pode salvar imagens recortadas/comprimidas (só local, só .jpg/.png/.webp)
const saveDir = path.join(root, "assets", "img");
http.createServer((req, res) => {
  if (req.method === "POST" && req.url.startsWith("/__save?")) {
    const q = new URLSearchParams(req.url.split("?")[1]);
    const name = q.get("name") || "";
    if (!/^[a-z0-9-]+\/[a-z0-9-]+\.(jpg|png|webp)$/.test(name)) { res.writeHead(400); return res.end("bad name"); }
    const chunks = [];
    req.on("data", c => chunks.push(c));
    req.on("end", () => {
      const out = path.join(saveDir, name);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, Buffer.concat(chunks));
      res.writeHead(200); res.end("saved " + name);
    });
    return;
  }
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(root, p);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("404"); }
    res.writeHead(200, { "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(data);
  });
}).listen(port, () => console.log("Site em http://localhost:" + port));
