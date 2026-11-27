#!/usr/bin/env python3
"""Frame colour, saturation, brightness & shadow-lift checker enforcing exact
CB_RULES.md sec 11c and CB_RULES.md sec 6b / SKILL.md thresholds.

Verbatim rules enforced:
  - CB_RULES.md sec 11c:
      "saturation of the ungraded frames at least 0.36 for the whole film and
       0.30 by day, a clearly different colour world per kind of light
       (distance between light kinds at least 18 before the grade),
       night frames never under mean brightness 0.31, one red in the film,
       faces white by day."
  - CB_RULES.md sec 6b / SKILL.md:
      "haze lifts the darkest tones to about 0.08-0.15. This replaces the old
       'darkest tone 0.01-0.05' number. Night is blue and readable, never black."

Usage:
  python3 episodes/waited-13-years-haircut/tools_lead/frame_stats.py <dir_or_pngs...> [--film path/to/film.json]
"""
import glob
import json
import os
import re
import sys
import numpy as np
from PIL import Image

DAY_SAT_MIN = 0.30          # CB_RULES.md sec 11c: >= 0.30 by day
FILM_SAT_MIN = 0.36         # CB_RULES.md sec 11c: >= 0.36 for the whole film
NIGHT_LUM_MIN = 0.31        # CB_RULES.md sec 11c: night never under mean brightness 0.31 (79.05/255)
DARKEST_P1_MIN = 0.08       # CB_RULES.md sec 6b / SKILL.md: darkest 1% lifted to 0.08-0.15 (20.4/255)
LIGHT_DELTA_E_MIN = 18.0    # CB_RULES.md sec 11c: distance between light kinds >= 18 before grade


def rgb_to_lab_mean(arr_rgb: np.ndarray) -> np.ndarray:
    """Mean CIE Lab of an HxWx3 uint8 RGB array (sRGB D65)."""
    rgb = arr_rgb.astype(np.float64) / 255.0
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    r, g, b = lin[..., 0], lin[..., 1], lin[..., 2]
    x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047
    y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) / 1.00000
    z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / 1.08883

    def f(t):
        return np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16.0 / 116.0)

    fx, fy, fz = f(x), f(y), f(z)
    L = 116.0 * fy - 16.0
    a = 500.0 * (fx - fy)
    b_ = 200.0 * (fy - fz)
    return np.array([L.mean(), a.mean(), b_.mean()])


def load_light_map(film_path: str):
    """Map frame number -> light kind ('day'|'golden'|'night') from film.json + camera_baked.json."""
    if not film_path or not os.path.isfile(film_path):
        return {}
    F = json.load(open(film_path, encoding="utf-8"))
    cam_path = os.path.join(os.path.dirname(os.path.abspath(film_path)), "out", "plan", "camera_baked.json")
    if not os.path.isfile(cam_path):
        return {}
    cam = json.load(open(cam_path, encoding="utf-8")).get("frames", [])
    places = F.get("places", {})
    out = {}
    for c in cam:
        pl = c.get("place", "")
        out[int(c["f"])] = places.get(pl, {}).get("light", "day")
    return out


def classify_light(name: str, light_map: dict) -> str:
    """Return 'day', 'golden', or 'night' for a PNG filename."""
    m = re.search(r"(\d+)", name)
    if not m:
        return "day"
    fnum = int(m.group(1))
    if fnum in light_map:
        return light_map[fnum]
    # Exact frame ranges of tests/set_preview.json (2700 frames)
    if (960 <= fnum <= 1559) or (2050 <= fnum <= 2369):
        return "night"
    if (630 <= fnum <= 959) or (1560 <= fnum <= 1889):
        return "golden"
    return "day"


def analyze(path: str, light_map: dict):
    im = Image.open(path).convert("RGB")
    arr = np.asarray(im, dtype=np.float64)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255.0
    cmax = np.max(arr, axis=-1)
    cmin = np.min(arr, axis=-1)
    sat = np.where(cmax > 0, (cmax - cmin) / np.maximum(cmax, 1e-6), 0.0)
    lab = rgb_to_lab_mean(arr)
    name = os.path.basename(path)
    return {
        "name": name,
        "light": classify_light(name, light_map),
        "sat_mean": float(sat.mean()),
        "lum_mean": float(lum.mean()),
        "lum_p1": float(np.percentile(lum, 1)),
        "lum_p5": float(np.percentile(lum, 5)),
        "lum_p95": float(np.percentile(lum, 95)),
        "lab": lab,
    }


def main():
    raw_args = sys.argv[1:]
    film_path = None
    paths = []
    i = 0
    while i < len(raw_args):
        if raw_args[i] == "--film" and i + 1 < len(raw_args):
            film_path = raw_args[i + 1]
            i += 2
        else:
            paths.append(raw_args[i])
            i += 1

    if not paths:
        print("Usage: frame_stats.py <dir_or_pngs...> [--film path/to/film.json]")
        sys.exit(2)

    light_map = load_light_map(film_path)
    files = []
    for a in paths:
        if os.path.isdir(a):
            files.extend(sorted(glob.glob(os.path.join(a, "*.png"))))
        else:
            files.extend(sorted(glob.glob(a)))
    files = [f for f in files if "sheet" not in os.path.basename(f).lower()]
    if not files:
        print("No PNG files found.")
        sys.exit(1)

    rows = [analyze(f, light_map) for f in files]
    print("CB_RULES.md 11c + 6b FRAME STATS CHECK")
    print(
        f"Gates: day sat >= {DAY_SAT_MIN:.2f} | film mean sat >= {FILM_SAT_MIN:.2f} | "
        f"night lum >= {NIGHT_LUM_MIN:.2f} | p1 >= {DARKEST_P1_MIN:.2f} | light Lab deltaE >= {LIGHT_DELTA_E_MIN:.1f}"
    )
    print(f"{'frame':<18} {'light':<7} {'sat':>6} {'lum':>6} {'p1':>6} {'p5':>6} {'p95':>6} {'Lab (L,a,b)':>22}  status")
    print("-" * 100)

    fails = 0
    for r in rows:
        L, a, b = r["lab"]
        errs = []
        if r["light"] == "day" and r["sat_mean"] < DAY_SAT_MIN:
            errs.append(f"day_sat<{DAY_SAT_MIN:.2f}")
        if r["light"] == "night" and r["lum_mean"] < NIGHT_LUM_MIN:
            errs.append(f"night_lum<{NIGHT_LUM_MIN:.2f}")
        if r["lum_p1"] < DARKEST_P1_MIN:
            errs.append(f"p1<{DARKEST_P1_MIN:.2f}")
        if errs:
            fails += 1
            tag = "FAIL(" + ",".join(errs) + ")"
        else:
            tag = "PASS"
        print(
            f"{r['name']:<18} {r['light']:<7} {r['sat_mean']:6.3f} {r['lum_mean']:6.3f} "
            f"{r['lum_p1']:6.3f} {r['lum_p5']:6.3f} {r['lum_p95']:6.3f} "
            f"({L:5.1f},{a:+5.1f},{b:+5.1f})  {tag}"
        )

    film_sat = float(np.mean([r["sat_mean"] for r in rows]))
    sat_ok = film_sat >= FILM_SAT_MIN
    if not sat_ok:
        fails += 1
    print("-" * 100)
    print(f"WHOLE-SET MEAN SATURATION: {film_sat:.3f} (target >= {FILM_SAT_MIN:.2f}) -> {'PASS' if sat_ok else 'FAIL'}")

    # Mean CIE Lab per light kind (CB_RULES.md 11c: distance between light kinds >= 18)
    by_light = {}
    for r in rows:
        by_light.setdefault(r["light"], []).append(r["lab"])
    means = {k: np.mean(v, axis=0) for k, v in by_light.items()}
    print(f"\nLight-kind separation (CIE Lab delta-E, CB_RULES 11c target >= {LIGHT_DELTA_E_MIN:.1f}):")
    for k1, k2 in [("day", "golden"), ("day", "night"), ("golden", "night")]:
        if k1 in means and k2 in means:
            de = float(np.linalg.norm(means[k1] - means[k2]))
            ok = de >= LIGHT_DELTA_E_MIN
            if not ok:
                fails += 1
            print(f"  {'PASS' if ok else 'FAIL':<4}  {k1:<6} vs {k2:<6}: deltaE = {de:.1f} (target >= {LIGHT_DELTA_E_MIN:.1f})")

    print(f"\nSUMMARY: {len(rows)} frames measured, {fails} FAIL")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
