// Stills of the draw(t) page without a separate server: node tools/shots.cjs <page> <out-dir> <t1> <t2> ...
const { chromium } = require("playwright"); const path = require("path"), http = require("http"), fs = require("fs");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml" };
(async () => {
  const [page, out, ...ts] = process.argv.slice(2), root = process.cwd();
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(d); } }); }).listen(0, "127.0.0.1");
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errs = [];
  p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto("http://127.0.0.1:" + srv.address().port + "/" + page); await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  fs.mkdirSync(out, { recursive: true });
  for (const t of ts) { await p.evaluate((t) => window.__draw(+t), t); await p.screenshot({ path: out + "/f" + t + ".png" }); }
  console.log(errs.slice(0, 8).join("\n") || "no errors"); await b.close(); srv.close();
})();
