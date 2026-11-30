// PEPPER spec promo, 30.4 s: logo -> the seven products floating in one 3D space -> three products, each opening into a full-frame photo
// -> photo carousel on full brand pink -> a camera flight through a space of details -> opening an account -> the logo out of its own dot.
// One draw(t); every value is a pure function of t. Stills and motion-blurred frames come from tools/mb.cjs.
const DUR = 30.4;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const outCubic = (k) => 1 - Math.pow(1 - k, 3), outExpo = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)), inOut = (k) => (k < 0.5 ? 8 * k * k * k * k : 1 - Math.pow(-2 * k + 2, 4) / 2), sine = (k) => -(Math.cos(Math.PI * k) - 1) / 2;
const spring = (k) => (k <= 0 ? 0 : 1 - Math.exp(-7 * k) * Math.cos(9.5 * k));
const $ = (id) => document.getElementById(id), NSV = "http://www.w3.org/2000/svg";
const frameT = (t) => Math.floor(t * 60 + 1e-6) / 60; // counting numbers change between frames, never inside the shutter
const mk = (cls, html, parent) => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html || ""; (parent || $("root")).appendChild(e); return e; };
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#161616" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function wordsIn(list, t, t0, step, dur, dx, off = 1) { list.forEach((s, i) => { const k = seg(t, t0 + i * step, t0 + i * step + dur), e = outExpo(k); s.style.opacity = Math.min(1, k * 2.4) * off; s.style.transform = "translate3d(" + lerp(dx, 0, e) + "px," + lerp(24, 0, e) + "px,0) scale(" + lerp(1.1, 1, e) + ")"; s.style.filter = k < 1 ? "blur(" + lerp(20, 0, e).toFixed(1) + "px)" : off < 1 ? "blur(" + ((1 - off) * 14).toFixed(1) + "px)" : "none"; }); }
function rectTo(el, x, y, w, h, r) { el.style.transform = "translate(" + x + "px," + y + "px)"; el.style.width = w + "px"; el.style.height = h + "px"; el.style.borderRadius = r + "px"; }

// ---------- logo: rings tighten, each letter's outline draws, the fill lands. Used at both ends.
const LG = $("logo"), LET = LOGO.letters.map((d) => { const e = document.createElementNS(NSV, "path"); e.setAttribute("d", d); LG.appendChild(e); const L = e.getTotalLength(); e.style.strokeDasharray = L; return { e, L }; });
const RINGS = []; for (let i = 0; i < 6; i++) { const r = document.createElement("i"), w = 900 + i * 130, h = 230 + i * 70; r.style.cssText = "width:" + w + "px;height:" + h + "px;left:" + -w / 2 + "px;top:" + -h / 2 + "px"; $("rings").appendChild(r); RINGS.push(r); }
function logoDraw(t, t0, rev) {
  RINGS.forEach((r, i) => { const q = seg(t, t0 + i * 0.03, t0 + 1 + i * 0.03), e = outCubic(q); r.style.opacity = (seg(t, t0, t0 + 0.12) * (1 - seg(q, 0.62, 1)) * (0.9 - i * 0.1)).toFixed(3); r.style.transform = "rotateX(" + (lerp(78, 0, e) + i * 3).toFixed(1) + "deg) rotateY(" + lerp(-60 + i * 22, 0, e).toFixed(1) + "deg) rotateZ(" + (lerp(i * 40, 0, e) + t * 30).toFixed(1) + "deg) scale(" + lerp(1.5 - i * 0.05, 0.55, e).toFixed(3) + ")"; });
  LET.forEach((l, i) => { const o = rev ? 6 - i : i, a = t0 + 0.2 + o * 0.085, d = rev && i === 6 ? 1 : seg(t, a, a + 0.55), f = rev && i === 6 ? 1 : seg(t, a + 0.38, a + 0.7); l.e.style.strokeDashoffset = (l.L * (1 - sine(d))).toFixed(1); l.e.style.fillOpacity = f.toFixed(3); l.e.style.opacity = d > 0 ? 1 : 0; });
}

// ---------- stage: the seven product cards of the site and its photos, in one space
const W = $("w");
const CARDS = [["acc", "חשבון עו״ש"], ["cc", "כרטיסי אשראי"], ["sav", "חסכונות"], ["bud", "ניתוח הוצאות ותקציב"], ["fx", "מט״ח"], ["trade", "השקעות"], ["loan", "הלוואות"]].map(([k, name], i) => {
  const el = mk("o", '<div class="pc sh3"><img src="assets/img/c_' + k + '.png"></div><div class="pcn">' + name + "</div>", W);
  return { k, i, el, pc: el.firstChild, nm: el.lastChild, x: (3 - i) * 350, y: 150 + (i % 2) * 26, z: -Math.abs(i - 3) * 130, ry: (i - 3) * 8 };
});
const FLO = [[1, -1250, -330, -700, 520], [2, -1750, -640, -1100, 560], [3, -620, 640, -380, 440], [4, 760, 690, -520, 480], [5, -1480, 330, -240, 420], [6, 1560, 560, -300, 440], [7, -560, -560, -900, 500], [3, 1500, 1000, -800, 520], [5, 60, 880, -700, 480]].map(([n, x, y, z, w], i) => {
  const el = mk("o fp sh3", '<img src="assets/img/p' + n + '.jpg">', W); el.style.width = w + "px"; el.style.height = Math.round((w * 9) / 16) + "px"; el.style.margin = -Math.round((w * 9) / 32) + "px 0 0 " + -w / 2 + "px"; return { el, x, y, z, i };
});
// three products get their own beat: [card index, photo, card-in, open, close, leave]
const IT = [
  { i: 0, ph: 2, tIn: 4.6, tOpen: 6.25, tClose: 7.85, lab: "01 / 07", nm: "חשבון עו״ש", ln: "פותחים בכמה דקות מהנייד, פרטי או משותף.", num: (k) => "₪" + Math.round(lerp(25, 0, k)), unit: "עמלות עו״ש<br>בסיסיות", v1: "אפס", v2: "עמלות.", fa: "חשבון עו״ש", fb: "אין עמלות עו״ש בסיסיות" },
  { i: 1, ph: 3, tIn: 8.2, tOpen: 9.85, tClose: 11.45, lab: "02 / 07", nm: "כרטיסי אשראי", ln: "עוקבים אחר החיובים, חוסמים אם צריך.", num: (k) => "3–" + Math.round(lerp(0, 6, k)), unit: "ימי עסקים<br>והכרטיס אצלך בבית", v1: "מקסימום", v2: "שליטה.", fa: "כרטיסי אשראי", fb: "פטור מדמי כרטיס" },
  { i: 2, ph: 4, tIn: 11.8, tOpen: 13.45, tClose: 15.05, lab: "03 / 07", nm: "חסכונות", ln: "קצת בכל פעם. אפשר כמה חסכונות במקביל.", num: (k) => "₪" + Math.round(lerp(0, 1, k)), unit: "חיסכון גדול מתחיל<br>בשקל אחד קטן", v1: "מינימום", v2: "מאמץ.", fa: "חסכונות", fb: "מתחילים לשים כסף בצד" },
];
IT.forEach((I) => {
  I.el = mk("it", '<div class="lab">' + I.lab + '</div><div class="nm">' + I.nm + '</div><div class="ln">' + I.ln + '</div><div class="nr sh3"><b>0</b><span>' + I.unit + "</span></div>", $("items"));
  I.parts = [...I.el.children]; I.b = I.el.querySelector("b");
  const v = mk("", '<div class="vt"><span>' + I.v1 + "</span><br><span><b>" + I.v2 + '</b></span></div><div class="vb"><div class="a">' + I.fa + '</div><div class="b">' + I.fb + "</div></div>", $("vts"));
  I.vt = [...v.querySelectorAll(".vt span")]; I.vb = v.querySelector(".vb"); I.c = CARDS[I.i];
});
// stage camera keys: [t, look x, look y, push z, focus z, tilt, turn]
const ZC = (c) => 690 - c.z, XC = (c) => c.x + 236;
const SK = [[1.9, 0, -60, -1150, -100, 16, -16], [3.3, 0, -30, 210, 0, 6, -5], [4.55, 0, -20, 290, 0, 4, 3],
  [5.3, XC(CARDS[0]), 150, ZC(CARDS[0]), CARDS[0].z, 0, 5], [8.2, XC(CARDS[0]) - 30, 150, ZC(CARDS[0]) + 50, CARDS[0].z, 0, 8],
  [8.9, XC(CARDS[1]), 170, ZC(CARDS[1]), CARDS[1].z, 0, -4], [11.8, XC(CARDS[1]) - 30, 170, ZC(CARDS[1]) + 50, CARDS[1].z, 0, -7],
  [12.5, XC(CARDS[2]), 150, ZC(CARDS[2]), CARDS[2].z, 0, 4], [16, XC(CARDS[2]) - 30, 150, ZC(CARDS[2]) + 60, CARDS[2].z, 0, 7]];
const keyCam = (K, t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = (i === 0 ? outExpo : inOut)(seg(t, a[0], b[0])); return a.map((v, j) => lerp(v, b[j], k)); };
const HW = [...document.querySelectorAll("#hl span")];

// ---------- carousel
const RING = $("ring"), RN = 8, RR = 900, RORD = [1, 2, 3, 4, 5, 7, 3, 6];
const RC = RORD.map((n, i) => { const e = mk("rc", '<img src="assets/img/p' + n + '.jpg">', RING); return e; });
const CW = [...document.querySelectorAll("#cline span")];

// ---------- detail space
const W3 = $("w3"), O3 = [];
function add(html, cls, x, y, z, w, h, id) { const el = mk("o3 " + cls, html, W3); if (id) el.id = id; if (w) { el.style.width = w + "px"; el.style.height = h + "px"; } const o = { el, x, y, z, w: w || el.offsetWidth, h: h || el.offsetHeight }; O3.push(o); return o; }
const ph = (n, cnt) => '<img src="assets/img/p' + n + '.jpg">' + (cnt ? "<u>" + cnt + "</u>" : "");
const D = {};
D.hero = add(ph(6), "ph sh3", -480, 10, 0, 800, 450);
D.title = add('<small>PEPPER</small><h1>חשבון בנק <em>דיגיטלי</em><br>של לאומי.</h1><p>מנהלים את הכסף מהנייד.</p>', "tt", 400, 0, 40);
D.s = [add(ph(1, "1 / 7"), "ph sh3", 610, 860, -40, 560, 315), add(ph(5, "2 / 7"), "ph sh3", 0, 800, 60, 560, 315), add(ph(3, "3 / 7"), "ph sh3", -610, 880, -90, 560, 315)];
D.h2 = add("כל מה שצריך לניהול חשבון", "h2", 0, 1420, 0);
D.chips = [["עו״ש", "k", 560, 1570], ["חשבון משותף", "", 190, 1570], ["כרטיס אשראי", "p", -260, 1570], ["הלוואות", "", -640, 1570], ["מט״ח", "l", 620, 1700], ["חסכונות", "", 330, 1700], ["העברות כספים", "k", -70, 1700], ["מסחר בניירות ערך", "p", -560, 1700]].map(([tx, c, x, y], i) => add(tx, "chip sh3 " + c, x, y, (i % 3) * 30 - 30));
D.chat = add('<b><span id="n24">0</span>/6</b><p>הצ׳אט שלנו זמין לך</p><span>כן, גם ב־3:00 בבוקר.</span>', "chat sh3", 380, 2360, 30, 720, 520);
D.chatPh = add(ph(4), "ph sh3", -420, 2380, -70, 700, 394);
D.h3 = add("שירותים ומוצרים", "h2", 0, 2900, 0);
D.tiles = ["acc", "cc", "sav", "bud", "fx", "trade"].map((k, i) => add('<img src="assets/img/c_' + k + '.png">', "tile sh3", (2.5 - i) * 268, 3140 + (i % 2) * 30, (i % 3) * 36 - 36, 236, 274));
D.big = add(ph(2), "ph sh3", -620, 3760, 420, 900, 506);
D.leo = add('<img src="assets/img/leo.jpg">', "ph sh3", 760, 3900, -260, 420, 420);
D.cta = add('<h3>פתיחת חשבון</h3><div class="row"><div class="cell"><b>בחינם</b><span>פתיחת החשבון</span></div><div class="cell"><b>דקות</b><span>כמה שזה לוקח</span></div><div class="cell"><b>16+</b><span>מגיל שש־עשרה</span></div></div><div id="btn">פתיחת חשבון</div>', "cta sh3", 0, 4480, 0, 900, 560);
// [t, x, y, push z, tilt, turn]
const CK = [[17.9, -300, -40, -520, 0, 10], [18.9, 40, 10, 40, 2, -4], [19.5, 0, 30, 70, 2, -2], [20.15, 0, 850, -30, 1, 4], [20.9, 0, 1580, 60, 2, -3], [21.7, 0, 2370, 70, 1, 4], [22.45, 0, 3110, 50, 2, -3], [23.0, -60, 3800, -160, 0, 4], [23.75, 0, 4480, 170, 2, 0], [31, 0, 4500, 230, 0, 0]];
function put(o, c, e) {
  e = e || {}; const dy = Math.abs(o.y - c[2]), bl = Math.min(13, Math.max(0, (dy - 430) * 0.022) + Math.abs(o.z + c[3] - 60) * 0.006 * (o.z > 200 ? 3 : 0)) + (e.blur || 0);
  o.el.style.transform = "translate3d(" + (o.x - o.w / 2) + "px," + (o.y - o.h / 2 + (e.dy || 0)) + "px," + o.z + "px) rotateX(" + (e.rx || 0) + "deg) rotateY(" + (e.ry || 0) + "deg) scale(" + (e.s == null ? 1 : e.s) + ")";
  o.el.style.opacity = e.op == null ? 1 : e.op; o.el.style.filter = bl > 0.4 ? "blur(" + bl.toFixed(1) + "px)" : "none";
}
const pop = (o, c, t, t0, i, extra) => { const k = seg(t, t0, t0 + 0.75), s = spring(k); put(o, c, Object.assign({ s: lerp(0.5, 1, s), dy: lerp(90, 0, s) + Math.sin(t * 1.3 + i * 2) * 6, rx: lerp(-32, 0, s), op: Math.min(1, k * 6), blur: lerp(10, 0, Math.min(1, k * 3)) }, extra || {})); };

// ---------- opening the account
const BC = $("bc"), ROWS = ["אפליקציית <span class=\"ltr\">PEPPER</span>", "תעודת זהות", "צילום שלך עם הנייד, לזיהוי", "כמה דקות פנויות"].map((tx, i) => { const e = mk("ck", "<i>" + CHECK + "</i>" + tx, $("bcx")); e.style.top = 168 + i * 108 + "px"; return e; });
const DOT = { x: 410 + 1731.1 * (1100 / 1840), y: 440 + 234.7 * (1100 / 1840), s: 108.9 * (1100 / 1840) };

function draw(t) {
  t = clamp(t, 0, DUR);
  // backdrop: two soft brand blobs drift behind the light scenes
  $("b1").style.cssText = "width:900px;height:900px;left:" + (1150 + Math.sin(t * 0.35) * 160) + "px;top:" + (-320 + Math.cos(t * 0.3) * 90) + "px;background:rgba(251,72,196,0.34)";
  $("b2").style.cssText = "width:760px;height:760px;left:" + (-260 + Math.cos(t * 0.28) * 140) + "px;top:" + (560 + Math.sin(t * 0.33) * 100) + "px;background:rgba(200,251,0,0.36)";

  // 1. logo, then it parks small at the top; it returns at the end, drawn out of its own dot
  const end = t >= 27.6;
  if (!end) { logoDraw(t, 0.05, false); const lk = inOut(seg(t, 1.65, 2.35)); LG.style.transform = "translate(" + lerp(0, -705, lk) + "px," + lerp(0, -455, lk) + "px) scale(" + lerp(1, 0.2, lk) + ")"; LG.style.opacity = ((1 - seg(t, 15.2, 15.5)) * (1 - +$("shade").style.opacity * 0)).toFixed(3); }
  else { logoDraw(t, 28.05, true); LG.style.transform = "none"; LG.style.opacity = t >= 28.12 ? 1 : 0; }

  // 2. stage
  const c = keyCam(SK, t), stIn = seg(t, 1.9, 2.6), stage = t < 16.2;
  $("cam").style.opacity = stage ? stIn : 0;
  if (stage) {
    W.style.transform = "translateZ(" + c[3] + "px) rotateX(" + c[5] + "deg) rotateY(" + c[6] + "deg) translate3d(" + -c[1] + "px," + -c[2] + "px,0)";
    let act = null; IT.forEach((I) => { if (t >= I.tIn - 0.2 && t < I.tClose + 1.1) act = I; });
    CARDS.forEach((C) => {
      const k = seg(t, 2.35 + C.i * 0.1, 3.1 + C.i * 0.1), s = spring(k), me = act && act.c === C ? inOut(seg(t, act.tIn, act.tIn + 0.7)) * (1 - inOut(seg(t, act.tClose + 0.75, act.tClose + 1.1))) : 0;
      const bl = Math.min(12, Math.abs(C.z - c[4]) * 0.02 + (act && !me ? 3 : 0) + lerp(14, 0, Math.min(1, k * 2.5)));
      C.el.style.transform = "translate3d(" + C.x + "px," + (C.y + lerp(150, 0, s) + Math.sin(t * 1.1 + C.i * 1.7) * 7) + "px," + C.z + "px) rotateY(" + lerp(C.ry, -c[6], me) + "deg) rotateX(" + lerp(-30, 0, s) + "deg) scale(" + lerp(0.5, 1, s) + ")";
      C.el.style.opacity = Math.min(1, k * 5); C.el.style.filter = bl > 0.4 ? "blur(" + bl.toFixed(1) + "px)" : "none"; C.nm.style.opacity = (1 - seg(t, 4.3, 4.7)).toFixed(3);
    });
    FLO.forEach((F) => { const k = seg(t, 2.1 + F.i * 0.07, 3.0 + F.i * 0.07), s = spring(k), bl = Math.min(13, 2.5 + Math.abs(F.z - c[4]) * 0.011);
      F.el.style.transform = "translate3d(" + (F.x + Math.sin(t * 0.5 + F.i) * 26) + "px," + (F.y + lerp(220, 0, s) + Math.cos(t * 0.6 + F.i * 2) * 20) + "px," + F.z + "px) rotateY(" + (Math.sin(t * 0.4 + F.i) * 9 + (F.x > 0 ? -14 : 14)) + "deg) rotateZ(" + (F.i % 2 ? 3 : -3) + "deg) scale(" + lerp(0.6, 1, s) + ")";
      F.el.style.opacity = Math.min(1, k * 4) * 0.96 * (1 - seg(t, 4.35, 4.8)); F.el.style.filter = "blur(" + bl.toFixed(1) + "px)"; });
  }
  wordsIn(HW, t, 2.55, 0.1, 0.6, 60, 1 - seg(t, 4.2, 4.55)); $("hl").style.visibility = t < 4.6 ? "visible" : "hidden";

  // 3. three products: text beside the card, then the card becomes the frame
  const PO = $("po"); let poOp = 0, shade = 0;
  IT.forEach((I) => {
    const on = t >= I.tIn && t < I.tClose + 1.1, off = 1 - seg(t, I.tOpen - 0.1, I.tOpen + 0.2), back = seg(t, I.tClose + 0.25, I.tClose + 0.55) * (1 - seg(t, I.tClose + 0.75, I.tClose + 1.0)), vis = on ? Math.max(off, back) : 0;
    I.parts.forEach((p, j) => { const k = seg(t, I.tIn + 0.62 + j * 0.1, I.tIn + 1.2 + j * 0.1), e = j === 3 ? spring(k) : outExpo(k); p.style.opacity = Math.min(1, k * 3) * vis; p.style.transform = j === 3 ? "translateY(" + lerp(90, 0, e) + "px) scale(" + lerp(0.7, 1, e) + ")" : "translate3d(" + lerp(70, 0, e) + "px,0,0)"; p.style.filter = k < 1 && j < 3 ? "blur(" + lerp(18, 0, e).toFixed(1) + "px)" : "none"; });
    I.b.textContent = I.num(outExpo(seg(frameT(t), I.tIn + 0.95, I.tIn + 1.55)));
    if (!on) { I.vt.forEach((x) => (x.style.opacity = 0)); I.vb.style.opacity = 0; return; }
    const r = I.c.pc.getBoundingClientRect(), ek = inOut(seg(t, I.tOpen, I.tOpen + 0.7)) * (1 - inOut(seg(t, I.tClose, I.tClose + 0.6)));
    if (t >= I.tOpen - 0.02 && t < I.tClose + 0.62) {
      const w = lerp(r.width, 1920, ek), h = lerp(r.height, 1080, ek); rectTo(PO, lerp(r.left, 0, ek), lerp(r.top, 0, ek), w, h, lerp(32 * (r.width / 300), 0, ek));
      const zo = Math.max(w / 1920, h / 1080) * (1.04 + (t - I.tOpen) * 0.03); $("poi").style.transform = "scale(" + zo + ") translate(" + (t - I.tOpen) * -9 + "px,0)"; if ($("poi").dataset.n !== "" + I.ph) { $("poi").src = "assets/img/p" + I.ph + ".jpg"; $("poi").dataset.n = "" + I.ph; }
      poOp = Math.min(1, seg(ek, 0, 0.22) + (ek > 0.2 ? 1 : 0)); shade = seg(ek, 0.5, 1);
    }
    const tin = I.tOpen + 0.4, offv = 1 - seg(t, I.tClose - 0.25, I.tClose + 0.05);
    wordsIn(I.vt, t, tin, 0.14, 0.6, 80, offv);
    const bq = seg(t, tin + 0.3, tin + 1.05), bs = spring(bq); I.vb.style.opacity = Math.min(1, bq * 5) * offv; I.vb.style.transform = "translateY(" + (lerp(150, 0, bs) + (1 - offv) * 60) + "px) scale(" + lerp(0.9, 1, bs) + ")";
  });
  PO.style.opacity = poOp; $("shade").style.opacity = shade; if (!end && t < 15.2) LG.style.opacity = (1 - poOp).toFixed(3);

  // 4. carousel on full brand pink: grows out of the last card, photos spin and settle on one
  const r3 = CARDS[2].pc.getBoundingClientRect(), mgk = inOut(seg(t, 15.25, 15.95)), mgOut = inOut(seg(t, 17.35, 17.95));
  $("mg").style.clipPath = t < 17.35 ? "circle(" + (mgk * 2300).toFixed(0) + "px at " + (stage ? r3.left + r3.width / 2 : 600).toFixed(0) + "px " + (stage ? r3.top + r3.height / 2 : 560).toFixed(0) + "px)" : "inset(0 0 " + (mgOut * 100).toFixed(2) + "% 0)";
  $("mg").style.opacity = t > 15.2 && t < 18 ? 1 : 0;
  const carOn = t > 15.5 && t < 17.9; $("car").style.opacity = carOn ? 1 : 0;
  if (carOn) {
    const rot = lerp(-560, -315, outExpo(seg(t, 15.55, 17.15))) - (t - 17.15) * 4 * (t > 17.15 ? 1 : 0);
    RING.style.transform = "translateZ(" + -RR + "px) rotateX(-5deg) rotateY(" + rot + "deg)";
    RC.forEach((e, i) => { const a = i * (360 / RN), k = seg(t, 15.55 + i * 0.05, 16.1 + i * 0.05), s = spring(k), face = ((a + rot) % 360 + 540) % 360 - 180, out = i === 7 ? 0 : seg(t, 17.25, 17.5);
      e.style.transform = "rotateY(" + a + "deg) translateZ(" + RR + "px) scale(" + lerp(0.4, 1, s) * (1 - out * 0.3) + ")"; e.style.opacity = Math.min(1, k * 4) * (1 - out) * (i === 7 && t > 17.3 ? 0 : 1);
      const bl = Math.min(12, Math.abs(face) * 0.07); e.style.filter = bl > 0.5 ? "blur(" + bl.toFixed(1) + "px)" : "none"; });
  }
  wordsIn(CW, t, 15.85, 0.09, 0.55, 60, 1 - seg(t, 17.2, 17.45));

  // 5. detail space
  const c3 = keyCam(CK, t), d3 = t >= 17.3 && t < 25.3;
  $("cam3").style.opacity = d3 ? seg(t, 17.5, 17.9) * (1 - seg(t, 24.75, 25.2)) : 0;
  if (d3) {
    W3.style.transform = "translateZ(" + c3[3] + "px) rotateX(" + c3[4] + "deg) rotateY(" + c3[5] + "deg) translate3d(" + -c3[1] + "px," + -c3[2] + "px,0)";
    $("cam3").style.filter = t > 24.6 ? "blur(" + (seg(t, 24.6, 25.1) * 16).toFixed(1) + "px)" : "none";
    put(D.hero, c3, { op: t >= 17.95 ? 1 : 0, dy: Math.sin(t * 1.2) * 6 });
    put(D.title, c3, { op: seg(t, 18.05, 18.5), dy: lerp(40, 0, outExpo(seg(t, 18.05, 18.7))), blur: lerp(14, 0, seg(t, 18.05, 18.5)) });
    D.s.forEach((o, i) => pop(o, c3, t, 19.35 + i * 0.13, i, { ry: (i - 1) * -10 }));
    pop(D.h2, c3, t, 20.2, 0); D.chips.forEach((o, i) => pop(o, c3, t, 20.4 + i * 0.07, i));
    pop(D.chat, c3, t, 21.0, 1, { ry: -8 }); pop(D.chatPh, c3, t, 21.15, 2, { ry: 10 });
    $("n24").textContent = Math.round(lerp(0, 24, outExpo(seg(frameT(t), 21.25, 22.0))));
    pop(D.h3, c3, t, 21.8, 0); D.tiles.forEach((o, i) => pop(o, c3, t, 21.95 + i * 0.07, i, { ry: (2.5 - i) * 5 }));
    pop(D.big, c3, t, 22.5, 3, { ry: 16 }); pop(D.leo, c3, t, 22.65, 4, { ry: -14 });
    pop(D.cta, c3, t, 23.1, 5);
  }
  // the chosen carousel photo travels into the detail space and becomes its first photo
  const CP = $("cp"), cpk = inOut(seg(t, 17.3, 17.95));
  if (t >= 17.3 && t < 17.95) { const h = D.hero.el.getBoundingClientRect(); rectTo(CP, lerp(660, h.left, cpk), lerp(441, h.top, cpk), lerp(600, h.width, cpk), lerp(338, h.height, cpk), 34); CP.style.opacity = 1; } else CP.style.opacity = 0;

  // 6. opening the account: cursor, the button grows into a card, the checklist, confirm, spinner, done
  const CUR = $("cur"), b = $("btn").getBoundingClientRect(), cfr = $("cf").getBoundingClientRect();
  const CARD = { x: 550, y: 160, w: 820, h: 760 }, gk = inOut(seg(t, 24.55, 25.15)), dk = inOut(seg(t, 27.6, 28.12)), buy = t >= 24.5 && t < 28.12;
  BC.style.opacity = buy ? 1 : 0;
  if (buy) {
    const x = lerp(lerp(b.left, CARD.x, gk), DOT.x, dk), y = lerp(lerp(b.top, CARD.y, gk), DOT.y, dk), w = lerp(lerp(b.width, CARD.w, gk), DOT.s, dk), h = lerp(lerp(b.height, CARD.h, gk), DOT.s, dk);
    rectTo(BC, x, y, w, h, lerp(lerp(54, 56, gk), DOT.s / 2, dk)); BC.style.boxShadow = "0 40px 120px rgba(120,0,80," + (0.35 * gk * (1 - dk)).toFixed(3) + ")";
    $("bcx").style.opacity = (seg(t, 24.9, 25.15) * (1 - seg(t, 27.6, 27.78))).toFixed(3); $("bcx").style.transform = "translate(" + (w - CARD.w) / 2 + "px," + (h - CARD.h) / 2 + "px)";
    const done = seg(t, 26.3, 26.5), ok = seg(t, 26.95, 27.6);
    $("bcx").querySelector("h4").style.opacity = (seg(t, 25.0, 25.3) * (1 - done)).toFixed(3);
    ROWS.forEach((e, i) => { const k = seg(t, 25.12 + i * 0.13, 25.7 + i * 0.13), s = spring(k); e.style.opacity = Math.min(1, k * 4) * (1 - done); e.style.transform = "translateX(" + lerp(120, 0, s) + "px) scale(" + lerp(0.9, 1, s) + ")"; e.firstChild.style.transform = "scale(" + spring(seg(t, 25.3 + i * 0.13, 25.9 + i * 0.13)) + ")"; });
    const ck = spring(seg(t, 25.7, 26.3)), press = Math.sin(seg(t, 26.22, 26.4) * Math.PI) * 0.06; $("cf").style.opacity = Math.min(1, seg(t, 25.7, 25.85) * 3) * (1 - done); $("cf").style.transform = "translateY(" + lerp(70, 0, ck) + "px) scale(" + (lerp(0.85, 1, ck) - press) + ")";
    $("spin").style.opacity = (done * (1 - seg(t, 26.9, 27.0))).toFixed(3); $("spin").style.transform = "rotate(" + (t * 620) + "deg)";
    const os = spring(ok); $("ok").style.opacity = Math.min(1, ok * 6); $("ok").style.transform = "scale(" + lerp(0.3, 1, os) + ")";
    const k2 = seg(t, 27.05, 27.5); $("okt").style.opacity = k2; $("okt").style.transform = "translateY(" + lerp(40, 0, outExpo(k2)) + "px)"; $("okt").style.filter = k2 < 1 ? "blur(" + lerp(14, 0, k2).toFixed(1) + "px)" : "none"; $("oks").style.opacity = seg(t, 27.2, 27.5);
  }
  // cursor: to the button, click; to the confirm button, click
  const cA = inOut(seg(t, 23.75, 24.4)), cB = inOut(seg(t, 25.75, 26.2)), cx = t < 25.3 ? lerp(1500, b.left + b.width * 0.42, cA) : lerp(1250, cfr.left + cfr.width * 0.45, cB), cy = t < 25.3 ? lerp(1000, b.top + b.height * 0.55, cA) : lerp(1010, cfr.top + cfr.height * 0.55, cB);
  const click = Math.sin(seg(t, 24.42, 24.58) * Math.PI) + Math.sin(seg(t, 26.2, 26.36) * Math.PI);
  CUR.style.opacity = (seg(t, 23.75, 23.95) * (1 - seg(t, 24.6, 24.8)) + seg(t, 25.75, 25.9) * (1 - seg(t, 26.4, 26.55))).toFixed(3); CUR.style.transform = "translate(" + cx + "px," + cy + "px) scale(" + (1 - click * 0.2) + ")";

  // 7. slogan and credit under the closing logo
  wordsIn([...document.querySelectorAll("#slog span")], t, 28.95, 0.07, 0.55, 40); $("slog").style.visibility = t > 28.9 ? "visible" : "hidden";
  $("cred").style.opacity = seg(t, 29.45, 29.85);
}
window.__draw = draw;
Promise.all([document.fonts.ready, ...[...document.fonts].map((f) => f.load().catch(() => 0)), ...[...document.images].map((im) => im.decode().catch(() => 0))]).then(() => { O3.forEach((o) => { o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; }); draw(0); window.__ready = true; });
