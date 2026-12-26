"""Looks for pictures where part of the room vanished: the dark background suddenly grows and shrinks again. Usage: python tools/check-film.py <film>"""
import subprocess, sys, numpy as np
W, H = 320, 180; raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H}:flags=neighbor", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(int); dark = (np.abs(x - [23, 19, 26]).max(3) < 7).mean((1, 2)) * 100; jump = np.diff(dark); bad = [i for i in np.flatnonzero(np.abs(jump) > .45)]
print(len(x), "Bilder,", len(bad), "Sprünge des Hintergrunds:", " ".join(f"{(i + 1) / 30:.2f}s:{jump[i]:+.1f}" for i in bad[:60]))
# Silence is suspicious as well: list every second below -60 dB.
a = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-f", "f32le", "-ac", "1", "-ar", "8000", "-"], capture_output=True).stdout, np.float32); loud = [20 * np.log10(np.sqrt((a[i * 8000:(i + 1) * 8000] ** 2).mean()) + 1e-9) for i in range(len(a) // 8000)]; print("stille Sekunden:", [i for i, v in enumerate(loud) if v < -60], "leiseste", round(min(loud, default=0)), "lauteste", round(max(loud, default=0)))
