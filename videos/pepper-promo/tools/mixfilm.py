"""Audio for the full film (film.html, 30.4 s): the dedicated score under a sound on every hit. Run from the project root.
All times are taken from film.js / film_b.js (see the comments)."""
import math, subprocess
DUR = 30.4
def inout(k): return 8 * k ** 4 if k < 0.5 else 1 - (-2 * k + 2) ** 4 / 2
def seg(t, a, b): return max(0.0, min(1.0, (t - a) / (b - a)))
def knob(t): return -135 + 270 * inout(seg(t, 12.45, 13.35)) + 6 * math.sin(seg(t, 13.3, 13.65) * math.pi)
KNOB, p, t = [], -1, 12.3
while t < 13.7:
    n = math.floor((knob(t) + 135) / 13.5)
    if n != p and 0 <= n <= 20: KNOB.append(round(t, 3)); p = n
    t += 1 / 240
DRUM = [3.283, 3.317, 3.354, 3.388, 3.425, 3.463, 3.5, 3.542, 3.583, 3.625, 3.671, 3.717, 3.767, 3.821, 3.875, 3.933, 3.996, 4.063, 4.138, 4.217, 4.308, 4.413, 4.533, 4.688, 4.908]
G = {"thud": 0.9, "tick": 0.55, "lights": 0.8, "fx_whoosh": 0.85, "fx_pop": 0.3, "fx_swell": 2.4}
ev = []
def e(n, t, v=1.0, pitch=1.0): ev.append((n, t, v, pitch))
# opening (as approved)
e("lights", 0.0, 0.9); [e("thud", 0.74 + 0.16 * i, 1.0 - 0.04 * i, 1.0 + 0.03 * (i % 3)) for i in range(6)]
e("thud", 1.92, 0.75, 1.9); e("thud", 2.43, 0.4, 2.0); e("thud", 2.93, 0.18, 2.1)
e("fx_whoosh", 2.6); e("fx_swell", 2.85, 0.7); [e("tick", t, 0.9 - 0.3 * i / len(DRUM)) for i, t in enumerate(DRUM)]
[e("fx_pop", t, 0.5, p) for t, p in [(4.55, 1.2), (4.67, 1.1), (4.79, 1.0)]]; e("fx_pop", 5.72)
# the capsule flies to the phone, the phone lands, the capsule docks, rows slide in
e("fx_whoosh", 6.8, 1.0, 0.9); e("thud", 7.55, 1.0, 0.75); e("thud", 7.86, 0.25, 0.9); e("fx_pop", 7.95, 1.0, 0.9); e("fx_swell", 7.9, 0.6)
[e("fx_pop", 8.05 + 0.09 * i, 0.45, 1.0 + 0.05 * i) for i in range(4)]; [e("fx_pop", 8.3 + 0.12 * i, 0.4, 1.1 - 0.05 * i) for i in range(3)]
# promise 1: the dial
e("fx_whoosh", 11.45); [e("tick", t, 0.85) for t in KNOB]; e("fx_pop", 13.35, 0.8, 0.8); [e("fx_pop", 12.55 + 0.12 * i, 0.45, 1.1 - 0.1 * i) for i in range(2)]
# promise 2: the press
e("fx_whoosh", 13.75); [e("fx_pop", 14.5 + 0.12 * i, 0.45, 1.1 - 0.1 * i) for i in range(2)]; e("thud", 14.78, 0.8, 1.35); e("fx_pop", 14.9, 0.9, 0.7); e("fx_swell", 14.92, 0.6)
# promise 3: the zero rolls in, lands, coins pop out
e("fx_whoosh", 15.75, 1.0, 0.85); e("thud", 16.72, 0.9, 0.85); [e("fx_pop", 16.8 + 0.07 * i, 0.35, 1.5 + 0.06 * i) for i in range(7)]; [e("fx_pop", 16.45 + 0.12 * i, 0.45, 1.1 - 0.1 * i) for i in range(2)]
# the photo corridor
e("fx_whoosh", 17.5); e("fx_swell", 18.1, 0.8); [e("fx_pop", 18.5 + 0.12 * i, 0.4, 1.0) for i in range(2)]; e("fx_whoosh", 20.4, 0.45, 0.8)
# the account: phone lands, steps tick, ready, the card
e("fx_whoosh", 22.8); e("thud", 23.27, 1.0, 0.75); [e("fx_pop", 23.55 + 0.36 * i, 0.6, 1.0 + 0.08 * i) for i in range(4)]; [e("fx_pop", 23.7 + 0.12 * i, 0.4, 1.05) for i in range(2)]
e("fx_swell", 24.95, 0.8); e("fx_pop", 25.05, 0.9, 0.85); e("fx_whoosh", 25.35, 0.7, 1.2); e("fx_whoosh", 25.9, 0.9); e("fx_pop", 26.62, 0.8, 0.9)
# the end: letters hop in a wave, the ball bounces in
e("fx_whoosh", 27.05); [e("thud", 27.75 + 0.09 * i + 0.42, 0.7, 1.05 + 0.04 * i) for i in range(6)]; e("thud", 28.7, 0.7, 1.9); e("thud", 29.21, 0.35, 2.0); e("thud", 29.71, 0.15, 2.1)
e("fx_swell", 28.4, 0.8); [e("fx_pop", 28.55 + 0.12 * i, 0.45, 1.0) for i in range(2)]
cmd = ["ffmpeg", "-y", "-v", "error", "-i", "assets/audio/score.mp3"]
for n, _, _, _ in ev: cmd += ["-i", "assets/audio/%s.mp3" % n]
f = ["[0:a]aresample=44100,atrim=0:%s,afade=t=in:d=0.05,afade=t=out:st=%s:d=1.0,volume=0.72[m]" % (DUR, DUR - 1.0)]
for i, (n, t, v, pitch) in enumerate(ev):
    pre = "asetrate=%d,aresample=44100," % int(44100 * pitch) if pitch != 1.0 else "aresample=44100,"
    f.append("[%d:a]%saformat=channel_layouts=stereo,volume=%.3f,adelay=%d:all=1[s%d]" % (i + 1, pre, v * G[n] * 0.95, t * 1000, i))
f.append("[m]" + "".join("[s%d]" % i for i in range(len(ev))) + "amix=inputs=%d:normalize=0:duration=first,alimiter=limit=0.93[o]" % (len(ev) + 1))
subprocess.run(cmd + ["-filter_complex", ";".join(f), "-map", "[o]", "-ar", "44100", "-c:a", "aac", "-b:a", "256k", "assets/audio/bed_film.m4a"], check=True); print("bed ok,", len(ev), "events, dial ticks", len(KNOB))
