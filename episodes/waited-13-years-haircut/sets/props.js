// Held 3D Prop Builders for "He Waited 13 Years For A Haircut" (Stage 3)
// Exact held3d builder signature (templates/threejs_film/README.md line 50):
//   (THREE, opts) -> { group, grip, tip, ...anchors }   (anchors are THREE.Vector3 in group-local coords)
//   Two-hand `box` kinds export `grip_left` and `grip_right` (THREE.Vector3).
//
// Rules followed:
//   - Hard Rule No. 2: 5 specific details on EVERY held prop (listed per builder below).
//   - SI-A4: sized cleanly for held3d scale 1.6-2.5 on 9:16 mobile screens.
//   - LOOK_BIBLE.md ONE RED (#cf2e2e): reserved EXCLUSIVELY for the two elastic ties on buildBraid().
//     Zero red anywhere on Scissors, Barber Cape, Broom, Shipping Box, Hairnet, Controller, Hairbrush,
//     Price Tag (tan twine #b8925a + emerald #2e9c58), or Whetstone.
//   - Every mesh carries `name` and `userData.role` (README.md line 19).

const INK_HEX = '#2a1a1f';
const ONE_RED = '#cf2e2e';

function makeMat(THREE, opts, col, extra = {}) {
  if (opts && typeof opts.toon === 'function' && !extra.transparent && !extra.emissive && !extra.metalness) {
    return opts.toon(col, extra);
  }
  return new THREE.MeshStandardMaterial({
    color: col,
    roughness: extra.roughness ?? 0.65,
    metalness: extra.metalness ?? 0.0,
    ...extra,
  });
}

function addM(parent, geo, mat, name, role, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  m.userData.role = role;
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
// 5 specific details:
//   1) Twin tapered cold-steel blades (#d6dce8) with polished bevel edge ridge
//   2) Warm brass center pivot screw (#e2b13c)
//   3) Asymmetric thumb & finger handle rings with curved pinky tang
//   4) Charcoal rubber finger-ring grip inserts (#363c4a)
//   5) Crisp silver spine highlight ridge along cutting edge
// =====================================================================================
export function buildScissors(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_scissors';
  const steel = makeMat(THREE, opts, '#d6dce8', { metalness: 0.72, roughness: 0.22 });
  const bevel = makeMat(THREE, opts, '#f4f8ff', { metalness: 0.85, roughness: 0.12 });
  const brass = makeMat(THREE, opts, '#e2b13c', { metalness: 0.78, roughness: 0.25 });
  const rubber = makeMat(THREE, opts, '#363c4a', { roughness: 0.85 });

  const openAngle = ((opts.openDeg ?? 18) * Math.PI) / 180;

  // Two pivoted halves: grip rings near X = 0, pivot at X = +0.075, tips at X = +0.205
  for (const s of [-1, 1]) {
    const half = new THREE.Group();
    half.name = s > 0 ? 'scissors_blade_top' : 'scissors_blade_bot';
    half.position.set(0.075, 0, s * 0.004);
    half.rotation.z = s * openAngle;

    // Tapered blade extending along +X from pivot
    const shape = new THREE.Shape();
    shape.moveTo(-0.012, -0.006 * s);
    shape.lineTo(0.132, 0.0);
    shape.lineTo(0.095, 0.011 * s);
    shape.lineTo(-0.014, 0.012 * s);
    shape.closePath();
    const bGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.0045, bevelEnabled: false });
    bGeo.translate(0, 0, -0.00225);
    addM(half, bGeo, steel, `scissors_blade_${s > 0 ? 'a' : 'b'}`, 'metal');

    // Polished cutting-edge bevel highlight
    addM(half, new THREE.BoxGeometry(0.118, 0.0032, 0.0056), bevel, `scissors_bevel_${s > 0 ? 'a' : 'b'}`, 'metal', [0.058, 0.002 * s, 0]);

    // Shank back toward finger rings
    addM(half, new THREE.BoxGeometry(0.068, 0.0085, 0.006), steel, `scissors_shank_${s > 0 ? 'a' : 'b'}`, 'metal', [-0.036, 0.008 * s, 0], [0, 0, -s * 0.14]);

    // Asymmetric finger ring + charcoal rubber inner liner
    const ringR = s > 0 ? 0.020 : 0.024;
    const rx = -0.076, ry = s * 0.022;
    addM(half, new THREE.TorusGeometry(ringR, 0.0046, 10, 22), steel, `scissors_ring_${s > 0 ? 'a' : 'b'}`, 'metal', [rx, ry, 0]);
    addM(half, new THREE.TorusGeometry(ringR - 0.0032, 0.0026, 8, 18), rubber, `scissors_rubber_${s > 0 ? 'a' : 'b'}`, 'metal', [rx, ry, 0]);

    // Curved pinky rest tang on lower ring
    if (s < 0) {
      addM(half, new THREE.CylinderGeometry(0.0024, 0.0036, 0.028, 8), steel, 'scissors_pinky_tang', 'metal', [rx - 0.026, ry - 0.014, 0], [0, 0, 1.15]);
    }
    g.add(half);
  }

  // Brass pivot screw
  addM(g, new THREE.CylinderGeometry(0.0068, 0.0068, 0.016, 14), brass, 'scissors_pivot_screw', 'metal', [0.075, 0, 0], [Math.PI / 2, 0, 0]);

  return {
    group: g,
    grip: new THREE.Vector3(0.0, 0.0, 0.0),
    tip: new THREE.Vector3(0.205, 0.0, 0.0),
    pivot: new THREE.Vector3(0.075, 0.0, 0.0),
  };
}

// =====================================================================================
// 2. BARBER CAPE (`box`, grip_left & grip_right, scale 1.6) — Barber
// 5 specific details:
//   1) Crisp cream cloth (#f4efe4) with hand-painted vertical navy pinstripes (#263b66)
//   2) Stitched dark-navy scalloped neck collar band
//   3) Twin brushed-silver nape snap buttons
//   4) Sculpted vertical pleat ribs catching overhead lamp light
//   5) Warm brass-gold lower hem trim band (zero red!)
// =====================================================================================
export function buildBarberCape(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_barber_cape';

  const stripeTex = canvasTex(THREE, 256, 256, (ctx, W, H) => {
    ctx.fillStyle = '#f4efe4';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#263b66';
    for (let x = 10; x < W; x += 26) ctx.fillRect(x, 0, 8, H);
    ctx.fillStyle = '#d8a632';
    ctx.fillRect(0, H - 18, W, 12);
    ctx.fillStyle = '#22365c';
    ctx.fillRect(0, 0, W, 24);
  });
  const capeMat = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.86, side: THREE.DoubleSide });
  const collarMat = makeMat(THREE, opts, '#22365c', { roughness: 0.8 });
  const goldMat = makeMat(THREE, opts, '#d8a632', { roughness: 0.45 });
  const snapMat = makeMat(THREE, opts, '#dce4ee', { metalness: 0.75, roughness: 0.25 });

  // Slightly arched drape panel
  const panelGeo = new THREE.PlaneGeometry(0.46, 0.62, 10, 6);
  const pos = panelGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const wave = Math.sin(x * 24) * 0.012 + (0.31 - y) * 0.05;
    pos.setZ(i, wave);
  }
  panelGeo.computeVertexNormals();
  addM(g, panelGeo, capeMat, 'cape_cloth_body', 'cloth', [0, 0, 0]);

  // Scalloped dark-navy neck collar band
  addM(g, new THREE.BoxGeometry(0.47, 0.055, 0.022), collarMat, 'cape_collar_band', 'cloth', [0, 0.295, 0.008]);

  // Twin silver snap buttons near top corners
  addM(g, new THREE.CylinderGeometry(0.011, 0.011, 0.012, 12), snapMat, 'cape_snap_left', 'metal', [-0.17, 0.295, 0.018], [Math.PI / 2, 0, 0]);
  addM(g, new THREE.CylinderGeometry(0.011, 0.011, 0.012, 12), snapMat, 'cape_snap_right', 'metal', [0.17, 0.295, 0.018], [Math.PI / 2, 0, 0]);

  // Sculpted vertical pleat ribs + warm-gold lower hem bar
  for (const px of [-0.14, -0.05, 0.05, 0.14]) {
    addM(g, new THREE.CylinderGeometry(0.007, 0.012, 0.56, 8), capeMat, `cape_pleat_${px}`, 'cloth', [px, -0.02, 0.016]);
  }
  addM(g, new THREE.BoxGeometry(0.47, 0.024, 0.022), goldMat, 'cape_gold_hem', 'cloth', [0, -0.30, 0.022]);

  return {
    group: g,
    grip: new THREE.Vector3(0, 0.28, 0),
    grip_left: new THREE.Vector3(-0.21, 0.27, 0.01),
    grip_right: new THREE.Vector3(0.21, 0.27, 0.01),
    tip: new THREE.Vector3(0, -0.31, 0.02),
  };
}

// =====================================================================================
// 3. BROOM (`pole`, scale 1.8) — Barber
// 5 specific details:
//   1) Turned warm-honey wooden shaft (#b87c42) with dark wood hang-cap top
//   2) Brushed steel collar ferrule joining handle to bristle fan
//   3) Wide golden-straw bristle fan (#e0b858)
//   4) Twin dark cord-stitch compression bands across the straw
//   5) Slightly splayed outer corner bristle bundles
// =====================================================================================
export function buildBroom(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_broom';
  const wood = makeMat(THREE, opts, '#b87c42', { roughness: 0.72 });
  const cap = makeMat(THREE, opts, '#4e331f', { roughness: 0.78 });
  const steel = makeMat(THREE, opts, '#c8d2de', { metalness: 0.72, roughness: 0.28 });
  const straw = makeMat(THREE, opts, '#e0b858', { roughness: 0.90 });
  const strawDk = makeMat(THREE, opts, '#c4983c', { roughness: 0.92 });
  const cord = makeMat(THREE, opts, '#2f2428', { roughness: 0.85 });

  // Turned wooden shaft (+Y = up toward handle top, -Y = down toward bristles)
  addM(g, new THREE.CylinderGeometry(0.015, 0.016, 0.86, 12), wood, 'broom_handle', 'wood', [0, 0.16, 0]);
  addM(g, new THREE.SphereGeometry(0.017, 10, 8), cap, 'broom_end_cap', 'wood', [0, 0.59, 0]);

  // Brushed steel collar ferrule + wooden shoulder clamp
  addM(g, new THREE.CylinderGeometry(0.021, 0.028, 0.065, 12), steel, 'broom_ferrule', 'metal', [0, -0.26, 0]);
  addM(g, new THREE.BoxGeometry(0.11, 0.036, 0.044), cap, 'broom_shoulder', 'wood', [0, -0.30, 0]);

  // Wide straw bristle fan (tapered flared prism + splayed outer corner bundles)
  const fanGeo = new THREE.BoxGeometry(0.22, 0.24, 0.052);
  const fp = fanGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    if (fp.getY(i) > 0) fp.setX(i, fp.getX(i) * 0.48);
  }
  fanGeo.computeVertexNormals();
  addM(g, fanGeo, straw, 'broom_bristle_fan', 'cloth', [0, -0.43, 0]);

  for (const s of [-1, 1]) {
    addM(g, new THREE.CylinderGeometry(0.014, 0.022, 0.23, 8), strawDk, `broom_splay_${s > 0 ? 'r' : 'l'}`, 'cloth', [s * 0.095, -0.435, 0], [0, 0, s * 0.18]);
  }

  // Twin dark cord-stitch bands
  addM(g, new THREE.BoxGeometry(0.165, 0.012, 0.058), cord, 'broom_stitch_1', 'cloth', [0, -0.37, 0]);
  addM(g, new THREE.BoxGeometry(0.195, 0.012, 0.058), cord, 'broom_stitch_2', 'cloth', [0, -0.43, 0]);

  return {
    group: g,
    grip: new THREE.Vector3(0, 0.10, 0),
    tip: new THREE.Vector3(0, -0.55, 0),
  };
}

// =====================================================================================
// 4. SHIPPING BOX (`box`, grip_left & grip_right, scale 1.7) — Guy & Wig Maker
// 5 specific details:
//   1) Warm kraft cardboard (#c89458) walls + 4 folded open top flaps
//   2) Cream shipping label plane with hand-painted "FRAGILE / HAIR" or "PAID" (userData.text)
//   3) Tan packing-tape strip across bottom & front seam
//   4) Hand-drawn "THIS SIDE UP" double arrows on front panel
//   5) Crumpled cream interior tissue paper lining
// =====================================================================================
export function buildShippingBox(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_shipping_box';
  const paid = !!opts.paid;
  const kraft = makeMat(THREE, opts, '#c89458', { roughness: 0.88 });
  const kraftIn = makeMat(THREE, opts, '#a87842', { roughness: 0.92 });
  const tape = makeMat(THREE, opts, '#dfb97e', { roughness: 0.55 });
  const tissue = makeMat(THREE, opts, '#faf5e8', { roughness: 0.92 });

  const W = 0.34, H = 0.22, D = 0.24, T = 0.010;
  // Hollow open-top box (bottom + 4 walls)
  addM(g, new THREE.BoxGeometry(W, T, D), kraft, 'box_bottom', 'wood', [0, -H / 2 + T / 2, 0]);
  addM(g, new THREE.BoxGeometry(W, H, T), kraft, 'box_front', 'wood', [0, 0, D / 2 - T / 2]);
  addM(g, new THREE.BoxGeometry(W, H, T), kraft, 'box_back', 'wood', [0, 0, -D / 2 + T / 2]);
  addM(g, new THREE.BoxGeometry(T, H, D), kraftIn, 'box_left', 'wood', [-W / 2 + T / 2, 0, 0]);
  addM(g, new THREE.BoxGeometry(T, H, D), kraftIn, 'box_right', 'wood', [W / 2 - T / 2, 0, 0]);

  // 4 splayed open top flaps
  addM(g, new THREE.BoxGeometry(W, T, 0.11), kraft, 'box_flap_front', 'wood', [0, H / 2 + 0.032, D / 2 + 0.038], [0.68, 0, 0]);
  addM(g, new THREE.BoxGeometry(W, T, 0.11), kraft, 'box_flap_back', 'wood', [0, H / 2 + 0.042, -D / 2 - 0.032], [-0.58, 0, 0]);
  addM(g, new THREE.BoxGeometry(0.11, T, D - 0.01), kraftIn, 'box_flap_left', 'wood', [-W / 2 - 0.035, H / 2 + 0.036, 0], [0, 0, -0.62]);
  addM(g, new THREE.BoxGeometry(0.11, T, D - 0.01), kraftIn, 'box_flap_right', 'wood', [W / 2 + 0.035, H / 2 + 0.036, 0], [0, 0, 0.62]);

  // Crumpled cream tissue lining inside
  for (let i = 0; i < 4; i++) {
    const px = -0.09 + i * 0.06, pz = (i % 2 ? 0.04 : -0.04);
    addM(g, new THREE.DodecahedronGeometry(0.058, 0), tissue, `box_tissue_${i}`, 'cloth', [px, 0.045, pz], [i * 0.5, i * 0.8, 0.3], [1.2, 0.65, 1.0]);
  }

  // Tan packing tape seam along bottom front
  addM(g, new THREE.BoxGeometry(W + 0.004, 0.036, 0.004), tape, 'box_tape_front', 'cloth', [0, -H / 2 + 0.022, D / 2 + 0.003]);

  // Hand-painted shipping label + "THIS SIDE UP" arrows (proud by +0.006 m -> zero z-fighting)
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
  const lbl = addM(g, new THREE.PlaneGeometry(0.20, 0.125), lblMat, 'box_shipping_label', 'cloth', [0, 0.012, D / 2 + 0.007]);
  lbl.userData.text = labelText;

  return {
    group: g,
    grip: new THREE.Vector3(0, 0, 0),
    grip_left: new THREE.Vector3(-W / 2 - 0.005, 0.0, 0.01),
    grip_right: new THREE.Vector3(W / 2 + 0.005, 0.0, 0.01),
    tip: new THREE.Vector3(0, H / 2 + 0.04, 0),
  };
}

// =====================================================================================
// 5. THE BRAID (`hang`, scale 2.0) — Guy & Wig Maker — THE ONE RED HERO PROP!
// 5 specific details:
//   1) Lush espresso-black (#2a222b) cut top tuft rising cleanly above the fist
//   2) Top ONE-RED (#cf2e2e) elastic tie band unobstructed below the grip
//   3) 11 thick alternating diagonal cross-plait lobes with glossy sheen highlights
//   4) Matching bottom ONE-RED (#cf2e2e) elastic tie band
//   5) Tapered 3-lock silky hair brush tip
// =====================================================================================
export function buildBraid(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_braid';
  const hairMat = makeMat(THREE, opts, '#2a222b', { roughness: 0.38, metalness: 0.08 });
  const sheenMat = makeMat(THREE, opts, '#584b60', { roughness: 0.24 });
  const redTie = makeMat(THREE, opts, ONE_RED, { roughness: 0.45 });

  // Cut top hair tuft rising above grip (+Y) and neck down to top red tie
  addM(g, new THREE.ConeGeometry(0.036, 0.085, 12), hairMat, 'braid_top_tuft', 'cloth', [0, 0.038, 0]);
  addM(g, new THREE.CylinderGeometry(0.028, 0.030, 0.075, 12), hairMat, 'braid_top_neck', 'cloth', [0, -0.025, 0]);

  // Top ONE RED elastic tie band
  addM(g, new THREE.TorusGeometry(0.031, 0.011, 10, 20), redTie, 'braid_tie_top_red', 'cloth', [0, -0.068, 0], [Math.PI / 2, 0, 0]);

  // 11 thick alternating diagonal cross-plait lobes descending along -Y
  const segs = 11;
  const yStart = -0.095, yEnd = -0.485;
  const step = (yEnd - yStart) / (segs - 1);
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1);
    const y = yStart + i * step;
    const s = i % 2 ? 1 : -1;
    const rx = 0.036 * (1 - 0.36 * t);
    const ry = 0.028;
    const rz = 0.026 * (1 - 0.30 * t);
    const x = s * 0.012 * (1 - 0.30 * t);
    const lobe = addM(g, new THREE.SphereGeometry(1, 14, 10), hairMat, `braid_lobe_${i}`, 'cloth', [x, y, 0], [0, 0, -s * 0.36], [rx, ry, rz]);
    // Glossy sheen highlight band on each plait lobe
    addM(lobe, new THREE.SphereGeometry(0.55, 8, 6), sheenMat, `braid_sheen_${i}`, 'cloth', [-0.28, 0.16, 0.58], [0, 0, 0], [0.7, 0.45, 0.3]);
  }

  // Bottom ONE RED elastic tie band
  addM(g, new THREE.TorusGeometry(0.021, 0.009, 10, 18), redTie, 'braid_tie_bot_red', 'cloth', [0, -0.505, 0], [Math.PI / 2, 0, 0]);

  // Silky 3-lock tapered brush tip
  addM(g, new THREE.ConeGeometry(0.022, 0.092, 10), hairMat, 'braid_tip_center', 'cloth', [0, -0.555, 0], [Math.PI, 0, 0]);
  addM(g, new THREE.ConeGeometry(0.015, 0.072, 8), hairMat, 'braid_tip_left', 'cloth', [-0.015, -0.545, 0.004], [Math.PI, 0, -0.18]);
  addM(g, new THREE.ConeGeometry(0.015, 0.072, 8), hairMat, 'braid_tip_right', 'cloth', [0.015, -0.545, 0.004], [Math.PI, 0, 0.18]);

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
// 5 specific details:
//   1) Translucent pale sky-blue puffed nylon dome (#a8dcf2)
//   2) Thick ruffled white-blue elastic hem ring (#e6f7ff)
//   3) Crisp dark-blue diamond-mesh crosshatch canvas texture
//   4) Gathered top pinch pleat directly under the gripping fist
//   5) Soft curved outer highlight rib so it reads cleanly against dark walls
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
  const pouchMat = new THREE.MeshStandardMaterial({ map: meshTex, transparent: true, opacity: 0.86, roughness: 0.72, side: THREE.DoubleSide });
  const rimMat = makeMat(THREE, opts, '#e6f7ff', { roughness: 0.65 });
  const pinchMat = makeMat(THREE, opts, '#87c7e6', { roughness: 0.75 });

  // Gathered pinch neck right at grip (0,0,0)
  addM(g, new THREE.ConeGeometry(0.032, 0.048, 12), pinchMat, 'hairnet_pinch_top', 'cloth', [0, -0.022, 0]);

  // Puffed hanging mesh dome pouch
  addM(g, new THREE.SphereGeometry(0.088, 18, 14), pouchMat, 'hairnet_pouch_dome', 'cloth', [0, -0.105, 0], [0, 0, 0], [1.05, 0.92, 0.82]);

  // Ruffled elastic opening ring around lower/front edge
  addM(g, new THREE.TorusGeometry(0.082, 0.011, 10, 24), rimMat, 'hairnet_elastic_rim', 'cloth', [0, -0.145, 0.015], [1.18, 0, 0]);

  // Sculpted mesh fold ribs on sides
  for (const s of [-1, 1]) {
    addM(g, new THREE.TorusGeometry(0.068, 0.005, 6, 16, Math.PI), rimMat, `hairnet_fold_${s > 0 ? 'r' : 'l'}`, 'cloth', [s * 0.025, -0.095, 0.02], [0, s * 0.45, Math.PI / 2]);
  }

  return {
    group: g,
    grip: new THREE.Vector3(0, 0, 0),
    tip: new THREE.Vector3(0, -0.19, 0),
  };
}

// =====================================================================================
// 7. CONTROLLER (`box`, grip_left & grip_right, scale 2.3) — Guy
// 5 specific details:
//   1) Cool-white sculpted bridge shell (#eef1f7) + dark slate underside grips (#363c4a)
//   2) Black cross D-pad on left wing
//   3) Four jewel-coloured face buttons (teal, amber, sky, coral — ZERO crimson red)
//   4) Twin symmetrical charcoal analog thumbsticks with concave rim caps
//   5) Thin glowing cyan top light-bar (`userData.role = 'lamp'`)
// =====================================================================================
export function buildController(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_controller';
  const shell = makeMat(THREE, opts, '#eef1f7', { roughness: 0.35 });
  const gripMat = makeMat(THREE, opts, '#363c4a', { roughness: 0.72 });
  const dark = makeMat(THREE, opts, '#222630', { roughness: 0.6 });
  const lightBar = new THREE.MeshBasicMaterial({ color: '#4cf0ff', toneMapped: false });

  // Central touchpad bridge
  addM(g, new THREE.BoxGeometry(0.115, 0.054, 0.028), shell, 'ctrl_body_center', 'metal', [0, 0.008, 0]);
  addM(g, new THREE.BoxGeometry(0.056, 0.030, 0.006), dark, 'ctrl_touchpad', 'metal', [0, 0.014, 0.015]);

  // Ergonomic left & right angled grip horns
  for (const s of [-1, 1]) {
    addM(g, new THREE.CylinderGeometry(0.018, 0.014, 0.088, 12), shell, `ctrl_horn_top_${s > 0 ? 'r' : 'l'}`, 'metal', [s * 0.068, -0.018, 0], [0, 0, s * 0.32]);
    addM(g, new THREE.CylinderGeometry(0.015, 0.012, 0.055, 10), gripMat, `ctrl_horn_grip_${s > 0 ? 'r' : 'l'}`, 'metal', [s * 0.078, -0.044, -0.004], [0, 0, s * 0.32]);
    // Shoulder triggers
    addM(g, new THREE.BoxGeometry(0.036, 0.012, 0.020), dark, `ctrl_bumper_${s > 0 ? 'r' : 'l'}`, 'metal', [s * 0.052, 0.038, -0.002]);
  }

  // Cross D-pad on left wing
  addM(g, new THREE.BoxGeometry(0.026, 0.008, 0.008), dark, 'ctrl_dpad_h', 'metal', [-0.048, 0.012, 0.016]);
  addM(g, new THREE.BoxGeometry(0.008, 0.026, 0.008), dark, 'ctrl_dpad_v', 'metal', [-0.048, 0.012, 0.016]);

  // 4 jewel face buttons (teal, amber, sky, coral — ZERO crimson red)
  const btns = [
    ['teal',  '#26b59a',  0.048,  0.023],
    ['amber', '#f0a830',  0.059,  0.012],
    ['sky',   '#46a4e8',  0.048,  0.001],
    ['coral', '#f28c6a',  0.037,  0.012],
  ];
  for (const [bn, col, bx, by] of btns) {
    addM(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.007, 10), makeMat(THREE, opts, col, { roughness: 0.35 }), `ctrl_btn_${bn}`, 'metal', [bx, by, 0.016], [Math.PI / 2, 0, 0]);
  }

  // Twin symmetrical analog thumbsticks
  for (const s of [-1, 1]) {
    addM(g, new THREE.CylinderGeometry(0.006, 0.007, 0.014, 10), dark, `ctrl_stick_stem_${s > 0 ? 'r' : 'l'}`, 'metal', [s * 0.025, -0.012, 0.018], [Math.PI / 2, 0, 0]);
    addM(g, new THREE.CylinderGeometry(0.011, 0.010, 0.005, 12), gripMat, `ctrl_stick_cap_${s > 0 ? 'r' : 'l'}`, 'metal', [s * 0.025, -0.012, 0.025], [Math.PI / 2, 0, 0]);
  }

  // Glowing cyan top light bar
  addM(g, new THREE.BoxGeometry(0.048, 0.006, 0.007), lightBar, 'ctrl_lightbar_lens', 'lamp', [0, 0.036, 0.006]);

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
// 5 specific details:
//   1) Warm polished walnut oval paddle back (#8a522e)
//   2) Ergonomic tapered wooden handle with brass butt hanging-ring
//   3) Matte charcoal rubber air-cushion pad (#383640)
//   4) Rows of cream-tipped bristle pins sticking cleanly out of cushion
//   5) Small brass maker inlay medallion on paddle back
// =====================================================================================
export function buildHairbrush(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_hairbrush';
  const walnut = makeMat(THREE, opts, '#8a522e', { roughness: 0.42 });
  const rubber = makeMat(THREE, opts, '#383640', { roughness: 0.85 });
  const bristle = makeMat(THREE, opts, '#f4ecdc', { roughness: 0.55 });
  const brass = makeMat(THREE, opts, '#e2b13c', { metalness: 0.78, roughness: 0.28 });

  // Tapered handle along Y (grip at 0,0,0; paddle above along +Y)
  addM(g, new THREE.CylinderGeometry(0.014, 0.011, 0.13, 12), walnut, 'brush_handle', 'wood', [0, 0.0, 0]);
  addM(g, new THREE.TorusGeometry(0.009, 0.0025, 8, 14), brass, 'brush_hang_ring', 'metal', [0, -0.068, 0]);

  // Polished walnut oval paddle back
  addM(g, new THREE.SphereGeometry(0.056, 16, 12), walnut, 'brush_paddle_back', 'wood', [0, 0.12, -0.006], [0, 0, 0], [0.85, 1.32, 0.30]);
  addM(g, new THREE.CylinderGeometry(0.010, 0.010, 0.004, 12), brass, 'brush_brass_inlay', 'metal', [0, 0.12, -0.022], [Math.PI / 2, 0, 0]);

  // Charcoal air-cushion pad on front face (+Z)
  addM(g, new THREE.SphereGeometry(0.048, 14, 10), rubber, 'brush_rubber_pad', 'cloth', [0, 0.12, 0.004], [0, 0, 0], [0.82, 1.24, 0.24]);

  // 5 x 3 rows of neat cream-tipped bristle pins
  const pinGeo = new THREE.CylinderGeometry(0.0018, 0.0014, 0.022, 6);
  const tipGeo = new THREE.SphereGeometry(0.0028, 6, 6);
  for (let r = -2; r <= 2; r++) {
    for (let c = -1; c <= 1; c++) {
      const bx = c * 0.018 * (1 - Math.abs(r) * 0.12);
      const by = 0.12 + r * 0.022;
      addM(g, pinGeo, rubber, `brush_pin_${r}_${c}`, 'cloth', [bx, by, 0.022], [Math.PI / 2, 0, 0]);
      addM(g, tipGeo, bristle, `brush_tip_${r}_${c}`, 'cloth', [bx, by, 0.034]);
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
// 5 specific details:
//   1) Thick cream manila cardstock (#f7edd4) with clipped top corners
//   2) Brass reinforced eyelet ring at top hole
//   3) Natural tan twine (#b8925a) knotted hanging loop (ZERO red!)
//   4) Hand-painted bold dark-ink "$500" / "$1,200" / "$2,500" (userData.text) + emerald underline
//   5) Perforated tear-stub line across the bottom edge
// =====================================================================================
export function buildPriceTag(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_price_tag';
  const priceText = opts.label || '$2,500';
  const twineMat = makeMat(THREE, opts, '#b8925a', { roughness: 0.9 });
  const brass = makeMat(THREE, opts, '#d49e38', { metalness: 0.72, roughness: 0.30 });
  const cardMat = makeMat(THREE, opts, '#f7edd4', { roughness: 0.86 });

  // Knotted tan twine loop at grip (0, 0, 0) down to eyelet at y = -0.055
  addM(g, new THREE.TorusGeometry(0.026, 0.0038, 8, 16), twineMat, 'tag_twine_loop', 'cloth', [0, -0.025, 0], [0, 0, 0], [0.55, 1.15, 1]);
  addM(g, new THREE.SphereGeometry(0.0065, 8, 8), twineMat, 'tag_twine_knot', 'cloth', [0, -0.056, 0]);

  // Clipped-corner manila tag card body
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
  addM(g, cGeo, cardMat, 'tag_card_body', 'cloth');

  // Brass reinforced eyelet ring
  addM(g, new THREE.TorusGeometry(0.009, 0.0032, 8, 16), brass, 'tag_brass_eyelet', 'metal', [0, -0.066, 0.003]);

  // Bold hand-painted price lettering + emerald underline + bottom perforation stub (both sides!)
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
    // Emerald green money underline
    ctx.fillStyle = '#2e9c58';
    ctx.fillRect(28, H * 0.64, W - 56, 16);
    // Perforated stub line
    ctx.strokeStyle = '#9c8a6c';
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(16, H * 0.84); ctx.lineTo(W - 16, H * 0.84); ctx.stroke();
  });
  const txtMat = new THREE.MeshBasicMaterial({ map: tex });
  const frontLbl = addM(g, new THREE.PlaneGeometry(0.106, 0.132), txtMat, 'tag_price_face_f', 'cloth', [0, -0.152, 0.0045]);
  frontLbl.userData.text = priceText;
  const backLbl = addM(g, new THREE.PlaneGeometry(0.106, 0.132), txtMat, 'tag_price_face_b', 'cloth', [0, -0.152, -0.0045], [0, Math.PI, 0]);
  backLbl.userData.text = priceText;

  return {
    group: g,
    grip: new THREE.Vector3(0, 0, 0),
    tip: new THREE.Vector3(0, -0.223, 0),
  };
}

// =====================================================================================
// 10. WHETSTONE (`handle`, scale 2.1) — Barber
// 5 specific details:
//   1) Dual-grit block: dark slate coarse lower slab (#4a505c) + blue-grey fine top (#7b8494)
//   2) Pale worn honing wear-groove along the center top face
//   3) Chamfered top stone bevel collar
//   4) Non-slip dark charcoal rubber base tray (#2a2d36)
//   5) Damp honing sheen streak across working top surface
// =====================================================================================
export function buildWhetstone(THREE, opts = {}) {
  const g = new THREE.Group();
  g.name = 'prop_whetstone';
  const rubber = makeMat(THREE, opts, '#2a2d36', { roughness: 0.90 });
  const coarse = makeMat(THREE, opts, '#4a505c', { roughness: 0.88 });
  const fine = makeMat(THREE, opts, '#7b8494', { roughness: 0.72 });
  const groove = makeMat(THREE, opts, '#aab4c4', { roughness: 0.35 });
  const wet = makeMat(THREE, opts, '#cad8ea', { roughness: 0.18, metalness: 0.25 });

  // Non-slip rubber tray + dual-grit stone slabs (extends along +X from cradle grip at 0,0,0)
  addM(g, new THREE.BoxGeometry(0.172, 0.012, 0.068), rubber, 'whetstone_rubber_tray', 'stone', [0.055, -0.022, 0]);
  addM(g, new THREE.BoxGeometry(0.164, 0.020, 0.060), coarse, 'whetstone_coarse_base', 'stone', [0.055, -0.006, 0]);
  addM(g, new THREE.BoxGeometry(0.160, 0.020, 0.058), fine, 'whetstone_fine_top', 'stone', [0.055, 0.014, 0]);
  // Chamfered top lip + pale worn honing groove + damp sheen stripe
  addM(g, new THREE.BoxGeometry(0.148, 0.005, 0.050), fine, 'whetstone_bevel_lip', 'stone', [0.055, 0.026, 0]);
  addM(g, new THREE.BoxGeometry(0.132, 0.003, 0.026), groove, 'whetstone_wear_groove', 'stone', [0.055, 0.029, 0]);
  addM(g, new THREE.BoxGeometry(0.110, 0.002, 0.012), wet, 'whetstone_wet_sheen', 'stone', [0.058, 0.031, 0.003]);

  return {
    group: g,
    grip: new THREE.Vector3(0.0, 0.0, 0.0),
    tip: new THREE.Vector3(0.065, 0.032, 0.0),
  };
}
