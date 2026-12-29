# pixel-goals — أجوان مصرية

Pixel-art 3D football shorts (1080x1920, 30fps), drawn and scored entirely in code.
First episode: Aboutrika vs CS Sfaxien, CAF Champions League final 2006, 90+2'.

```bash
npm install
pip install -r requirements.txt
python3 src/build_body.py     # assets/body.json (skinned player mesh; already committed)
python3 src/audio.py          # build/audio.wav (chiptune + crowd + sfx)
node render.js out.mp4        # needs playwright (chromium) and ffmpeg
node render.js --sheet s.jpg 1.0 5.9 7.2   # preview stills at given seconds
```

Second episode, Aboutrika vs Cameroon (AFCON final 2008), staged as a fighting game:

```bash
python3 src/audio_cameroon.py
EP=cameroon node render.js out.mp4
```

- `src/engine.js`: pitch, stands, goals, skinned players, poses, ball, low-res cel renderer with outlines
- `src/hud.js`: thresholded Arabic pixel text and sprites
- `src/common.js`, `src/synth.py`: poses, HUD effects, transitions and sounds shared by episodes
- `src/scene.js`, `src/scene_cameroon.js`: the episodes: timeline (`SEG`), player paths, ball flight, cameras, HUD

For a new goal, copy `scene_cameroon.js` (with its timeline JSON and audio script) and change kits, paths, ball key points and the HUD idea.
