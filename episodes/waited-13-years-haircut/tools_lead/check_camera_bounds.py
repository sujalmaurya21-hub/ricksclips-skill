#!/usr/bin/env python3
"""SI-A10 Camera-Bounds Validator for 'He Waited 13 Years For A Haircut'.

Checks EVERY single frame's camera position [x, y, z] in out/plan/camera_baked.json
against the exact room_bounds of the 3D sets (street.js, atelier.js, vault.js) so the
automatic rest slide or travel Catmull-Rom curve NEVER pushes the camera through a wall,
floor, ceiling, or divider partition.

Usage:
  python episodes/waited-13-years-haircut/tools_lead/check_camera_bounds.py \
      episodes/waited-13-years-haircut/out/plan/camera_baked.json
"""
import json
import sys

# Exact room_bounds from sets/street.js, sets/atelier.js, sets/vault.js (metres, Blender Z-up)
# Plus the exterior sidewalk/road zone (y <= -0.25) when filming outdoors on street.js.
STREET_ZONES = [
    ("barbershop",   (-11.75,  0.25, 0.15), (-4.15,  5.90, 3.65)),
    ("bedroom",      ( -3.85,  0.25, 0.15), ( 3.45,  5.90, 3.65)),
    ("counter_bay",  (  3.75,  0.25, 0.15), ( 6.25,  5.90, 3.65)),
    ("game_store",   (  6.55,  0.25, 0.15), (13.70,  5.90, 3.65)),
    # Open front doorway / open bedroom window threshold passages (y in [-0.25, 0.25])
    ("barber_door",  ( -6.20, -0.35, 0.15), (-4.20,  0.35, 2.55)),
    ("bedroom_win",  ( -2.80, -0.35, 0.15), ( 3.10,  0.35, 2.75)),
    ("counter_open", (  3.80, -0.35, 0.15), ( 6.20,  0.35, 2.75)),
    # Shared wide bay pass-through between bedroom desk and counter bay (y in [0.25, 5.85], open archway)
    ("bed_ctr_open", (  3.35,  0.25, 0.15), ( 3.85,  5.85, 2.95)),
    # Exterior sidewalk & street (outside front wall y <= -0.25)
    ("sidewalk_ext", (-16.00, -7.80, 0.15), (18.00, -0.25, 4.80)),
]

PLACE_ZONES = {
    "barbershop_home_day":   STREET_ZONES,
    "street_delays_golden":  STREET_ZONES,
    "midnight_cut_night":    STREET_ZONES,
    "payoff_bedroom_night":  STREET_ZONES,
    # Also support set_preview.json place names
    "barbershop_day":        STREET_ZONES,
    "bedroom_counter_day":   STREET_ZONES,
    "sidewalk_golden":       STREET_ZONES,
    "gamestore_night":       STREET_ZONES,
    "barbershop_night":      STREET_ZONES,
    "wig_atelier": [
        ("wig_atelier", (-3.05, -2.30, 0.15), (3.05, 3.05, 3.40)),
    ],
    "piggy_bank_vault": [
        ("piggy_bank_vault", (-4.20, -4.20, 0.15), (4.20, 4.20, 4.80)),
    ],
}

# Solid interior partition walls that a camera must NEVER intersect when inside street.js (y > 0.20)
SOLID_WALLS_STREET = [
    ("barbershop_bedroom_wall", -4.15, -3.85, 0.25, 6.00),
    ("counter_gamestore_wall",   6.25,  6.55, 0.25, 6.00),
]


def inside_box(pos, mn, mx):
    return (
        mn[0] <= pos[0] <= mx[0]
        and mn[1] <= pos[1] <= mx[1]
        and mn[2] <= pos[2] <= mx[2]
    )


def main():
    if len(sys.argv) < 2:
        print("Usage: check_camera_bounds.py <path/to/camera_baked.json>")
        sys.exit(2)
    path = sys.argv[1]
    data = json.load(open(path, encoding="utf-8"))
    frames = data["frames"]

    violations = []
    wall_hits = []
    for fr in frames:
        f = fr["f"]
        place = fr.get("place", "")
        pos = fr["pos"]
        zones = PLACE_ZONES.get(place)
        if not zones:
            violations.append((f, place, fr.get("station"), fr.get("state"), pos, "unknown place"))
            continue
        ok = any(inside_box(pos, mn, mx) for _, mn, mx in zones)
        if not ok:
            violations.append((f, place, fr.get("station"), fr.get("state"), pos, "outside room_bounds"))
        if zones is STREET_ZONES:
            for wname, x0, x1, y0, y1 in SOLID_WALLS_STREET:
                if x0 < pos[0] < x1 and y0 <= pos[1] <= y1:
                    wall_hits.append((f, place, fr.get("station"), fr.get("state"), pos, f"inside {wname}"))

    total_bad = len(violations) + len(wall_hits)
    print(f"SI-A10 CAMERA BOUNDS CHECK: {len(frames)} frames inspected ({path})")
    if total_bad == 0:
        print("RESULT: PASS — 0 out-of-bounds frames, 0 wall intersections.")
        sys.exit(0)

    print(f"RESULT: FAIL — {len(violations)} out-of-bounds, {len(wall_hits)} wall intersections.")
    for item in (violations + wall_hits)[:30]:
        f, place, st, state, pos, reason = item
        print(f"  f{f:04d} place={place} station={st} state={state} pos={pos} -> {reason}")
    if total_bad > 30:
        print(f"  ... ({total_bad - 30} more)")
    sys.exit(1)


if __name__ == "__main__":
    main()
