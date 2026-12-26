"""Whispers every line of the game with a free Kokoro voice, on this computer. Usage: KOKORO=<folder with model> python tools/voices.py"""
import json, os, pathlib, subprocess, numpy as np
from kokoro_onnx import Kokoro
here = pathlib.Path(__file__).resolve().parent.parent; out = here / "public/voices"; out.mkdir(parents=True, exist_ok=True); k = pathlib.Path(os.environ["KOKORO"]); book = here / "src/voices.json"; seen = here / "media/voice-lines.json"
nights = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", f"import {{NIGHTS}} from '{here}/src/levels.js'; console.log(JSON.stringify(NIGHTS.map(l=>[...l.say,l.after])))"]))
tts = Kokoro(str(k / "kokoro-v1.0.onnx"), str(k / "voices-v1.0.bin")); long = json.loads(book.read_text()) if book.exists() else {}; old = json.loads(seen.read_text()) if seen.exists() else {}
for n, lines in enumerate(nights):
    for i, text in enumerate(lines):
        name = f"{n}-{i}"
        if old.get(name) == text and (out / f"{name}.mp3").exists(): continue
        x, rate = tts.create(text, voice="af_nicole", speed=0.95, lang="en-us"); loud = np.flatnonzero(np.abs(x) > .008); x = x[max(0, loud[0] - 600): loud[-1] + 3000]; x = x / np.abs(x).max() * .85
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-b:a", "64k", str(out / f"{name}.mp3")], input=x.astype("<f4").tobytes(), check=True); long[name] = round(len(x) / rate, 2); old[name] = text; book.write_text(json.dumps(long)); seen.write_text(json.dumps(old))
print(len(long), "Zeilen", round(sum(long.values())), "Sekunden")
