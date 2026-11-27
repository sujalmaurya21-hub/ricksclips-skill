#!/usr/bin/env python3
"""Stage 5 THE ONE GATE board & Action Sheet generator for waited-13-years-haircut.

Reads voice/words.json and film.json directly so EVERY quoted line is 100% VERBATIM
from voice/words.json and EVERY frame number is exact round(seconds * 30).

Modes:
  1. Print unique frame list for render_gpu.mjs --frames:
       python3 episodes/waited-13-years-haircut/tools_lead/make_board.py --list

  2. Build 6 rough-board pages (5 lines/page, 2-3 key frames per line + line check beside each)
     and the SI-A5 Action Sheet (18 scripted-verb frames):
       python3 episodes/waited-13-years-haircut/tools_lead/make_board.py \
         --build <stills_dir> <out_dir>

  3. Build an SI-A11 every-10th-frame contact sheet from a rendered sequence (e.g. hook f0..f449):
       python3 episodes/waited-13-years-haircut/tools_lead/make_board.py \
         --every10 <frames_dir> <out_png> --start 0 --end 449 --step 10
"""
import argparse
import json
import os
import sys
import textwrap
from PIL import Image, ImageDraw, ImageFont

EP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORDS_PATH = os.path.join(EP_DIR, "voice", "words.json")
FILM_PATH = os.path.join(EP_DIR, "film.json")
CAM_PATH = os.path.join(EP_DIR, "out", "plan", "camera_baked.json")
FPS = 30


# SI-A5 Action Sheet: 18 scripted verbs (word_idx in words.json, verb label, doer -> target)
ACTION_VERBS = [
    (1,   "CUT (vow/hook)",     "guy_short -> barber + scissors"),
    (11,  "TOLD (2013)",        "barber -> scissors + 2013 cal"),
    (24,  "LAUNCHED (GTA V)",   "guy_short -> desk + GTA V"),
    (35,  "COVERED EARS",       "guy_ears -> barber (sidewalk)"),
    (47,  "COVERED CONTROLLER", "guy_shoulders -> controller"),
    (53,  "HANDED HAIRNET",     "boss -> hairnet (toward)"),
    (54,  "WEAR IT (jab)",      "boss -> hairnet thrust"),
    (59,  "LEFT SCISSORS",      "mom -> scissors on pillow"),
    (70,  "KEPT BRUSHING",      "guy_shoulders -> hairbrush"),
    (80,  "SHARPENED",          "barber -> scissors + whetstone"),
    (105, "LAUGHED HARDER",     "barber -> sidewalk laugh"),
    (126, "TOUCH FOR LUCK",     "kid_a hand_at -> guy_knees hair"),
    (140, "SNIP (midnight)",    "barber scissors tip_at -> braid"),
    (158, "GRABBED BROOM",      "barber -> broom + floor hair"),
    (163, "GRABBED BOX",        "guy_short_braid -> shipping_box"),
    (177, "DYED/BLEACHED/CUT",  "wigmaker hand_at -> dye bottle"),
    (194, "PRICE TAG",          "wigmaker price_tag -> guy braid"),
    (206, "OPENS (piggy bank)", "piggy_plinth -> coin burst"),
]


def load_font(size: int, bold: bool = False):
    candidates = (
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ]
        if bold
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        ]
    )
    for p in candidates:
        if os.path.isfile(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def clamp_f(f: int, end_f: int) -> int:
    return max(0, min(end_f - 1, f))


def load_plan():
    words = json.load(open(WORDS_PATH, encoding="utf-8"))
    film = json.load(open(FILM_PATH, encoding="utf-8"))
    end_f = int(film.get("end", 1982))
    cam_map = {}
    if os.path.isfile(CAM_PATH):
        cam = json.load(open(CAM_PATH, encoding="utf-8")).get("frames", [])
        places = film.get("places", {})
        for c in cam:
            pl = c.get("place", "")
            cam_map[int(c["f"])] = (pl, places.get(pl, {}).get("light", "day"))
    return words, film, end_f, cam_map


def build_line_specs(words, film, end_f, cam_map):
    """Return 30 line specs with verbatim text from words.json and 2-3 exact key frames each."""
    specs = []
    for idx, sent in enumerate(film["sentences"], start=1):
        w0, w1 = sent["words"]
        span = words[w0 : w1 + 1]
        verbatim = " ".join(w["w"] for w in span)
        t0, t1 = span[0]["s"], span[-1]["e"]
        f_start = clamp_f(round(span[0]["s"] * FPS), end_f)
        f_end = clamp_f(round(span[-1]["s"] * FPS), end_f)

        # Pick 2 frames for very short lines (<= 4 words) and 3 frames for longer lines,
        # prioritizing exact noun/verb landing words from film.json sentences[i].nouns.
        picks = []  # list of (frame, label)
        picks.append((f_start, span[0]["w"]))

        if len(span) >= 3:
            # Prefer a middle word inside the sentence that matches a listed noun, else midpoint word
            mid_idx = len(span) // 2
            noun_words = {n["word"].lower().strip(".,!?") for n in sent.get("nouns", [])}
            for k in range(1, len(span) - 1):
                clean = span[k]["w"].lower().strip(".,!?")
                if clean in noun_words:
                    mid_idx = k
                    break
            f_mid = clamp_f(round(span[mid_idx]["s"] * FPS), end_f)
            if f_mid != f_start:
                picks.append((f_mid, span[mid_idx]["w"]))

        if f_end != picks[-1][0]:
            picks.append((f_end, span[-1]["w"]))
        elif len(picks) == 1:
            # 1-word line like "Snip.": also capture settle frame +8 f later
            f_after = clamp_f(f_start + 8, end_f)
            picks.append((f_after, f"{span[0]['w']} +8f"))

        # Deduplicate while preserving order, keeping 2-3 frames per line
        seen = set()
        uniq = []
        for f, lbl in picks:
            if f not in seen:
                seen.add(f)
                uniq.append((f, lbl))
        if len(uniq) == 1:
            uniq.append((clamp_f(uniq[0][0] + 6, end_f), "+6f"))

        mid_f = uniq[len(uniq) // 2][0]
        place, light = cam_map.get(mid_f, ("(unbaked)", "day"))
        specs.append(
            {
                "line": idx,
                "w0": w0,
                "w1": w1,
                "text": verbatim,
                "t0": t0,
                "t1": t1,
                "place": place,
                "light": light,
                "subject": sent.get("subject", ""),
                "show": sent.get("show", []),
                "frames": [{"f": f, "word": lbl} for f, lbl in uniq[:3]],
            }
        )
    return specs


def build_action_specs(words, end_f, cam_map):
    out = []
    for w_idx, verb, check in ACTION_VERBS:
        w = words[w_idx]
        f = clamp_f(round(w["s"] * FPS), end_f)
        place, light = cam_map.get(f, ("", ""))
        out.append(
            {
                "verb": verb,
                "word": w["w"],
                "sec": w["s"],
                "f": f,
                "check": check,
                "place": place,
                "light": light,
            }
        )
    return out


def all_needed_frames(line_specs, action_specs):
    s = set()
    for row in line_specs:
        for fr in row["frames"]:
            s.add(fr["f"])
    for a in action_specs:
        s.add(a["f"])
    return sorted(s)


def load_still(stills_dir: str, f: int, w: int, h: int) -> Image.Image:
    p = os.path.join(stills_dir, f"f_{f:05d}.png")
    if not os.path.isfile(p):
        im = Image.new("RGB", (w, h), (35, 30, 42))
        d = ImageDraw.Draw(im)
        d.text((16, h // 2 - 12), f"MISSING f_{f:05d}.png", fill=(255, 110, 110), font=load_font(18, True))
        return im
    im = Image.open(p).convert("RGB")
    if im.size != (w, h):
        im = im.resize((w, h), Image.Resampling.LANCZOS)
    return im


def render_board_pages(line_specs, stills_dir: str, out_dir: str):
    os.makedirs(out_dir, exist_ok=True)
    f_h1 = load_font(26, True)
    f_sub = load_font(16, False)
    f_line = load_font(18, True)
    f_body = load_font(15, False)
    f_tag = load_font(14, True)

    panel_w, panel_h = 252, 448  # exact 9:16
    tag_h = 28
    left_w = 420
    pad = 16
    row_h = panel_h + tag_h + 18
    header_h = 68
    per_page = 5
    page_w = pad + left_w + pad + 3 * (panel_w + pad)

    pages_written = []
    for p_idx in range(0, len(line_specs), per_page):
        chunk = line_specs[p_idx : p_idx + per_page]
        page_num = p_idx // per_page + 1
        total_pages = (len(line_specs) + per_page - 1) // per_page
        page_h = header_h + len(chunk) * (row_h + 10) + pad
        canvas = Image.new("RGB", (page_w, page_h), (244, 240, 232))
        draw = ImageDraw.Draw(canvas)

        # Header bar
        draw.rectangle([0, 0, page_w, header_h - 6], fill=(34, 48, 76))
        title = f"THE ONE GATE — WHOLE FILM ROUGH BOARD (Page {page_num}/{total_pages} · Lines {chunk[0]['line']}–{chunk[-1]['line']})"
        draw.text((pad, 12), title, fill=(252, 248, 240), font=f_h1)
        draw.text(
            (pad, 42),
            "NO CAPTIONS (SI-A2) · Verbatim lines & exact round(s*30) frames from voice/words.json · 2-3 key frames per line",
            fill=(206, 220, 244),
            font=f_sub,
        )

        y = header_h
        for row in chunk:
            # Row card background
            draw.rounded_rectangle([pad // 2, y, page_w - pad // 2, y + row_h], radius=8, fill=(255, 253, 249), outline=(206, 198, 186), width=2)

            # Left LINE CHECK panel
            lx = pad + 6
            ly = y + 12
            badge_col = {"day": (62, 122, 196), "golden": (208, 126, 44), "night": (38, 66, 122)}.get(row["light"], (70, 70, 80))
            draw.rounded_rectangle([lx, ly, lx + 116, ly + 26], radius=4, fill=(34, 48, 76))
            draw.text((lx + 8, ly + 4), f"LINE {row['line']:02d}/30", fill=(255, 255, 255), font=f_tag)
            draw.rounded_rectangle([lx + 124, ly, lx + 220, ly + 26], radius=4, fill=badge_col)
            draw.text((lx + 132, ly + 4), row["light"].upper(), fill=(255, 255, 255), font=f_tag)
            draw.text((lx + 230, ly + 5), f"{row['t0']:.2f}–{row['t1']:.2f} s", fill=(90, 82, 74), font=f_tag)
            ly += 38

            # Verbatim line wrapped
            for ln in textwrap.wrap(f'"{row["text"]}"', width=36):
                draw.text((lx, ly), ln, fill=(32, 22, 26), font=f_line)
                ly += 24
            ly += 10

            # Line check details
            draw.line([lx, ly, lx + left_w - 28, ly], fill=(224, 218, 208), width=1)
            ly += 10
            checks = [
                f"Place: {row['place']}",
                f"Subject: {row['subject']}",
                f"Must show: {', '.join(row['show']) if row['show'] else '(hero subject)'}",
                "Key frames: " + ", ".join(f"f{fr['f']} ({fr['word']})" for fr in row["frames"]),
                "Line check: [ ] doer+thing clear  [ ] head/hand uncut  [ ] faces lens",
            ]
            for c_line in checks:
                for wl in textwrap.wrap(c_line, width=46):
                    draw.text((lx, ly), wl, fill=(68, 62, 58), font=f_body)
                    ly += 20
                ly += 4

            # Right 2-3 rendered key frames
            for k, fr in enumerate(row["frames"]):
                px = pad + left_w + pad + k * (panel_w + pad)
                py = y + 9
                draw.rectangle([px, py, px + panel_w, py + tag_h], fill=(42, 32, 38))
                draw.text((px + 8, py + 6), f"f{fr['f']:04d} · {fr['word']}", fill=(250, 245, 236), font=f_tag)
                img = load_still(stills_dir, fr["f"], panel_w, panel_h)
                canvas.paste(img, (px, py + tag_h))
                draw.rectangle([px, py, px + panel_w, py + tag_h + panel_h], outline=(42, 32, 38), width=2)

            y += row_h + 10

        out_p = os.path.join(out_dir, f"board_p{page_num:02d}.png")
        canvas.save(out_p)
        pages_written.append(out_p)
    return pages_written


def render_action_sheet(action_specs, stills_dir: str, out_dir: str):
    """SI-A5 Action Sheet: 6x3 grid of the 18 scripted verbs."""
    cols = 6
    rows = (len(action_specs) + cols - 1) // cols
    tw, th = 270, 480  # exact 9:16
    cap_h = 62
    pad = 14
    header_h = 64
    W = pad + cols * (tw + pad)
    H = header_h + rows * (th + cap_h + pad) + pad

    canvas = Image.new("RGB", (W, H), (24, 28, 38))
    draw = ImageDraw.Draw(canvas)
    f_h1 = load_font(24, True)
    f_sub = load_font(15, False)
    f_t = load_font(14, True)
    f_s = load_font(12, False)

    draw.rectangle([0, 0, W, header_h - 4], fill=(36, 48, 72))
    draw.text((pad, 10), "SI-A5 ACTION SHEET — 18 SCRIPTED VERBS (hand on thing? thing visible? doer faces lens?)", fill=(252, 248, 240), font=f_h1)
    draw.text((pad, 38), "Every frame from voice/words.json round(s*30) · NO CAPTIONS (SI-A2)", fill=(196, 214, 240), font=f_sub)

    for idx, a in enumerate(action_specs):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = header_h + r * (th + cap_h + pad)
        img = load_still(stills_dir, a["f"], tw, th)
        canvas.paste(img, (x, y))
        draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(36, 42, 56))
        draw.text((x + 6, y + th + 6), f"{idx + 1:02d}. {a['verb']}", fill=(255, 224, 138), font=f_t)
        draw.text((x + 6, y + th + 25), f"f{a['f']:04d} ({a['sec']:.2f}s) · \"{a['word']}\"", fill=(230, 238, 248), font=f_s)
        draw.text((x + 6, y + th + 42), a["check"][:36], fill=(182, 200, 222), font=f_s)
        draw.rectangle([x, y, x + tw, y + th + cap_h], outline=(90, 104, 132), width=2)

    out_p = os.path.join(out_dir, "action_sheet.png")
    canvas.save(out_p)
    return out_p


def render_every10(frames_dir: str, out_png: str, f_start: int, f_end: int, step: int):
    frames = list(range(f_start, f_end + 1, step))
    cols = 9
    rows = (len(frames) + cols - 1) // cols
    tw, th = 180, 320
    cap_h = 24
    pad = 8
    header_h = 48
    W = pad + cols * (tw + pad)
    H = header_h + rows * (th + cap_h + pad) + pad

    canvas = Image.new("RGB", (W, H), (22, 24, 32))
    draw = ImageDraw.Draw(canvas)
    f_h1 = load_font(20, True)
    f_t = load_font(13, True)
    draw.text((pad, 12), f"SI-A11 EVERY-{step}TH-FRAME AUDIT SHEET (f{f_start}–f{f_end}, {len(frames)} frames)", fill=(248, 244, 236), font=f_h1)

    for idx, f in enumerate(frames):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = header_h + r * (th + cap_h + pad)
        img = load_still(frames_dir, f, tw, th)
        canvas.paste(img, (x, y))
        draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(38, 42, 54))
        draw.text((x + 6, y + th + 4), f"f{f:04d} ({f / FPS:.2f}s)", fill=(240, 242, 248), font=f_t)
        draw.rectangle([x, y, x + tw, y + th + cap_h], outline=(76, 84, 102), width=1)

    os.makedirs(os.path.dirname(os.path.abspath(out_png)), exist_ok=True)
    canvas.save(out_png)
    print(f"wrote {out_png} ({len(frames)} frames)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--list", action="store_true", help="Print comma-separated unique frame numbers for render_gpu.mjs --frames")
    ap.add_argument("--build", nargs=2, metavar=("STILLS_DIR", "OUT_DIR"), help="Build board pages + SI-A5 action sheet")
    ap.add_argument("--every10", nargs=2, metavar=("FRAMES_DIR", "OUT_PNG"), help="Build SI-A11 every-Nth-frame sheet")
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--end", type=int, default=449)
    ap.add_argument("--step", type=int, default=10)
    args = ap.parse_args()

    if args.every10:
        render_every10(args.every10[0], args.every10[1], args.start, args.end, args.step)
        return

    words, film, end_f, cam_map = load_plan()
    line_specs = build_line_specs(words, film, end_f, cam_map)
    action_specs = build_action_specs(words, end_f, cam_map)
    frames = all_needed_frames(line_specs, action_specs)

    if args.list:
        print(",".join(str(f) for f in frames))
        return

    if args.build:
        stills_dir, out_dir = args.build
        pages = render_board_pages(line_specs, stills_dir, out_dir)
        act_p = render_action_sheet(action_specs, stills_dir, out_dir)
        manifest = {
            "total_lines": len(line_specs),
            "unique_frames": len(frames),
            "frames": frames,
            "board_pages": [os.path.basename(p) for p in pages],
            "action_sheet": os.path.basename(act_p),
            "lines": line_specs,
            "actions": action_specs,
        }
        mp = os.path.join(out_dir, "board_manifest.json")
        with open(mp, "w", encoding="utf-8") as fh:
            json.dump(manifest, fh, indent=2)
        print(f"BOARD BUILT: {len(pages)} pages + {os.path.basename(act_p)} ({len(line_specs)} lines, {len(frames)} unique frames) -> {out_dir}")
        return

    ap.print_help()
    sys.exit(2)


if __name__ == "__main__":
    main()
