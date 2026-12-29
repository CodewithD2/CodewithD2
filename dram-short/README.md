# رامات في البيت — building DRAM from scratch, 102 s Short

Someone wants to run GTA VI, sees the price of RAM, and builds it at home. Each naive idea breaks and the next version fixes it: v1 a bare capacitor (the charge runs off along the wire), v2 a transistor as the door (one 1T1C cell), v3 rows and columns so a billion cells don't need a billion wires, v4 a sense amplifier because the cell's charge barely moves the bitline, v5 refresh because the transistor leaks. Cel-shaded Three.js scene rendered frame by frame (1080×1920, 30 fps, 3063 frames), in the same motherboard city as `latch-short`. The seaside game city is original: no game logo, art or footage.

What the numbers mean:

- 64 ms is the usual DRAM refresh window; DDR5 halves it to 32 ms (small note on screen).
- 8 GB = 68,719,476,736 bits, one cell each, said and shown as 70 billion. 32 GB is only 8 × 4, not a published requirement of the game.
- Before a read the bitline is precharged to half the supply voltage; the cell nudges it up or down, and the amplifier drives it to a full 1 or 0, which also rewrites the cell.
- The nudge on the voltage trace and the size of the bitline are drawn larger than life or simplified, not to scale.

Not in the repo: the voice recording, the video, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`.

1. Voice: save `v0.wav` (48 kHz mono) and `a16.wav` (16 kHz mono); `vc.wav` is `v0.wav` through `acompressor=threshold=-22dB:ratio=3:attack=6:release=120,alimiter=limit=0.95`.
2. `python3 tr.py` writes `wh.json`; `python3 align.py` writes the caption timings (`vo.json`, already here, with four onsets corrected by hand).
3. `python3 snd.py` makes `mix.wav`; then `ffmpeg -i mix.wav -af "loudnorm=I=-14:TP=-3:LRA=7,alimiter=limit=0.7:level=false" -ar 48000 final.wav`.
4. `python3 -m http.server 8127`, then `node rng.cjs fr 0 1 0-3062` for all frames (`fr k n a-b` splits them over n processes; existing frames are skipped), or `node render.cjs t st 1.6 58` for stills at given seconds.
5. `ffmpeg -framerate 30 -i fr/%04d.jpg -i final.wav -c:v libx264 -crf 23 -pix_fmt yuv420p -c:a aac -b:a 320k -t 102.1 out.mp4` (at 256k the encoder left a click at 44.29 s)

In `scene.js`, the episode starts at `A RAM MADE AT HOME`: `K3` holds the camera keys, `cell` builds one capacitor + transistor, `ePos` moves the electrons, `lev` is the bitline voltage, `GM` the game city, `state2` the events, `hud2` the labels.
