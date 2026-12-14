"""Audio for the approval scene (open.html, 7 s). Hit times come from open.js (window.__hits). Run from the project root.
Placeholder bed: the 7 s groove generated for the Pepper approval scene; the full film gets its own score."""
import subprocess, random
random.seed(4)
DUR = 7.0
G = {"thud": 0.9, "tick": 0.55, "lights": 0.8, "fx_whoosh": 0.85, "fx_pop": 0.32, "fx_swell": 2.4, "fx_boom": 0.8, "fx_card": 0.7}
ev = []
def e(n, t, v=1.0, p=1.0): ev.append((n, t, v, p))
e("lights", 0.0, 0.8)
[e("tick", 0.2 + 0.31 * i, 0.5) for i in range(1)]                                   # caret blink
[e("fx_pop", 0.47 + 0.24 * i, 0.9, 0.85 + 0.07 * i) for i in range(4)]               # letters spring up
[e("tick", 0.45 + 0.24 * i, 0.9, 1.1) for i in range(4)]                               # key taps
e("fx_pop", 1.47, 1.1, 1.5); e("fx_swell", 1.5, 0.5)                                  # the yellow dot
e("fx_whoosh", 2.35); e("fx_card", 2.6, 0.8)                                          # travel, bubble rises
t = 2.95
while t < 4.0: e("tick", t, random.uniform(0.45, 0.8), random.uniform(0.95, 1.2)); t += random.uniform(0.045, 0.075)   # typing
e("thud", 4.19, 0.8, 1.5); e("fx_pop", 4.2, 1.0, 0.8)                                 # send
e("fx_whoosh", 4.3, 0.9, 1.15); e("fx_swell", 4.6, 0.7)                               # the file flies
e("fx_boom", 4.86, 0.7); e("fx_pop", 4.86, 0.9, 1.2)                                  # split
[e("fx_pop", 4.86 + 0.55 + d, 0.6, 0.9 + 0.08 * k) for k, d in enumerate([0.0, 0.0, 0.05, 0.05, 0.1, 0.1])]     # tiles land
[e("thud", 4.86 + 0.55 + d, 0.35, 1.3) for d in (0.0, 0.05, 0.1)]
e("fx_pop", 5.55, 0.4, 1.1); e("fx_pop", 5.7, 0.45, 1.0)                              # headline words
cmd = ["ffmpeg", "-y", "-v", "error", "-i", "assets/audio/groove.mp3"]
for n, *_ in ev: cmd += ["-i", "assets/audio/%s.mp3" % n]
f = ["[0:a]aresample=44100,atrim=0:%s,afade=t=in:st=0.3:d=0.6,afade=t=out:st=%s:d=0.6,volume=0.95[m]" % (DUR, DUR - 0.6)]
for i, (n, t, v, p) in enumerate(ev):
    pre = "asetrate=%d,aresample=44100," % int(44100 * p) if p != 1.0 else "aresample=44100,"
    f.append("[%d:a]%saformat=channel_layouts=stereo,volume=%.3f,adelay=%d:all=1[s%d]" % (i + 1, pre, v * G[n] * 1.25, t * 1000, i))
f.append("[m]" + "".join("[s%d]" % i for i in range(len(ev))) + "amix=inputs=%d:normalize=0:duration=first,alimiter=limit=0.93[o]" % (len(ev) + 1))
subprocess.run(cmd + ["-filter_complex", ";".join(f), "-map", "[o]", "-ar", "44100", "-c:a", "aac", "-b:a", "256k", "assets/audio/bed_open.m4a"], check=True); print("bed ok,", len(ev), "events")
