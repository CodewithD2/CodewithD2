# الراجل ده شغلته يحسب — build a CPU by copying a man with an abacus

A 119 s vertical Short on an old Cairo rooftop. A clerk in a fez sits at a desk with an abacus and a sheet of steps. We want a machine that does his job a billion times faster, so blocks get stacked next to him: one block per operation (twenty of them, which fall, rewind), then one block for every operation (ALU), a big page (RAM), a block that reads it and gives orders (control unit), a small store next to it (cache), two halves working at once (pipelining), a guess (branch predictor), more speed until it blows up (clock, rewind), and eight of them side by side (multi-core). Every fix comes from watching how the man does it. The voice explains without technical terms; the name appears on screen. It ends by asking what the word "computer" used to mean, and the video loops back to the man, whose desk plate has said COMPUTER since the first frame. 1080×1920, 30 fps, 3580 frames.

What the numbers mean:

- `×1,000,000,000` is the wish spoken in the script, not a measurement.
- `×300`: one trip to main memory takes roughly 80–100 ns. At 3–4 GHz that is about 250–400 clock cycles, shown as 300.
- `GHz` counts up as a picture of raising the clock. It is not a measurement of one chip, and the explosion is a joke: a real CPU slows itself down or shuts off.
- `1613` is the earliest known use of "computer" in English, for a person who calculates. The word went on naming a human job until the middle of the 20th century.

Simplified on purpose:

- The order is a teaching order, not a strict history.
- The pipeline has two stations here (read, compute). Real ones have many more.
- After a wrong guess the machine drops the steps it started and takes the other path. It does not run time backwards.

Not in the repo: the voice recording, the video, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`.

1. Voice: `cut.py` shortens the long pauses of `v0.wav` into `v1.wav` without changing the speed. `trs.py` transcribes parts of it, and `align.py` corrects the word times against the script and the real pauses. The result, `vo.json`, is already here.
2. Frames: `python3 -m http.server 8131 --bind 127.0.0.1`, then `for k in 0 1 2 3; do node rng.cjs fr $k 4 0-3579 & done; wait`.
3. Sound: `python3 snd.py` writes `mix.wav` from the voice (`v1.wav`), the effects and the music (hijaz, maqsum rhythm on the same grid as the pipeline). It lowers the effects under any word they would cover. It reads the word times from `s/vo.json`.
4. Loudness and encoding: the two `ffmpeg` commands in `internet-short/README.md`, with `-t 119.3333`.

`scene.js` is generated: `gen.py` joins the engine of [`cpu-build-short`](../cpu-build-short) with `world.js` (the roof, the man, the blocks) and `act.js` (the timeline: `RW` the rewinds, `K` the camera, `state` the events, `hud` the names on screen).
