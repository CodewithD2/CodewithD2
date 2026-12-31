# خرم صغير في أوضة ضلمة — build a phone camera, starting from a hole

A 120 s vertical Short on an old Cairo rooftop. A hole in a dark room throws an upside-down picture of a man in a fez on the back wall. Every fix brings the next problem: paper that light changes (film), a wider hole, a piece of glass (lens), moving it (focus), a door (shutter), millions of squares instead of paper (image sensor), colour tiles (Bayer filter), guessing the missing colours (demosaicing), reading row by row (rolling shutter), and many quick photos added together (night mode). The voice explains without technical terms; the name appears on screen. The last shot goes into the phone's lens and comes out at the same hole. 1080×1920, 30 fps, 3598 frames.

What is real in the pictures:

- The picture on the wall is not drawn. `capture()` in `world.js` renders the roof from the position of the hole, and `pic()` lays it on the screen upside down, with left and right swapped, at the size the geometry gives (hole at the origin, man 34 units away, screen 26).
- The numbers on the squares are the brightness (0–255) of that same picture, square by square.
- The colour tiles follow the Bayer pattern (two green, one red, one blue in every 2×2). Each square measures one of three colours, so two thirds of the colour values are worked out from the neighbours.
- The bent fan blades come from giving every row its own time. When the rows are read faster, the same code draws them straight.

Simplified on purpose:

- The grid has 17×20 squares so that they can be seen. A phone has millions.
- The fan speed and the reading speed are chosen for the eye, not measured.
- Six photos stand for a burst. Phones choose the number themselves, and they align the photos before adding them.
- Paper that shows its picture at once is a short cut: real film and photo paper have to be developed first.
- The order is a teaching order, not a strict history.

Not in the repo: the voice recording, the video, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`.

1. Voice: `cut.py` shortens the long pauses of `v0.wav` into `v1.wav` without changing the speed. `trj.py` transcribes parts of it, and `align.py` corrects the word times against the script and the real pauses. The result, `vo.json`, is already here.
2. Frames: `python3 -m http.server 8133 --bind 127.0.0.1`, then `for k in 0 1 2 3; do node rng.cjs fr $k 4 0-3597 & done; wait`.
3. Sound: `python3 snd.py` writes `mix.wav` from the voice (`v1.wav`), the effects and the music (hijaz, maqsum rhythm). It lowers the effects under any word they would cover. It reads the word times from `s/vo.json`.
4. Loudness and encoding: the two `ffmpeg` commands in `internet-short/README.md`, with `-t 119.9333`.

`scene.js` is generated: `gen.py` joins the engine of [`cpu-build-short`](../cpu-build-short) with `world.js` (the roof, the man, the dark room, the phone) and `act.js` (the timeline: `K` the camera, `state` the events, `hud` the names on screen).
