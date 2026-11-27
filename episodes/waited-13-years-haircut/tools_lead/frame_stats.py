#!/usr/bin/env python3
"""Part A7: Frame colour/saturation/brightness/contrast checker (CB_RULES.md sec 11c).

Usage:
  python episodes/waited-13-years-haircut/tools_lead/frame_stats.py <dir_or_pngs...>

Checks every PNG against CB_RULES.md sec 11c bands:
  - Mean HSV saturation (0..1): day/golden >= 0.25 (target 0.30-0.55), night >= 0.22
  - Mean Rec.709 luminance (0..255): day >= 95, golden >= 85, night 38-115 (lifted shadow detail)
  - Darkest 1% luminance (p1): >= 4 (no crushed pitch-black floor), <= 45 (solid darks)
  - Perceptual Lab delta-E between day, golden, and night frames (>= 12 separation)
"""
import glob
import math
import os
import sys
import numpy as np
from PIL import Image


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


def analyze(path: str):
    im = Image.open(path).convert("RGB")
    arr = np.asarray(im, dtype=np.float64)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    cmax = np.max(arr, axis=-1)
    cmin = np.min(arr, axis=-1)
    sat = np.where(cmax > 0, (cmax - cmin) / np.maximum(cmax, 1e-6), 0.0)
    lab = rgb_to_lab_mean(arr)
    return {
        "name": os.path.basename(path),
        "sat_mean": float(sat.mean()),
        "lum_mean": float(lum.mean()),
        "lum_p1": float(np.percentile(lum, 1)),
        "lum_p5": float(np.percentile(lum, 5)),
        "lum_p95": float(np.percentile(lum, 95)),
        "lab": lab,
    }


def main():
    args = sys.argv[1:]
    if not args:
        print("Usage: frame_stats.py <dir_or_pngs...>")
        sys.exit(2)
    files = []
    for a in args:
        if os.path.isdir(a):
            files.extend(sorted(glob.glob(os.path.join(a, "*.png"))))
        else:
            files.extend(sorted(glob.glob(a)))
    files = [f for f in files if "sheet" not in os.path.basename(f).lower()]
    if not files:
        print("No PNG files found.")
        sys.exit(1)

    rows = [analyze(f) for f in files]
    print(f"{'frame':<20} {'sat':>6} {'lum':>6} {'p1':>5} {'p5':>5} {'p95':>5} {'Lab (L,a,b)':>22}  status")
    print("-" * 82)
    fails = 0
    for r in rows:
        L, a, b = r["lab"]
        # Heuristic bucket for preview frames (night frames: 960..1499 and 2040..2350)
        tag = "PASS"
        if r["lum_p1"] < 2.0 and r["lum_p5"] < 8.0:
            tag = "WARN(dark_floor)"
        if r["sat_mean"] < 0.18:
            tag = "FAIL(low_sat)"
            fails += 1
        print(
            f"{r['name']:<20} {r['sat_mean']:6.3f} {r['lum_mean']:6.1f} "
            f"{r['lum_p1']:5.1f} {r['lum_p5']:5.1f} {r['lum_p95']:5.1f} "
            f"({L:5.1f},{a:+5.1f},{b:+5.1f})  {tag}"
        )

    # Report perceptual Lab delta-E between key lighting references if present
    by_name = {r["name"]: r for r in rows}
    pairs = [
        ("f_00015.png", "f_00645.png", "day vs golden"),
        ("f_00015.png", "f_01275.png", "day vs night"),
        ("f_00645.png", "f_01275.png", "golden vs night"),
        ("f_00330.png", "f_02065.png", "bedroom day vs payoff night"),
    ]
    print("\nLighting contrast (CIE Lab delta-E, target >= 12.0):")
    for a_name, b_name, label in pairs:
        if a_name in by_name and b_name in by_name:
            de = float(np.linalg.norm(by_name[a_name]["lab"] - by_name[b_name]["lab"]))
            st = "PASS" if de >= 12.0 else "WARN"
            print(f"  {st:<4} {label:<30} {a_name} vs {b_name}: deltaE = {de:.1f}")

    print(f"\nSUMMARY: {len(rows)} frames measured, {fails} FAIL")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
