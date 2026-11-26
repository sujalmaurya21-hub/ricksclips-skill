#!/usr/bin/env bash
# colab/setup_colab.sh — Colab Tesla T4 system setup for RicksClips_Skill_V1.1.
# Safe to run twice. Does NOT install Blender (three.js is the default).
set -e

echo "=== colab/setup_colab.sh: starting ==="

# 1. Node.js 20 or newer (install official Linux x64 tarball to /opt/node if missing or < 20)
NEED_NODE=1
if command -v node >/dev/null 2>&1; then
  NODE_CUR="$(node -v)"
  NODE_MAJOR="$(echo "$NODE_CUR" | sed -E 's/^v([0-9]+).*/\1/')"
  if [ "${NODE_MAJOR:-0}" -ge 20 ]; then
    echo "[node] Already installed: $NODE_CUR (>= 20), skipping."
    NEED_NODE=0
  else
    echo "[node] Found $NODE_CUR (< 20); upgrading to Node 20 LTS..."
  fi
else
  echo "[node] Not found; installing Node 20 LTS..."
fi

if [ "$NEED_NODE" -eq 1 ]; then
  NODE_TAR="$(curl -fsSL https://nodejs.org/dist/latest-v20.x/SHASUMS256.txt \
    | grep -oE 'node-v20\.[0-9]+\.[0-9]+-linux-x64\.tar\.xz' | head -n 1)"
  if [ -z "$NODE_TAR" ]; then
    NODE_TAR="node-v20.18.1-linux-x64.tar.xz"
  fi
  echo "[node] Downloading https://nodejs.org/dist/latest-v20.x/${NODE_TAR}"
  curl -fsSL "https://nodejs.org/dist/latest-v20.x/${NODE_TAR}" -o "/tmp/${NODE_TAR}"
  rm -rf /opt/node
  mkdir -p /opt/node
  tar -xJf "/tmp/${NODE_TAR}" --strip-components=1 -C /opt/node
  rm -f "/tmp/${NODE_TAR}"
  ln -sf /opt/node/bin/node /usr/local/bin/node
  ln -sf /opt/node/bin/npm /usr/local/bin/npm
  ln -sf /opt/node/bin/npx /usr/local/bin/npx
  hash -r
  echo "[node] Installed: $(node -v) at /opt/node (linked into /usr/local/bin)"
fi

# 2. Vulkan tools and DejaVu fonts
echo "[apt] Installing libvulkan1 vulkan-tools fonts-dejavu-core..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq libvulkan1 vulkan-tools fonts-dejavu-core
echo "[apt] Packages installed."

# 3. Verify NVIDIA driver libraries exist before registering Vulkan ICD + EGL vendor
GLX_SO="/usr/lib64-nvidia/libGLX_nvidia.so.0"
EGL_SO="/usr/lib64-nvidia/libEGL_nvidia.so.0"
if [ ! -f "$GLX_SO" ] || [ ! -f "$EGL_SO" ]; then
  echo "STOP: NVIDIA LIBS NOT FOUND (expected $GLX_SO and $EGL_SO)"
  exit 1
fi
echo "[nvidia] Verified $GLX_SO and $EGL_SO"

# 4. Register NVIDIA Vulkan ICD and GLVND EGL vendor JSON + ldconfig
mkdir -p /usr/share/vulkan/icd.d /usr/share/glvnd/egl_vendor.d /etc/ld.so.conf.d

cat > /usr/share/vulkan/icd.d/nvidia_icd.json <<'EOF'
{
  "file_format_version": "1.0.0",
  "ICD": {
    "library_path": "/usr/lib64-nvidia/libGLX_nvidia.so.0",
    "api_version": "1.3.0"
  }
}
EOF
echo "[nvidia] Wrote /usr/share/vulkan/icd.d/nvidia_icd.json"

cat > /usr/share/glvnd/egl_vendor.d/10_nvidia.json <<'EOF'
{
  "file_format_version": "1.0.0",
  "ICD": {
    "library_path": "/usr/lib64-nvidia/libEGL_nvidia.so.0"
  }
}
EOF
echo "[nvidia] Wrote /usr/share/glvnd/egl_vendor.d/10_nvidia.json"

echo "/usr/lib64-nvidia" > /etc/ld.so.conf.d/nvidia.conf
ldconfig
echo "[nvidia] Updated /etc/ld.so.conf.d/nvidia.conf and ran ldconfig"

# 5. Verify Vulkan sees the Tesla T4
echo "[vulkan] Checking deviceName via vulkaninfo --summary:"
VK_DEV="$(vulkaninfo --summary 2>/dev/null | grep -i deviceName || true)"
echo "$VK_DEV"
if ! echo "$VK_DEV" | grep -qi "Tesla T4"; then
  echo "STOP: VULKAN DID NOT REPORT TESLA T4"
  exit 1
fi

echo "=== colab/setup_colab.sh: done (no Blender installed) ==="

# --- OPTIONAL BLENDER 5.2.2 INSTALL (COMMENTED OUT — three.js is default; uncomment ONLY when requested) ---
# BLENDER_VER="5.2.2"
# BLENDER_URL="https://download.blender.org/release/Blender5.2/blender-${BLENDER_VER}-linux-x64.tar.xz"
# apt-get install -y -qq libegl1 libegl-mesa0 libgl1 libopengl0
# curl -fsSL "$BLENDER_URL" -o "/tmp/blender-${BLENDER_VER}.tar.xz"
# rm -rf /opt/blender
# mkdir -p /opt/blender
# tar -xJf "/tmp/blender-${BLENDER_VER}.tar.xz" --strip-components=1 -C /opt/blender
# rm -f "/tmp/blender-${BLENDER_VER}.tar.xz"
# ln -sf /opt/blender/blender /usr/local/bin/blender
# blender --version | head -n 2
# -----------------------------------------------------------------------------------------------------------
