"""Builds the two CSS-only looping cards for mikee.co.il (no JavaScript: the site's CSP blocks pasted inline scripts, inline styles are allowed).
Run: python3 build_cards.py   ->  card-comment.html, card-dm.html (each is a demo page; the embed block sits between the two comment markers)."""

def kf(name, dur, stops):
    """stops: [(seconds, 'css declarations')]. The first state holds from 0, the last holds to the end."""
    out, last = [], None
    pts = [(0, stops[0][1])] + stops + [(dur, stops[-1][1])]
    for t, css in pts:
        p = round(100 * t / dur, 3)
        if last is not None and p <= last: p = round(last + 0.001, 3)
        out.append("%s%% { %s }" % (p, css)); last = p
    return "@keyframes %s { %s }" % (name, " ".join(out))

def appear(name, dur, t_in, t_out, hidden, shown, d=0.35, d_out=0.4):
    return kf(name, dur, [(t_in, hidden), (t_in + d, shown), (t_out, shown), (t_out + d_out, hidden)])

BASE = """
        .mkc { position: relative; width: 100%; aspect-ratio: 360 / 480; container-type: inline-size; overflow: hidden; border-radius: 28px; direction: rtl; text-align: right;
          font-family: "Heebo Variable", "Heebo", "Inter Variable", system-ui, -apple-system, "Segoe UI", Arial, sans-serif; color: #141413; line-height: 1.5; -webkit-font-smoothing: antialiased; user-select: none; }
        .mkc *, .mkc *::before, .mkc *::after { box-sizing: border-box; margin: 0; padding: 0; }
        .mkc-in { position: absolute; inset: 0; padding: 1.75em; font-size: 4.444cqw; } /* 16px ברוחב 360px; הכול מתכווץ יחד */
        .mkc-tag { display: inline-block; padding: 0.28em 0.95em; border-radius: 2em; background: #141413; color: #fff; font-size: 0.8em; font-weight: 800; }
        .mkc-h { margin-top: 0.42em; font-size: 1.86em; line-height: 1.14; font-weight: 900; letter-spacing: 0; }
        .mkc-p { margin-top: 0.6em; font-size: 0.98em; line-height: 1.5; color: #3a3936; }
        .mkc-box { position: absolute; left: 1.75em; right: 1.75em; bottom: 1.75em; height: 14.4em; border-radius: 1.25em; background: #fff; overflow: hidden; direction: ltr; text-align: left; }
        .mkc-box svg { display: block; }
        .mkc-av { flex: none; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; }
        .mkc-ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }
        @media (prefers-reduced-motion: reduce) { .mkc *, .mkc *::before, .mkc *::after { animation: none !important; } }
"""

def page(title, block):
    return """<!doctype html>
<html lang="he">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>%s</title>
    <style>
      /* דף ההדגמה בלבד. את החלק הזה לא מעתיקים לאתר. */
      body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #fdfbf9; }
      .demo-wrap { width: min(92vw, 360px); }
    </style>
  </head>
  <body>
    <div class="demo-wrap">

      <!-- ====================== להעתיק מכאן ====================== -->
%s
      <!-- ====================== עד כאן ====================== -->

    </div>
  </body>
</html>
""" % (title, block)

PERSON = '<svg viewBox="0 0 24 24"><circle cx="12" cy="9.2" r="4.3" fill="rgba(255,255,255,.9)"/><path d="M3.5 22c.9-5.2 4.6-7.4 8.5-7.4s7.6 2.2 8.5 7.4z" fill="rgba(255,255,255,.9)"/></svg>'
HEART = '<svg class="mkc-hrt" viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'
import base64, io, os
from PIL import Image
def photo(path):
    """96px square JPEG as a data URI."""
    im = Image.open(path).convert("RGB"); w, h = im.size; m = min(w, h)
    im = im.crop(((w - m) // 2, (h - m) // 2, (w - m) // 2 + m, (h - m) // 2 + m)).resize((96, 96), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "JPEG", quality=82, optimize=True); return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()
PH = {k: photo("avatars/%s.jpg" % k) for k in ("me", "noa", "daniel") if os.path.exists("avatars/%s.jpg" % k)}
def av(who, extra=""):
    if who in PH: return '<i class="mkc-av %s" style="background:#ddd center/cover url(%s)"></i>' % (extra, PH[who])
    return '<i class="mkc-av %s" style="background:%s">%s</i>' % (extra, who, PERSON)

# ------------------------------------------------------------------ card 1: Instagram comments sheet; someone types "אני", the automatic reply arrives
D = 9.0; ROW = 3.5
def crow(cls, user, when, text, bg, sub=False, author=False):
    return ('<div class="mkc-r %s%s">%s<div class="mkc-m"><div><b>%s</b><i>%s%s</i></div><span dir="rtl">%s</span><u>Reply%s</u></div>%s</div>'
            % ("sub " if sub else "", cls, av(bg), user, when, " · Author" if author else "", text, "" if author else " &nbsp; Hide", HEART))
c_css = BASE + """
        .mkc-c { background: #cfeed8; }
        .mkc-c .mkc-box { background: #1c1f23; color: #f5f5f5; }
        .mkc-c .mkc-grab { position: absolute; left: 50%%; top: 0.5em; width: 2.3em; height: 0.22em; margin-left: -1.15em; border-radius: 1em; background: #5c6067; }
        .mkc-c .mkc-th { position: absolute; left: 0.9em; right: 0.9em; top: 1.25em; height: %(V)sem; overflow: hidden; }
        .mkc-c .mkc-col { transform: translateY(-%(S2)sem); animation: mkc-c-scroll %(D)ss linear infinite; }
        .mkc-c .mkc-r { position: relative; display: flex; align-items: flex-start; gap: 0.6em; height: %(ROW)sem; }
        .mkc-c .mkc-r.sub { margin-left: 2.6em; }
        .mkc-c .mkc-av { width: 2em; height: 2em; overflow: hidden; } .mkc-c .mkc-av svg { width: 100%%; height: 100%%; } .mkc-c .mkc-r.sub .mkc-av { width: 1.55em; height: 1.55em; }
        .mkc-c .mkc-m { line-height: 1.2; } .mkc-c .mkc-m b { font-size: 0.76em; font-weight: 700; } .mkc-c .mkc-m i { font-style: normal; font-size: 0.72em; color: #a8a8a8; margin-left: 0.4em; }
        .mkc-c .mkc-m span { display: block; font-size: 0.9em; text-align: left; margin-top: 0.08em; } .mkc-c .mkc-m u { display: block; text-decoration: none; font-size: 0.7em; font-weight: 700; color: #a8a8a8; margin-top: 0.22em; }
        .mkc-c .mkc-hrt { position: absolute; right: 0; top: 0.75em; width: 1.05em; height: 1.05em; color: #f5f5f5; }
        .mkc-c .mkc-emo { position: absolute; left: 0.9em; right: 0.9em; bottom: 3.45em; display: flex; justify-content: space-between; font-size: 1.12em; line-height: 1; padding-top: 0.5em; border-top: 1px solid #2c3036; }
        .mkc-c .mkc-bar { position: absolute; left: 0.9em; right: 0.9em; bottom: 0.65em; height: 2.35em; display: flex; align-items: center; gap: 0.6em; }
        .mkc-c .mkc-bar .mkc-av { width: 2.2em; height: 2.2em; }
        .mkc-c .mkc-f { position: relative; flex: 1; height: 2.3em; border-radius: 1.2em; border: 1px solid #3d4147; }
        .mkc-c .mkc-ph, .mkc-c .mkc-ty { position: absolute; left: 0.95em; top: 0.42em; font-size: 0.86em; white-space: nowrap; } .mkc-c .mkc-ph { color: #8e8e8e; }
        .mkc-c .mkc-ty { direction: rtl; opacity: 0; } .mkc-c .mkc-ty u { text-decoration: none; display: inline-block; overflow: hidden; vertical-align: bottom; max-width: 0; }
        .mkc-c .mkc-ca { display: inline-block; width: 1.5px; height: 1.1em; background: #f5f5f5; vertical-align: -0.18em; margin-right: 1px; }
        .mkc-c .mkc-go { position: absolute; right: 0.3em; top: 0.27em; width: 2.4em; height: 1.72em; border-radius: 1em; background: #0095f6; display: flex; align-items: center; justify-content: center; opacity: 0; }
        .mkc-c .mkc-go svg { width: 1em; height: 1em; }
        /* בלי אנימציה (העדפת "פחות תנועה") רואים את המצב הסופי: התגובה והתשובה האוטומטית */
        .mkc-c .mkc-n1 { animation: mkc-c-n1 %(D)ss linear infinite; } .mkc-c .mkc-n2 { animation: mkc-c-n2 %(D)ss linear infinite; } .mkc-c .mkc-th { animation: mkc-c-th %(D)ss linear infinite; }
        .mkc-c .mkc-ph { animation: mkc-c-ph %(D)ss steps(1) infinite; } .mkc-c .mkc-ty { animation: mkc-c-ty %(D)ss steps(1) infinite; }
        .mkc-c .mkc-ty u:nth-child(1) { animation: mkc-c-l1 %(D)ss steps(1) infinite; } .mkc-c .mkc-ty u:nth-child(2) { animation: mkc-c-l2 %(D)ss steps(1) infinite; } .mkc-c .mkc-ty u:nth-child(3) { animation: mkc-c-l3 %(D)ss steps(1) infinite; }
        .mkc-c .mkc-ca { animation: mkc-c-blink 0.9s steps(1) infinite; } .mkc-c .mkc-go { animation: mkc-c-go %(D)ss linear infinite; }
        @keyframes mkc-c-blink { 50%% { opacity: 0; } }
""" % {"D": D, "ROW": ROW, "V": round(ROW * 2 + 0.1, 2), "S2": round(ROW * 2, 2)}
HID, SHOW = "opacity: 0; transform: translateY(0.9em);", "opacity: 1; transform: translateY(0);"
c_css += "        " + "\n        ".join([
    appear("mkc-c-n1", D, 2.5, 8.3, HID, SHOW, d_out=0.3), appear("mkc-c-n2", D, 3.75, 8.3, HID, SHOW, d_out=0.3),
    kf("mkc-c-scroll", D, [(2.45, "transform: translateY(0);"), (2.9, "transform: translateY(-%sem);" % ROW), (3.7, "transform: translateY(-%sem);" % ROW), (4.15, "transform: translateY(-%sem);" % round(ROW * 2, 2)), (8.62, "transform: translateY(-%sem);" % round(ROW * 2, 2)), (8.65, "transform: translateY(0);")]),
    kf("mkc-c-th", D, [(8.3, "opacity: 1;"), (8.6, "opacity: 0;"), (8.7, "opacity: 0;"), (8.98, "opacity: 1;")]),
    kf("mkc-c-ph", D, [(0, "opacity: 1;"), (0.9, "opacity: 0;"), (2.45, "opacity: 1;")]), kf("mkc-c-ty", D, [(0, "opacity: 1;"), (2.45, "opacity: 0;")]),
    kf("mkc-c-l1", D, [(0, "max-width: 0;"), (0.9, "max-width: 1em;"), (2.45, "max-width: 0;")]), kf("mkc-c-l2", D, [(0, "max-width: 0;"), (1.25, "max-width: 1em;"), (2.45, "max-width: 0;")]), kf("mkc-c-l3", D, [(0, "max-width: 0;"), (1.6, "max-width: 1em;"), (2.45, "max-width: 0;")]),
    kf("mkc-c-go", D, [(0.85, "opacity: 0; transform: scale(0.6);"), (1.0, "opacity: 1; transform: scale(1);"), (2.25, "opacity: 1; transform: scale(1);"), (2.36, "opacity: 1; transform: scale(0.82);"), (2.5, "opacity: 0; transform: scale(0.6);")]),
]) + "\n"
c_html = """      <div class="mkc mkc-c" role="img" aria-label="הדגמה: מישהו מגיב 'אני' לפוסט באינסטגרם ומקבל תשובה אוטומטית בתגובות">
        <div class="mkc-in">
          <span class="mkc-tag">להגיב</span>
          <h3 class="mkc-h">כותבים 'אני'. התשובה כבר שם.</h3>
          <p class="mkc-p">כל מי שמגיב את המילה מקבל תשובה בתגובות והודעה בפרטי, בלי שנגעתם בטלפון.</p>
          <div class="mkc-box">
            <div class="mkc-grab"></div>
            <div class="mkc-th"><div class="mkc-col">
              """ + crow("", "daniel.example", "2h", "אני", "daniel") + """
              """ + crow("", "refaelleviii", "2h", "🔥 שלחתי לך בפרטי", "me", sub=True, author=True) + """
              """ + crow("mkc-n1", "noa.example", "now", "אני", "noa") + """
              """ + crow("mkc-n2", "refaelleviii", "now", "🔥 שלחתי לך בפרטי", "me", sub=True, author=True) + """
            </div></div>
            <div class="mkc-emo"><span>❤️</span><span>🙌</span><span>🔥</span><span>👏</span><span>😢</span><span>😍</span><span>😮</span><span>😂</span></div>
            <div class="mkc-bar">""" + av("noa") + """<div class="mkc-f"><span class="mkc-ph">Add a comment…</span><span class="mkc-ty"><u>א</u><u>נ</u><u>י</u><span class="mkc-ca"></span></span><span class="mkc-go"><svg viewBox="0 0 24 24"><path d="M12 19V6M6.5 11.5 12 6l5.5 5.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></div>
          </div>
        </div>
      </div>
      <style>""" + c_css + "      </style>"

# ------------------------------------------------------------------ card 2: Instagram DM; the message with a button, the tap, the guide, the thanks
D2 = 12.0; H = 8.15
B1, C1, B2, C2 = 6.1, 2.1, 4.75, 2.1; G = 0.5
y_c1 = B1 + G; y_b2 = y_c1 + C1 + G; y_c2 = y_b2 + B2 + G
s0 = max(0, y_c1 + C1 - H); s1 = max(0, y_b2 + B2 - H); s2 = max(0, y_c2 + C2 - H)
IC = lambda d: '<svg viewBox="0 0 24 24"><path d="%s" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' % d
d_css = BASE + """
        .mkc-d { background: #ede3f2; }
        .mkc-d .mkc-hd { position: absolute; left: 0.7em; right: 0.8em; top: 0.55em; height: 2.1em; display: flex; align-items: center; gap: 0.5em; color: #111; }
        .mkc-d .mkc-hd > svg { width: 1.1em; height: 1.1em; flex: none; }
        .mkc-d .mkc-ring { flex: none; width: 2.05em; height: 2.05em; border-radius: 50%%; padding: 0.13em; background: conic-gradient(#feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5, #feda75); }
        .mkc-d .mkc-ring .mkc-av { width: 100%%; height: 100%%; border: 0.11em solid #fff; overflow: hidden; } .mkc-d .mkc-av svg { width: 100%%; height: 100%%; }
        .mkc-d .mkc-nm { flex: 1; line-height: 1.15; } .mkc-d .mkc-nm b { display: block; font-size: 0.82em; font-weight: 700; } .mkc-d .mkc-nm span { font-size: 0.7em; color: #555; }
        .mkc-d .mkc-chat { position: absolute; left: 0.8em; right: 0.8em; top: 3em; height: %(H)sem; overflow: hidden; }
        .mkc-d .mkc-col { position: absolute; left: 0; right: 0; top: 0; transform: translateY(-%(s2)sem); animation: mkc-d-scroll %(D)ss linear infinite; }
        .mkc-d .mkc-b { position: absolute; right: 0; width: 80%%; padding: 0.6em 0.75em; border-radius: 1.15em; background: #efeff1; direction: rtl; text-align: right; }
        .mkc-d .mkc-b span { display: block; font-size: 0.88em; line-height: 1.45; }
        .mkc-d .mkc-btn { position: relative; margin-top: 0.45em; height: 1.95em; border-radius: 0.6em; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 0.86em; font-weight: 700; }
        .mkc-d .mkc-u { position: absolute; left: 0; display: flex; align-items: center; gap: 0.45em; }
        .mkc-d .mkc-u .mkc-av { width: 1.55em; height: 1.55em; overflow: hidden; } .mkc-d .mkc-u span { padding: 0.42em 0.85em; border-radius: 1.15em; background: #efeff1; font-size: 0.9em; white-space: nowrap; direction: rtl; }
        .mkc-d .mkc-tap { position: absolute; left: 50%%; top: 50%%; width: 2.2em; height: 2.2em; margin: -1.1em 0 0 -1.1em; border-radius: 50%%; background: rgba(20, 20, 19, 0.16); border: 2px solid rgba(20, 20, 19, 0.5); opacity: 0; }
        .mkc-d .mkc-in2 { position: absolute; left: 0.7em; right: 0.7em; bottom: 0.6em; height: 2.3em; border-radius: 1.2em; background: #efeff1; display: flex; align-items: center; gap: 0.55em; padding: 0 0.7em 0 0.3em; color: #111; }
        .mkc-d .mkc-cam { flex: none; width: 1.75em; height: 1.75em; border-radius: 50%%; background: #4a5df9; color: #fff; display: flex; align-items: center; justify-content: center; } .mkc-d .mkc-cam svg { width: 1em; height: 1em; }
        .mkc-d .mkc-in2 > span { flex: 1; font-size: 0.86em; color: #8e8e8e; } .mkc-d .mkc-in2 > svg { width: 1.15em; height: 1.15em; flex: none; }
        .mkc-d .mkc-b1 { top: 0; animation: mkc-d-b1 %(D)ss linear infinite; } .mkc-d .mkc-c1 { top: %(y_c1)sem; animation: mkc-d-c1 %(D)ss linear infinite; }
        .mkc-d .mkc-b2 { top: %(y_b2)sem; animation: mkc-d-b2 %(D)ss linear infinite; } .mkc-d .mkc-c2 { top: %(y_c2)sem; animation: mkc-d-c2 %(D)ss linear infinite; }
        .mkc-d .mkc-b1 .mkc-btn { animation: mkc-d-press %(D)ss linear infinite; } .mkc-d .mkc-tap { animation: mkc-d-tap %(D)ss linear infinite; }
""" % {"D": D2, "H": H, "s2": round(s2, 3), "y_c1": round(y_c1, 3), "y_b2": round(y_b2, 3), "y_c2": round(y_c2, 3)}
HB, SB = "opacity: 0; transform: translateY(0.9em) scale(0.96);", "opacity: 1; transform: translateY(0) scale(1);"
T = lambda v: "transform: translateY(-%sem);" % round(v, 3)
d_css += "        " + "\n        ".join([
    appear("mkc-d-b1", D2, 0.4, 11.0, HB, SB), appear("mkc-d-c1", D2, 2.7, 11.0, HB, SB), appear("mkc-d-b2", D2, 3.9, 11.0, HB, SB), appear("mkc-d-c2", D2, 5.8, 11.0, HB, SB),
    kf("mkc-d-scroll", D2, [(2.65, "transform: translateY(0);"), (2.95, T(s0)), (3.85, T(s0)), (4.3, T(s1)), (5.75, T(s1)), (6.2, T(s2)), (11.45, T(s2)), (11.5, "transform: translateY(0);")]),
    kf("mkc-d-tap", D2, [(1.7, "opacity: 0; transform: scale(1.7);"), (2.05, "opacity: 1; transform: scale(1);"), (2.25, "opacity: 1; transform: scale(0.82);"), (2.6, "opacity: 0; transform: scale(1.5);")]),
    kf("mkc-d-press", D2, [(2.05, "transform: scale(1); background: #fff;"), (2.25, "transform: scale(0.95); background: #dddde2;"), (2.5, "transform: scale(1); background: #fff;")]),
]) + "\n"
NOA = "noa"
d_html = """      <div class="mkc mkc-d" role="img" aria-label="הדגמה: הודעה פרטית באינסטגרם עם כפתור, לחיצה אחת, המדריך נשלח והלקוח מודה">
        <div class="mkc-in">
          <span class="mkc-tag">לשלוח</span>
          <h3 class="mkc-h">לחיצה אחת. המדריך אצלו.</h3>
          <p class="mkc-p">הודעה פרטית עם כפתור. ברגע שלוחצים, הקישור נשלח.</p>
          <div class="mkc-box">
            <div class="mkc-hd">""" + IC("M15 5l-7 7 7 7") + '<span class="mkc-ring">' + av(NOA) + '</span><div class="mkc-nm"><b>Noa Example</b><span>noa.example</span></div>' + IC("M6.5 4h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 6a2 2 0 0 1 2-2z") + IC("M4 4h7l9 9-7 7-9-9zM8 8h.01") + """</div>
            <div class="mkc-chat"><div class="mkc-col">
              <div class="mkc-b mkc-b1"><span>ראיתי שכתבת 'אני' 🙌 המדריך המלא מחכה לך.</span><div class="mkc-btn">שלח את המדריך<i class="mkc-tap"></i></div></div>
              <div class="mkc-u mkc-c1">""" + av(NOA) + """<span>שלח את המדריך</span></div>
              <div class="mkc-b mkc-b2"><span>מעולה, הנה זה 🎬</span><div class="mkc-btn">למדריך המלא</div></div>
              <div class="mkc-u mkc-c2">""" + av(NOA) + """<span>תודה רבה! 🙏</span></div>
            </div></div>
            <div class="mkc-in2"><i class="mkc-cam">""" + IC("M4 8h3l1.5-2h7L17 8h3v11H4zM12 16.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z") + "</i><span>Message…</span>" + IC("M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4") + IC("M4 5h16v14H4zM4 15l4.5-4.5 4 4 3-3L20 16M9 9h.01") + """</div>
          </div>
        </div>
      </div>
      <style>""" + d_css + "      </style>"

open("card-comment.html", "w", encoding="utf8").write(page("Mikee — כרטיס תגובה אוטומטית (דף הדגמה)", c_html))
open("card-dm.html", "w", encoding="utf8").write(page("Mikee — כרטיס הודעה עם כפתור (דף הדגמה)", d_html))
print("built", round(s0, 2), round(s1, 2), round(s2, 2))
