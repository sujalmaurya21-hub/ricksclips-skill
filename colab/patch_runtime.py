#!/usr/bin/env python3
"""colab/patch_runtime.py — runtime-only patch for the Colab working copy.

Patches templates/threejs_film/render_gpu.mjs so ANGLE uses Vulkan on Linux
and keeps Direct3D 11 on other platforms. Safe to run twice. Prints a unified
diff and verifies git status lists ONLY the patched file.

NEVER commit the resulting modification to templates/threejs_film/render_gpu.mjs.
"""
import difflib
import pathlib
import subprocess
import sys

OLD = "const GPU_ARGS = ['--use-angle=d3d11', '--use-gl=angle',"
NEW = (
    "const GPU_ARGS = [...(process.platform === 'linux' "
    "? ['--use-angle=vulkan', '--enable-features=Vulkan'] "
    ": ['--use-angle=d3d11']), '--use-gl=angle',"
)


def main() -> int:
    root = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent
    target = root / "templates" / "threejs_film" / "render_gpu.mjs"
    if not target.is_file():
        print(f"STOP: PATCH TARGET NOT FOUND ({target})")
        return 1

    before = target.read_text(encoding="utf-8")

    if NEW in before and OLD not in before:
        print(f"[patch_runtime] Already patched: {target}")
    elif before.count(OLD) != 1:
        print(f"STOP: PATCH TARGET NOT FOUND (expected 1 exact match in {target}, found {before.count(OLD)})")
        return 1
    else:
        after = before.replace(OLD, NEW, 1)
        target.write_text(after, encoding="utf-8", newline="\n")
        diff = difflib.unified_diff(
            before.splitlines(keepends=True),
            after.splitlines(keepends=True),
            fromfile="a/templates/threejs_film/render_gpu.mjs",
            tofile="b/templates/threejs_film/render_gpu.mjs",
        )
        print("".join(diff), end="")

    # Verify git status --short lists ONLY the patched file
    top = subprocess.run(
        ["git", "-C", str(root), "rev-parse", "--show-toplevel"],
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    if top.returncode != 0:
        print(f"STOP: NOT A GIT REPO ({root}): {top.stderr.strip()}")
        return 1

    git_root = pathlib.Path(top.stdout.strip()).resolve()
    rel_target = target.resolve().relative_to(git_root).as_posix()

    st = subprocess.run(
        ["git", "-C", str(root), "status", "--short"],
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        check=True,
    )
    lines = [ln for ln in st.stdout.splitlines() if ln.strip()]
    print("[patch_runtime] git status --short:")
    for ln in lines:
        print(f"  {ln}")

    expected_paths = {rel_target}
    actual_paths = {ln[3:].strip().replace("\\", "/") for ln in lines}
    if actual_paths != expected_paths:
        print(f"STOP: git status --short expected only {sorted(expected_paths)}, got {lines}")
        return 1

    print("REMINDER: templates/threejs_film/render_gpu.mjs is patched in the Colab working copy ONLY — NEVER commit this change.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
