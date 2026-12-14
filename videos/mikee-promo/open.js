// Mikee promo, approval scene (7 s): the site's Mikee wordmark is "typed" in 3D black lacquer on a light studio floor
// (a caret runs ahead, each letter springs up out of the floor, the i's dot pops up as the one yellow accent), then the
// camera travels to a frosted-glass chat bubble that types the site's own prompt, the yellow send button is pressed,
// a lacquer video file shoots out and splits into the six network tiles, which land in an arc: "one request, every network".
// Everything is a pure function of t. window.__frame(t, n) renders n sub-frames (real motion blur), then one pass does
// depth of field, tone mapping, vignette, grain and the 2D text layer.
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const DUR = 7.0, W = 1920, H = 1080;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const inOut = (k) => (k < 0.5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2), outCubic = (k) => 1 - (1 - k) ** 3, outExpo = (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)), sine = (k) => -(Math.cos(Math.PI * k) - 1) / 2;
const outBack = (k) => { const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const spring = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-6.5 * k) * Math.cos(k * 11)); // overshoots once, settles
const C = { studio: "#dedee2", ink: "#0d0d0f", yellow: "#fbe94a", ceramic: "#f4f4f2", text: "#121214" };

// ---------- renderer and targets
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
R.setSize(W, H); R.setPixelRatio(1); R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap; document.body.appendChild(R.domElement);
const mkRT = (ms, depth) => { const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: ms, colorSpace: THREE.LinearSRGBColorSpace }); if (depth) { rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.FloatType; } return rt; };
const rtSub = mkRT(4, true), rtAcc = mkRT(0, false);

// ---------- scene: a light grey cyclorama; the softbox environment goes only on the reflective materials
const S = new THREE.Scene(); S.background = new THREE.Color(C.studio);
const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.02).texture;
const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 140);
const hemi = new THREE.HemisphereLight("#ffffff", "#b9b9c0", 0.0); S.add(hemi);
const key = new THREE.DirectionalLight("#ffffff", 0); key.position.set(-8, 12, 8); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 16; key.shadow.blurSamples = 20; key.shadow.bias = -0.0004;
Object.assign(key.shadow.camera, { left: -12, right: 24, top: 12, bottom: -12, near: 1, far: 45 }); key.target.position.set(6, 0, 0); S.add(key, key.target);
const rim = new THREE.DirectionalLight("#ffffff", 0); rim.position.set(9, 7, -8); S.add(rim);
const fill = new THREE.DirectionalLight("#f3f4ff", 0); fill.position.set(8, 3, 10); S.add(fill);
const cycG = new THREE.PlaneGeometry(220, 130, 1, 220); { const P = cycG.attributes.position, RB = 9, Z0 = -14; for (let i = 0; i < P.count; i++) { const v = P.getY(i) + 65;
    const d = 46 - v; let y = 0, z = d; if (d < Z0) { const a = Math.min(Math.PI / 2, (Z0 - d) / RB); y = RB * (1 - Math.cos(a)); z = Z0 - RB * Math.sin(a); if ((Z0 - d) / RB > Math.PI / 2) { y = RB + (Z0 - d) - RB * Math.PI / 2; z = Z0 - RB; } }
    P.setXYZ(i, P.getX(i), y, z); } cycG.computeVertexNormals(); }
const floor = new THREE.Mesh(cycG, new THREE.MeshStandardMaterial({ color: C.studio, roughness: 0.96, metalness: 0, side: THREE.DoubleSide })); floor.receiveShadow = true; floor.position.x = 20; S.add(floor);

// ---------- materials
const lacq = (col, rough = 0.1) => new THREE.MeshPhysicalMaterial({ color: col, roughness: rough, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.035, envMap: env, envMapIntensity: 1.35 });
const inkMat = lacq(C.ink, 0.16); inkMat.envMapIntensity = 0.22; inkMat.clearcoat = 0.7; inkMat.roughness = 0.3; inkMat.color.set("#050506");
const inkMat2 = inkMat, yellowMat = lacq(C.yellow, 0.12);
const ceramicMat = new THREE.MeshPhysicalMaterial({ color: C.ceramic, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4, envMap: env, envMapIntensity: 0.55 });

// ---------- the wordmark: traced from the site's PNG, one extruded mesh per letter (k and e touch in the mark, so they move together)
const SC = 7 / window.LOGO_W, LH = window.LOGO_H;
const shapes = SVGLoader.createShapes(new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="nonzero" d="' + window.LOGO_D + '"/></svg>').paths[0]);
const centre = (s) => { const p = s.getPoints(); return [p.reduce((m, q) => m + q.x, 0) / p.length, p.reduce((m, q) => m + q.y, 0) / p.length]; };
const GROUPS = [(x, y) => x < 160, (x, y) => x > 165 && x < 205 && y > 35, (x, y) => x > 210 && x < 410, (x, y) => x > 412];
const LET = GROUPS.map((f, i) => {
  const own = shapes.filter((s) => f(...centre(s)));
  const g = new THREE.ExtrudeGeometry(own, { depth: 46, bevelEnabled: true, bevelThickness: 4, bevelSize: 2.2, bevelSegments: 5, curveSegments: 6 });
  g.scale(SC, -SC, SC); g.computeBoundingBox(); const bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2, hw = (bb.max.x - bb.min.x) / 2;
  g.translate(-cx, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  const m = new THREE.Mesh(g, inkMat); m.castShadow = true; m.receiveShadow = true; S.add(m);
  return { m, x: cx - 3.5, i, right: cx + hw - 3.5 };
});
const dotShape = shapes.find((s) => { const [x, y] = centre(s); return x > 165 && x < 205 && y < 35; });
const dotC = dotShape ? centre(dotShape) : [185, 14]; const dotR = 12.6 * SC;
const dot = new THREE.Mesh(new THREE.SphereGeometry(dotR, 64, 48), yellowMat); dot.castShadow = true; S.add(dot);
const dotPos = new THREE.Vector3(dotC[0] * SC - 3.5, (LH - dotC[1]) * SC, 0);
const caret = new THREE.Mesh(new RoundedBoxGeometry(0.11, 1.95, 0.3, 4, 0.04), inkMat); caret.castShadow = true; S.add(caret);

// ---------- the chat bubble (frosted glass slab, the prompt printed on its face) and the yellow send button
const BUB = { x: 14.2, y: 2.5, z: -0.6, w: 8.6, h: 2.1 };
const bubble = new THREE.Group(); bubble.position.set(BUB.x, BUB.y, BUB.z); S.add(bubble);
const glass = new THREE.Mesh(new RoundedBoxGeometry(BUB.w, BUB.h, 0.3, 8, 0.5), inkMat); glass.castShadow = true; glass.receiveShadow = true; bubble.add(glass);
const pcv = document.createElement("canvas"); pcv.width = 2400; pcv.height = 470; const px = pcv.getContext("2d");
const pTex = new THREE.CanvasTexture(pcv); pTex.colorSpace = THREE.SRGBColorSpace; pTex.anisotropy = 8;
const pLab = new THREE.Mesh(new THREE.PlaneGeometry(BUB.w * 0.96, BUB.w * 0.96 * (470 / 2400)), new THREE.MeshBasicMaterial({ map: pTex, transparent: true, toneMapped: false })); pLab.position.z = 0.156; bubble.add(pLab);
const PROMPT = ["תעלה את ⁦ראיון_פודקאסט_02.mp4⁩", "לכל הרשתות."];
function drawPrompt(k) { // k = 0..1, typed right to left; the file name (an LTR run) in the site's link blue
  px.clearRect(0, 0, 2400, 470); px.save(); px.textBaseline = "middle"; px.font = "400 122px Heebo";
  const A = "תעלה את ", FN = "ראיון_פודקאסט_02.mp4", L2 = "לכל הרשתות.", xr = 2290, y1 = 165, y2 = 325;
  const wa = px.measureText(A).width; px.direction = "ltr"; const wf = px.measureText(FN).width; px.direction = "rtl"; const w2 = px.measureText(L2).width;
  const w1 = wa + wf, total = w1 + w2; let left = k * total;
  const line = (w, y, paint) => { const show = clamp(left / w); left -= w; if (show <= 0) return;
    px.save(); px.beginPath(); px.rect(xr - w * show - 4, y - 100, w * show + 8, 200); px.clip(); paint(); px.restore();
    if (show < 1) { px.fillStyle = C.yellow; px.fillRect(xr - w * show - 16, y - 64, 8, 128); } };
  line(w1, y1, () => { px.direction = "rtl"; px.textAlign = "right"; px.fillStyle = "#f2f2f4"; px.fillText(A, xr, y1); px.fillStyle = "#8fb0ff"; px.fillText("ראיון_פודקאסט_", xr - wa, y1); px.direction = "ltr"; px.fillText("02.mp4", xr - wa - px.measureText("ראיון_פודקאסט_").width, y1); });
  line(w2, y2, () => { px.direction = "rtl"; px.textAlign = "right"; px.fillStyle = "#f2f2f4"; px.fillText(L2, xr, y2); });
  px.restore(); pTex.needsUpdate = true;
}
const send = new THREE.Group(); send.position.set(-BUB.w / 2 + 0.95, 0, 0.12); bubble.add(send);
const sendB = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.32, 64), yellowMat); sendB.rotation.x = Math.PI / 2; sendB.castShadow = true; send.add(sendB);
{ const s = new THREE.Shape(); s.moveTo(0, 0.26); s.lineTo(0.2, 0.04); s.lineTo(0.065, 0.04); s.lineTo(0.065, -0.24); s.lineTo(-0.065, -0.24); s.lineTo(-0.065, 0.04); s.lineTo(-0.2, 0.04); s.closePath();
  const a = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), inkMat); a.position.z = 0.16; send.add(a); }

// ---------- the video file and the six network tiles (as on the site: white tiles, each network's own mark)
const file = new THREE.Group(); S.add(file);
{ const b = new THREE.Mesh(new RoundedBoxGeometry(2.3, 1.36, 0.26, 8, 0.2), ceramicMat); b.castShadow = true; file.add(b);
  const cv = document.createElement("canvas"); cv.width = 1200; cv.height = 700; const x = cv.getContext("2d");
  x.fillStyle = C.ink; x.beginPath(); x.arc(600, 280, 120, 0, Math.PI * 2); x.fill(); x.fillStyle = "#ffffff"; x.beginPath(); x.moveTo(565, 220); x.lineTo(660, 280); x.lineTo(565, 340); x.closePath(); x.fill();
  x.fillStyle = C.text; x.font = "400 62px Heebo"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("ראיון_פודקאסט_02.mp4", 600, 520);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const l = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1 * 700 / 1200), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); l.position.z = 0.135; file.add(l); file.userData.lab = l; }
function netIcon(x, k) { // 512 canvas, simplified marks in their own colours
  x.save(); x.translate(256, 256); x.lineCap = "round"; x.lineJoin = "round";
  if (k === "ig") { const g = x.createLinearGradient(-150, 150, 150, -150); g.addColorStop(0, "#feda75"); g.addColorStop(0.35, "#fa7e1e"); g.addColorStop(0.65, "#d62976"); g.addColorStop(1, "#4f5bd5");
    x.strokeStyle = g; x.lineWidth = 34; x.beginPath(); x.roundRect(-140, -140, 280, 280, 80); x.stroke(); x.beginPath(); x.arc(0, 0, 66, 0, Math.PI * 2); x.stroke(); x.fillStyle = g; x.beginPath(); x.arc(84, -84, 20, 0, Math.PI * 2); x.fill(); }
  if (k === "meta") { x.strokeStyle = "#0866ff"; x.lineWidth = 44; x.beginPath(); x.moveTo(-150, 70); x.bezierCurveTo(-150, -150, -40, -110, 0, -10); x.bezierCurveTo(40, 90, 150, 150, 150, 20); x.bezierCurveTo(150, -130, 40, -110, 0, -10); x.bezierCurveTo(-40, 90, -150, 150, -150, 70); x.stroke(); }
  if (k === "fb") { x.fillStyle = "#0866ff"; x.beginPath(); x.arc(0, 0, 160, 0, Math.PI * 2); x.fill(); x.fillStyle = "#ffffff"; x.font = "900 290px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("f", 18, 40); }
  if (k === "yt") { x.fillStyle = "#ff0033"; x.beginPath(); x.roundRect(-170, -120, 340, 240, 70); x.fill(); x.fillStyle = "#ffffff"; x.beginPath(); x.moveTo(-45, -70); x.lineTo(80, 0); x.lineTo(-45, 70); x.closePath(); x.fill(); }
  if (k === "tt") { x.font = "900 330px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#25f4ee"; x.fillText("♪", -10, -6); x.fillStyle = "#fe2c55"; x.fillText("♪", 10, 6); x.fillStyle = "#111111"; x.fillText("♪", 0, 0); }
  if (k === "li") { x.fillStyle = "#0a66c2"; x.beginPath(); x.roundRect(-150, -150, 300, 300, 46); x.fill(); x.fillStyle = "#ffffff"; x.font = "800 210px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("in", 0, 14); }
  x.restore();
}
const NETS = ["ig", "meta", "fb", "yt", "tt", "li"]; // right to left, as on the site
const TILE = 1.5, TILES = NETS.map((k, j) => {
  const g = new THREE.Group(); const b = new THREE.Mesh(new RoundedBoxGeometry(TILE, TILE, 0.34, 8, 0.26), ceramicMat); b.castShadow = true; b.receiveShadow = true; g.add(b);
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512; netIcon(cv.getContext("2d"), k);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const l = new THREE.Mesh(new THREE.PlaneGeometry(TILE * 0.62, TILE * 0.62), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); l.position.z = 0.172; g.add(l); S.add(g);
  const o = j - 2.5; return { g, j, to: [BUB.x - o * 1.98, TILE / 2, 1.9 - Math.abs(o) * 0.36], ry: o * 0.1 };
});

// ---------- 2D text layer
const hud = document.createElement("canvas"); hud.width = W; hud.height = H; const hx = hud.getContext("2d");
const hudTex = new THREE.CanvasTexture(hud); hudTex.colorSpace = THREE.SRGBColorSpace; hudTex.minFilter = THREE.LinearFilter;
function word(t0, txt, font, x, y, t, color, align) {
  const k = seg(t, t0, t0 + 0.55), e = outExpo(k); if (k <= 0) return;
  hx.save(); hx.globalAlpha = Math.min(1, k * 2.2); hx.font = font; hx.fillStyle = color; hx.direction = "rtl"; hx.textAlign = align || "right"; hx.textBaseline = "alphabetic";
  hx.filter = k < 1 ? "blur(" + lerp(18, 0, e).toFixed(1) + "px)" : "none"; hx.fillText(txt, x + lerp(60, 0, e), y + lerp(20, 0, e)); hx.restore();
}
function drawHUD(t) {
  hx.clearRect(0, 0, W, H);
  word(5.55, "מבקשים פוסט.", "300 84px Heebo", 960, 236, t, C.text, "center"); word(5.7, "הוא עולה לכל הרשתות.", "900 104px Heebo", 960, 352, t, C.text, "center");
  hudTex.needsUpdate = true;
}

// ---------- final pass
const FQ = new THREE.ShaderMaterial({
  uniforms: { tCol: { value: rtAcc.texture }, tDep: { value: rtSub.depthTexture }, tHud: { value: hudTex }, near: { value: 0.1 }, far: { value: 140 }, focus: { value: 10 }, aper: { value: 1 }, seed: { value: 0 }, exposure: { value: 1 } },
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
      vec2 q = vUv - 0.5; col *= 1.0 - dot(q, q) * 0.42; col += (h(vUv * 1000.0) - 0.5) * 0.03;
      vec4 hd = texture2D(tHud, vUv); col = mix(col, hd.rgb, hd.a);
      gl_FragColor = vec4(col, 1.0);
    }`, depthTest: false, depthWrite: false });
const ACCM = new THREE.ShaderMaterial({ uniforms: { t: { value: rtSub.texture }, w: { value: 1 } }, vertexShader: FQ.vertexShader, fragmentShader: "varying vec2 vUv; uniform sampler2D t; uniform float w; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb * w, 1.0); }",
  blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
const quadS = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), FQ); quad.frustumCulled = false; quadS.add(quad); const qcam = new THREE.Camera();

// ---------- timing
const TYPE0 = 0.45, TYPE_STEP = 0.24;            // letter i springs up at TYPE0 + i * TYPE_STEP
const DOT_T = TYPE0 + 4 * TYPE_STEP + 0.05;      // the yellow dot pops up out of the i
const PR0 = 2.95, PR1 = 4.0, PRESS = 4.18, FIRE = 4.3, SPLIT = 4.85;
// camera keys [t, pos, look, fov, focus point, ease into this key]
const CK = [[0, [0.15, 1.35, 15.5], [0.1, 1.0, 0], 30, [0, 1.0, 0.3], "s"], [2.3, [0.0, 1.45, 12.6], [0.1, 1.0, 0], 30, [0, 1.0, 0.3], "s"],
  [3.15, [10.6, 2.9, 9.6], [14.4, 2.35, -0.6], 31, [14.2, 2.45, -0.4], "i"], [4.35, [10.9, 2.85, 9.2], [14.4, 2.3, -0.6], 31, [14.2, 2.45, -0.4], "s"],
  [5.35, [14.2, 3.3, 14.6], [14.2, 1.55, 0.6], 30, [14.2, 0.75, 1.6], "i"], [7.0, [14.2, 3.15, 13.9], [14.2, 1.5, 0.6], 30, [14.2, 0.75, 1.6], "s"]];
const EASE = { i: inOut, s: sine };
function camAt(t) {
  let i = 0; while (i < CK.length - 2 && t > CK[i + 1][0]) i++; const a = CK[i], b = CK[i + 1], k = EASE[b[5]](seg(t, a[0], b[0]));
  const L = (u, v) => u.map((x, j) => lerp(x, v[j], k)); return { p: L(a[1], b[1]), q: L(a[2], b[2]), fov: lerp(a[3], b[3], k), f: L(a[4], b[4]) };
}
const bez = (a, b, c, k) => a.map((v, j) => (1 - k) ** 2 * v + 2 * (1 - k) * k * b[j] + k * k * c[j]);

function scene(t) {
  const lt = seg(t, 0.0, 0.6); key.intensity = lerp(0.4, 2.6, sine(lt)); hemi.intensity = lerp(0.3, 1.05, sine(lt)); rim.intensity = lerp(0, 1.4, sine(lt)); fill.intensity = lerp(0, 0.5, sine(lt));
  // typing: the caret runs ahead, each letter springs up out of the floor behind it
  LET.forEach((L) => { const k = seg(t, TYPE0 + L.i * TYPE_STEP, TYPE0 + L.i * TYPE_STEP + 0.7), s = spring(k); L.m.visible = k > 0;
    L.m.position.set(L.x, 0, lerp(0.5, 0, outCubic(k))); L.m.scale.set(lerp(0.7, 1, outCubic(k)), Math.max(0.001, s), lerp(0.7, 1, outCubic(k))); L.m.rotation.x = lerp(-0.5, 0, outCubic(k)); });
  { const n = clamp((t - TYPE0) / TYPE_STEP + 1, 0, 4), i = Math.min(3, Math.floor(n)), f = sine(n - Math.floor(n));
    const xs = [-3.62, ...LET.map((L) => L.right + 0.2)], x = n >= 4 ? xs[4] : lerp(xs[i], xs[i + 1], f);
    const blink = t < TYPE0 ? (Math.floor(t * 3.2) % 2 ? 0.25 : 1) : 1, gone = seg(t, DOT_T + 0.35, DOT_T + 0.6);
    caret.position.set(x, 0.98 * (1 - gone), 0.2); caret.scale.set(1, Math.max(0.001, (1 - gone) * blink), 1); caret.visible = gone < 1; }
  { const k = seg(t, DOT_T, DOT_T + 0.75), s = spring(k); dot.visible = k > 0; dot.position.copy(dotPos); dot.position.y = lerp(dotPos.y - 0.55, dotPos.y, outCubic(k)) + Math.sin(k * Math.PI) * 0.35; dot.scale.setScalar(Math.max(0.001, s)); }
  // the bubble rises in, types the prompt, the send button is pressed
  { const k = seg(t, 2.55, 3.3), e = outCubic(k); bubble.visible = k > 0; const away = inOut(seg(t, 4.55, 5.5)); bubble.position.set(BUB.x, lerp(-1.2, BUB.y, e) + Math.sin(t * 1.3) * 0.03 * e + away * 6.8, BUB.z - away * 4.5); bubble.visible = bubble.visible && away < 0.999; bubble.rotation.set(lerp(0.5, 0, e), lerp(-0.35, -0.12, e), 0); bubble.scale.setScalar(lerp(0.7, 1, outBack(k)));
    const pk = seg(Math.floor(t * 60 + 1e-6) / 60, PR0, PR1); if (pk !== bubble.userData.pk) { drawPrompt(pk); bubble.userData.pk = pk; }
    const p = seg(t, PRESS, PRESS + 0.08) - seg(t, PRESS + 0.1, PRESS + 0.3); send.position.z = 0.12 - 0.1 * p; send.scale.setScalar(1 - 0.12 * p + 0.1 * Math.sin(seg(t, PRESS + 0.1, PRESS + 0.45) * Math.PI) * (t > PRESS + 0.1 ? 1 : 0)); }
  // the file shoots out of the bubble toward the camera and down, then splits into the six tiles
  { const k = seg(t, FIRE, SPLIT), e = inOut(k) * 0.4 + outCubic(k) * 0.6; file.visible = k > 0 && t < SPLIT + 0.08;
    const from = [BUB.x - BUB.w / 2 + 0.95, BUB.y, BUB.z + 0.3], mid = [BUB.x - 1.2, BUB.y + 1.1, 2.2], to = [BUB.x, 1.15, 2.4];
    const p = bez(from, mid, to, e); file.position.set(...p); file.rotation.set(lerp(-0.3, -0.05, e), lerp(0.6, 0, e), lerp(0.4, 0, e)); const pop = seg(t, SPLIT - 0.05, SPLIT + 0.08); file.scale.setScalar(lerp(0.25, 1, outBack(seg(t, FIRE, FIRE + 0.35))) * (1 + 0.25 * pop) * (1 - pop * 0.6)); }
  TILES.forEach((T) => { const t0 = SPLIT + Math.abs(T.j - 2.5) * 0.05, k = seg(t, t0, t0 + 0.55), u = t - t0 - 0.55; T.g.visible = k > 0;
    const from = [BUB.x, 1.15, 2.4], to = T.to, mid = [(from[0] + to[0]) / 2, 3.2, (from[2] + to[2]) / 2 + 0.6], p = bez(from, mid, to, k);
    const land = u > 0 ? 0.16 * Math.exp(-7 * u) * Math.abs(Math.sin(u * 13)) : 0; T.g.position.set(p[0], p[1] + land, p[2]);
    const sq = u > 0 ? 1 - 0.16 * Math.exp(-10 * u) * Math.cos(u * 26) : 1; T.g.scale.set(lerp(0.35, 1, outCubic(k)) / Math.sqrt(sq), lerp(0.35, 1, outCubic(k)) * sq, lerp(0.35, 1, outCubic(k)));
    T.g.rotation.set(lerp(-1.2, -0.06, outCubic(k)), T.ry * outCubic(k) + (1 - k) * (T.j % 2 ? 1.6 : -1.6), 0); });
  const c = camAt(t); cam.position.set(...c.p); cam.lookAt(...c.q); cam.fov = c.fov; cam.updateProjectionMatrix();
  key.target.position.set(c.q[0], 0, 0); key.position.set(c.q[0] - 8, 12, 8); rim.position.set(c.q[0] + 9, 7, -8); fill.position.set(c.q[0] + 8, 3, 10);
  return c;
}
window.__hits = { letters: LET.map((L) => TYPE0 + L.i * TYPE_STEP), dot: DOT_T, bubble: 2.55, press: PRESS, fire: FIRE, split: SPLIT, land: TILES.map((T) => +(SPLIT + Math.abs(T.j - 2.5) * 0.05 + 0.55).toFixed(3)) };

window.__frame = (t, n = 4) => {
  t = clamp(t, 0, DUR); R.setRenderTarget(rtAcc); R.setClearColor(0x000000, 1); R.clear(); let c;
  for (let s = 0; s < n; s++) {
    c = scene(Math.min(DUR, t + (s / n) * (0.5 / 60)));
    R.setRenderTarget(rtSub); R.render(S, cam);
    ACCM.uniforms.w.value = 1 / n; quad.material = ACCM; R.setRenderTarget(rtAcc); R.autoClear = false; R.render(quadS, qcam); R.autoClear = true;
  }
  FQ.uniforms.focus.value = cam.position.distanceTo(new THREE.Vector3(...c.f)); FQ.uniforms.aper.value = 15; FQ.uniforms.seed.value = (t * 60) % 97;
  drawHUD(t); quad.material = FQ; R.setRenderTarget(null); R.render(quadS, qcam);
};
Promise.all([document.fonts.load("300 60px Heebo"), document.fonts.load("400 60px Heebo"), document.fonts.load("900 60px Heebo")]).then(() => { drawPrompt(0); window.__frame(0, 1); window.__ready = true; });
