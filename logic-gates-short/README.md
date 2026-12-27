# هنبني كمبيوتر من مفتاحين ولمبة — 90 s Short

Logic gates from scratch: two switches and a lamp → AND, OR, the transistor, NOT, then a working half adder (1 + 1 = 2). Cel-shaded Three.js scene rendered frame by frame (1080×1920, 30 fps, 2700 frames), in the same motherboard city as `cpu-ice-short`.

Not in the repo: the voice recording, the videos, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`.

1. Voice: save the recording as `v90.wav` (48 kHz mono) and `a16.wav` (16 kHz mono).
2. `python3 tr.py` writes `wh.json`; `python3 align.py` writes the caption timings (`vo.json`, already here).
3. `python3 snd.py` makes `mix.wav`; then `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=7 -ar 48000 final.wav`.
4. `python3 -m http.server 8125`, then `node render.cjs all fr 0 1` for all frames, or `node render.cjs t st 1.6 58` for stills at given seconds.
5. `ffmpeg -framerate 30 -i fr/%04d.jpg -i final.wav -c:v libx264 -crf 25 -pix_fmt yuv420p -c:a aac -shortest out.mp4`

In `scene.js`, the episode starts at `LOGIC GATES`: `K3` holds the camera keys, `state2` the events and circuit logic, `hud2` the labels.
