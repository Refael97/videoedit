// Renders a WebGL page that exposes window.__frame(t, subframes): the page accumulates its own motion blur.
// Stills: node tools/glrender.cjs shots <page> <out-dir> <subs> <t1> <t2> ...
// Frames: node tools/glrender.cjs seq <page> <out-dir> <from> <to> <subs>   -> out-dir/f000000.jpg at 60 fps (resumes: skips existing files)
const { chromium } = require("playwright"); const fs = require("fs");
(async () => {
  const [mode, page, out, ...rest] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(process.env.GPU ? { headless: true, args: ["--ignore-gpu-blocklist", "--enable-gpu"] } : { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }); // GPU=1 on a machine with a real graphics card
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errs = [];
  p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto("http://localhost:" + (process.env.PORT || 8770) + "/" + page); await p.waitForFunction(() => window.__ready, null, { timeout: 180000 });
  const grab = async (t, n, file) => { const d = await p.evaluate(([t, n]) => { window.__frame(t, n); return document.querySelector("canvas").toDataURL("image/jpeg", 0.95); }, [t, n]); fs.writeFileSync(file, Buffer.from(d.split(",")[1], "base64")); };
  const t0 = Date.now(); let k = 0;
  if (mode === "shots") { const n = +rest[0]; for (const t of rest.slice(1)) { await grab(+t, n, out + "/f" + t + ".jpg"); k++; } }
  else { const [a, z, n] = rest.map(Number); for (let f = Math.round(a * 60); f < Math.round(z * 60); f++) { const file = out + "/f" + String(f).padStart(6, "0") + ".jpg"; if (fs.existsSync(file)) continue; await grab(f / 60, n, file); k++; } }
  const ticks = await p.evaluate(() => window.__ticks || null);
  console.log(k, "frames,", ((Date.now() - t0) / Math.max(1, k) / 1000).toFixed(2), "s each", ticks ? "\nTICKS " + JSON.stringify(ticks) : "", "\n" + (errs.slice(0, 8).join("\n") || "no errors")); await b.close();
})();
