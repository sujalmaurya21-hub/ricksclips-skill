#!/usr/bin/env python3
"""Diagnostic tool: print the 10 fastest frames from out/plan/camera_baked.json
using tools/film_plan.py's own screen_speed() function (Stage 4 Fix Round F1).

Usage:
  python3 episodes/waited-13-years-haircut/tools_lead/speed_peaks.py \
      episodes/waited-13-years-haircut/film.json
"""
import json
import os
import sys


def find_repo_tools(start_dir: str) -> str:
    """Walk upward from start_dir to locate the repo's tools/film_plan.py."""
    cur = os.path.abspath(start_dir)
    for _ in range(8):
        cand = os.path.join(cur, "tools", "film_plan.py")
        if os.path.isfile(cand):
            return os.path.join(cur, "tools")
        parent = os.path.dirname(cur)
        if parent == cur:
            break
        cur = parent
    fallback = os.path.abspath(
        os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools")
    )
    if os.path.isfile(os.path.join(fallback, "film_plan.py")):
        return fallback
    raise FileNotFoundError("Could not locate tools/film_plan.py relative to " + start_dir)


def main():
    if len(sys.argv) < 2:
        print("Usage: python3 speed_peaks.py <path/to/film.json>")
        sys.exit(2)

    film_path = os.path.abspath(sys.argv[1])
    film_dir = os.path.dirname(film_path)
    cam_path = os.path.join(film_dir, "out", "plan", "camera_baked.json")
    if not os.path.isfile(cam_path):
        print(f"ERROR: {cam_path} not found. Run tools/film_plan.py check {sys.argv[1]} first.")
        sys.exit(1)

    tools_dir = find_repo_tools(film_dir)
    if tools_dir not in sys.path:
        sys.path.insert(0, tools_dir)
    import film_plan  # noqa: E402 — import tools/film_plan.py's own screen_speed

    data = json.load(open(cam_path, encoding="utf-8"))
    frames = data["frames"]
    stations = data.get("stations", [])

    # Build lookup (take, station_idx) -> human-readable station label
    st_label = {}
    st_by_take = {}
    for row in stations:
        tk = row.get("take", "")
        si = row.get("station", 0)
        word = row.get("word") or row.get("subject") or f"s{si}"
        lbl = f"{tk}[{si}]:{word}"
        st_label[(tk, si)] = lbl
        st_by_take.setdefault(tk, []).append((si, lbl))

    sp = film_plan.screen_speed(frames)

    live_idx = [i for i, c in enumerate(frames) if not c.get("cut")]
    live_sp = [sp[i] for i in live_idx]
    ranked = sorted(live_idx, key=lambda i: sp[i], reverse=True)

    print(f"SPEED PEAKS (film_plan.screen_speed) — {cam_path}")
    print(f"Frames: {len(frames)} | Live: {len(live_idx)}")
    print("-" * 116)
    print(
        f"{'#':>2}  {'frame':>5}  {'px/f':>7}  {'state':<6}  {'station':<36}  "
        f"{'-> next station':<28}  {'bd':>4}  pos"
    )
    print("-" * 116)
    for rank, i in enumerate(ranked[:10], start=1):
        c = frames[i]
        tk = c.get("take", "")
        si = c.get("station", 0)
        cur_lbl = st_label.get((tk, si), f"{tk}[{si}]")
        nxt_lbl = st_label.get((tk, si + 1), "-") if c.get("state") == "travel" else "-"
        bd = c.get("backdrop", 12.0)
        pos = [round(v, 2) for v in c.get("pos", [0, 0, 0])]
        print(
            f"{rank:2d}  f{c['f']:04d}  {sp[i]:7.2f}  {c.get('state', ''):<6}  "
            f"{cur_lbl:<36}  {nxt_lbl:<28}  {bd:4.1f}  {pos}"
        )

    at_rest = 100.0 * sum(1 for v in live_sp if v < film_plan.SETTLED) / max(1, len(live_sp))
    dead_still = 100.0 * sum(1 for v in live_sp if v < 0.7) / max(1, len(live_sp))
    p50 = film_plan.pct(live_sp, 50)
    p90 = film_plan.pct(live_sp, 90)
    pk = max(live_sp) if live_sp else 0.0
    print("-" * 116)
    print(
        f"SUMMARY: peak={pk:.2f} px/f (<=60) | p90={p90:.2f} (15-27.4) | "
        f"median={p50:.2f} (2.0-6.1) | at_rest={at_rest:.1f}% (>=30) | dead_still={dead_still:.1f}% (<=21)"
    )


if __name__ == "__main__":
    main()
