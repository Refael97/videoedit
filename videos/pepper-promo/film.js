// Pepper promo, approval scene: the real PEPPER. logo extruded in 3D drops onto a magenta studio floor letter by letter,
// a lime lacquer ball lands as the dot, then the camera travels to the app's category drum, which spins and settles.
// Everything is a pure function of t. window.__frame(t, n) renders n sub-frames across a 180 degree shutter and
// accumulates them (real motion blur), then one pass does depth of field, tone mapping, vignette and grain.
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const DUR = 30.4, W = 1920, H = 1080;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const inOut = (k) => (k < 0.5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2), outCubic = (k) => 1 - (1 - k) ** 3, outExpo = (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)), sine = (k) => -(Math.cos(Math.PI * k) - 1) / 2;
const C = { mag: "#e520b2", pale: "#ffe7f7", lime: "#dcff1e", ink: "#2a2a2a", peach: "#f7d9b2", pink: "#f8c4e8", mint: "#a3e6cc" };

// ---------- renderer and targets
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
R.setSize(W, H); R.setPixelRatio(1); R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap; document.body.appendChild(R.domElement);
const mkRT = (ms, depth) => { const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: ms, colorSpace: THREE.LinearSRGBColorSpace }); if (depth) { rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.FloatType; } return rt; };
const rtSub = mkRT(4, true), rtAcc = mkRT(0, false);

// ---------- scene
const S = new THREE.Scene(); const BG = new THREE.Color(C.mag); S.background = BG;
const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.03).texture;
const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 120);
const hemi = new THREE.HemisphereLight("#ffffff", "#c4108f", 0.0); S.add(hemi);
const key = new THREE.DirectionalLight("#fff6fb", 0); key.position.set(-10, 10, 7); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 14; key.shadow.blurSamples = 20; key.shadow.bias = -0.0004;
Object.assign(key.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: 1, far: 45 }); key.target.position.set(4, 0, 0); S.add(key, key.target);
const rim = new THREE.DirectionalLight("#ffd0f0", 0); rim.position.set(9, 7, -8); S.add(rim);
const fill = new THREE.DirectionalLight("#ffe9f6", 0); fill.position.set(8, 3, 10); S.add(fill);
const cycG = new THREE.PlaneGeometry(320, 130, 1, 220); { const P = cycG.attributes.position, RB = 9, Z0 = -14; for (let i = 0; i < P.count; i++) { const v = P.getY(i) + 65; // 0..70 along the depth from the front edge
    const d = 46 - v; let y = 0, z = d; if (d < Z0) { const a = Math.min(Math.PI / 2, (Z0 - d) / RB); y = RB * (1 - Math.cos(a)); z = Z0 - RB * Math.sin(a); if ((Z0 - d) / RB > Math.PI / 2) { y = RB + (Z0 - d) - RB * Math.PI / 2; z = Z0 - RB; } }
    P.setXYZ(i, P.getX(i), y, z); } cycG.computeVertexNormals(); }
const floor = new THREE.Mesh(cycG, new THREE.MeshStandardMaterial({ color: C.mag, roughness: 0.95, metalness: 0, side: THREE.DoubleSide })); floor.receiveShadow = true; floor.position.x = 52; S.add(floor);

// ---------- the logo: one extruded mesh per letter, from the site's own SVG path
const SC = 9 / 1840; // logo width 9 world units
const shapes = SVGLoader.createShapes(new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="' + window.LOGO_D + '"/></svg>').paths[0]);
const RANGES = [[0, 280], [290, 545], [560, 845], [858, 1142], [1155, 1410], [1425, 1730]];
const letterMat = new THREE.MeshPhysicalMaterial({ color: "#ffdcf2", roughness: 0.42, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.22, envMap: env, envMapIntensity: 0.75, sheen: 0.25, sheenColor: new THREE.Color("#ffffff") });
const LET = RANGES.map(([a, b], i) => {
  const own = shapes.filter((s) => { const p = s.getPoints(); const cx = p.reduce((m, q) => m + q.x, 0) / p.length; return cx >= a && cx <= b; });
  const g = new THREE.ExtrudeGeometry(own, { depth: 74, bevelEnabled: true, bevelThickness: 9, bevelSize: 6, bevelSegments: 5, curveSegments: 18 });
  g.scale(SC, -SC, SC); g.computeBoundingBox(); const bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2;
  g.translate(-cx, -bb.min.y, -(bb.min.z + bb.max.z) / 2); // pivot at the bottom centre: squash from the floor
  const m = new THREE.Mesh(g, letterMat); m.castShadow = true; m.receiveShadow = true; S.add(m);
  return { m, x: cx - 4.5, i };
});
const dotR = ((1840 - 1731) / 2) * SC * 1.02, dotX = ((1731 + 1840) / 2) * SC - 4.5;
const ball = new THREE.Mesh(new THREE.SphereGeometry(dotR, 64, 48), new THREE.MeshPhysicalMaterial({ color: C.lime, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, envMap: env, envMapIntensity: 1.4 }));
ball.castShadow = true; S.add(ball);

// ---------- the category drum (the app's budget screen), capsules with a label plane on the front face
const DRUM = { x: 11.2, y: 2.55, z: -1.2, r: 2.05 };
const CATS = [["אוכל ובילויים", "1,240", C.lime, "food"], ["משק בית", "860", C.peach, "home"], ["פארם ובריאות", "312", C.mint, "heart"], ["שופינג", "548", C.pink, "bag"], ["תחבורה", "274", C.peach, "car"],
  ["מנויים", "119", C.mint, "play"], ["חופשות", "1,980", C.pink, "sun"], ["ביגוד", "406", C.peach, "shirt"], ["חיות מחמד", "190", C.mint, "paw"], ["חינוך", "730", C.pink, "book"]];
const N_CAP = CATS.length, STEP = (Math.PI * 2) / N_CAP;
function icon(ctx, k, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 48, s / 48); ctx.lineWidth = 4.2; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = C.ink; ctx.fillStyle = C.ink; ctx.beginPath();
  if (k === "food") { ctx.moveTo(-12, -18); ctx.lineTo(-12, 18); ctx.moveTo(-18, -18); ctx.lineTo(-18, -4); ctx.quadraticCurveTo(-12, 2, -6, -4); ctx.lineTo(-6, -18); ctx.moveTo(10, 18); ctx.lineTo(10, -18); ctx.quadraticCurveTo(20, -10, 18, 4); ctx.lineTo(10, 4); }
  if (k === "home") { ctx.moveTo(-18, -2); ctx.lineTo(0, -18); ctx.lineTo(18, -2); ctx.moveTo(-13, -6); ctx.lineTo(-13, 17); ctx.lineTo(13, 17); ctx.lineTo(13, -6); ctx.moveTo(-4, 17); ctx.lineTo(-4, 6); ctx.lineTo(4, 6); ctx.lineTo(4, 17); }
  if (k === "heart") { ctx.moveTo(0, 16); ctx.bezierCurveTo(-26, 0, -14, -22, 0, -8); ctx.bezierCurveTo(14, -22, 26, 0, 0, 16); }
  if (k === "bag") { ctx.moveTo(-16, -6); ctx.lineTo(16, -6); ctx.lineTo(13, 18); ctx.lineTo(-13, 18); ctx.closePath(); ctx.moveTo(-7, -6); ctx.lineTo(-7, -11); ctx.arc(0, -11, 7, Math.PI, 0); ctx.lineTo(7, -6); }
  if (k === "car") { ctx.moveTo(-20, 8); ctx.lineTo(-20, -2); ctx.lineTo(-12, -14); ctx.lineTo(12, -14); ctx.lineTo(20, -2); ctx.lineTo(20, 8); ctx.closePath(); ctx.moveTo(-10, 14); ctx.arc(-11, 10, 4, 0, Math.PI * 2); ctx.moveTo(15, 10); ctx.arc(11, 10, 4, 0, Math.PI * 2); }
  if (k === "sun") { ctx.moveTo(9, 0); ctx.arc(0, 0, 9, 0, Math.PI * 2); for (let j = 0; j < 8; j++) { const a = (j * Math.PI) / 4; ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); } }
  if (k === "shirt") { ctx.moveTo(-6, -16); ctx.lineTo(-20, -8); ctx.lineTo(-15, 2); ctx.lineTo(-11, 0); ctx.lineTo(-11, 18); ctx.lineTo(11, 18); ctx.lineTo(11, 0); ctx.lineTo(15, 2); ctx.lineTo(20, -8); ctx.lineTo(6, -16); ctx.quadraticCurveTo(0, -9, -6, -16); }
  if (k === "paw") { ctx.moveTo(10, 10); ctx.ellipse(0, 10, 10, 8, 0, 0, Math.PI * 2); [[-13, -2], [-6, -12], [6, -12], [13, -2]].forEach(([a, b]) => { ctx.moveTo(a + 4, b); ctx.arc(a, b, 4, 0, Math.PI * 2); }); }
  if (k === "book") { ctx.moveTo(0, -12); ctx.quadraticCurveTo(-10, -18, -20, -14); ctx.lineTo(-20, 16); ctx.quadraticCurveTo(-10, 12, 0, 18); ctx.quadraticCurveTo(10, 12, 20, 16); ctx.lineTo(20, -14); ctx.quadraticCurveTo(10, -18, 0, -12); ctx.lineTo(0, 18); }
  if (k === "play") { ctx.roundRect(-18, -14, 36, 28, 6); ctx.moveTo(-4, -6); ctx.lineTo(7, 0); ctx.lineTo(-4, 6); ctx.closePath(); }
  ctx.stroke(); ctx.restore();
}
const CAP = []; let NUMTEX = null;
async function buildCaps() {
  await Promise.all([document.fonts.load("300 60px Heebo"), document.fonts.load("700 60px Heebo"), document.fonts.load("900 60px Heebo")]);
  const capW = 4.3, capH = 0.66, capD = 0.5;
  CATS.forEach(([name, amt, col, ic], i) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(capW, capH, capD, 8, capH * 0.48), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, envMap: env, envMapIntensity: 1.25 }));
    body.castShadow = true; g.add(body);
    const cv = document.createElement("canvas"); cv.width = 2048; cv.height = 316; const x = cv.getContext("2d");
    const draw = (amount) => { x.clearRect(0, 0, 2048, 316); x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle"; x.fillStyle = C.ink;
      x.globalAlpha = 0.92; x.beginPath(); x.arc(1885, 158, 74, 0, Math.PI * 2); x.fillStyle = "rgba(255,255,255,0.55)"; x.fill(); x.globalAlpha = 1; icon(x, ic, 1885, 158, 92);
      x.fillStyle = C.ink; x.font = "700 118px Heebo"; x.fillText(name, 1760, 166); x.direction = "ltr"; x.textAlign = "left"; x.font = "900 128px Heebo"; x.fillText("₪" + amount, 150, 166); };
    draw(amt); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(capW * 0.96, capW * 0.96 * (316 / 2048)), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false }));
    lab.position.z = capD / 2 + 0.004; g.add(lab); S.add(g);
    CAP.push({ g, body, i, draw, tex, amt });
  });
  NUMTEX = CAP[0];
}

// ---------- HUD (2D overlay drawn into a canvas, composited in the final pass)
const hud = document.createElement("canvas"); hud.width = W; hud.height = H; const hx = hud.getContext("2d");
const hudTex = new THREE.CanvasTexture(hud); hudTex.colorSpace = THREE.SRGBColorSpace; hudTex.minFilter = THREE.LinearFilter;
function word(t0, txt, font, x, y, t, color, align) {
  const k = seg(t, t0, t0 + 0.55), e = outExpo(k); if (k <= 0) return;
  hx.save(); hx.globalAlpha = Math.min(1, k * 2.2); hx.font = font; hx.fillStyle = color; hx.direction = "rtl"; hx.textAlign = align || "right"; hx.textBaseline = "alphabetic";
  hx.filter = k < 1 ? "blur(" + lerp(18, 0, e).toFixed(1) + "px)" : "none"; hx.fillText(txt, x + lerp(60, 0, e), y + lerp(20, 0, e)); hx.restore();
}
function block(t, tin, tout, lines, x, align, shadow) {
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
  if (t > 29.3) { hx.save(); hx.globalAlpha = 0.8 * seg(t, 29.3, 29.8); hx.font = "400 24px Heebo"; hx.fillStyle = "#ffffff"; hx.direction = "rtl"; hx.textAlign = "center"; hx.fillText("ספק אד · נוצר על ידי רפאל לוי · \u2066@refaelleviii\u2069", 960, 1032); hx.restore(); }
  hudTex.needsUpdate = true;
}

// ---------- final pass: depth of field from the last sub-frame's depth, ACES, sRGB, vignette, grain, HUD over
const FQ = new THREE.ShaderMaterial({
  uniforms: { tCol: { value: rtAcc.texture }, tDep: { value: rtSub.depthTexture }, tHud: { value: hudTex }, near: { value: 0.1 }, far: { value: 120 }, focus: { value: 10 }, aper: { value: 1 }, seed: { value: 0 }, exposure: { value: 1 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: `
    precision highp float; varying vec2 vUv; uniform sampler2D tCol, tDep, tHud; uniform float near, far, focus, aper, seed, exposure;
    float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
    float coc(vec2 uv){ float z = lin(texture2D(tDep, uv).r); return clamp(aper * abs(z - focus) / z, 0.0, 14.0); }
    vec3 aces(vec3 x){ x *= exposure; return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){
      vec2 px = 1.0 / vec2(${W}.0, ${H}.0); float c0 = coc(vUv); vec3 acc = texture2D(tCol, vUv).rgb; float wsum = 1.0;
      if (c0 > 0.35) { for (int i = 1; i < 28; i++) { float fi = float(i); float r = sqrt(fi / 28.0) * c0; float a = fi * 2.39996; vec2 uv = vUv + vec2(cos(a), sin(a)) * r * px;
        float cs = coc(uv); float w = smoothstep(r - 1.0, r + 1.0, max(cs, c0 * 0.5)); acc += texture2D(tCol, uv).rgb * w; wsum += w; } }
      vec3 col = aces(acc / wsum); col = pow(col, vec3(1.0 / 2.2));
      vec2 q = vUv - 0.5; col *= 1.0 - dot(q, q) * 0.55; col += (h(vUv * 1000.0) - 0.5) * 0.035;
      vec4 hd = texture2D(tHud, vUv); col = mix(col, hd.rgb, hd.a);
      gl_FragColor = vec4(col, 1.0);
    }`, depthTest: false, depthWrite: false });
const ACCM = new THREE.ShaderMaterial({ uniforms: { t: { value: rtSub.texture }, w: { value: 1 } }, vertexShader: FQ.vertexShader, fragmentShader: "varying vec2 vUv; uniform sampler2D t; uniform float w; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb * w, 1.0); }",
  blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
const quadS = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), FQ); quad.frustumCulled = false; quadS.add(quad); const qcam = new THREE.Camera();

// ===== film part B (inserted into film.js by tools/build_film.py): phone, three promises, photo corridor, account + card, end logo
const rrShape = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const rrPlane = (w, h, r) => { const g = new THREE.ShapeGeometry(rrShape(w, h, r), 12), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / w + 0.5, P.getY(i) / h + 0.5); return g; };
const lacq = (c, ei = 1.25) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, envMap: env, envMapIntensity: ei });
const tl = new THREE.TextureLoader();
function jump(t, t0, h, T = 0.42) { if (t < t0) return [h + 1, 1]; if (t < t0 + T) { const k = (t - t0) / T; return [h * (1 - k * k), 1 + 0.1 * k * k]; } const u = t - t0 - T; return [0.28 * Math.exp(-5.5 * u) * Math.abs(Math.sin(u * 10.5)), 1 - 0.16 * Math.exp(-9 * u) * Math.cos(u * 22)]; }

// ---------- the phone (graphite titanium, glass, a live canvas screen)
const PW = 2.4, PH = 5.0, SW = 2.24, SH = 4.84;
const phone = new THREE.Group(); S.add(phone);
const phBody = new THREE.Mesh(new RoundedBoxGeometry(PW, PH, 0.26, 10, 0.12), new THREE.MeshPhysicalMaterial({ color: "#3b3b42", metalness: 1, roughness: 0.3, envMap: env, envMapIntensity: 1.3, clearcoat: 0.6 }));
phBody.position.y = PH / 2; phBody.castShadow = true; phone.add(phBody);
const scv = document.createElement("canvas"); scv.width = 1080; scv.height = 2334; const sx = scv.getContext("2d");
const scTex = new THREE.CanvasTexture(scv); scTex.colorSpace = THREE.SRGBColorSpace; scTex.anisotropy = 8;
const screen = new THREE.Mesh(rrPlane(SW, SH, 0.26), new THREE.MeshBasicMaterial({ map: scTex, color: new THREE.Color(1.55, 1.55, 1.55) })); screen.position.set(0, PH / 2, 0.132); phone.add(screen);
const glass = new THREE.Mesh(rrPlane(SW, SH, 0.26), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.04, metalness: 0, transparent: true, opacity: 0.045, envMap: env, envMapIntensity: 2.0 })); glass.position.set(0, PH / 2, 0.137); phone.add(glass);
const rr = (x, y, w, h, r, fill) => { sx.beginPath(); sx.roundRect(x, y, w, h, r); sx.fillStyle = fill; sx.fill(); };
const txt = (s, x, y, font, col, align = "right", dir = "rtl") => { sx.font = font; sx.fillStyle = col; sx.textAlign = align; sx.direction = dir; sx.textBaseline = "middle"; sx.fillText(s, x, y); };
const ROWS = [["משק בית", "860", C.peach, "home"], ["פארם ובריאות", "312", C.mint, "heart"], ["שופינג", "548", C.pink, "bag"], ["תחבורה", "274", C.peach, "car"], ["מנויים", "119", C.mint, "play"]];
let shownKey = "";
function drawScreen(t) {
  const st = t < 22 ? "budget" : t < 25.05 ? "open" : "ready";
  const dock = t >= 7.95, total = Math.round(3420 * outExpo(seg(Math.floor(t * 60 + 1e-6) / 60, 8.15, 8.9)));
  const rowsK = ROWS.map((_, i) => Math.round(outCubic(seg(t, 8.05 + i * 0.09, 8.5 + i * 0.09)) * 20));
  const steps = [0, 1, 2, 3].map((i) => (t >= 23.55 + i * 0.36 ? 1 : 0)), readyK = Math.round(outCubic(seg(t, 25.05, 25.5)) * 20);
  const key = st + dock + total + rowsK.join() + steps.join() + readyK; if (key === shownKey) return; shownKey = key;
  sx.clearRect(0, 0, 1080, 2334); rr(0, 0, 1080, 2334, 0, "#ffffff");
  txt("9:41", 120, 66, "700 38px Heebo", "#111", "left", "ltr"); rr(390, 30, 300, 74, 37, "#000"); rr(900, 52, 64, 28, 8, "#111");
  if (st === "budget") {
    rr(60, 150, 250, 100, 50, C.mag); txt("חיפוש", 245, 200, "700 44px Heebo", "#fff", "right"); txt("חשבון ••• 482", 1020, 200, "700 50px Heebo", "#222");
    txt("התזרים שלך החודש", 1020, 370, "400 58px Heebo", "#6a6a6a"); txt("₪" + total.toLocaleString("en-US"), 1020, 530, "900 200px Heebo", "#1d1d1d");
    const y0 = 720, rh = 205, bh = 178;
    const row = (y, c, ic, n, a) => { rr(56, y, 968, bh, bh / 2, c); sx.beginPath(); sx.arc(930, y + bh / 2, 60, 0, 7); sx.fillStyle = "rgba(255,255,255,0.62)"; sx.fill(); icon(sx, ic, 930, y + bh / 2, 76); txt(n, 840, y + bh / 2 + 3, "700 62px Heebo", C.ink); txt("₪" + a, 110, y + bh / 2 + 3, "900 70px Heebo", C.ink, "left", "ltr"); };
    if (dock) row(y0, C.lime, "food", "אוכל ובילויים", "1,240");
    else { sx.save(); sx.setLineDash([22, 16]); sx.lineWidth = 5; sx.strokeStyle = "#d4d4d4"; sx.beginPath(); sx.roundRect(58, y0 + 2, 964, bh - 4, bh / 2); sx.stroke(); sx.restore(); }
    ROWS.slice(0, 4).forEach(([n, a, c, ic], i) => { const k = rowsK[i] / 20; if (!k) return; sx.save(); sx.globalAlpha = k; sx.translate((1 - k) * -140, 0); row(y0 + rh * (i + 1), c, ic, n, a); sx.restore(); });
    rr(0, 2100, 1080, 234, 0, "#f7f7f7"); [["בית", 900], ["תקציב", 540], ["פעולות", 180]].forEach(([n, x], i) => txt(n, x, 2200, (i === 1 ? "700" : "400") + " 44px Heebo", i === 1 ? C.mag : "#8a8a8a", "center"));
    rr(460, 2128, 160, 10, 5, C.mag);
  } else {
    txt("פתיחת חשבון", 1020, 250, "900 104px Heebo", "#1d1d1d"); txt("ארבעה צעדים, מהנייד", 1020, 370, "400 56px Heebo", "#6a6a6a");
    ["פרטים אישיים", "צילום תעודה מזהה", "סלפי לאימות", "חתימה דיגיטלית"].forEach((n, i) => { const y = 500 + i * 245, on = steps[i]; rr(56, y, 968, 205, 52, on ? "#ffe2f2" : "#f2f2f5");
      sx.beginPath(); sx.arc(925, y + 102, 56, 0, 7); sx.fillStyle = on ? C.mag : "#d6d6dc"; sx.fill(); if (on) { sx.strokeStyle = "#fff"; sx.lineWidth = 12; sx.lineCap = "round"; sx.lineJoin = "round"; sx.beginPath(); sx.moveTo(898, y + 104); sx.lineTo(918, y + 126); sx.lineTo(954, y + 82); sx.stroke(); }
      txt(n, 838, y + 106, "700 62px Heebo", "#222"); });
    if (st === "ready") { const k = readyK / 20; sx.save(); sx.globalAlpha = k; rr(0, 0, 1080, 2334, 0, "rgba(255,255,255," + 0.95 * k + ")");
      sx.translate(540, 960); sx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); sx.beginPath(); sx.arc(0, 0, 190, 0, 7); sx.fillStyle = C.mag; sx.fill(); sx.strokeStyle = "#fff"; sx.lineWidth = 32; sx.lineCap = "round"; sx.lineJoin = "round"; sx.beginPath(); sx.moveTo(-78, 6); sx.lineTo(-18, 66); sx.lineTo(88, -58); sx.stroke(); sx.restore();
      sx.save(); sx.globalAlpha = k; txt("החשבון שלך מוכן!", 540, 1290, "900 104px Heebo", "#1d1d1d", "center"); rr(110, 1930, 860, 160, 80, C.mag); txt("לכניסה לחשבון", 540, 2012, "700 64px Heebo", "#fff", "center"); sx.restore(); }
  }
  scTex.needsUpdate = true;
}
const PHONE1 = new THREE.Vector3(19.2, 0, 0.4), PHONE2 = new THREE.Vector3(88.2, 0, 0.4);

// ---------- the debit card (the site's lime card design, rebuilt)
const ccv = document.createElement("canvas"); ccv.width = 1348; ccv.height = 852; const cx2 = ccv.getContext("2d");
cx2.fillStyle = "#d6ff1a"; cx2.fillRect(0, 0, 1348, 852); { const p = new Path2D(window.LOGO_D); cx2.save(); cx2.translate(70, 70); cx2.scale(1210 / 1840, 1210 / 1840); cx2.fillStyle = "#c4ef00"; cx2.fill(p, "evenodd"); cx2.restore(); }
cx2.fillStyle = "#3a4a00"; cx2.font = "400 40px Heebo"; cx2.fillText("8457", 76, 780); cx2.font = "italic 900 92px Heebo"; cx2.textAlign = "right"; cx2.fillText("VISA", 1272, 790);
cx2.fillStyle = "#e6c766"; cx2.beginPath(); cx2.roundRect(110, 360, 150, 116, 18); cx2.fill();
const ccTex = new THREE.CanvasTexture(ccv); ccTex.colorSpace = THREE.SRGBColorSpace; ccTex.anisotropy = 8;
const card = new THREE.Group(); S.add(card);
const cardBody = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(3.37, 2.13, 0.17), { depth: 0.035, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }), lacq("#d6ff1a", 1.1)); cardBody.position.z = -0.0175; cardBody.castShadow = true; card.add(cardBody);
const cardFace = new THREE.Mesh(rrPlane(3.37, 2.13, 0.17), new THREE.MeshPhysicalMaterial({ map: ccTex, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMap: env, envMapIntensity: 1.0 })); cardFace.position.z = 0.03; card.add(cardFace);

// ---------- promise 1: a dial turned to max
const KNOB = new THREE.Vector3(31.6, 2.35, 0.2), knobG = new THREE.Group(); knobG.position.copy(KNOB); S.add(knobG);
const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.28, 96), new THREE.MeshPhysicalMaterial({ color: "#ffdcf2", roughness: 0.4, clearcoat: 0.5, envMap: env, envMapIntensity: 0.8 })); plate.rotation.x = Math.PI / 2; plate.castShadow = true; knobG.add(plate);
const knob = new THREE.Group(); knob.position.z = 0.14; knobG.add(knob);
const kBody = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.12, 0.62, 96), lacq(C.lime, 1.4)); kBody.rotation.x = Math.PI / 2; kBody.position.z = 0.31; kBody.castShadow = true; knob.add(kBody);
const kNotch = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.62, 0.1, 4, 0.06), lacq(C.ink, 1)); kNotch.position.set(0, 0.62, 0.64); knob.add(kNotch);
const TICK = []; for (let i = 0; i < 21; i++) { const a = (-135 + i * 13.5) * (Math.PI / 180), m = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 4, 10), new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.3, clearcoat: 1, envMap: env }));
  m.position.set(-Math.sin(a) * 1.55, Math.cos(a) * 1.55, 0.2); m.rotation.z = a; knobG.add(m); TICK.push(m); }
const knobA = (t) => (-135 + 270 * inOut(seg(t, 12.45, 13.35)) + 6 * Math.sin(seg(t, 13.3, 13.65) * Math.PI)) * (Math.PI / 180);

// ---------- promise 2: one soft press
const BTN = new THREE.Vector3(40.0, 0, 0), btnG = new THREE.Group(); btnG.position.copy(BTN); S.add(btnG);
const bBase = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.36, 96), new THREE.MeshPhysicalMaterial({ color: "#ffdcf2", roughness: 0.4, clearcoat: 0.5, envMap: env, envMapIntensity: 0.8 })); bBase.position.y = 0.18; bBase.castShadow = true; bBase.receiveShadow = true; btnG.add(bBase);
const capProf = []; for (let i = 0; i <= 16; i++) { const a = (i / 16) * (Math.PI / 2); capProf.push(new THREE.Vector2(1.0 + 0.3 * Math.sin(a), 0.62 - 0.3 + 0.3 * Math.cos(a) * 1)); } capProf.unshift(new THREE.Vector2(0, 0.62)); capProf.push(new THREE.Vector2(1.3, 0), new THREE.Vector2(0, 0));
const bCap = new THREE.Mesh(new THREE.LatheGeometry(capProf, 96), lacq("#ff7fd0", 1.3)); bCap.castShadow = true; btnG.add(bCap);
const ripple = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 12, 128), new THREE.MeshBasicMaterial({ color: "#ffe7f7", transparent: true, opacity: 0, fog: false })); ripple.rotation.x = -Math.PI / 2; ripple.position.y = 0.02; btnG.add(ripple);
const ripple2 = ripple.clone(); ripple2.material = ripple.material.clone(); btnG.add(ripple2);

// ---------- promise 3: zero fees (a lime 0 that rolls in like a wheel)
const ZERO = new THREE.Vector3(45.0, 0, 0.2);
const zs = new THREE.Shape(); zs.absellipse(0, 0, 1.18, 1.62, 0, Math.PI * 2, false, 0); const zh = new THREE.Path(); zh.absellipse(0, 0, 0.56, 0.98, 0, Math.PI * 2, true, 0); zs.holes.push(zh);
const zeroM = new THREE.Mesh(new THREE.ExtrudeGeometry(zs, { depth: 0.62, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 6, curveSegments: 64 }), lacq(C.lime, 1.4));
zeroM.geometry.translate(0, 0, -0.31); zeroM.castShadow = true; S.add(zeroM);
const COIN = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 48), new THREE.MeshPhysicalMaterial({ color: "#ffe7f7", roughness: 0.35, clearcoat: 1, envMap: env })); m.castShadow = true; S.add(m); COIN.push(m); }

// ---------- the photo corridor: the site's photos as floating plates, a giant PEPPER behind
const TEXP = [];
const PLATES = [[56.2, 3.7, -1.2, 0.12], [60.0, 2.3, 2.0, -0.1], [63.6, 4.5, -2.6, 0.08], [67.2, 2.5, 1.4, -0.12], [70.8, 4.1, -1.4, 0.1], [74.6, 2.7, 1.8, -0.08]].map(([x, y, z, ry], i) => {
  let done; TEXP.push(new Promise((r) => (done = r))); const tex = tl.load("assets/img/hero_" + (i + 1) + ".jpg", () => done(), undefined, () => done()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(rrPlane(5.6, 3.15, 0.22), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.15, 1.15, 1.15) })); m.position.set(x, y, z); m.rotation.y = ry; S.add(m);
  const back = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(5.64, 3.19, 0.23), { depth: 0.08, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: "#ffe7f7", roughness: 0.5 })); back.position.z = -0.085; back.castShadow = true; m.add(back);
  return { m, x, y, z, ry, i };
});
const BIG = new THREE.Group(); BIG.position.set(66, 0, -11.5); BIG.scale.setScalar(2.9); S.add(BIG);
LET.forEach((L) => { const m = new THREE.Mesh(L.m.geometry, letterMat); m.position.x = L.x; m.castShadow = true; m.receiveShadow = true; BIG.add(m); });
{ const b = new THREE.Mesh(ball.geometry, ball.material); b.position.set(dotX, dotR, 0); BIG.add(b); }

// ---------- the end logo (a second set of letters at the end station)
const END = new THREE.Group(); END.position.set(104, 0, 0); S.add(END);
const LET2 = LET.map((L) => { const m = new THREE.Mesh(L.m.geometry, letterMat); m.castShadow = true; m.receiveShadow = true; END.add(m); return { m, x: L.x, i: L.i }; });
const ball2 = new THREE.Mesh(ball.geometry, ball.material); ball2.castShadow = true; END.add(ball2);

const texReady = Promise.all(TEXP);

function sceneB(t) {
  // phone 1 drops in at 7.13 and lands at 7.55; phone 2 at the account station drops at 22.85
  const at2 = t >= 20;
  { const [y, sq] = at2 ? jump(t, 22.85, 7) : jump(t, 7.13, 7); phone.position.copy(at2 ? PHONE2 : PHONE1); phone.position.y = y; phone.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); phone.rotation.set(-0.04, at2 ? -0.16 : -0.2, 0); phone.visible = at2 ? t >= 22.85 : t >= 7.13 && t < 17.6; }
  drawScreen(t);
  // the lime capsule leaves the drum and docks on the phone screen
  if (CAP[0] && t > 6.75) {
    const c0 = CAP[0], k = inOut(seg(t, 6.8, 7.95)), from = new THREE.Vector3(DRUM.x, DRUM.y, DRUM.z + DRUM.r + 0.32), to = phone.localToWorld(new THREE.Vector3(0, PH / 2 + SH / 2 - SH * 0.29, 0.16));
    const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3(0, 1.8, 1.6)), p = from.clone().multiplyScalar((1 - k) ** 2).add(mid.multiplyScalar(2 * k * (1 - k))).add(to.clone().multiplyScalar(k * k));
    c0.g.position.copy(p); c0.g.rotation.set(lerp(0, Math.PI * 2, k), lerp(0, -0.2, k), 0); c0.g.scale.setScalar(lerp(1.07, 0.47, k)); c0.g.visible = t < 7.95;
  }
  // promise 1: the dial
  { const a = knobA(t); knob.rotation.z = -a; TICK.forEach((m, i) => { const on = (-135 + i * 13.5) * (Math.PI / 180) <= a + 1e-3; m.material.color.set(on && t > 12.4 ? C.lime : "#ffffff"); m.scale.setScalar(on && t > 12.4 ? 1.15 : 1); }); }
  // promise 2: the press, the ripples
  { const p = seg(t, 14.75, 14.9) - seg(t, 14.95, 15.25), sq = 1 - 0.42 * p; bCap.scale.set(1 + 0.08 * p, sq, 1 + 0.08 * p); bCap.position.y = 0.36;
    [ripple, ripple2].forEach((r, j) => { const k = seg(t, 14.92 + j * 0.16, 15.9 + j * 0.16); r.scale.setScalar(lerp(1.8, 6.5, outCubic(k))); r.material.opacity = k > 0 && k < 1 ? 0.85 * (1 - k) : 0; }); }
  // promise 3: the zero rolls in from the right and settles; small coins pop out of it and drop
  { const k = seg(t, 15.9, 16.75), e = outCubic(k), x = ZERO.x + lerp(7, 0, e), wob = Math.sin(seg(t, 16.75, 17.4) * Math.PI * 3) * Math.exp(-3 * seg(t, 16.75, 17.4)) * 0.06;
    zeroM.position.set(x, 1.62 + 0.18, ZERO.z); zeroM.rotation.set(0, 0, (lerp(7, 0, e) / 1.5) + wob); zeroM.visible = t > 15.6;
    COIN.forEach((m, i) => { const t0 = 16.8 + i * 0.07, u = t - t0; m.visible = u > 0; if (u <= 0) return; const vx = (i - 3) * 0.9, vy = 3.6 + (i % 3) * 0.6, y = 1.8 + vy * u - 4.9 * u * u;
      m.position.set(ZERO.x + vx * Math.min(u, 0.9), Math.max(0.035, y), ZERO.z + 1.2 + (i % 2) * 0.5); m.rotation.set(u * 9 + i, u * 4, 0); }); }
  // the corridor rises out of the floor only once the zero beat is over (it used to sit behind "אפס עמלות")
  const rise = outCubic(seg(t, 17.65, 18.35)); BIG.visible = t > 17.65; BIG.position.y = -14 * (1 - rise);
  // the corridor plates rise (staggered) and sway
  PLATES.forEach((p) => { const r = outCubic(seg(t, 17.65 + p.i * 0.08, 18.35 + p.i * 0.08)); p.m.visible = t > 17.65; p.m.position.y = p.y - 9 * (1 - r) + Math.sin(t * 0.8 + p.i * 1.7) * 0.08; p.m.rotation.y = p.ry + Math.sin(t * 0.6 + p.i) * 0.03; });
  // the card slides up out of phone 2 and turns to the camera
  { const up = inOut(seg(t, 25.35, 25.95)), fly = inOut(seg(t, 25.9, 26.65)), base = PHONE2.clone(), p0 = new THREE.Vector3(base.x, 2.4, base.z - 0.02), p1 = new THREE.Vector3(base.x - 0.2, 5.9, base.z - 0.05), p2 = new THREE.Vector3(91.7, 3.05, 1.7);
    const p = up < 1 ? p0.clone().lerp(p1, up) : p1.clone().lerp(p2, fly); card.position.copy(p); card.visible = t > 25.35;
    card.rotation.set(lerp(0, -0.06, fly) + Math.sin(t * 1.3) * 0.02 * fly, lerp(-0.16, Math.PI * 2 - 0.25, fly) + Math.sin(t * 0.9) * 0.04 * fly, lerp(Math.PI / 2, 0.06, fly)); }
  // the end: letters hop in a wave, the ball bounces into place
  LET2.forEach((L) => { const t0 = 27.75 + L.i * 0.09, u = seg(t, t0, t0 + 0.42), y = Math.sin(u * Math.PI) * 0.75, sq = u > 0.92 || u < 0.05 ? 1 : 1; const land = t - t0 - 0.42, s = land > 0 ? 1 - 0.14 * Math.exp(-9 * land) * Math.cos(land * 22) : 1;
    L.m.position.set(L.x, y, 0); L.m.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); });
  { const y = ballY(t, 28.2); ball2.position.set(dotX, dotR + Math.max(0, y), 0); }
}

// ---------- animation
function letterY(t, t0) { // a drop from 6 m, an impact, two small bounces; returns [y, squashY]
  const T = 0.42; if (t < t0) return [7, 1];
  if (t < t0 + T) { const k = (t - t0) / T; return [6 * (1 - k * k), 1 + 0.12 * k * k]; }
  const u = t - t0 - T; return [0.32 * Math.exp(-5.5 * u) * Math.abs(Math.sin(u * 10.5)), 1 - 0.2 * Math.exp(-9 * u) * Math.cos(u * 22)];
}
function ballY(t, t0) { const T = 0.5; if (t < t0) return 9; if (t < t0 + T) { const k = (t - t0) / T; return 7.5 * (1 - k * k); } const u = t - t0 - T; return 1.25 * Math.exp(-3.2 * u) * Math.abs(Math.sin(u * 6.2)); }
const FD = [11.2, 2.55, 0.85];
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
function drumAngle(t) { // spins in, decelerates, settles with a small overshoot on capsule 0 (which sits at the front when the angle is 0)
  const s = seg(t, 3.25, 5.75); const turns = 2.6; return -(1 - outCubic(s)) * turns * Math.PI * 2 + Math.sin(seg(t, 5.55, 6.1) * Math.PI) * -0.05;
}
window.__knob = []; { let p = -1; for (let t = 12.3; t < 13.7; t += 1 / 240) { const a = knobA(t) * 180 / Math.PI, n = Math.floor((a + 135) / 13.5); if (n !== p && n >= 0 && n <= 20) { window.__knob.push(+t.toFixed(3)); p = n; } } }
window.__ticks = []; { let prev = drumAngle(3.2); for (let t = 3.2; t < 6.3; t += 1 / 240) { const a = drumAngle(t); if (Math.floor(a / STEP) !== Math.floor(prev / STEP)) window.__ticks.push(+t.toFixed(3)); prev = a; } }

function scene(t) {
  const lt = seg(t, 0.0, 0.7); key.intensity = lerp(0, 3.2, sine(lt)); hemi.intensity = lerp(0.12, 0.7, sine(lt)); rim.intensity = lerp(0, 1.8, sine(lt)); fill.intensity = lerp(0, 0.55, sine(lt));
  LET.forEach((L) => { const [y, sq] = letterY(t, 0.32 + L.i * 0.16); L.m.visible = t >= 0.32 + L.i * 0.16; L.m.position.set(L.x, y, 0); L.m.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); L.m.rotation.z = y > 0.01 ? (L.i % 2 ? 1 : -1) * 0.04 * Math.min(1, y) : 0; });
  { const y = ballY(t, 1.42); ball.visible = t >= 1.42; const roll = seg(t, 1.42, 2.6); ball.position.set(dotX + lerp(0.6, 0, outCubic(roll)), dotR + Math.max(0, y), 0); ball.rotation.z = -lerp(0.6, 0, outCubic(roll)) / dotR; const sq = y < 0.02 && t > 1.9 ? 1 : 1; ball.scale.setScalar(sq); }
  // the drum: capsules rise from the floor into their places while the camera travels, then the drum spins and settles
  const ang = drumAngle(t);
  CAP.forEach((c) => {
    const k = seg(t, 2.75 + c.i * 0.045, 3.6 + c.i * 0.045), e = outCubic(k), a = c.i * STEP + ang;
    const ty = DRUM.y + Math.sin(a) * DRUM.r, tz = DRUM.z + Math.cos(a) * DRUM.r;
    c.g.position.set(DRUM.x + lerp((c.i % 2 ? 1 : -1) * 1.2, 0, e), lerp(-1.2, ty, e), lerp(DRUM.z + 2.5, tz, e)); c.g.rotation.set(-a * e + lerp(0.9, 0, e), lerp(0.5 * (c.i % 2 ? 1 : -1), 0, e), 0);
    c.g.visible = k > 0; const front = c.i === 0 ? outCubic(seg(t, 5.7, 6.15)) : 0; c.g.scale.setScalar(1 + front * 0.07); if (front) c.g.position.z += front * 0.32;
  });
  if (CAP[0]) { const v = Math.round(1240 * outExpo(seg(Math.floor(t * 60 + 1e-6) / 60, 5.75, 6.4))); const s = v.toLocaleString("en-US"); if (s !== CAP[0].shown) { CAP[0].draw(s); CAP[0].tex.needsUpdate = true; CAP[0].shown = s; } }
  sceneB(t);
  const c = camAt(t); cam.position.set(...c.p); cam.lookAt(...c.q); cam.fov = c.fov; cam.updateProjectionMatrix();
  key.target.position.set(c.q[0], 0, 0); key.position.set(c.q[0] - 10, 10, 7); rim.position.set(c.q[0] + 9, 7, -8); fill.position.set(c.q[0] + 8, 3, 10);
  return c;
}

window.__frame = (t, n = 4) => {
  t = clamp(t, 0, DUR); R.setRenderTarget(rtAcc); R.setClearColor(0x000000, 1); R.clear(); let c;
  for (let s = 0; s < n; s++) {
    c = scene(Math.min(DUR, t + (s / n) * (0.5 / 60)));
    R.setRenderTarget(rtSub); R.render(S, cam);
    ACCM.uniforms.w.value = 1 / n; quad.material = ACCM; R.setRenderTarget(rtAcc); R.autoClear = false; R.render(quadS, qcam); R.autoClear = true;
  }
  FQ.uniforms.focus.value = cam.position.distanceTo(new THREE.Vector3(...c.f)); FQ.uniforms.aper.value = 16; FQ.uniforms.seed.value = (t * 60) % 97;
  drawHUD(t); quad.material = FQ; R.setRenderTarget(null); R.render(quadS, qcam);
};
buildCaps().then(() => texReady).then(() => { window.__frame(0, 1); window.__ready = true; });
