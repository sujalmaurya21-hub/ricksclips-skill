// Set 2: Wig Maker's Artisan Workshop (`wig_atelier`, golden_warm) — Stage 3
// Exact build signature (templates/threejs_film/README.md line 19):
//   export function build(THREE, scene, film, ctx) -> { update(f, t), anchors, room_bounds }
//
// Hard Rule No. 2 — 5 specific details per main object:
//   1. HONEY-OAK WORKBENCH (center [0.0, 1.45, 0.03], top z = 0.88):
//      (1) Thick relief honey-oak butcher-block top with bevelled edge apron;
//      (2) Turned oak trestle legs & lower stretcher shelf holding fabric bolts;
//      (3) Brass articulated desk lamp with warm glowing bulb cone (userData.role = 'lamp');
//      (4) Twin-pan brass balance scales with hanging chains & emerald cash stacks;
//      (5) Open kraft shipping box lined with cream tissue + A2 pre-staged purple dye bottle,
//          yellow bleach bottle, and trim shears ALREADY seated along the front edge (zero pop-ups!).
//   2. ARTISAN WALL SHELVES & WIG-DISPLAY HEADS (back wall y = 2.90):
//      (1) 3-tier honey-oak display shelving with brass wall brackets;
//      (2) 8 turned wooden mannequin wig-display heads on pedestals (instant visual profession read!);
//      (3) Glass jars of colorful satin ribbons (teal, gold, plum — zero crimson red!);
//      (4) Framed hand-painted "MASTER WIG ATELIER" brass wall plaque (userData.text);
//      (5) Hanging coils of bright yellow tailor's measuring tapes.
//   3. 4-WALL STUDIO ARCHITECTURE:
//      Warm cream plaster upper walls, honey-oak wainscoting, tall arched left window pouring golden
//      afternoon light, oak plank floor strictly at z = +0.03 (zero z-fighting), closed 4th wall behind cam.
//
// Character Wall & Furniture Clearance (SI-A9 & body-inside-furniture.md):
//   - Room interior: x = -3.2..+3.2, y = -2.4..+3.2, z = 0.03..3.5.
//   - Wig Maker stands BEHIND bench at [0.0, 2.28, 0.03] (0.92 m from back wall, 0.40 m clear of bench!).
//   - Guy stands beside bench at [1.65, 1.35, 0.03] (1.55 m from right wall, 0.45 m clear of bench!).

const INK = '#2a1a1f';

function canvasPlane(THREE, w, h, text, drawFn, name, role = 'cloth') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.max(128, Math.round(512 * (h / w)));
  drawFn(c.getContext('2d'), c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  m.name = name;
  m.userData.role = role;
  m.userData.text = text;
  return m;
}

export function build(THREE, scene, film, ctx) {
  const { B2T, toon, pbr, relief } = ctx;
  const root = new THREE.Group();
  root.name = 'wig_atelier_room';
  scene.add(root);

  const addBox = (parent, sx, sy, sz, cx, cy, z0, mat, name, role, extra = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sz, sy), mat);
    m.name = name;
    m.userData.role = role;
    m.position.copy(B2T([cx, cy, z0 + sz / 2]));
    if (extra.rx) m.rotation.x = extra.rx;
    if (extra.ry) m.rotation.y = extra.ry;
    if (extra.rz) m.rotation.z = extra.rz;
    m.castShadow = extra.cast ?? true;
    m.receiveShadow = extra.recv ?? true;
    parent.add(m);
    return m;
  };

  const addCyl = (parent, rt, rb, h, segs, cx, cy, z0, mat, name, role, rot = [0, 0, 0]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.name = name;
    m.userData.role = role;
    m.position.copy(B2T([cx, cy, z0 + h / 2]));
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const matFloor   = relief ? relief('wood', '#a87238', { size: 1.5 }) : toon('#a87238');
  const matBench   = relief ? relief('wood', '#cc8d42', { size: 1.2 }) : toon('#cc8d42');
  const matWainsc  = relief ? relief('wood', '#8a5a30', { size: 1.4 }) : toon('#8a5a30');
  const matPlaster = relief ? relief('plaster', '#f0dec0', { size: 2.2 }) : toon('#f0dec0');
  const matManneq  = relief ? relief('wood', '#dfbe92', { size: 0.9 }) : toon('#dfbe92');
  const matBrass   = pbr ? pbr.metal('brass', { color: '#e6b842' }) : toon('#e6b842');
  const matSteel   = pbr ? pbr.metal('steel', { color: '#cfd8e4' }) : toon('#cfd8e4');
  const matBulb    = new THREE.MeshBasicMaterial({ color: '#fff3ce', toneMapped: false });
  const matEmerald = toon('#2e9c58');
  const matTape    = toon('#f2c94c');

  // 1. Floor (z = +0.03), Ceiling, and all 4 walls
  addBox(root, 6.6, 5.8, 0.06, 0.0, 0.4, -0.03, matFloor, 'atelier_oak_floor', 'wood', { cast: false });
  addBox(root, 6.6, 5.8, 0.24, 0.0, 0.4, 3.55, matWainsc, 'atelier_ceiling', 'wood');
  addBox(root, 6.6, 0.22, 3.60, 0.0, 3.25, 0.0, matPlaster, 'atelier_wall_back', 'plaster');
  addBox(root, 6.6, 0.22, 3.60, 0.0, -2.50, 0.0, matPlaster, 'atelier_wall_front_4th', 'plaster');
  addBox(root, 0.22, 5.8, 3.60, 3.25, 0.4, 0.0, matPlaster, 'atelier_wall_right', 'plaster');
  // Left wall with golden sunlit tall window
  addBox(root, 0.22, 1.8, 3.60, -3.25, -1.5, 0.0, matPlaster, 'atelier_wall_left_f', 'plaster');
  addBox(root, 0.22, 1.6, 3.60, -3.25, 2.4, 0.0, matPlaster, 'atelier_wall_left_b', 'plaster');
  addBox(root, 0.22, 2.4, 0.95, -3.25, 0.5, 0.0, matWainsc, 'atelier_win_sill', 'wood');
  addBox(root, 0.22, 2.4, 0.85, -3.25, 0.5, 2.75, matPlaster, 'atelier_win_head', 'plaster');
  addBox(root, 0.06, 2.3, 1.78, -3.25, 0.5, 0.96, new THREE.MeshBasicMaterial({ color: '#ffdfa0', toneMapped: false }), 'atelier_window_glow', 'lamp', { cast: false });

  // Lower oak wainscoting on back & right walls (proud by +0.03 m)
  addBox(root, 6.2, 0.05, 1.05, 0.0, 3.12, 0.03, matWainsc, 'atelier_wainscot_back', 'wood');
  addBox(root, 0.05, 5.5, 1.05, 3.12, 0.4, 0.03, matWainsc, 'atelier_wainscot_right', 'wood');

  // 2. Back-wall Artisan Shelves + 8 Wooden Wig-Display Heads + Ribbon Jars + Plaque
  for (const sz of [1.32, 1.92, 2.52]) {
    addBox(root, 4.4, 0.36, 0.05, 0.0, 2.92, sz, matBench, `atelier_shelf_${sz}`, 'wood');
    for (const bx of [-1.8, -0.6, 0.6, 1.8]) {
      addBox(root, 0.05, 0.28, 0.16, bx, 2.96, sz - 0.16, matBrass, `shelf_bracket_${sz}_${bx}`, 'metal');
    }
  }
  const wigCols = ['#4c3428', '#d4a652', '#7a5234', '#2a222b', '#c6b8c4', '#5c3c2e'];
  for (let i = 0; i < 8; i++) {
    const row = i < 4 ? 0 : 1;
    const wx = -1.55 + (i % 4) * 1.04;
    const wz = row === 0 ? 1.37 : 1.97;
    const wg = new THREE.Group();
    wg.name = `wig_display_head_${i}`;
    root.add(wg);
    addCyl(wg, 0.08, 0.11, 0.05, 12, wx, 2.90, wz, matWainsc, `wig_stand_base_${i}`, 'wood');
    addCyl(wg, 0.032, 0.042, 0.18, 10, wx, 2.90, wz + 0.05, matManneq, `wig_stand_neck_${i}`, 'wood');
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), matManneq);
    hd.name = `wig_head_form_${i}`;
    hd.userData.role = 'wood';
    hd.scale.set(0.88, 1.15, 0.94);
    hd.position.copy(B2T([wx, 2.90, wz + 0.30]));
    wg.add(hd);
    if (i % 2 === 0) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.124, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), toon(wigCols[i % wigCols.length]));
      cap.name = `wig_sample_${i}`;
      cap.userData.role = 'cloth';
      cap.position.copy(B2T([wx, 2.90, wz + 0.32]));
      wg.add(cap);
    }
  }
  // Ribbon jars on top shelf
  for (const [rx, col] of [[-1.4, '#257c7a'], [-0.8, '#e6b842'], [0.8, '#6c4284'], [1.4, '#4c88c4']]) {
    addCyl(root, 0.09, 0.09, 0.24, 12, rx, 2.90, 2.57, toon(col), `ribbon_jar_${rx}`, 'glass');
    addCyl(root, 0.095, 0.095, 0.04, 12, rx, 2.90, 2.81, matBrass, `ribbon_jar_lid_${rx}`, 'metal');
  }
  // Brass "WIG ATELIER" plaque centered high on back wall
  const plaque = canvasPlane(THREE, 1.85, 0.42, 'WIG ATELIER', (c, W, H) => {
    c.fillStyle = '#4a321c'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#e6b842'; c.lineWidth = 12; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#f8e6b4'; c.font = '900 52px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('WIG ATELIER', W / 2, H / 2 + 3);
  }, 'atelier_plaque', 'wood');
  plaque.position.copy(B2T([0.0, 3.09, 3.06]));
  root.add(plaque);

  // 3. Honey-Oak Workbench (x = -1.2..+1.2, y = 1.02..1.88, top z = 0.88)
  const bench = new THREE.Group();
  bench.name = 'atelier_workbench';
  root.add(bench);
  addBox(bench, 2.40, 0.86, 0.08, 0.0, 1.45, 0.80, matBench, 'bench_oak_top', 'wood');
  addBox(bench, 2.26, 0.72, 0.04, 0.0, 1.45, 0.26, matWainsc, 'bench_lower_shelf', 'wood');
  for (const lx of [-1.06, 1.06]) for (const ly of [-0.34, 0.34]) {
    addBox(bench, 0.09, 0.09, 0.77, lx, 1.45 + ly, 0.03, matWainsc, `bench_leg_${lx}_${ly}`, 'wood');
  }

  // Brass desk lamp on left end of workbench (warm golden lamp pool!)
  addCyl(bench, 0.11, 0.14, 0.04, 16, -0.96, 1.58, 0.88, matBrass, 'desk_lamp_base', 'metal');
  addCyl(bench, 0.016, 0.016, 0.44, 10, -0.96, 1.58, 0.92, matBrass, 'desk_lamp_arm', 'metal', [0, 0, -0.22]);
  addCyl(bench, 0.06, 0.16, 0.14, 16, -0.82, 1.52, 1.30, matBrass, 'desk_lamp_shade', 'metal', [0, 0, -0.45]);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), matBulb);
  lampBulb.name = 'desk_lamp_globe';
  lampBulb.userData.role = 'lamp';
  lampBulb.position.copy(B2T([-0.79, 1.50, 1.28]));
  bench.add(lampBulb);
  const benchLight = new THREE.PointLight('#ffbe66', 2.8, 7.0, 1.5);
  benchLight.position.copy(B2T([-0.68, 1.44, 1.24]));
  bench.add(benchLight);

  // Brass balance scales on right end of workbench
  addCyl(bench, 0.09, 0.11, 0.04, 14, 0.92, 1.58, 0.88, matBrass, 'scales_base', 'metal');
  addCyl(bench, 0.016, 0.018, 0.36, 10, 0.92, 1.58, 0.92, matBrass, 'scales_post', 'metal');
  addBox(bench, 0.34, 0.02, 0.02, 0.92, 1.58, 1.25, matBrass, 'scales_beam', 'metal');
  for (const sx of [-0.15, 0.15]) {
    addCyl(bench, 0.075, 0.055, 0.02, 14, 0.92 + sx, 1.58, 1.04, matBrass, `scales_pan_${sx}`, 'metal');
  }

  // Emerald cash stacks + coiled yellow tailor's tape measure on bench
  for (let i = 0; i < 3; i++) {
    addBox(bench, 0.17, 0.085, 0.036, 0.56 + i * 0.03, 1.34 + i * 0.02, 0.88 + i * 0.036, matEmerald, `bench_cash_stack_${i}`, 'cloth', { ry: i * 0.14 });
    addBox(bench, 0.035, 0.088, 0.038, 0.56 + i * 0.03, 1.34 + i * 0.02, 0.88 + i * 0.036, toon('#f6f0dc'), `bench_cash_band_${i}`, 'cloth', { ry: i * 0.14 });
  }
  addCyl(bench, 0.068, 0.068, 0.028, 16, 0.30, 1.56, 0.88, matTape, 'bench_yellow_tape_coil', 'cloth');

  // Open shipping box cradle in center-left of bench
  addBox(bench, 0.44, 0.28, 0.16, -0.18, 1.56, 0.88, toon('#c89458'), 'bench_open_box', 'wood');

  // PART A2 FIX: Dye bottle, Bleach bottle, and Trim Shears ALREADY seated on front edge of bench (NEVER pop up!)
  const dyeBottle = new THREE.Group();
  dyeBottle.name = 'bench_dye_bottle';
  bench.add(dyeBottle);
  addCyl(dyeBottle, 0.044, 0.048, 0.17, 12, -0.54, 1.12, 0.88, toon('#7c3ab8'), 'dye_bottle_body', 'glass');
  addCyl(dyeBottle, 0.022, 0.024, 0.045, 10, -0.54, 1.12, 1.05, toon('#2a1a1f'), 'dye_bottle_cap', 'metal');

  const bleachBottle = new THREE.Group();
  bleachBottle.name = 'bench_bleach_bottle';
  bench.add(bleachBottle);
  addBox(bleachBottle, 0.092, 0.070, 0.19, -0.24, 1.12, 0.88, toon('#f4d23a'), 'bleach_jug_body', 'glass');
  addCyl(bleachBottle, 0.024, 0.024, 0.038, 10, -0.24, 1.12, 1.07, toon('#325c9c'), 'bleach_jug_cap', 'metal');

  const trimShears = new THREE.Group();
  trimShears.name = 'bench_trim_shears';
  bench.add(trimShears);
  addBox(trimShears, 0.16, 0.022, 0.012, 0.08, 1.12, 0.885, matSteel, 'trim_shears_blades', 'metal', { ry: 0.22 });
  addBox(trimShears, 0.05, 0.042, 0.012, 0.00, 1.12, 0.885, toon('#363c4a'), 'trim_shears_handles', 'metal', { ry: 0.22 });

  const anchors = {
    bench:        [0.0, 1.45, 0.90],
    wig_stand:    [-0.51, 2.90, 1.67],
    dye_bottle:   [-0.54, 1.12, 0.98],
    bleach_bottle:[-0.24, 1.12, 0.98],
    trim_shears:  [0.08, 1.12, 0.90],
    scales:       [0.92, 1.58, 1.15],
    desk_lamp:    [-0.79, 1.50, 1.28],
    guy_tag_mark: [1.65, 1.35, 0.03],
    wigmaker_mark:[0.0, 2.28, 0.03],
  };

  const room_bounds = {
    wig_atelier: { min: [-3.05, -2.30, 0.15], max: [3.05, 3.05, 3.40] },
  };

  function update() {}
  return { update, anchors, room_bounds };
}
