# لو جبت ورقة وخرمتها — 91 s Short

The history of storage, built from scratch without naming it until the reveal: punched paper → magnets → tape → spinning disc and flying head → sealed rooms full of electrons → a card the size of a finger (HDD, SSD, M.2). Cel-shaded Three.js scene rendered frame by frame (1080×1920, 30 fps, 2732 frames), in the same motherboard city as `logic-gates-short`.

Not in the repo: the voice recording, the videos, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`.

1. Voice: save the recording as `v90.wav` (48 kHz mono) and `a16.wav` (16 kHz mono); `v90c.wav` is `v90.wav` through `acompressor=threshold=-22dB:ratio=3:attack=6:release=120,alimiter=limit=0.95`.
2. `python3 tr.py` writes `wh.json`; `python3 align.py` writes the caption timings (`vo.json`, already here, with a few words moved to where the voice starts).
3. `python3 snd.py` makes `mix.wav`; then `ffmpeg -i mix.wav -af "loudnorm=I=-14:TP=-3:LRA=7,alimiter=limit=0.7:level=false" -ar 48000 final.wav`.
   The hand is sculpted by `python3 hand.py` (needs numpy, scikit-image, fast-simplification), which writes `hand.js`; run it only to change the hand.
4. `python3 -m http.server 8126`, then `node render.cjs all fr 0 1` for all frames, or `node render.cjs t st 1.6 58` for stills at given seconds.
5. `ffmpeg -framerate 30 -i fr/%04d.jpg -i final.wav -c:v libx264 -crf 25 -pix_fmt yuv420p -c:a aac -shortest out.mp4`

In `scene.js`, the episode starts at `STORAGE FROM SCRATCH`: `K3` holds the camera keys, `state2` the events, `hud2` the labels.
