#!/usr/bin/env python3
"""Football AI - usage:

    python run.py match.mp4 --teams BAR,RMA
    python run.py match.mp4 --teams BAR,RMA --colors "#1e5bc6,#ffffff" --model yolo11m.pt

Team order: the DARKER kit first, the lighter kit second.
"""
import argparse

from football_ai.pipeline import run

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("video")
ap.add_argument("--out", default="output")
ap.add_argument("--model", default="yolo11s.pt", help="YOLO weights (COCO or a custom football model)")
ap.add_argument("--ball-model", default=None, help="optional separate ball detector")
ap.add_argument("--player-classes", default="0", help="class ids of players in --model (COCO: 0)")
ap.add_argument("--ball-class", type=int, default=32, help="class id of the ball (COCO: 32)")
ap.add_argument("--imgsz", type=int, default=1280)
ap.add_argument("--teams", default="Team A,Team B", help="names, darker kit first")
ap.add_argument("--colors", default=None, help="overlay colours as hex, e.g. '#a50044,#ffffff'")
ap.add_argument("--min-grass", type=float, default=0.5)
ap.add_argument("--radius", type=float, default=0.045, help="possession radius as a fraction of frame height")
ap.add_argument("--show-radius", action="store_true")
ap.add_argument("--no-vertical", action="store_true")
ap.add_argument("--max-frames", type=int, default=None)
ap.add_argument("--device", default=None, help="cpu, 0 (GPU), mps ...")
args = ap.parse_args()

run(args.video, args.out, args.model, args.ball_model, args.imgsz, tuple(args.teams.split(",")),
    tuple(args.colors.split(",")) if args.colors else None, not args.no_vertical, args.max_frames,
    args.min_grass, args.radius, args.show_radius, args.device,
    tuple(int(c) for c in args.player_classes.split(",")), args.ball_class)
