# عايزين آلة تحسب أي معادلة — how a CPU came to be, one «عايزين» at a time

A 153 s vertical Short in the motherboard city of [`internet-city-short`](../internet-city-short) and [`cpu-ice-short`](../cpu-ice-short). A big red button says «عايزين» (we want). Every press asks for more, and every answer adds one part: wires for a single equation, ALU, RAM, control unit, registers, cache, pipelining, branch predictor, clock, out-of-order execution, eight cores, and at the end the GPU. The voice never says a technical term. It explains the idea in plain words, and the name appears on screen at that moment. The last word runs into the first, so the video loops. 1080×1920, 30 fps, 4592 frames.

What the numbers mean:

- `×300`: one trip to main memory takes roughly 80–100 ns. At 3–4 GHz that is about 250–400 clock cycles, shown as 300.
- `≈ 12,000,000` sums a second on the billboard is what is left if every sum waits for one such trip (1 s ÷ ~80 ns).
- `05:00` against `00:04`: if one cycle were one second, 300 cycles are five minutes, and a typical first-level cache hit of about 4 cycles is four seconds.
- `5.0 GHz`, `97 °C` and the drop to `3.4 GHz` are typical desktop figures, not a measurement of one chip. Many desktop CPUs slow themselves down at around 95–100 °C.
- The counter of task cards (`9,999+`) and the crowd in front of the graphics card stand for "thousands"; they are not the count of one GPU.

Simplified on purpose:

- The order is a teaching order, not a strict history. Pipelines, caches and out-of-order execution all go back to the 1960s mainframes.
- The predictor here looks at the last five answers. Real ones keep much longer histories, for thousands of branches at once.
- Instructions pass three stations (fetch, decode, execute). Real pipelines have many more.
- The motherboard inside the phone is a joke; a phone has a single chip that holds the CPU and much else.

Not in the repo: the voice recording, the video, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`.

1. Voice: `cut.py` shortens the long pauses of `v0.wav` into `v1.wav` without changing the speed. `tr.py` transcribes it (from a 16 kHz mono copy, `a16.wav`), and `align.py` corrects the word times against the script and the real pauses. The result, `vo.json`, is already here.
2. Frames: `python3 -m http.server 8127 --bind 127.0.0.1`, then `for k in 0 1 2 3; do node rng.cjs fr $k 4 0-4591 & done; wait`.
3. Sound: `python3 snd.py` writes `mix.wav` from the voice (`vc.wav`), the effects and the music. It lowers the effects under any word they would cover.
4. Loudness and encoding: the two `ffmpeg` commands in `internet-short/README.md`, with `-t 153.0667`.

In `scene.js`, the episode starts at `const T2=-1`: `K3` holds the camera keys, `PRSS` the button presses, `billAt` the billboard, `state2` the events, `name9` the names on screen. `vo.json` has the start and length of every spoken word.
