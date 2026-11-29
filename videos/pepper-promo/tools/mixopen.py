"""Audio for the approval scene (open.html, 6.6 s): a short generated groove under a sound on every hit. Run from the project root.
Hit times come from open.js: letters land at 0.74 + 0.16 i, the ball at 1.92 / 2.43 / 2.93, drum ticks from window.__ticks."""
import subprocess
DUR = 6.6
TICKS = [3.283, 3.317, 3.354, 3.388, 3.425, 3.463, 3.5, 3.542, 3.583, 3.625, 3.671, 3.717, 3.767, 3.821, 3.875, 3.933, 3.996, 4.063, 4.138, 4.217, 4.308, 4.413, 4.533, 4.688, 4.908]
G = {"thud": 0.9, "tick": 0.55, "lights": 0.8, "fx_whoosh": 0.9, "fx_pop": 0.32, "fx_swell": 2.6}
ev = [("lights", 0.0, 0.9, 1.0)] + [("thud", 0.74 + 0.16 * i, 1.0 - 0.04 * i, 1.0 + 0.03 * (i % 3)) for i in range(6)]
ev += [("thud", 1.92, 0.75, 1.9), ("thud", 2.43, 0.4, 2.0), ("thud", 2.93, 0.18, 2.1)]          # the ball: the thud, pitched up
ev += [("fx_whoosh", 2.6, 1.0, 1.0), ("fx_swell", 2.85, 0.7, 1.0)] + [("tick", t, 0.9 - 0.3 * (i / len(TICKS)), 1.0) for i, t in enumerate(TICKS)]
ev += [("fx_pop", 5.72, 1.0, 1.0), ("fx_pop", 4.55, 0.55, 1.2), ("fx_pop", 4.68, 0.55, 1.1), ("fx_pop", 4.81, 0.55, 1.0)]
cmd = ["ffmpeg", "-y", "-v", "error", "-i", "assets/audio/groove.mp3"]
for n, _, _, _ in ev: cmd += ["-i", "assets/audio/%s.mp3" % n]
f = ["[0:a]aresample=44100,atrim=0:%s,afade=t=in:st=0.55:d=0.5,afade=t=out:st=%s:d=0.5,volume=0.8[m]" % (DUR, DUR - 0.5)]
for i, (n, t, v, pitch) in enumerate(ev):
    p = "asetrate=%d,aresample=44100," % int(44100 * pitch) if pitch != 1.0 else "aresample=44100,"
    f.append("[%d:a]%saformat=channel_layouts=stereo,volume=%.3f,adelay=%d:all=1[s%d]" % (i + 1, p, v * G[n] * 1.1, t * 1000, i))
f.append("[m]" + "".join("[s%d]" % i for i in range(len(ev))) + "amix=inputs=%d:normalize=0:duration=first,alimiter=limit=0.93[o]" % (len(ev) + 1))
subprocess.run(cmd + ["-filter_complex", ";".join(f), "-map", "[o]", "-ar", "44100", "-c:a", "aac", "-b:a", "256k", "assets/audio/bed_open.m4a"], check=True); print("bed ok")
