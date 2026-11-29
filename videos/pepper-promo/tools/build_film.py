"""Builds film.js (the full 30.4 s film) from open.js (the approved opening) + film_b.js (the rest). Run from the project root."""
import re
s = open("open.js", encoding="utf8").read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep("const DUR = 6.6,", "const DUR = 30.4,")
# a wider studio, centred on the middle of the stations
rep("const cycG = new THREE.PlaneGeometry(200, 130, 1, 220);", "const cycG = new THREE.PlaneGeometry(320, 130, 1, 220);")
rep("floor.receiveShadow = true; S.add(floor);", "floor.receiveShadow = true; floor.position.x = 52; S.add(floor);")
rep("Object.assign(key.shadow.camera, { left: -9, right: 17, top: 9, bottom: -9, near: 1, far: 40 }); key.target.position.set(4, 0, 0);",
    "Object.assign(key.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: 1, far: 45 }); key.target.position.set(4, 0, 0);")
# the HUD: no top rule, label or counter; one block per beat
i = s.index("function drawHUD(t) {"); j = s.index("// ---------- final pass")
s = s[:i] + '''function block(t, tin, tout, lines, x, align, shadow) {
  const out = 1 - seg(t, tout, tout + 0.3); if (t < tin || out <= 0) return;
  hx.save(); hx.globalAlpha = out; if (shadow) { hx.shadowColor = "rgba(40,0,30,0.45)"; hx.shadowBlur = 40; }
  if (out < 1) hx.filter = "blur(" + ((1 - out) * 14).toFixed(1) + "px)";
  lines.forEach(([tx, f, y, col], k) => word(tin + k * 0.12, tx, f + " Heebo", x, y, t, col || "#ffffff", align)); hx.restore();
}
function drawHUD(t) {
  hx.clearRect(0, 0, W, H);
  block(t, 4.55, 6.8, [["רוצה לדעת", "300 92px", 418], ["בדיוק מה קורה", "900 104px", 530], ["עם הכסף שלך?", "900 104px", 642], ["מקסימום שליטה. מינימום מאמץ.", "400 40px", 728, "rgba(255,255,255,0.86)"]], 820);
  block(t, 8.3, 11.1, [["כל הכסף שלך", "300 92px", 420], ["פשוט אצלך", "900 112px", 536], ["בנייד.", "900 112px", 652]], 1790);
  block(t, 12.55, 13.62, [["מקסימום", "300 110px", 470], ["שליטה.", "900 150px", 612]], 1790);
  block(t, 14.5, 15.62, [["מינימום", "300 110px", 470], ["מאמץ.", "900 150px", 612]], 1790);
  block(t, 16.45, 17.38, [["אפס", "300 110px", 470], ["עמלות.", "900 150px", 612]], 1790);
  block(t, 18.5, 22.4, [["הגיע הזמן", "300 100px", 860], ["להבין בכסף שלך.", "900 116px", 985]], 1810, "right", true);
  block(t, 23.7, 26.3, [["פתיחת חשבון", "900 112px", 470], ["באפליקציה.", "300 96px", 586]], 1790);
  block(t, 28.55, 99, [["כל מה שצריך מבנק,", "300 64px", 810], ["רק בפשוט יותר.", "900 78px", 898]], 960, "center");
  if (t > 29.3) { hx.save(); hx.globalAlpha = 0.8 * seg(t, 29.3, 29.8); hx.font = "400 24px Heebo"; hx.fillStyle = "#ffffff"; hx.direction = "rtl"; hx.textAlign = "center"; hx.fillText("ספק אד · נוצר על ידי רפאל לוי · \\u2066@refaelleviii\\u2069", 960, 1032); hx.restore(); }
  hudTex.needsUpdate = true;
}

''' + s[j:]
# the camera: [t, pos, look, fov, focus point, ease into this key]
i = s.index("const CK = ["); j = s.index("function drumAngle(t)")
s = s[:i] + '''const FD = [11.2, 2.55, 0.85];
const CK = [[0, [0.6, 1.05, 13.2], [0.3, 0.95, 0], 30, [0, 0.9, 0], "s"], [2.55, [-0.4, 1.25, 11.1], [0.2, 0.92, 0], 30, [0, 0.9, 0], "s"],
  [4.15, [5.7, 2.95, 10.9], [8.85, 2.45, -0.6], 31, FD, "i"], [6.75, [6.05, 2.85, 10.4], [8.95, 2.45, -0.6], 31, FD, "s"],
  [7.95, [17.4, 2.75, 10.7], [20.9, 2.5, 0.4], 31, [19.2, 2.6, 0.6], "i"], [11.3, [16.7, 3.05, 10.3], [20.8, 2.45, 0.4], 31, [19.2, 2.6, 0.6], "s"],
  [12.25, [29.6, 2.6, 9.2], [33.4, 2.3, 0], 31, [31.6, 2.35, 0.8], "i"], [13.65, [29.9, 2.5, 9.0], [33.4, 2.3, 0], 31, [31.6, 2.35, 0.8], "s"],
  [14.35, [38.6, 4.6, 8.6], [42.4, 0.7, 0], 31, [40.0, 0.6, 0], "i"], [15.65, [38.9, 4.4, 8.3], [42.4, 0.7, 0], 31, [40.0, 0.6, 0], "s"],
  [16.35, [43.0, 2.5, 9.6], [46.8, 1.6, 0], 31, [45.0, 1.7, 0.2], "i"], [17.45, [43.3, 2.4, 9.3], [46.8, 1.6, 0], 31, [45.0, 1.7, 0.2], "s"],
  [18.15, [53.5, 3.1, 10.6], [57.5, 3.1, 0], 30, [57.5, 3.1, 0], "i"], [22.75, [70.5, 3.3, 10.2], [74.5, 3.2, 0], 30, [74.5, 3.1, 0], "l"],
  [23.45, [86.4, 2.75, 10.7], [89.9, 2.5, 0.4], 31, [88.2, 2.6, 0.6], "i"], [25.2, [86.7, 2.9, 10.4], [89.9, 2.5, 0.4], 31, [88.2, 2.6, 0.6], "s"],
  [26.4, [88.6, 3.1, 8.6], [91.0, 2.9, 1.2], 31, [91.7, 3.05, 1.7], "i"], [26.95, [88.8, 3.1, 8.4], [91.0, 2.9, 1.2], 31, [91.7, 3.05, 1.7], "s"],
  [27.65, [104, 1.7, 13.4], [104, 0.75, 0], 30, [104, 0.8, 0], "i"], [30.4, [104, 1.6, 12.6], [104, 0.72, 0], 30, [104, 0.8, 0], "s"]];
const EASE = { i: inOut, s: sine, l: (x) => x };
function camAt(t) {
  let i = 0; while (i < CK.length - 2 && t > CK[i + 1][0]) i++; const a = CK[i], b = CK[i + 1], k = EASE[b[5]](seg(t, a[0], b[0]));
  const L = (u, v) => u.map((x, j) => lerp(x, v[j], k)); return { p: L(a[1], b[1]), q: L(a[2], b[2]), fov: lerp(a[3], b[3], k), f: L(a[4], b[4]) };
}
''' + s[j:]
# light follows the camera's look point; part B is called from the scene
rep("  const c = camAt(t); cam.position.set(...c.p); cam.lookAt(...c.q); cam.fov = c.fov; cam.updateProjectionMatrix();\n  return c;",
    "  sceneB(t);\n  const c = camAt(t); cam.position.set(...c.p); cam.lookAt(...c.q); cam.fov = c.fov; cam.updateProjectionMatrix();\n  key.target.position.set(c.q[0], 0, 0); key.position.set(c.q[0] - 10, 10, 7); rim.position.set(c.q[0] + 9, 7, -8); fill.position.set(c.q[0] + 8, 3, 10);\n  return c;")
rep("  const toDrum = seg(t, 2.9, 4.0), fp = new THREE.Vector3(...c.q).lerp(new THREE.Vector3(DRUM.x, DRUM.y, DRUM.z + DRUM.r + 0.25), toDrum); FQ.uniforms.focus.value = cam.position.distanceTo(fp);",
    "  FQ.uniforms.focus.value = cam.position.distanceTo(new THREE.Vector3(...c.f));")
# insert part B before the animation helpers; wait for its textures
b = open("film_b.js", encoding="utf8").read()
rep("// ---------- animation", b + "\n// ---------- animation")
rep("buildCaps().then(() => { window.__frame(0, 1); window.__ready = true; });", "buildCaps().then(() => texReady).then(() => { window.__frame(0, 1); window.__ready = true; });")
# hit times for the mix: dial ticks
rep("window.__ticks = [];", "window.__knob = []; { let p = -1; for (let t = 12.3; t < 13.7; t += 1 / 240) { const a = knobA(t) * 180 / Math.PI, n = Math.floor((a + 135) / 13.5); if (n !== p && n >= 0 && n <= 20) { window.__knob.push(+t.toFixed(3)); p = n; } } }\nwindow.__ticks = [];")
open("film.js", "w", encoding="utf8").write(s); print("film.js", len(s))
h = open("open.html", encoding="utf8").read().replace('src="open.js"', 'src="film.js"'); open("film.html", "w", encoding="utf8").write(h)
