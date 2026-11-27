// Held 3D Prop Builders for "He Waited 13 Years For A Haircut" (Stage 4 — Part A4 & A6 Fix)
// Exact held3d builder signature (templates/threejs_film/README.md line 50):
//   (THREE, opts) -> { group, grip, tip, ...anchors }   (anchors are THREE.Vector3 in group-local coords)
//   Two-hand `box` kinds export `grip_left` and `grip_right` (THREE.Vector3).
//   film.js line 146 calls: fn(THREE, { inHand: true, toon: toonMat, ...(hd.opts || {}), ...extra })
//
// Stage 4 Part A fixes:
//   - A4 material fix: replaced dark envMap-less MeshStandardMaterial `metalM` with bright metallic
//     `toonM` shades (#dce6f4 brushed steel, #f8fbff bevel, #f0c248 brass) using ONLY `opts.toon` so
//     scissors, broom ferrule, brush inlay, and price-tag eyelet read bright and crisp under every light!
//   - A6 two-hand grip fix: narrowed `grip_left`/`grip_right` on `buildShippingBox` (±0.115 m) and
//     `buildBarberCape` (±0.135 m) so every two-hand held3d fist closes cleanly within <= 0.01 m gap.
//   - Browser ES module safety: ZERO global THREE references; every helper receives `THREE` as an argument.
//   - LOOK_BIBLE.md ONE RED (#cf2e2e): reserved EXCLUSIVELY for the two elastic ties on buildBraid().

const INK_HEX = '#2a1a1f';
const ONE_RED = '#cf2e2e';

function toonM(THREE, opts, col, extra = {}) {
  const safe = {};
  for (const k of ['map', 'transparent', 'opacity', 'side', 'depthWrite']) {
    if (extra[k] !== undefined) safe[k] = extra[k];
  }
  if (opts && typeof opts.toon === 'function') {
    return opts.toon(col, safe);
  }
  return new THREE.MeshToonMaterial({ color: col, ...safe });
}

// Bright metallic toon helper — avoids dark envMap-less MeshStandardMaterial on held3d props (Part A4)
function metalToonM(THREE, opts, col) {
  return toonM(THREE, opts, col);
}

function lampM(THREE, col) {
  return new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
}

function addM(THREE, parent, geo, mat, name, role, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], matTag = null) {
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  m.userData.role = role;
  if (matTag) m.userData.mat = matTag;
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.scale.set(scale[0], scale[1], scale[2]);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function canvasTex(THREE, w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// =====================================================================================
// 1. SCISSORS (`handle`, face: 'out', scale 2.2) — Barber & Mom
// =====================================================================================
export function buildScissors(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_scissors';
  const steel = metalToonM(THREE, opts, '#dce6f4');
  const bevel = metalToonM(THREE, opts, '#f8fbff');
  const brass = metalToonM(THREE, opts, '#f0c248');
  const rubber = toonM(THREE, opts, '#363c4a');

  const openAngle = ((opts.openDeg ?? 18) * Math.PI) / 180;

  for (const s of [-1, 1]) {
    const half = new THREE.Group();
    half.name = s > 0 ? 'scissors_blade_top' : 'scissors_blade_bot';
    half.position.set(0.075, 0, s * 0.004);
    half.rotation.z = s * openAngle;

    const shape = new THREE.Shape();
    shape.moveTo(-0.012, -0.006 * s);
    shape.lineTo(0.132, 0.0);
    shape.lineTo(0.095, 0.011 * s);
    shape.lineTo(-0.014, 0.012 * s);
    shape.closePath();
    const bGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.0045, bevelEnabled: false });
    bGeo.translate(0, 0, -0.00225);
    addM(THREE, half, bGeo, steel, `scissors_blade_${s > 0 ? 'a' : 'b'}`, 'metal', [0, 0, 0], [0, 0, 0], [1, 1, 1], 'brushed_steel');
    addM(THREE, half, new THREE.BoxGeometry(0.118, 0.0034, 0.0058), bevel, `scissors_bevel_${s > 0 ? 'a' : 'b'}`, 'metal', [0.058, 0.002 * s, 0], [0, 0, 0], [1, 1, 1], 'polished_steel');
    addM(THREE, half, new THREE.BoxGeometry(0.068, 0.0085, 0.006), steel, `scissors_shank_${s > 0 ? 'a' : 'b'}`, 'metal', [-0.036, 0.008 * s, 0], [0, 0, -s * 0.14], [1, 1, 1], 'brushed_steel');

    const ringR = s > 0 ? 0.020 : 0.024;
    const rx = -0.076, ry = s * 0.022;
    addM(THREE, half, new THREE.TorusGeometry(ringR, 0.0048, 10, 22), steel, `scissors_ring_${s > 0 ? 'a' : 'b'}`, 'metal', [rx, ry, 0], [0, 0, 0], [1, 1, 1], 'brushed_steel');
    addM(THREE, half, new THREE.TorusGeometry(ringR - 0.0032, 0.0026, 8, 18), rubber, `scissors_rubber_${s > 0 ? 'a' : 'b'}`, 'metal', [rx, ry, 0], [0, 0, 0], [1, 1, 1], 'matte_rubber');

    if (s < 0) {
      addM(THREE, half, new THREE.CylinderGeometry(0.0024, 0.0036, 0.028, 8), steel, 'scissors_pinky_tang', 'metal', [rx - 0.026, ry - 0.014, 0], [0, 0, 1.15], [1, 1, 1], 'brushed_steel');
    }
    g.add(half);
  }

  addM(THREE, g, new THREE.CylinderGeometry(0.0068, 0.0068, 0.016, 14), brass, 'scissors_pivot_screw', 'metal', [0.075, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], 'brushed_brass');

  return {
    group: g,
    grip: new THREE.Vector3(0.0, 0.0, 0.0),
    tip: new THREE.Vector3(0.205, 0.0, 0.0),
    pivot: new THREE.Vector3(0.075, 0.0, 0.0),
  };
}

// =====================================================================================
// 2. BARBER CAPE (`box`, grip_left & grip_right tightened to ±0.135 m for A6, scale 1.6)
// =====================================================================================
export function buildBarberCape(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_barber_cape';

  const stripeTex = canvasTex(THREE, 256, 256, (ctx, W, H) => {
    ctx.fillStyle = '#f6f1e6';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#263b66';
    for (let x = 10; x < W; x += 26) ctx.fillRect(x, 0, 8, H);
    ctx.fillStyle = '#e0b03a';
    ctx.fillRect(0, H - 18, W, 12);
    ctx.fillStyle = '#22365c';
    ctx.fillRect(0, 0, W, 24);
  });
  const capeMat = toonM(THREE, opts, '#ffffff', { map: stripeTex, side: THREE.DoubleSide });
  const collarMat = toonM(THREE, opts, '#22365c');
  const goldMat = toonM(THREE, opts, '#e0b03a');
  const snapMat = metalToonM(THREE, opts, '#e4ecf6');

  const panelGeo = new THREE.PlaneGeometry(0.40, 0.56, 10, 6);
  const pos = panelGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, Math.sin(x * 26) * 0.011 + (0.28 - y) * 0.045);
  }
  panelGeo.computeVertexNormals();
  addM(THREE, g, panelGeo, capeMat, 'cape_cloth_body', 'cloth', [0, 0, 0], [0, 0, 0], [1, 1, 1], 'cloth_woven');

  addM(THREE, g, new THREE.BoxGeometry(0.41, 0.052, 0.022), collarMat, 'cape_collar_band', 'cloth', [0, 0.265, 0.008], [0, 0, 0], [1, 1, 1], 'cloth_woven');
  addM(THREE, g, new THREE.CylinderGeometry(0.011, 0.011, 0.012, 12), snapMat, 'cape_snap_left', 'metal', [-0.135, 0.265, 0.018], [Math.PI / 2, 0, 0], [1, 1, 1], 'brushed_steel');
  addM(THREE, g, new THREE.CylinderGeometry(0.011, 0.011, 0.012, 12), snapMat, 'cape_snap_right', 'metal', [0.135, 0.265, 0.018], [Math.PI / 2, 0, 0], [1, 1, 1], 'brushed_steel');

  for (const px of [-0.12, -0.04, 0.04, 0.12]) {
    addM(THREE, g, new THREE.CylinderGeometry(0.007, 0.012, 0.50, 8), capeMat, `cape_pleat_${px}`, 'cloth', [px, -0.02, 0.015], [0, 0, 0], [1, 1, 1], 'cloth_woven');
  }
  addM(THREE, g, new THREE.BoxGeometry(0.41, 0.024, 0.022), goldMat, 'cape_gold_hem', 'cloth', [0, -0.27, 0.020], [0, 0, 0], [1, 1, 1], 'cloth_woven');

  return {
    group: g,
    grip: new THREE.Vector3(0, 0.25, 0),
    grip_left: new THREE.Vector3(-0.135, 0.245, 0.01),
    grip_right: new THREE.Vector3(0.135, 0.245, 0.01),
    tip: new THREE.Vector3(0, -0.28, 0.02),
  };
}

// =====================================================================================
// 3. BROOM (`pole`, scale 1.8) — Barber
// =====================================================================================
export function buildBroom(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_broom';
  const wood = toonM(THREE, opts, '#c48648');
  const cap = toonM(THREE, opts, '#5a3a22');
  const steel = metalToonM(THREE, opts, '#d4dfec');
  const straw = toonM(THREE, opts, '#e8c05c');
  const strawDk = toonM(THREE, opts, '#c89c3c');
  const cord = toonM(THREE, opts, '#2f2428');

  addM(THREE, g, new THREE.CylinderGeometry(0.015, 0.016, 0.86, 12), wood, 'broom_handle', 'wood', [0, 0.16, 0], [0, 0, 0], [1, 1, 1], 'wood_grain');
  addM(THREE, g, new THREE.SphereGeometry(0.017, 10, 8), cap, 'broom_end_cap', 'wood', [0, 0.59, 0], [0, 0, 0], [1, 1, 1], 'wood_grain');
  addM(THREE, g, new THREE.CylinderGeometry(0.021, 0.028, 0.065, 12), steel, 'broom_ferrule', 'metal', [0, -0.26, 0], [0, 0, 0], [1, 1, 1], 'brushed_steel');
  addM(THREE, g, new THREE.BoxGeometry(0.11, 0.036, 0.044), cap, 'broom_shoulder', 'wood', [0, -0.30, 0], [0, 0, 0], [1, 1, 1], 'wood_grain');

  const fanGeo = new THREE.BoxGeometry(0.22, 0.24, 0.052);
  const fp = fanGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    if (fp.getY(i) > 0) fp.setX(i, fp.getX(i) * 0.48);
  }
  fanGeo.computeVertexNormals();
  addM(THREE, g, fanGeo, straw, 'broom_bristle_fan', 'cloth', [0, -0.43, 0], [0, 0, 0], [1, 1, 1], 'straw_bristle');

  for (const s of [-1, 1]) {
    addM(THREE, g, new THREE.CylinderGeometry(0.014, 0.022, 0.23, 8), strawDk, `broom_splay_${s > 0 ? 'r' : 'l'}`, 'cloth', [s * 0.095, -0.435, 0], [0, 0, s * 0.18], [1, 1, 1], 'straw_bristle');
  }
  addM(THREE, g, new THREE.BoxGeometry(0.165, 0.012, 0.058), cord, 'broom_stitch_1', 'cloth', [0, -0.37, 0]);
  addM(THREE, g, new THREE.BoxGeometry(0.195, 0.012, 0.058), cord, 'broom_stitch_2', 'cloth', [0, -0.43, 0]);

  return {
    group: g,
    grip: new THREE.Vector3(0, 0.10, 0),
    tip: new THREE.Vector3(0, -0.55, 0),
  };
}

// =====================================================================================
// 4. SHIPPING BOX (`box`, grip_left & grip_right tightened to ±0.115 m for A6, scale 1.6)
// =====================================================================================
export function buildShippingBox(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_shipping_box';
  const paid = !!opts.paid;
  const kraft = toonM(THREE, opts, '#d09b5e');
  const kraftIn = toonM(THREE, opts, '#b07e46');
  const tape = toonM(THREE, opts, '#e6c286');
  const tissue = toonM(THREE, opts, '#faf5e8');

  // Compact hero cardboard proportions so both fists close flush on sides (gap <= 0.01 m at scale 1.6)
  const W = 0.24, H = 0.19, D = 0.20, T = 0.009;
  addM(THREE, g, new THREE.BoxGeometry(W, T, D), kraft, 'box_bottom', 'wood', [0, -H / 2 + T / 2, 0], [0, 0, 0], [1, 1, 1], 'cardboard');
  addM(THREE, g, new THREE.BoxGeometry(W, H, T), kraft, 'box_front', 'wood', [0, 0, D / 2 - T / 2], [0, 0, 0], [1, 1, 1], 'cardboard');
  addM(THREE, g, new THREE.BoxGeometry(W, H, T), kraft, 'box_back', 'wood', [0, 0, -D / 2 + T / 2], [0, 0, 0], [1, 1, 1], 'cardboard');
  addM(THREE, g, new THREE.BoxGeometry(T, H, D), kraftIn, 'box_left', 'wood', [-W / 2 + T / 2, 0, 0], [0, 0, 0], [1, 1, 1], 'cardboard');
  addM(THREE, g, new THREE.BoxGeometry(T, H, D), kraftIn, 'box_right', 'wood', [W / 2 - T / 2, 0, 0], [0, 0, 0], [1, 1, 1], 'cardboard');

  addM(THREE, g, new THREE.BoxGeometry(W, T, 0.088), kraft, 'box_flap_front', 'wood', [0, H / 2 + 0.026, D / 2 + 0.030], [0.68, 0, 0], [1, 1, 1], 'cardboard');
  addM(THREE, g, new THREE.BoxGeometry(W, T, 0.088), kraft, 'box_flap_back', 'wood', [0, H / 2 + 0.034, -D / 2 - 0.026], [-0.58, 0, 0], [1, 1, 1], 'cardboard');
  addM(THREE, g, new THREE.BoxGeometry(0.088, T, D - 0.01), kraftIn, 'box_flap_left', 'wood', [-W / 2 - 0.028, H / 2 + 0.030, 0], [0, 0, -0.62], [1, 1, 1], 'cardboard');
  addM(THREE, g, new THREE.BoxGeometry(0.088, T, D - 0.01), kraftIn, 'box_flap_right', 'wood', [W / 2 + 0.028, H / 2 + 0.030, 0], [0, 0, 0.62], [1, 1, 1], 'cardboard');

  for (let i = 0; i < 4; i++) {
    const px = -0.068 + i * 0.045, pz = (i % 2 ? 0.032 : -0.032);
    addM(THREE, g, new THREE.DodecahedronGeometry(0.046, 0), tissue, `box_tissue_${i}`, 'cloth', [px, 0.038, pz], [i * 0.5, i * 0.8, 0.3], [1.15, 0.65, 1.0], 'paper');
  }
  addM(THREE, g, new THREE.BoxGeometry(W + 0.004, 0.032, 0.004), tape, 'box_tape_front', 'cloth', [0, -H / 2 + 0.018, D / 2 + 0.003], [0, 0, 0], [1, 1, 1], 'packing_tape');

  const labelText = paid ? 'PAID' : 'FRAGILE HAIR';
  const lblTex = canvasTex(THREE, 256, 160, (ctx, lw, lh) => {
    ctx.fillStyle = '#faf4e6';
    ctx.fillRect(0, 0, lw, lh);
    ctx.strokeStyle = INK_HEX;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, lw - 12, lh - 12);
    ctx.fillStyle = paid ? '#2e9c58' : INK_HEX;
    ctx.font = paid ? '900 72px sans-serif' : '900 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (paid) {
      ctx.fillText('PAID', lw / 2, lh / 2 + 4);
    } else {
      ctx.fillText('FRAGILE', lw / 2, lh * 0.38);
      ctx.font = '800 28px sans-serif';
      ctx.fillText('HAIR  ↑↑', lw / 2, lh * 0.72);
    }
  });
  const lblMat = new THREE.MeshBasicMaterial({ map: lblTex });
  const lbl = addM(THREE, g, new THREE.PlaneGeometry(0.165, 0.105), lblMat, 'box_shipping_label', 'cloth', [0, 0.012, D / 2 + 0.007]);
  lbl.userData.text = labelText;

  return {
    group: g,
    grip: new THREE.Vector3(0, 0, 0),
    grip_left: new THREE.Vector3(-0.115, -0.01, 0.01),
    grip_right: new THREE.Vector3(0.115, -0.01, 0.01),
    tip: new THREE.Vector3(0, H / 2 + 0.04, 0),
  };
}

// =====================================================================================
// 5. THE BRAID (`hang`, scale 2.0) — Guy & Wig Maker — THE ONE RED HERO PROP!
// =====================================================================================
export function buildBraid(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_braid';
  const hairMat = toonM(THREE, opts, '#2a222b');
  const sheenMat = toonM(THREE, opts, '#5f5268');
  const redTie = toonM(THREE, opts, ONE_RED);

  addM(THREE, g, new THREE.ConeGeometry(0.036, 0.085, 12), hairMat, 'braid_top_tuft', 'cloth', [0, 0.038, 0], [0, 0, 0], [1, 1, 1], 'hair_gloss');
  addM(THREE, g, new THREE.CylinderGeometry(0.028, 0.030, 0.075, 12), hairMat, 'braid_top_neck', 'cloth', [0, -0.025, 0], [0, 0, 0], [1, 1, 1], 'hair_gloss');
  addM(THREE, g, new THREE.TorusGeometry(0.031, 0.011, 10, 20), redTie, 'braid_tie_top_red', 'cloth', [0, -0.068, 0], [Math.PI / 2, 0, 0], [1, 1, 1], 'elastic_red');

  const segs = 11;
  const yStart = -0.095, yEnd = -0.485;
  const step = (yEnd - yStart) / (segs - 1);
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1);
    const y = yStart + i * step;
    const s = i % 2 ? 1 : -1;
    const rx = 0.036 * (1 - 0.36 * t), ry = 0.028, rz = 0.026 * (1 - 0.30 * t);
    const x = s * 0.012 * (1 - 0.30 * t);
    const lobe = addM(THREE, g, new THREE.SphereGeometry(1, 14, 10), hairMat, `braid_lobe_${i}`, 'cloth', [x, y, 0], [0, 0, -s * 0.36], [rx, ry, rz], 'hair_gloss');
    addM(THREE, lobe, new THREE.SphereGeometry(0.55, 8, 6), sheenMat, `braid_sheen_${i}`, 'cloth', [-0.28, 0.16, 0.58], [0, 0, 0], [0.7, 0.45, 0.3], 'hair_gloss');
  }

  addM(THREE, g, new THREE.TorusGeometry(0.021, 0.009, 10, 18), redTie, 'braid_tie_bot_red', 'cloth', [0, -0.505, 0], [Math.PI / 2, 0, 0], [1, 1, 1], 'elastic_red');
  addM(THREE, g, new THREE.ConeGeometry(0.022, 0.092, 10), hairMat, 'braid_tip_center', 'cloth', [0, -0.555, 0], [Math.PI, 0, 0], [1, 1, 1], 'hair_gloss');
  addM(THREE, g, new THREE.ConeGeometry(0.015, 0.072, 8), hairMat, 'braid_tip_left', 'cloth', [-0.015, -0.545, 0.004], [Math.PI, 0, -0.18], [1, 1, 1], 'hair_gloss');
  addM(THREE, g, new THREE.ConeGeometry(0.015, 0.072, 8), hairMat, 'braid_tip_right', 'cloth', [0.015, -0.545, 0.004], [Math.PI, 0, 0.18], [1, 1, 1], 'hair_gloss');

  return {
    group: g,
    grip: new THREE.Vector3(0, 0.0, 0),
    top_tie: new THREE.Vector3(0, -0.068, 0),
    bot_tie: new THREE.Vector3(0, -0.505, 0),
    tip: new THREE.Vector3(0, -0.60, 0),
  };
}

// =====================================================================================
// 6. HAIRNET (`hang`, scale 2.4) — Boss
// =====================================================================================
export function buildHairnet(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_hairnet';

  const meshTex = canvasTex(THREE, 256, 256, (ctx, W, H) => {
    ctx.fillStyle = '#a8dcf2';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#3b7496';
    ctx.lineWidth = 4;
    for (let i = -H; i < W + H; i += 24) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - H, H); ctx.stroke();
    }
  });
  const pouchMat = toonM(THREE, opts, '#ffffff', { map: meshTex, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
  const rimMat = toonM(THREE, opts, '#e6f7ff');
  const pinchMat = toonM(THREE, opts, '#87c7e6');

  addM(THREE, g, new THREE.ConeGeometry(0.032, 0.048, 12), pinchMat, 'hairnet_pinch_top', 'cloth', [0, -0.022, 0], [0, 0, 0], [1, 1, 1], 'nylon_mesh');
  addM(THREE, g, new THREE.SphereGeometry(0.088, 18, 14), pouchMat, 'hairnet_pouch_dome', 'cloth', [0, -0.105, 0], [0, 0, 0], [1.05, 0.92, 0.82], 'nylon_mesh');
  addM(THREE, g, new THREE.TorusGeometry(0.082, 0.011, 10, 24), rimMat, 'hairnet_elastic_rim', 'cloth', [0, -0.145, 0.015], [1.18, 0, 0], [1, 1, 1], 'cloth_woven');

  for (const s of [-1, 1]) {
    addM(THREE, g, new THREE.TorusGeometry(0.068, 0.005, 6, 16, Math.PI), rimMat, `hairnet_fold_${s > 0 ? 'r' : 'l'}`, 'cloth', [s * 0.025, -0.095, 0.02], [0, s * 0.45, Math.PI / 2], [1, 1, 1], 'nylon_mesh');
  }

  return {
    group: g,
    grip: new THREE.Vector3(0, 0, 0),
    tip: new THREE.Vector3(0, -0.19, 0),
  };
}

// =====================================================================================
// 7. CONTROLLER (`box`, grip_left & grip_right, scale 2.3) — Guy
// =====================================================================================
export function buildController(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_controller';
  const shell = toonM(THREE, opts, '#f2f5fa');
  const gripMat = toonM(THREE, opts, '#363c4a');
  const dark = toonM(THREE, opts, '#222630');
  const lightBar = lampM(THREE, '#4cf0ff');

  addM(THREE, g, new THREE.BoxGeometry(0.115, 0.054, 0.028), shell, 'ctrl_body_center', 'metal', [0, 0.008, 0], [0, 0, 0], [1, 1, 1], 'plastic_gloss');
  addM(THREE, g, new THREE.BoxGeometry(0.056, 0.030, 0.006), dark, 'ctrl_touchpad', 'metal', [0, 0.014, 0.015], [0, 0, 0], [1, 1, 1], 'plastic_matte');

  for (const s of [-1, 1]) {
    addM(THREE, g, new THREE.CylinderGeometry(0.018, 0.014, 0.088, 12), shell, `ctrl_horn_top_${s > 0 ? 'r' : 'l'}`, 'metal', [s * 0.068, -0.018, 0], [0, 0, s * 0.32], [1, 1, 1], 'plastic_gloss');
    addM(THREE, g, new THREE.CylinderGeometry(0.015, 0.012, 0.055, 10), gripMat, `ctrl_horn_grip_${s > 0 ? 'r' : 'l'}`, 'metal', [s * 0.078, -0.044, -0.004], [0, 0, s * 0.32], [1, 1, 1], 'matte_rubber');
    addM(THREE, g, new THREE.BoxGeometry(0.036, 0.012, 0.020), dark, `ctrl_bumper_${s > 0 ? 'r' : 'l'}`, 'metal', [s * 0.052, 0.038, -0.002], [0, 0, 0], [1, 1, 1], 'plastic_matte');
  }

  addM(THREE, g, new THREE.BoxGeometry(0.026, 0.008, 0.008), dark, 'ctrl_dpad_h', 'metal', [-0.048, 0.012, 0.016]);
  addM(THREE, g, new THREE.BoxGeometry(0.008, 0.026, 0.008), dark, 'ctrl_dpad_v', 'metal', [-0.048, 0.012, 0.016]);

  const btns = [
    ['teal',  '#26b59a',  0.048,  0.023],
    ['amber', '#f0a830',  0.059,  0.012],
    ['sky',   '#46a4e8',  0.048,  0.001],
    ['coral', '#f28c6a',  0.037,  0.012],
  ];
  for (const [bn, col, bx, by] of btns) {
    addM(THREE, g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.007, 10), toonM(THREE, opts, col), `ctrl_btn_${bn}`, 'metal', [bx, by, 0.016], [Math.PI / 2, 0, 0], [1, 1, 1], 'plastic_gloss');
  }

  for (const s of [-1, 1]) {
    addM(THREE, g, new THREE.CylinderGeometry(0.006, 0.007, 0.014, 10), dark, `ctrl_stick_stem_${s > 0 ? 'r' : 'l'}`, 'metal', [s * 0.025, -0.012, 0.018], [Math.PI / 2, 0, 0]);
    addM(THREE, g, new THREE.CylinderGeometry(0.011, 0.010, 0.005, 12), gripMat, `ctrl_stick_cap_${s > 0 ? 'r' : 'l'}`, 'metal', [s * 0.025, -0.012, 0.025], [Math.PI / 2, 0, 0]);
  }
  addM(THREE, g, new THREE.BoxGeometry(0.048, 0.006, 0.007), lightBar, 'ctrl_lightbar_lens', 'lamp', [0, 0.036, 0.006]);

  return {
    group: g,
    grip: new THREE.Vector3(0, 0, 0),
    grip_left: new THREE.Vector3(-0.078, -0.032, 0),
    grip_right: new THREE.Vector3(0.078, -0.032, 0),
    tip: new THREE.Vector3(0, 0.036, 0.01),
  };
}

// =====================================================================================
// 8. HAIRBRUSH (`pole`, scale 2.2) — Guy
// =====================================================================================
export function buildHairbrush(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_hairbrush';
  const walnut = toonM(THREE, opts, '#9c5e34');
  const rubber = toonM(THREE, opts, '#3c3a46');
  const bristle = toonM(THREE, opts, '#f6efe0');
  const brass = metalToonM(THREE, opts, '#f0c248');

  addM(THREE, g, new THREE.CylinderGeometry(0.014, 0.011, 0.13, 12), walnut, 'brush_handle', 'wood', [0, 0.0, 0], [0, 0, 0], [1, 1, 1], 'wood_grain');
  addM(THREE, g, new THREE.TorusGeometry(0.009, 0.0025, 8, 14), brass, 'brush_hang_ring', 'metal', [0, -0.068, 0], [0, 0, 0], [1, 1, 1], 'brushed_brass');
  addM(THREE, g, new THREE.SphereGeometry(0.056, 16, 12), walnut, 'brush_paddle_back', 'wood', [0, 0.12, -0.006], [0, 0, 0], [0.85, 1.32, 0.30], 'wood_grain');
  addM(THREE, g, new THREE.CylinderGeometry(0.010, 0.010, 0.004, 12), brass, 'brush_brass_inlay', 'metal', [0, 0.12, -0.022], [Math.PI / 2, 0, 0], [1, 1, 1], 'brushed_brass');
  addM(THREE, g, new THREE.SphereGeometry(0.048, 14, 10), rubber, 'brush_rubber_pad', 'cloth', [0, 0.12, 0.004], [0, 0, 0], [0.82, 1.24, 0.24], 'matte_rubber');

  const pinGeo = new THREE.CylinderGeometry(0.0018, 0.0014, 0.022, 6);
  const tipGeo = new THREE.SphereGeometry(0.0028, 6, 6);
  for (let r = -2; r <= 2; r++) {
    for (let c = -1; c <= 1; c++) {
      const bx = c * 0.018 * (1 - Math.abs(r) * 0.12), by = 0.12 + r * 0.022;
      addM(THREE, g, pinGeo, rubber, `brush_pin_${r}_${c}`, 'cloth', [bx, by, 0.022], [Math.PI / 2, 0, 0]);
      addM(THREE, g, tipGeo, bristle, `brush_tip_${r}_${c}`, 'cloth', [bx, by, 0.034]);
    }
  }

  return {
    group: g,
    grip: new THREE.Vector3(0, 0.0, 0),
    tip: new THREE.Vector3(0, 0.12, 0.035),
  };
}

// =====================================================================================
// 9. PRICE TAG (`hang`, scale 2.5) — Wig Maker / Guy's Braid Tiers
// =====================================================================================
export function buildPriceTag(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_price_tag';
  const priceText = opts.label || '$2,500';
  const twineMat = toonM(THREE, opts, '#c49d62');
  const brass = metalToonM(THREE, opts, '#e8b944');
  const cardMat = toonM(THREE, opts, '#f7edd4');

  addM(THREE, g, new THREE.TorusGeometry(0.026, 0.0038, 8, 16), twineMat, 'tag_twine_loop', 'cloth', [0, -0.025, 0], [0, 0, 0], [0.55, 1.15, 1], 'twine');
  addM(THREE, g, new THREE.SphereGeometry(0.0065, 8, 8), twineMat, 'tag_twine_knot', 'cloth', [0, -0.056, 0], [0, 0, 0], [1, 1, 1], 'twine');

  const shape = new THREE.Shape();
  shape.moveTo(-0.036, 0.0);
  shape.lineTo(0.036, 0.0);
  shape.lineTo(0.058, -0.028);
  shape.lineTo(0.058, -0.175);
  shape.lineTo(-0.058, -0.175);
  shape.lineTo(-0.058, -0.028);
  shape.closePath();
  const cGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false });
  cGeo.translate(0, -0.048, -0.003);
  addM(THREE, g, cGeo, cardMat, 'tag_card_body', 'cloth', [0, 0, 0], [0, 0, 0], [1, 1, 1], 'paper');
  addM(THREE, g, new THREE.TorusGeometry(0.009, 0.0032, 8, 16), brass, 'tag_brass_eyelet', 'metal', [0, -0.066, 0.003], [0, 0, 0], [1, 1, 1], 'brushed_brass');

  const tex = canvasTex(THREE, 256, 320, (ctx, W, H) => {
    ctx.fillStyle = '#f7edd4';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#c8b48c';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.fillStyle = INK_HEX;
    ctx.font = '900 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(priceText, W / 2, H * 0.48);
    ctx.fillStyle = '#2e9c58';
    ctx.fillRect(28, H * 0.64, W - 56, 16);
    ctx.strokeStyle = '#9c8a6c';
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(16, H * 0.84); ctx.lineTo(W - 16, H * 0.84); ctx.stroke();
  });
  const txtMat = new THREE.MeshBasicMaterial({ map: tex });
  const frontLbl = addM(THREE, g, new THREE.PlaneGeometry(0.106, 0.132), txtMat, 'tag_price_face_f', 'cloth', [0, -0.152, 0.0045]);
  frontLbl.userData.text = priceText;
  const backLbl = addM(THREE, g, new THREE.PlaneGeometry(0.106, 0.132), txtMat, 'tag_price_face_b', 'cloth', [0, -0.152, -0.0045], [0, Math.PI, 0]);
  backLbl.userData.text = priceText;

  return {
    group: g,
    grip: new THREE.Vector3(0, 0, 0),
    tip: new THREE.Vector3(0, -0.223, 0),
  };
}

// =====================================================================================
// 10. WHETSTONE (`handle`, scale 2.1) — Barber
// =====================================================================================
export function buildWhetstone(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_whetstone';
  const rubber = toonM(THREE, opts, '#2a2d36');
  const coarse = toonM(THREE, opts, '#545c6c');
  const fine = toonM(THREE, opts, '#8a95a8');
  const groove = toonM(THREE, opts, '#bcc6d6');
  const wet = metalToonM(THREE, opts, '#dce8f8');

  addM(THREE, g, new THREE.BoxGeometry(0.172, 0.012, 0.068), rubber, 'whetstone_rubber_tray', 'stone', [0.055, -0.022, 0], [0, 0, 0], [1, 1, 1], 'matte_rubber');
  addM(THREE, g, new THREE.BoxGeometry(0.164, 0.020, 0.060), coarse, 'whetstone_coarse_base', 'stone', [0.055, -0.006, 0], [0, 0, 0], [1, 1, 1], 'stone_rough');
  addM(THREE, g, new THREE.BoxGeometry(0.160, 0.020, 0.058), fine, 'whetstone_fine_top', 'stone', [0.055, 0.014, 0], [0, 0, 0], [1, 1, 1], 'stone_fine');
  addM(THREE, g, new THREE.BoxGeometry(0.148, 0.005, 0.050), fine, 'whetstone_bevel_lip', 'stone', [0.055, 0.026, 0], [0, 0, 0], [1, 1, 1], 'stone_fine');
  addM(THREE, g, new THREE.BoxGeometry(0.132, 0.003, 0.026), groove, 'whetstone_wear_groove', 'stone', [0.055, 0.029, 0], [0, 0, 0], [1, 1, 1], 'stone_fine');
  addM(THREE, g, new THREE.BoxGeometry(0.110, 0.002, 0.012), wet, 'whetstone_wet_sheen', 'stone', [0.058, 0.031, 0.003], [0, 0, 0], [1, 1, 1], 'wet_stone');

  return {
    group: g,
    grip: new THREE.Vector3(0.0, 0.0, 0.0),
    tip: new THREE.Vector3(0.065, 0.032, 0.0),
  };
}
