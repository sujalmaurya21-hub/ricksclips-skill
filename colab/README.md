# Colab Runtime Setup (`colab/`)

**Binding rule:** The original skill files in `RicksClips_Skill_V1.1` are **never edited in the repo**. All Colab setup scripts and runtime fixes live in `colab/`. Any change needed to an original skill file for Linux/Colab runs is applied only to the Colab working copy at runtime and is **never committed**.

## Files
- `colab/setup_colab.sh`: prepares a fresh Colab Tesla T4 runtime (Node 20+, Vulkan tools, NVIDIA Vulkan ICD + EGL vendor files, vulkaninfo T4 check). Safe to run twice. No Blender.
- `colab/patch_runtime.py`: patches `templates/threejs_film/render_gpu.mjs` in the Colab working copy only (Linux: `--use-angle=vulkan`; other systems keep `--use-angle=d3d11`). Exact match or STOP; prints its diff; never committed.
- `colab/README.md`: this guide.

## Run order (fresh runtime or after a reset)
1. `nvidia-smi` (must show Tesla T4).
2. Mount Drive and check `/content/drive/MyDrive/RicksClips_Cloud`.
3. Clone or pull the repo into `/content/ricks_skill` (token from Colab Secrets only).
4. `bash colab/setup_colab.sh`
5. `python3 colab/patch_runtime.py`
6. `templates/threejs_film`: npm install, exact `playwright@1.49.1`, `npx playwright install --with-deps chromium`.
7. `pip install -q pillow numpy scipy faster-whisper`
8. Smoke tests: `film_plan.py check` (RESULT: 0 FAIL), `render_gpu.mjs --gpu-info` (Tesla T4), `check_views.mjs` (RESULT: PASS).
9. Save the redacted log to Drive.
