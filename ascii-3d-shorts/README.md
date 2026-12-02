# ASCII 3D Shorts

3D scenes drawn entirely with ASCII characters, rendered straight to vertical video (1080×1920, 30 fps) with Python — no game engine, no GPU.
Every video shows its own source code scrolling under the animation.

Made for the **Code With D** YouTube channel.

## Scenes

| File | Scene | Length |
|---|---|---|
| `christmas_tree.py` | Christmas tree growing, garland, baubles, star (standalone, first version) | 25 s |
| `kaaba.py` | The Kaaba, the mataf and the tawaf | 25 s |
| `pyramids.py` | Pyramids of Giza, the Sphinx and a light show | 25 s |
| `cairo_tower.py` | Cairo Tower, the Nile and the city lights | 25 s |
| `car_chase.py` | Night car chase | 25 s |
| `mega_chase.py` | One-minute chase: bikes, crashes, explosions, slow-mo | 60 s |

## How it works

`engine.py` is the shared renderer:

1. **Everything is points.** Each scene builds a cloud of 3D points, each with a position, colour, birth time and kind.
2. **Camera.** Each frame rotates the cloud and projects it with perspective. Yaw, pitch, zoom can be functions of time.
3. **Characters as pixels.** The screen is a 90×72 character grid. Nearest point wins each cell (z-buffer), and lighting picks the glyph: bright faces get `#` `@`, dark ones `.` `:`.
4. **Fast.** All maths is vectorised numpy; glyphs are pre-rendered into an atlas; frames are piped straight into ffmpeg.

Scenes plug in with optional hooks: `move()` (animate points), `recolor()` (lights, sirens, fire), `overlay()` (2D extras), `hud()` and `end_extra()`.

## Run it

Needs Python 3, `numpy`, `Pillow` and `ffmpeg`. Fonts: DejaVu (paths at the top of `engine.py`).

```bash
pip install numpy pillow

# render a scene
python3 pyramids.py | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - \
    -c:v libx264 -preset veryfast -pix_fmt yuv420p pyramids.mp4

# render only part of it (start, end in seconds) — handy for parallel renders
python3 mega_chase.py 0 30 | ffmpeg ... part1.mp4

# music (all original, synthesised with numpy)
python3 music2.py          # music_pyramids.wav, music_cairo.wav
python3 music_mega.py      # music_mega.wav

# add the sound
ffmpeg -i pyramids.mp4 -i music_pyramids.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest final.mp4
```

## Make your own scene

Copy any scene file and change `build()`: add points with `Cloud.add(...)` (or the `box()` / `ellipsoid()` helpers), set a timeline (`T_MSG`, `T_END`), a `MESSAGE`, and a `CAMERA`. That's it.
