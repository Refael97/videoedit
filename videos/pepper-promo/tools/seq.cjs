// Motion-blur samples of a draw(t) page, with its own static server (no separate server process).
// node tools/seq.cjs <page> <out-dir> <from> <to> [sub=4]   -> out-dir/s000000.jpg ...  (60 fps, 180 degree shutter). Finished samples are kept: a stopped run resumes.
const { chromium } = require("playwright"); const path = require("path"), http = require("http"), fs = require("fs");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml" };
(async () => {
  const [page, out, a, b2, sub0] = process.argv.slice(2), from = +a, to = +b2, sub = +(sub0 || 4), root = process.cwd();
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(d); } }); }).listen(0, "127.0.0.1");
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto("http://127.0.0.1:" + srv.address().port + "/" + page); await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  fs.mkdirSync(out, { recursive: true }); let n = 0;
  for (let f = Math.round(from * 60); f < Math.round(to * 60); f++) for (let j = 0; j < sub; j++) {
    const file = out + "/s" + String(n).padStart(6, "0") + ".jpg"; if (fs.existsSync(file) && fs.existsSync(out + "/s" + String(n + 1).padStart(6, "0") + ".jpg")) { n++; continue; }
    await p.evaluate((t) => window.__draw(t), f / 60 + (j / sub) * (0.5 / 60)); await p.screenshot({ path: file, type: "jpeg", quality: 95 }); n++;
  }
  console.log(n + " samples"); await b.close(); srv.close();
})();
