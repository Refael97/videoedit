// Pepper promo, approval scene: the real PEPPER. logo extruded in 3D drops onto a magenta studio floor letter by letter,
// a lime lacquer ball lands as the dot, then the camera travels to the app's category drum, which spins and settles.
// Everything is a pure function of t. window.__frame(t, n) renders n sub-frames across a 180 degree shutter and
// accumulates them (real motion blur), then one pass does depth of field, tone mapping, vignette and grain.
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const DUR = 6.6, W = 1920, H = 1080;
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
Object.assign(key.shadow.camera, { left: -9, right: 17, top: 9, bottom: -9, near: 1, far: 40 }); key.target.position.set(4, 0, 0); S.add(key, key.target);
const rim = new THREE.DirectionalLight("#ffd0f0", 0); rim.position.set(9, 7, -8); S.add(rim);
const fill = new THREE.DirectionalLight("#ffe9f6", 0); fill.position.set(8, 3, 10); S.add(fill);
const cycG = new THREE.PlaneGeometry(200, 130, 1, 220); { const P = cycG.attributes.position, RB = 9, Z0 = -14; for (let i = 0; i < P.count; i++) { const v = P.getY(i) + 65; // 0..70 along the depth from the front edge
    const d = 46 - v; let y = 0, z = d; if (d < Z0) { const a = Math.min(Math.PI / 2, (Z0 - d) / RB); y = RB * (1 - Math.cos(a)); z = Z0 - RB * Math.sin(a); if ((Z0 - d) / RB > Math.PI / 2) { y = RB + (Z0 - d) - RB * Math.PI / 2; z = Z0 - RB; } }
    P.setXYZ(i, P.getX(i), y, z); } cycG.computeVertexNormals(); }
const floor = new THREE.Mesh(cycG, new THREE.MeshStandardMaterial({ color: C.mag, roughness: 0.95, metalness: 0, side: THREE.DoubleSide })); floor.receiveShadow = true; S.add(floor);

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
function drawHUD(t) {
  hx.clearRect(0, 0, W, H); const out = 1 - seg(t, 6.45, 6.6);
  hx.save(); hx.globalAlpha = seg(t, 0.4, 1.0) * out; hx.font = "400 22px Heebo"; hx.fillStyle = "rgba(255,255,255,0.82)"; hx.letterSpacing = "6px"; hx.direction = "ltr"; hx.textAlign = "left"; hx.fillText("PEPPER  ·  BY LEUMI", 96, 92);
  hx.textAlign = "right"; hx.fillText((t < 4 ? "01" : "02") + " / 05", W - 96, 92); hx.restore();
  hx.save(); hx.globalAlpha = 0.55 * seg(t, 0.4, 1.0) * out; hx.strokeStyle = "#ffffff"; hx.lineWidth = 1.5; hx.beginPath(); hx.moveTo(96, 112); hx.lineTo(W - 96, 112); hx.stroke(); hx.restore();
  // the app's own question, left of the drum
  hx.save(); hx.globalAlpha = out;
  word(4.55, "רוצה לדעת", "300 92px Heebo", 820, 418, t, "#ffffff"); word(4.68, "בדיוק מה קורה", "900 104px Heebo", 820, 530, t, "#ffffff"); word(4.81, "עם הכסף שלך?", "900 104px Heebo", 820, 642, t, "#ffffff");
  word(5.15, "מקסימום שליטה. מינימום מאמץ.", "400 40px Heebo", 820, 728, t, "rgba(255,255,255,0.86)");
  hx.restore(); hudTex.needsUpdate = true;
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

// ---------- animation
function letterY(t, t0) { // a drop from 6 m, an impact, two small bounces; returns [y, squashY]
  const T = 0.42; if (t < t0) return [7, 1];
  if (t < t0 + T) { const k = (t - t0) / T; return [6 * (1 - k * k), 1 + 0.12 * k * k]; }
  const u = t - t0 - T; return [0.32 * Math.exp(-5.5 * u) * Math.abs(Math.sin(u * 10.5)), 1 - 0.2 * Math.exp(-9 * u) * Math.cos(u * 22)];
}
function ballY(t, t0) { const T = 0.5; if (t < t0) return 9; if (t < t0 + T) { const k = (t - t0) / T; return 7.5 * (1 - k * k); } const u = t - t0 - T; return 1.25 * Math.exp(-3.2 * u) * Math.abs(Math.sin(u * 6.2)); }
const CK = [[0, [0.6, 1.05, 13.2], [0.3, 0.95, 0], 30], [2.55, [-0.4, 1.25, 11.1], [0.2, 0.92, 0], 30], [4.15, [5.7, 2.95, 10.9], [8.85, 2.45, -0.6], 31], [6.6, [6.05, 2.85, 10.4], [8.95, 2.45, -0.6], 31]];
function camAt(t) {
  let i = 0; while (i < CK.length - 2 && t > CK[i + 1][0]) i++; const a = CK[i], b = CK[i + 1], k = i === 1 ? inOut(seg(t, a[0], b[0])) : sine(seg(t, a[0], b[0]));
  const p = a[1].map((v, j) => lerp(v, b[1][j], k)), q = a[2].map((v, j) => lerp(v, b[2][j], k)); return { p, q, fov: lerp(a[3], b[3], k) };
}
function drumAngle(t) { // spins in, decelerates, settles with a small overshoot on capsule 0 (which sits at the front when the angle is 0)
  const s = seg(t, 3.25, 5.75); const turns = 2.6; return -(1 - outCubic(s)) * turns * Math.PI * 2 + Math.sin(seg(t, 5.55, 6.1) * Math.PI) * -0.05;
}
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
  const c = camAt(t); cam.position.set(...c.p); cam.lookAt(...c.q); cam.fov = c.fov; cam.updateProjectionMatrix();
  return c;
}

window.__frame = (t, n = 4) => {
  t = clamp(t, 0, DUR); R.setRenderTarget(rtAcc); R.setClearColor(0x000000, 1); R.clear(); let c;
  for (let s = 0; s < n; s++) {
    c = scene(Math.min(DUR, t + (s / n) * (0.5 / 60)));
    R.setRenderTarget(rtSub); R.render(S, cam);
    ACCM.uniforms.w.value = 1 / n; quad.material = ACCM; R.setRenderTarget(rtAcc); R.autoClear = false; R.render(quadS, qcam); R.autoClear = true;
  }
  const toDrum = seg(t, 2.9, 4.0), fp = new THREE.Vector3(...c.q).lerp(new THREE.Vector3(DRUM.x, DRUM.y, DRUM.z + DRUM.r + 0.25), toDrum); FQ.uniforms.focus.value = cam.position.distanceTo(fp); FQ.uniforms.aper.value = 16; FQ.uniforms.seed.value = (t * 60) % 97;
  drawHUD(t); quad.material = FQ; R.setRenderTarget(null); R.render(quadS, qcam);
};
buildCaps().then(() => { window.__frame(0, 1); window.__ready = true; });
