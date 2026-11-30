"""Audio bed for the PEPPER promo (promo.html, 30.4 s): a score already in the repo (videos/bit-spec) + one effect per hit. Run from the project root."""
import subprocess
DUR = 30.4
G = {"whoosh": 1.5, "boom": 0.8, "pop": 0.3, "swell": 3.2, "card": 9.0}  # brings each effect file to a comparable level
ev = [("swell", 0.05, 0.8), ("boom", 1.15, 0.8), ("whoosh", 1.7, 0.8)] + [("pop", 2.4 + i * 0.1, 0.6 + 0.05 * i) for i in range(7)] + [
      ("whoosh", 4.6, 1.0), ("card", 5.25, 0.9), ("pop", 5.6, 1.0), ("swell", 6.25, 1.0), ("whoosh", 7.85, 0.8),
      ("whoosh", 8.2, 1.0), ("card", 8.85, 0.9), ("pop", 9.2, 1.0), ("swell", 9.85, 1.0), ("whoosh", 11.45, 0.8),
      ("whoosh", 11.8, 1.0), ("card", 12.45, 0.9), ("pop", 12.8, 1.0), ("swell", 13.45, 1.0), ("whoosh", 15.05, 0.8),
      ("boom", 15.3, 0.6), ("whoosh", 15.6, 1.0), ("card", 17.15, 1.0), ("whoosh", 17.35, 0.9), ("card", 18.1, 0.8),
      ("card", 19.35, 0.7), ("card", 19.48, 0.7), ("card", 19.61, 0.7), ("whoosh", 19.55, 0.5)] + [("pop", 20.4 + i * 0.07, 0.7 + 0.04 * i) for i in range(8)] + [
      ("whoosh", 20.95, 0.5), ("card", 21.0, 1.0), ("pop", 21.3, 0.9)] + [("pop", 21.95 + i * 0.07, 0.7 + 0.05 * i) for i in range(6)] + [
      ("whoosh", 22.5, 0.9), ("card", 23.1, 1.0), ("pop", 24.5, 1.2), ("whoosh", 24.55, 0.9)] + [("pop", 25.14 + i * 0.13, 0.8) for i in range(4)] + [
      ("card", 25.7, 0.8), ("pop", 26.28, 1.2), ("swell", 26.3, 0.8), ("boom", 26.95, 0.55), ("whoosh", 27.6, 0.9), ("swell", 28.05, 0.8), ("boom", 29.0, 0.5)]
cmd = ["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", "assets/audio/music_bit.mp3"]
for n, _, _ in ev: cmd += ["-i", "assets/audio/fx_%s.mp3" % n]
f = ["[0:a]aresample=44100,atrim=0:%s,afade=t=in:d=0.1,afade=t=out:st=%s:d=1.4,volume=0.7[m]" % (DUR, DUR - 1.4)]
for i, (n, t, v) in enumerate(ev): f.append("[%d:a]aresample=44100,aformat=channel_layouts=stereo,volume=%.3f,adelay=%d:all=1[s%d]" % (i + 1, v * G[n] * 0.5, t * 1000, i))
f.append("[m]" + "".join("[s%d]" % i for i in range(len(ev))) + "amix=inputs=%d:normalize=0:duration=first,alimiter=limit=0.93[o]" % (len(ev) + 1))
subprocess.run(cmd + ["-filter_complex", ";".join(f), "-map", "[o]", "-ar", "44100", "-c:a", "aac", "-b:a", "256k", "assets/audio/bed.m4a"], check=True); print("bed ok")
