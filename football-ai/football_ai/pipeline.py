"""Runs the whole pipeline: scenes -> detection -> tracking -> teams -> possession -> render."""
import json
import os
import shutil
import subprocess
from collections import Counter, deque

import cv2
import numpy as np
from trackers import ByteTrackTracker

from .annotate import Annotator
from .camera import CameraMotion
from .detector import Detector
from .possession import Possession, clean_ball_track
from .scenes import CutDetector, grass_ratio, is_wide_shot
from .teams import TeamClassifier, shirt_feature, shirt_pixels


def _hex_to_bgr(h: str):
    h = h.lstrip("#")
    return (int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16))


def _vivid(bgr):
    """Make a cluster colour readable as an overlay colour."""
    hsv = cv2.cvtColor(np.uint8([[bgr]]), cv2.COLOR_BGR2HSV)[0, 0].astype(int)
    if hsv[1] < 40 and hsv[2] > 160:   # white / light-grey kit -> white
        return (255, 255, 255)
    if hsv[1] < 12:                      # black / dark-grey kit -> mid grey
        return (90, 90, 90)
    hsv[1] = max(hsv[1], 170)
    hsv[2] = max(hsv[2], 210)
    return tuple(int(v) for v in cv2.cvtColor(np.uint8([[hsv]]), cv2.COLOR_HSV2BGR)[0, 0])


def analyse(video: str, detector: Detector, min_grass: float = 0.5, max_frames: int | None = None,
            log_every: int = 50) -> dict:
    """Pass 1: detection, tracking, camera motion, shirt colours. Returns raw analysis."""
    cap = cv2.VideoCapture(video)
    fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
    W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    cuts, cam = CutDetector(), CameraMotion()
    tracker, id_map, next_id = None, {}, 1
    frames, feats, feat_hsv = [], [], []
    i = 0
    while True:
        ok, frame = cap.read()
        if not ok or (max_frames and i >= max_frames):
            break
        cut = cuts(frame)
        g = grass_ratio(frame)
        rec = {"i": i, "t": i / fps, "grass": round(g, 3), "cut": cut, "wide": False,
               "cam": [0.0, 0.0], "players": [], "ball": None}
        if cut or tracker is None:
            tracker, id_map = ByteTrackTracker(lost_track_buffer=int(fps), frame_rate=fps, track_activation_threshold=0.4,
                                               high_conf_det_threshold=0.5, minimum_consecutive_frames=2), {}
            cam.reset()
        if g >= min_grass:
            players, ball = detector(frame)
            heights = list(players.xyxy[:, 3] - players.xyxy[:, 1]) if len(players) else []
            rec["wide"] = is_wide_shot(g, heights, H, min_grass)
        if rec["wide"]:
            tracked = tracker.update(players)
            if len(tracked):
                tracked = tracked[np.asarray(tracked.tracker_id) >= 0]
            rec["cam"] = list(cam(frame, tracked.xyxy))
            for box, tid, conf in zip(tracked.xyxy, tracked.tracker_id, tracked.confidence):
                if tid not in id_map:
                    id_map[tid], next_id = next_id, next_id + 1
                p = {"id": id_map[tid], "xyxy": [round(float(v), 1) for v in box], "conf": round(float(conf), 3), "f": None}
                f = shirt_feature(shirt_pixels(frame, box))
                if f is not None:
                    p["f"] = len(feats)
                    feats.append(f[0])
                    feat_hsv.append(f[1])
                rec["players"].append(p)
            rec["ball"] = ball
        else:
            cam.reset()
        frames.append(rec)
        if log_every and i % log_every == 0:
            print(f"  frame {i}/{total}  grass={g:.2f} wide={rec['wide']} players={len(rec['players'])} ball={rec['ball'] is not None}", flush=True)
        i += 1
    cap.release()
    return {"video": video, "fps": fps, "width": W, "height": H, "frames": frames,
            "features": np.array(feats), "features_hsv": np.array(feat_hsv)}


def assign_teams(a: dict) -> TeamClassifier:
    """Fit two kits on all shirts, then give each track its majority team."""
    feats = a["features"]
    if len(feats) < 10:
        raise RuntimeError("Not enough players found to learn the two kits.")
    rng = np.random.default_rng(0)
    sample = feats[rng.choice(len(feats), min(len(feats), 6000), replace=False)]
    clf = TeamClassifier().fit(sample)
    per_det = clf.predict(feats)
    votes = {}
    for rec in a["frames"]:
        for p in rec["players"]:
            if p["f"] is not None:
                votes.setdefault(p["id"], Counter())[int(per_det[p["f"]])] += 1
    track_team = {tid: c.most_common(1)[0][0] for tid, c in votes.items()}
    for rec in a["frames"]:
        for p in rec["players"]:
            p["team"] = track_team.get(p["id"], -1)
            p["shirt_team"] = int(per_det[p["f"]]) if p["f"] is not None else None
    a["track_team"] = track_team
    return clf


def compute_possession(a: dict, radius_frac: float) -> None:
    H, fps = a["height"], a["fps"]
    balls = clean_ball_track([r["ball"] for r in a["frames"]], max_jump_frac=0.08, frame_h=H,
                             max_gap=int(fps * 0.4))
    pos = Possession(fps, radius_frac)
    for rec, b in zip(a["frames"], balls):
        rec["ball_xy"] = None if b is None or not rec["wide"] else [round(b[0], 1), round(b[1], 1)]
        if rec["cut"]:
            pos.reset_holder()
        if rec["wide"]:
            owner, radius = pos.update(np.array(rec["ball_xy"]) if rec["ball_xy"] else None, rec["players"], H)
        else:
            owner, radius = None, radius_frac * H
        rec["owner"], rec["team_in_possession"] = owner, pos.team if rec["wide"] else None
        rec["possession_seconds"] = [round(v, 3) for v in pos.seconds]
        rec["possession_share"] = [round(v, 4) for v in pos.share()]
        rec["radius"] = radius


def render(a: dict, out_path: str, team_names, team_colors, vertical_path: str | None = None,
           show_radius: bool = False, trail_len: int = 20):
    H, W, fps = a["height"], a["width"], a["fps"]
    ann = Annotator(H, team_colors, team_names)
    tmp = out_path + ".tmp.mp4"
    writer = cv2.VideoWriter(tmp, cv2.VideoWriter_fourcc(*"mp4v"), fps, (W, H))
    vw = H * 9 // 16 // 2 * 2
    vwriter, vtmp = None, None
    if vertical_path:
        vtmp = vertical_path + ".tmp.mp4"
        vwriter = cv2.VideoWriter(vtmp, cv2.VideoWriter_fourcc(*"mp4v"), fps, (vw, H))
    cap = cv2.VideoCapture(a["video"])
    trail = deque(maxlen=trail_len)
    cx = W / 2
    for rec in a["frames"]:
        ok, frame = cap.read()
        if not ok:
            break
        if rec["cut"] or not rec["wide"]:
            trail.clear()
        dx, dy = rec["cam"]
        trail = deque([(x + dx, y + dy) for x, y in trail], maxlen=trail_len)  # follow the camera pan
        if rec["ball_xy"]:
            trail.append(tuple(rec["ball_xy"]))
        secs, share = rec["possession_seconds"], rec["possession_share"]
        if rec["wide"]:
            owner_team = rec["team_in_possession"]
            kw = dict(players=rec["players"], ball_xy=rec["ball_xy"], owner_id=rec["owner"], owner_team=owner_team,
                      trail=list(trail), seconds=secs, share=share,
                      radius=rec["radius"] if show_radius else None)
            full = ann.draw(frame, **kw)
            nocard = ann.draw(frame, **kw, card=False) if vwriter else None
        else:
            full = ann.draw_card(frame, secs, share)
            nocard = frame
        writer.write(full)
        if vwriter:
            # follow the ball (or the players) with a smoothed 9:16 window
            if rec["ball_xy"]:
                target = rec["ball_xy"][0]
            elif rec["players"]:
                target = float(np.mean([(p["xyxy"][0] + p["xyxy"][2]) / 2 for p in rec["players"]]))
            else:
                target = cx
            cx = target if rec["cut"] else cx + 0.12 * (target - cx)
            x0 = int(np.clip(cx - vw / 2, 0, W - vw))
            vwriter.write(ann.draw_card(np.ascontiguousarray(nocard[:, x0:x0 + vw]), secs, share))
    cap.release()
    writer.release()
    _encode(tmp, out_path, a["video"])
    if vwriter:
        vwriter.release()
        _encode(vtmp, vertical_path, a["video"], scale="1080:1920")


def _encode(src, dst, audio_from, scale=None):
    if not shutil.which("ffmpeg"):
        os.replace(src, dst)
        return
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", src, "-i", audio_from, "-map", "0:v", "-map", "1:a?",
           "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest"]
    if scale:
        cmd += ["-vf", f"scale={scale}:flags=lanczos"]
    subprocess.run(cmd + [dst], check=True)
    os.remove(src)


def export_json(a: dict, clf: TeamClassifier, path: str, team_names, team_colors):
    """Everything the explainer graphics need later (tracks, shirts, possession timeline)."""
    hsv = a["features_hsv"]
    shirts = []
    for rec in a["frames"]:
        for p in rec["players"]:
            if p["f"] is not None and len(shirts) < 4000:
                shirts.append({"hsv": [round(float(v), 1) for v in hsv[p["f"]]], "team": p["shirt_team"], "id": p["id"]})
    frames = [{k: rec[k] for k in ("i", "t", "grass", "cut", "wide", "cam", "ball_xy", "owner", "team_in_possession",
                                   "possession_seconds", "possession_share")} |
              {"players": [{k: p[k] for k in ("id", "team", "xyxy", "conf")} for p in rec["players"]]}
              for rec in a["frames"]]
    data = {"video": a["video"], "fps": a["fps"], "width": a["width"], "height": a["height"],
            "teams": [{"name": n, "overlay_bgr": list(c), "kit_bgr": list(k)}
                      for n, c, k in zip(team_names, team_colors, clf.centre_colours_bgr())],
            "final_possession_share": frames[-1]["possession_share"] if frames else [0.5, 0.5],
            "shirts": shirts, "frames": frames}
    with open(path, "w") as f:
        json.dump(data, f, default=float)
    return data


def run(video, out_dir="output", model="yolo11s.pt", ball_model=None, imgsz=1280, team_names=("Team A", "Team B"),
        team_colors=None, vertical=True, max_frames=None, min_grass=0.5, radius_frac=0.045, show_radius=False,
        device=None, player_classes=(0,), ball_class=32):
    os.makedirs(out_dir, exist_ok=True)
    name = os.path.splitext(os.path.basename(video))[0]
    det = Detector(model, ball_model, imgsz=imgsz, device=device, player_classes=player_classes, ball_class=ball_class)
    print("[1/4] detecting + tracking ...")
    a = analyse(video, det, min_grass=min_grass, max_frames=max_frames)
    print("[2/4] learning the two kits ...")
    clf = assign_teams(a)
    colors = [_hex_to_bgr(c) for c in team_colors] if team_colors else [_vivid(c) for c in clf.centre_colours_bgr()]
    print("[3/4] possession ...")
    compute_possession(a, radius_frac)
    out_video = os.path.join(out_dir, f"{name}_annotated.mp4")
    out_vert = os.path.join(out_dir, f"{name}_vertical.mp4") if vertical else None
    print("[4/4] rendering ...")
    render(a, out_video, team_names, colors, out_vert, show_radius)
    data = export_json(a, clf, os.path.join(out_dir, f"{name}_data.json"), team_names, colors)
    share = data["final_possession_share"]
    wide = sum(f["wide"] for f in a["frames"])
    print(f"done: {len(a['frames'])} frames, {wide} wide, {len(a['track_team'])} tracks | "
          f"{team_names[0]} {share[0]:.0%} - {share[1]:.0%} {team_names[1]}")
    return data
