# لمبة بتفتكر — the latch, 76 s Short

A battery, a button and a lamp that has to remember it was lit. The lamp's own output is wired back into a switch with two inputs, so the current keeps feeding itself: one bit of memory. Then a second button breaks the loop (reset), and the cell is repeated into rows and columns. Cel-shaded Three.js scene rendered frame by frame (1080×1920, 30 fps, 2292 frames), in the same motherboard city as `logic-gates-short` and `paper-to-ssd-short`.

The circuit is a relay latch: either coil pulls the arm shut, the output feeds the right coil through the normally closed RESET button, and the lamp and both coils return to the battery's minus side. The last labels say what the narration rounds off: latch cells are SRAM (the CPU cache); the big RAM sticks are DRAM, which stores each bit in a capacitor.

Not in the repo: the voice recording, the video, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`.

1. Voice: save the recording as `v0.wav` (48 kHz mono) and `a16.wav` (16 kHz mono); `vc.wav` is `v0.wav` through `acompressor=threshold=-22dB:ratio=3:attack=6:release=120,alimiter=limit=0.95`.
2. `python3 tr.py` writes `wh.json`; `python3 align.py` writes the caption timings (`vo.json`, already here, with one word moved by hand to where the voice starts).
3. `python3 snd.py` makes `mix.wav`; then `ffmpeg -i mix.wav -af "loudnorm=I=-14:TP=-3:LRA=7,alimiter=limit=0.7:level=false" -ar 48000 final.wav`.
4. `python3 -m http.server 8127`, then `node render.cjs all fr 0 1` for all frames, or `node render.cjs t st 1.6 58` for stills at given seconds.
5. `ffmpeg -framerate 30 -i fr/%04d.jpg -i final.wav -c:v libx264 -crf 23 -pix_fmt yuv420p -c:a aac -b:a 256k -t 76.4 out.mp4`

In `scene.js`, the episode starts at `A SWITCH THAT REMEMBERS`: `K3` holds the camera keys, `PS`/`RS` the button presses, `ONS` when the lamp is lit, `moods` its face, `state2` the events, `hud2` the labels.
