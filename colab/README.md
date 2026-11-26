# Colab Runtime Setup (`colab/`)

**Binding rule:** The original skill files in `RicksClips_Skill_V1.1` are **never edited in the repo**. All Colab setup scripts and runtime fixes live in `colab/`. Any change needed to an original skill file for Linux/Colab runs is applied only to the Colab working copy at runtime and is **never committed**.

## Files

- `colab/setup_colab.sh`
  Prepares a fresh Google Colab Tesla T4 runtime (idempotent; safe to run twice):
  - Ensures Node.js 20 or newer (installs the official Node 20 Linux x64 tarball into `/opt/node` and links `node`, `npm`, `npx` into `/usr/local/bin` if missing or older than 20).
  - Installs `libvulkan1`, `vulkan-tools`, and `fonts-dejavu-core` via `apt-get`.
  - Verifies `/usr/lib64-nvidia/libGLX_nvidia.so.0` and `/usr/lib64-nvidia/libEGL_nvidia.so.0` exist (stops with exit 1 if missing).
  - Writes `/usr/share/vulkan/icd.d/nvidia_icd.json`, `/usr/share/glvnd/egl_vendor.d/10_nvidia.json`, and `/etc/ld.so.conf.d/nvidia.conf`, then runs `ldconfig`.
  - Prints `vulkaninfo --summary | grep -i deviceName` and verifies the Tesla T4 is visible.
  - Does **not** install Blender (three.js is the default; Blender 5.2.2 is kept as a commented-out optional block only).

- `colab/patch_runtime.py`
  Applies the Colab Linux runtime patch to `templates/threejs_film/render_gpu.mjs` in the working copy only (idempotent; safe to run twice):
  - Replaces the Windows-only `--use-angle=d3d11` launch arg with a platform check: Linux gets `--use-angle=vulkan` and `--enable-features=Vulkan`; other OSes keep `--use-angle=d3d11`.
  - Matches the exact original text and exits 1 with `STOP: PATCH TARGET NOT FOUND` if it does not match (never patches blind).
  - Prints a unified diff and checks `git status --short` so only the patched `render_gpu.mjs` is listed.
  - Prints a reminder that the patch must never be committed.

- `colab/README.md`
  This guide.

## Run order (fresh Colab T4 runtime or after a runtime reset)

1. Confirm GPU with `nvidia-smi` (must show `Tesla T4`; if not, stop).
2. Mount Google Drive (`/content/drive`) and verify `/content/drive/MyDrive/RicksClips_Cloud` exists.
3. Clone (or pull) the repo into `/content/ricks_skill` using `GITHUB_TOKEN` from Colab Secrets, then strip any token from `origin`.
4. Run `bash colab/setup_colab.sh`.
5. Run `python3 colab/patch_runtime.py` (never commit its working-copy change).
6. In `templates/threejs_film`: run `npm ci` (if `package-lock.json` exists) or `npm install`, pin exact `playwright@1.49.1` with `--no-save`, then `npx playwright install --with-deps chromium`.
7. Install Python packages: `pip install -q pillow numpy scipy faster-whisper`.
8. Run the three smoke tests from `/content/ricks_skill`:
   - `python3 tools/film_plan.py check templates/film_example/film.json` (`RESULT: 0 FAIL`)
   - `node templates/threejs_film/render_gpu.mjs templates/film_example/film.json --gpu-info` (`WebGL renderer:` must name `Tesla T4`; exit 2 = CPU renderer = STOP)
   - `node tools/check_views.mjs` (`RESULT: PASS`)
9. Log commit (`git log -1 --format="%H %cd"`), working tree (`git status --short`), and save the redacted log to `/content/drive/MyDrive/RicksClips_Cloud/logs/install_<date>.log`.
