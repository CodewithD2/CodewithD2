# لو حطيت تلج على البروسيسور؟ — first 13 s trial

Cel-shaded Three.js scene rendered frame by frame (1080×1920, 30 fps).

1. `npm i`, and put `29LT-Bukra-Bold.ttf` (licensed, not in the repo) and `Montserrat-Variable.ttf` in this folder.
2. `python3 vo.py` makes `vo.wav` + word timings in `vo.json` (needs `edge-tts`, ffmpeg). The CA-bundle line at the top is only for the cloud container. To use your own recording, replace `vo.wav` and put its word timings in `vo.json`.
3. `python3 snd.py` makes `mix.wav`; then `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=7 -ar 48000 final.wav`.
4. `python3 -m http.server 8123`, then `node render.cjs all fr 0 1` (frames), or `node render.cjs t st 1.6 8.5` (stills at given seconds).
5. `ffmpeg -framerate 30 -i fr/%04d.jpg -i final.wav -c:v libx264 -crf 23 -pix_fmt yuv420p -c:a aac -shortest out.mp4`

Camera keys and event times are at the `timeline` section of `scene.js`; the motherboard city is `city.js`.
