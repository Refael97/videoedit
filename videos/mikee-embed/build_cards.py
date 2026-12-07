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
        .mkc-box { position: absolute; left: 1.75em; right: 1.75em; bottom: 1.75em; height: 13.2em; border-radius: 1.25em; background: #fff; overflow: hidden; }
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

# ------------------------------------------------------------------ card 1: a comment gets an automatic reply
D = 9.0
HID, SHOW = "opacity: 0; transform: translateY(0.9em);", "opacity: 1; transform: translateY(0);"
c_css = BASE + """
        .mkc-c { background: #cfeed8; }
        .mkc-c .mkc-th { position: absolute; left: 0.9em; right: 0.9em; top: 0.75em; }
        .mkc-c .mkc-r { display: flex; align-items: center; gap: 0.55em; height: 2.3em; }
        .mkc-c .mkc-r.sub { padding-right: 2.35em; }
        .mkc-c .mkc-r .mkc-av { width: 1.8em; height: 1.8em; font-size: 0.95em; } .mkc-c .mkc-r.sub .mkc-av { width: 1.45em; height: 1.45em; font-size: 0.8em; background: #141413; }
        .mkc-c .mkc-m { line-height: 1.25; } .mkc-c .mkc-m b { font-size: 0.74em; font-weight: 700; } .mkc-c .mkc-m i { font-style: normal; font-size: 0.7em; color: #8a8882; margin-right: 0.35em; }
        .mkc-c .mkc-m span { display: block; font-size: 0.9em; }
        .mkc-c .mkc-auto { display: inline-block !important; margin-right: 0.5em; padding: 0.05em 0.6em; border-radius: 1em; background: #eaf3ab; font-size: 0.66em !important; font-weight: 800; vertical-align: 0.1em; }
        .mkc-c .mkc-bar { position: absolute; left: 0; right: 0; bottom: 0; height: 3.1em; border-top: 1px solid #ececea; display: flex; align-items: center; gap: 0.55em; padding: 0 0.9em; }
        .mkc-c .mkc-bar .mkc-av { width: 1.75em; height: 1.75em; font-size: 0.9em; background: #141413; }
        .mkc-c .mkc-f { position: relative; flex: 1; height: 2.1em; border-radius: 1.1em; border: 1px solid #dcdbd7; }
        .mkc-c .mkc-ph, .mkc-c .mkc-ty { position: absolute; right: 0.85em; top: 0.3em; font-size: 0.86em; white-space: nowrap; } .mkc-c .mkc-ph { color: #a09e98; }
        .mkc-c .mkc-ty u { text-decoration: none; display: inline-block; overflow: hidden; vertical-align: bottom; max-width: 0; }
        .mkc-c .mkc-ca { display: inline-block; width: 1.5px; height: 1.1em; background: #141413; vertical-align: -0.18em; margin-right: 1px; }
        .mkc-c .mkc-go { position: absolute; left: 0.85em; top: 0.33em; font-size: 0.82em; font-weight: 800; color: #0d5e61; }
        /* בלי אנימציה (העדפת "פחות תנועה") רואים את המצב הסופי: התגובה והתשובה האוטומטית */
        .mkc-c .mkc-n1 { animation: mkc-c-n1 %(D)ss linear infinite; } .mkc-c .mkc-n2 { animation: mkc-c-n2 %(D)ss linear infinite; } .mkc-c .mkc-auto { animation: mkc-c-auto %(D)ss linear infinite; }
        .mkc-c .mkc-ph { animation: mkc-c-ph %(D)ss steps(1) infinite; } .mkc-c .mkc-ty { opacity: 0; animation: mkc-c-ty %(D)ss steps(1) infinite; }
        .mkc-c .mkc-ty u:nth-child(1) { animation: mkc-c-l1 %(D)ss steps(1) infinite; } .mkc-c .mkc-ty u:nth-child(2) { animation: mkc-c-l2 %(D)ss steps(1) infinite; } .mkc-c .mkc-ty u:nth-child(3) { animation: mkc-c-l3 %(D)ss steps(1) infinite; }
        .mkc-c .mkc-ca { animation: mkc-c-blink 0.9s steps(1) infinite; } .mkc-c .mkc-go { opacity: 0.35; animation: mkc-c-go %(D)ss linear infinite; }
        @keyframes mkc-c-blink { 50%% { opacity: 0; } }
""" % {"D": D}
c_css += "        " + "\n        ".join([
    appear("mkc-c-n1", D, 2.5, 8.2, HID, SHOW),
    appear("mkc-c-n2", D, 3.7, 8.2, HID, SHOW),
    kf("mkc-c-auto", D, [(4.05, "transform: scale(0); opacity: 0;"), (4.3, "transform: scale(1.12); opacity: 1;"), (4.45, "transform: scale(1); opacity: 1;"), (8.2, "transform: scale(1); opacity: 1;"), (8.6, "transform: scale(1); opacity: 0;")]),
    kf("mkc-c-ph", D, [(0, "opacity: 1;"), (0.9, "opacity: 0;"), (2.45, "opacity: 1;")]),
    kf("mkc-c-ty", D, [(0, "opacity: 1;"), (2.45, "opacity: 0;")]),
    kf("mkc-c-l1", D, [(0, "max-width: 0;"), (0.9, "max-width: 1em;"), (2.45, "max-width: 0;")]),
    kf("mkc-c-l2", D, [(0, "max-width: 0;"), (1.25, "max-width: 1em;"), (2.45, "max-width: 0;")]),
    kf("mkc-c-l3", D, [(0, "max-width: 0;"), (1.6, "max-width: 1em;"), (2.45, "max-width: 0;")]),
    kf("mkc-c-go", D, [(0.85, "opacity: 0.35; transform: scale(1);"), (0.95, "opacity: 1; transform: scale(1);"), (2.25, "opacity: 1; transform: scale(1);"), (2.35, "opacity: 1; transform: scale(0.86);"), (2.45, "opacity: 0.35; transform: scale(1);")]),
]) + "\n"

c_html = """      <div class="mkc mkc-c" role="img" aria-label="הדגמה: מישהו מגיב 'אני' לפוסט ומקבל תשובה אוטומטית בתגובות">
        <div class="mkc-in">
          <span class="mkc-tag">להגיב</span>
          <h3 class="mkc-h">כותבים 'אני'. התשובה כבר שם.</h3>
          <p class="mkc-p">כל מי שמגיב את המילה מקבל תשובה בתגובות והודעה בפרטי, בלי שנגעתם בטלפון.</p>
          <div class="mkc-box">
            <div class="mkc-th">
              <div class="mkc-r"><span class="mkc-av" style="background:#d98a5f">ד</span><div class="mkc-m"><b class="mkc-ltr">daniel.example</b><i>2 ש׳</i><span>אני</span></div></div>
              <div class="mkc-r sub"><span class="mkc-av">ע</span><div class="mkc-m"><b class="mkc-ltr">your.business</b><i>יוצר</i><span>שלחתי לך בפרטי 🔥</span></div></div>
              <div class="mkc-r mkc-n1"><span class="mkc-av" style="background:#6f8fd9">נ</span><div class="mkc-m"><b class="mkc-ltr">noa.example</b><i>עכשיו</i><span>אני</span></div></div>
              <div class="mkc-r sub mkc-n2"><span class="mkc-av">ע</span><div class="mkc-m"><b class="mkc-ltr">your.business</b><i>יוצר</i><span class="mkc-auto">אוטומטי</span><span>שלחתי לך בפרטי 🔥</span></div></div>
            </div>
            <div class="mkc-bar"><span class="mkc-av">נ</span><div class="mkc-f"><span class="mkc-ph">הוספת תגובה…</span><span class="mkc-ty"><u>א</u><u>נ</u><u>י</u><span class="mkc-ca"></span></span><span class="mkc-go">פרסום</span></div></div>
          </div>
        </div>
      </div>
      <style>""" + c_css + "      </style>"

# ------------------------------------------------------------------ card 2: the DM with a button, the tap, the guide, the thanks
D2 = 12.0
H = 11.6  # visible chat height in em
B1, C1, B2, C2 = 6.1, 2.1, 4.75, 2.1; G = 0.5
y_c1 = B1 + G; y_b2 = y_c1 + C1 + G; y_c2 = y_b2 + B2 + G
s1 = max(0, y_b2 + B2 - H); s2 = max(0, y_c2 + C2 - H)
d_css = BASE + """
        .mkc-d { background: #ede3f2; }
        .mkc-d .mkc-chat { position: absolute; left: 0.8em; right: 0.8em; top: 0.8em; height: %(H)sem; overflow: hidden; }
        .mkc-d .mkc-col { position: absolute; left: 0; right: 0; top: 0; transform: translateY(-%(s2)sem); animation: mkc-d-scroll %(D)ss linear infinite; }
        .mkc-d .mkc-b { position: absolute; right: 0; width: 80%%; padding: 0.6em 0.75em; border-radius: 1.1em; background: #f1f0f3; }
        .mkc-d .mkc-b span { display: block; font-size: 0.88em; line-height: 1.45; }
        .mkc-d .mkc-btn { position: relative; margin-top: 0.45em; height: 1.95em; border-radius: 0.6em; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 0.86em; font-weight: 700; }
        .mkc-d .mkc-u { position: absolute; left: 0; display: flex; flex-direction: row-reverse; align-items: center; gap: 0.45em; }
        .mkc-d .mkc-u .mkc-av { width: 1.6em; height: 1.6em; font-size: 0.85em; background: #6f8fd9; } .mkc-d .mkc-u span { padding: 0.4em 0.85em; border-radius: 1.1em; background: #f1f0f3; font-size: 0.9em; white-space: nowrap; }
        .mkc-d .mkc-tap { position: absolute; left: 50%%; top: 50%%; width: 2.2em; height: 2.2em; margin: -1.1em 0 0 -1.1em; border-radius: 50%%; background: rgba(20, 20, 19, 0.16); border: 2px solid rgba(20, 20, 19, 0.5); opacity: 0; }
        .mkc-d .mkc-b1 { top: 0; animation: mkc-d-b1 %(D)ss linear infinite; } .mkc-d .mkc-c1 { top: %(y_c1)sem; animation: mkc-d-c1 %(D)ss linear infinite; }
        .mkc-d .mkc-b2 { top: %(y_b2)sem; animation: mkc-d-b2 %(D)ss linear infinite; } .mkc-d .mkc-c2 { top: %(y_c2)sem; animation: mkc-d-c2 %(D)ss linear infinite; }
        .mkc-d .mkc-b1 .mkc-btn { animation: mkc-d-press %(D)ss linear infinite; } .mkc-d .mkc-tap { animation: mkc-d-tap %(D)ss linear infinite; }
""" % {"D": D2, "H": H, "s2": round(s2, 3), "y_c1": round(y_c1, 3), "y_b2": round(y_b2, 3), "y_c2": round(y_c2, 3)}
HB, SB = "opacity: 0; transform: translateY(0.9em) scale(0.96);", "opacity: 1; transform: translateY(0) scale(1);"
d_css += "        " + "\n        ".join([
    appear("mkc-d-b1", D2, 0.4, 11.0, HB, SB), appear("mkc-d-c1", D2, 2.7, 11.0, HB, SB), appear("mkc-d-b2", D2, 3.9, 11.0, HB, SB), appear("mkc-d-c2", D2, 5.8, 11.0, HB, SB),
    kf("mkc-d-scroll", D2, [(3.85, "transform: translateY(0);"), (4.3, "transform: translateY(-%sem);" % round(s1, 3)), (5.75, "transform: translateY(-%sem);" % round(s1, 3)), (6.2, "transform: translateY(-%sem);" % round(s2, 3)), (11.45, "transform: translateY(-%sem);" % round(s2, 3)), (11.5, "transform: translateY(0);")]),
    kf("mkc-d-tap", D2, [(1.7, "opacity: 0; transform: scale(1.7);"), (2.05, "opacity: 1; transform: scale(1);"), (2.25, "opacity: 1; transform: scale(0.82);"), (2.6, "opacity: 0; transform: scale(1.5);")]),
    kf("mkc-d-press", D2, [(2.05, "transform: scale(1); background: #fff;"), (2.25, "transform: scale(0.95); background: #e6e4ea;"), (2.5, "transform: scale(1); background: #fff;")]),
]) + "\n"

d_html = """      <div class="mkc mkc-d" role="img" aria-label="הדגמה: הודעה פרטית עם כפתור, לחיצה אחת, המדריך נשלח והלקוח מודה">
        <div class="mkc-in">
          <span class="mkc-tag">לשלוח</span>
          <h3 class="mkc-h">לחיצה אחת. המדריך אצלו.</h3>
          <p class="mkc-p">הודעה פרטית עם כפתור. ברגע שלוחצים, הקישור נשלח.</p>
          <div class="mkc-box">
            <div class="mkc-chat"><div class="mkc-col">
              <div class="mkc-b mkc-b1"><span>ראיתי שכתבת 'אני' 🙌 המדריך המלא מחכה לך.</span><div class="mkc-btn">שלח את המדריך<i class="mkc-tap"></i></div></div>
              <div class="mkc-u mkc-c1"><i class="mkc-av">נ</i><span>שלח את המדריך</span></div>
              <div class="mkc-b mkc-b2"><span>מעולה, הנה זה 🎬</span><div class="mkc-btn">למדריך המלא</div></div>
              <div class="mkc-u mkc-c2"><i class="mkc-av">נ</i><span>תודה רבה! 🙏</span></div>
            </div></div>
          </div>
        </div>
      </div>
      <style>""" + d_css + "      </style>"

open("card-comment.html", "w", encoding="utf8").write(page("Mikee — כרטיס תגובה אוטומטית (דף הדגמה)", c_html))
open("card-dm.html", "w", encoding="utf8").write(page("Mikee — כרטיס הודעה עם כפתור (דף הדגמה)", d_html))
print("built", round(s1, 2), round(s2, 2))
