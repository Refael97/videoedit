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
