# لو حطيت تلج على البروسيسور؟ — 90 s Short

Cel-shaded Three.js scene rendered frame by frame (1080×1920, 30 fps, 2704 frames).

Not in the repo: the voice recording, the videos, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`.

1. Voice: save the recording as `v90.wav` (48 kHz mono) and `a16.wav` (16 kHz mono).
2. `python3 tr.py` (faster-whisper) writes `wh.json`; `python3 align.py` matches it to the script and writes `vo.json`, the caption timings. `vo.json` here already has the final timings, including one hand-corrected word.
3. `python3 snd.py` makes `mix.wav`; then `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=7 -ar 48000 final.wav`.
4. `python3 -m http.server 8123`, then `node render.cjs all fr 0 1` for all frames (existing ones are skipped), or `node render.cjs t st 1.6 58` for stills at given seconds.
5. `ffmpeg -framerate 30 -i fr/%04d.jpg -i final.wav -c:v libx264 -crf 25 -pix_fmt yuv420p -c:a aac -shortest out.mp4`

In `scene.js`: `OM` maps recording time to the first act, `K3`/`KM` are the camera keys of the second act and of the microscope shots, `state2` holds its events, `hud2` its labels. The motherboard city is `city.js`.
