# ده خرم — build a film SLR, piece by piece

A 130.5 s vertical Short. It starts with a hole in a steel plate and ends with a finished camera. Each part fixes the problem that the last one left: wall, dark box, film, a wider hole, a lens, a threaded tube (focus), one cloth curtain, a second curtain (focal-plane shutter), a toothed drum with gears and a lever (film advance), a mirror and a ground glass, a pentaprism, an iris, and then the body. The last shot goes into the iris, which is the same hole as in the first frame. 1080×1920, 30 fps, 3916 frames. There is no music: only the voice and the sound of each part as it is fitted.

What is real in the pictures (1 unit = 1 mm):

- The picture on the wall, film, ground glass and prism is not drawn. `capture()` in `parts.js` renders the scene from the position of the lens, and each surface samples it with the geometry it would have: upside down and swapped on the film, upright but swapped on the ground glass, and correct after the prism.
- The film is 35 mm film: a 36×24 mm frame, 38 mm from frame to frame, 8 holes of 4.75 mm pitch per frame. The toothed drum has 8 teeth a side, and the gears that turn it have real tooth counts (48, 16, 16, 20) and mesh. One stroke of the lever, 120°, turns the drum once.
- Focus follows the thin-lens formula for a 50 mm lens: when the man moves from 250 mm to 205 mm, the lens has to move about 3.6 mm forward.
- At 1/1000 s a 2 mm slit means the curtains move at 2 m/s, which is normal for a cloth shutter.
- The mirror is at 45° and the ground glass is as far from it as the film is. The light path in the prism is worked out from its angles (112.5° and 157.5°).

Simplified on purpose:

- The side of the box stays open so that we can see inside.
- Film shows its picture at once here. Real film has to be developed first, and it gives a negative.
- The shutter, mirror and slit run in slow motion, except for the shot just before «أهي دي التكّة», which runs at about real speed.
- There is one lens element, and the hole in the first scene is 1 mm wide, which is wider than a sharp pinhole would be.

Not in the repo: the voice recording, the video, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`.

1. Voice: `cut.py` shortens the long pauses of `v0.wav` into `v1.wav` without changing the speed. `trj.py` and `trs.py` transcribe parts of it, and `align.py` corrects the word times against the script. The result, `vo.json`, is already here.
2. Frames: `python3 -m http.server 8134 --bind 127.0.0.1`, then `for k in 0 1 2 3; do node rng.cjs fr $k 4 0-3915 & done; wait`.
3. Sound: `python3 snd.py` writes `mix.wav` from the voice (`v1.wav`) and the parts, all synthesized (struck metal, glass, thread, cloth, gear teeth). It reads the word times from `s/vo.json` and lowers a sound under any word it would cover.
4. Loudness and encoding: the two `ffmpeg` commands in `internet-short/README.md`, with `-t 130.5333`.

`scene.js` is generated: `gen.py` joins `eng.js` (materials, light, shadows, depth of field), `util.part`, `man.part` and `hn.part` (helpers, the man and the hand from [`camera-short`](../camera-short)), `parts.js` (every part of the camera) and `act.js` (the timeline: `S9` the camera shots, `state` the events, `hud` the names on screen).
