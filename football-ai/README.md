# Football AI ⚽🤖

An AI that watches a football match video and tells **which team has the ball, every second**.

Pipeline (the same five steps the video explains):

| Step | What it does | Code |
|---|---|---|
| 1. Wide shots only | A frame passes if ≥ 50% is grass and players are small (close-ups / replays are skipped). Hard cuts are detected so tracking restarts per shot. | `football_ai/scenes.py` |
| 2. Detection | YOLO finds every player and the ball. People whose feet are not on grass (crowd, bench) are dropped. | `football_ai/detector.py` |
| 3. Tracking | ByteTrack keeps each player's ID from frame to frame; optical flow measures the camera pan so the ball trail sticks to the pitch. | `football_ai/pipeline.py`, `football_ai/camera.py` |
| 4. Teams | Each shirt's colour (grass removed) is clustered into two kits with KMeans; outliers (referee, keepers) are left out. Each track takes the majority vote. | `football_ai/teams.py` |
| 5. Possession | The closest player within a radius of the ball (default 4.5% of frame height ≈ 45 px at 1080p) gets possession; their team's clock runs until the other team touches it. | `football_ai/possession.py` |

## Install

```bash
pip install -r requirements.txt
```

YOLO weights download automatically on first run. A GPU is optional (CPU works, just slower).

## Run

```bash
python run.py match.mp4 --teams BAR,RMA --colors "#a50044,#ffffff"
```

* `--teams` — names, **darker kit first**.
* `--colors` — overlay colours (otherwise taken from the kits).
* `--model yolo11m.pt` — bigger = more accurate, slower.
* `--show-radius` — draw the possession circle around the ball.
* `--max-frames 300` — quick test on the first frames.

Outputs in `output/`:

* `<name>_annotated.mp4` — boxes + IDs, ball marker and trail, live possession card.
* `<name>_vertical.mp4` — 1080×1920 version that follows the ball (for Shorts / Reels / TikTok).
* `<name>_data.json` — every frame's tracks, ball, camera shift, shirt colours and possession timeline (feeds the explainer graphics).

## Roadmap

- [ ] Fine-tuned ball detector (COCO's `sports ball` misses tiny balls far from the camera).
- [ ] Explainer graphics from `data.json`: stacked frames + ID lines, HSV shirt cloud, mini-map, possession chart.
- [ ] Pitch homography → real distances in metres and a top-down mini-map.
