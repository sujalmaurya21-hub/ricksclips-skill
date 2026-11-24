// SET room13.js — T3 Room 13 ("Isliye unhone ek laash ko naya naam diya... love letters, theatre ke tickets, aur darzi ka bill... UNPAID... briefcase baandha")
// Place: room13 | Light: warm_interior (warm_lamp_room13 -> cold_inspect_beam on 'nakli' -> red_stamp_pop on 'baaki')
// Coordinates: plan metres, Z up, +Y toward back wall, -Y toward camera corridor.
// Pitfalls guarded:
//  - floor-zfight-coplanar-surfaces: subfloor -0.045, instanced herringbone oak planks 0.000, woven rugs top +0.022, paper scraps >= +0.012 above supporting surface; all tabletop props & decals >= +0.008 proud.
//  - light-pops-in-one-frame: practical lamps breathe slowly (freq <= 2.3 rad/s, amp <= 0.022); cold_inspect_beam & red_stamp_pop ramp smoothly over >= 8-15 frames.
//  - vertical-frame-narrow-hfov: coffered timber ceiling beams & pipes (z=4.25 m), tall corkboard/map, frosted corridor transom (z=3.15 m), bookshelves & brass pneumatic tube fill 9:16 top-to-bottom; camera corridor y in [-4.4, -0.9] kept 100% clear.
//  - dispose-null-breaks-video-renders: never overwrite .dispose; safe headless canvas textures; deterministic seeded PRNG (no random()).

export async function build(THREE, scene, film, ctx) {
  const { B2T, toon } = ctx;
  const V = (x, y, z) => B2T([x, y, z]);

  // Deterministic PRNG (seed = 19430013 — Admiralty Room 13)
  let seed = 19430013;
  const R0 = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const rr = (a, b) => a + (b - a) * R0();
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // Mesh naming + Blender --export-lock role/material tagging
  const counts = {};
  const add = (m, name, role, o = {}) => {
    counts[name] = (counts[name] || 0) + 1;
    m.name = counts[name] > 1 ? `${name}_${String(counts[name]).padStart(2, '0')}` : name;
    m.userData.role = role;
    if (o.mat) m.userData.mat = o.mat;
    if (o.noExport) m.userData.noExport = true;
    m.castShadow = o.cast ?? true;
    m.receiveShadow = o.recv ?? true;
    (o.parent || scene).add(m);
    return m;
  };

  // Material helpers (kit3d PBR/relief upgrade when available, clean toon fallback otherwise)
  const metalMat = (kind, col, o = {}) => {
    if (ctx.pbr && ctx.pbr.metal) return ctx.pbr.metal(kind, { color: col, toon: col, ...o });
    return toon(col);
  };
  const relMat = (kind, col, o = {}) => {
    if (ctx.relief) return ctx.relief(kind, col, o);
    return toon(col);
  };
  const basicMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, ...o });

  // Plan-space geometry helpers (bottom-center pivoted at [x, y, z])
  const box = (name, role, w, d, h, at, mat, o = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'string' ? toon(mat) : mat);
    m.position.copy(V(at[0], at[1], at[2] + h / 2));
    if (o.rotZ) m.rotation.y = o.rotZ;
    if (o.rotX) m.rotation.x = o.rotX;
    if (o.rotY) m.rotation.z = o.rotY;
    return add(m, name, role, o);
  };
  const cyl = (name, role, r, h, at, mat, o = {}) => {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 12),
      typeof mat === 'string' ? toon(mat) : mat
    );
    m.position.copy(V(at[0], at[1], at[2] + h / 2));
    if (o.rotX) m.rotation.x = o.rotX;
    if (o.rotZ) m.rotation.y = o.rotZ;
    if (o.rotY) m.rotation.z = o.rotY;
    return add(m, name, role, o);
  };
  const bar = (a, b, r, mat, name, role = 'metal', o = {}) => {
    const pA = V(a[0], a[1], a[2]);
    const pB = V(b[0], b[1], b[2]);
    const dir = pB.clone().sub(pA);
    const len = Math.max(dir.length(), 1e-4);
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, len, o.seg ?? 8),
      typeof mat === 'string' ? toon(mat) : mat
    );
    m.position.copy(pA).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return add(m, name, role, o);
  };

  // Safe procedural canvas textures (World Stamps #1 TOP SECRET & #2 UNPAID + Tickets + Map + Pocket Watch)
  const mkCanvasTex = (w, h, drawFn) => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const glowTex = mkCanvasTex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.28, 'rgba(255,255,255,0.48)');
    gr.addColorStop(0.60, 'rgba(255,255,255,0.10)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });

  const makeGlow = (col, scale, op, at, parent = scene) => {
    if (!glowTex) return null;
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: col,
        transparent: true,
        opacity: op,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    );
    s.scale.setScalar(scale);
    s.position.copy(V(at[0], at[1], at[2]));
    s.userData.noExport = true;
    s.userData.baseOp = op;
    parent.add(s);
    return s;
  };

  // World Stamp 1: TOP SECRET (briefcase leather flap)
  const topSecretTex = mkCanvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#4a2819';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6e4028';
    g.lineWidth = 6;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.strokeStyle = '#e7c97a';
    g.lineWidth = 4;
    g.strokeRect(22, 26, w - 44, h - 52);
    g.fillStyle = '#f2dca0';
    g.font = 'bold 34px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('TOP SECRET', w / 2, h / 2 + 2);
  });

  // World Stamp 2: UNPAID (tailor's butter-yellow invoice bill)
  const unpaidBillTex = mkCanvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f2d97c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#bfa254';
    g.lineWidth = 4;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#4c3e2c';
    for (let y = 38; y < 145; y += 22) {
      g.fillRect(28, y, 130, 5);
      g.fillRect(184, y, 44, 5);
    }
    g.save();
    g.translate(w / 2, 186);
    g.rotate(-0.14);
    g.strokeStyle = '#c93832';
    g.lineWidth = 7;
    g.strokeRect(-92, -32, 184, 64);
    g.fillStyle = '#c93832';
    g.font = 'bold 42px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('UNPAID', 0, 2);
    g.restore();
  });

  // Vintage gold-and-crimson striped theatre ticket stub
  const ticketTex = mkCanvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#e8c45e';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#b8322c';
    for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, 24);
    for (let x = 0; x < w; x += 32) g.fillRect(x, h - 24, 14, 24);
    g.strokeStyle = '#4d2b18';
    g.lineWidth = 5;
    g.strokeRect(12, 30, w - 24, h - 60);
    g.setLineDash([8, 6]);
    g.beginPath();
    g.moveTo(w * 0.68, 24);
    g.lineTo(w * 0.68, h - 24);
    g.stroke();
  });

  // Vintage Mediterranean wall map graphic (pure stylized coastal silhouette, zero real names)
  const mapTex = mkCanvasTex(256, 160, (g, w, h) => {
    g.fillStyle = '#d8c7a0';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#5c8499';
    g.fillRect(14, 58, w - 28, 74);
    g.fillStyle = '#9c8f6e';
    g.fillRect(28, 24, 86, 42);
    g.fillRect(136, 20, 92, 46);
    g.beginPath();
    g.arc(118, 92, 18, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(188, 98, 22, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#c93832';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(48, 120);
    g.quadraticCurveTo(122, 82, 184, 96);
    g.stroke();
  });

  // Shared LOOK_BIBLE v2 Whitehall basement palette (cool slate/timber shell + warm oak + brass/crimson accents)
  const wallPlaster = relMat('stone', '#4c525e', { scale: 2.0, seed: 51 });
  const wallWainscot = relMat('wood', '#4a3527', { scale: 1.8, seed: 52 });
  const oakPlank = relMat('wood', '#6e4e34', { scale: 1.8, seed: 53 });
  const walnutWood = relMat('wood', '#452c1e', { scale: 1.6, seed: 54 });
  const mahoganyWood = relMat('wood', '#5c2c22', { scale: 1.5, seed: 55 });
  const beamTimber = relMat('wood', '#35251c', { scale: 2.0, seed: 56 });
  const rugClaret = relMat('cloth', '#5e2434', { scale: 1.2, seed: 57 });
  const rugTrim = toon('#b8924c');
  const steelDark = metalMat('iron', '#2d3540', { seed: 58, rough: 0.52 });
  const steelCabinet = metalMat('iron', '#45545c', { seed: 59, rough: 0.46 });
  const brassMat = metalMat('brass', '#e2ae3b', { seed: 60, rough: 0.24 });
  const brassDark = metalMat('brass', '#9c7224', { seed: 61, rough: 0.34 });
  const greenShade = toon('#2c6b49');
  const corkMat = relMat('wood', '#9c764c', { scale: 1.6, seed: 62 });
  const creamPaper = toon('#ece2ca');
  const crimsonMat = toon('#c93832');
  const leatherMat = relMat('cloth', '#4a2819', { scale: 0.9, seed: 63 });
  const navyCloth = toon('#1e314a');
  const wickerMat = relMat('wood', '#9c7b4c', { scale: 1.4, seed: 64 });

  // =========================================================================
  // 1. UNDERGROUND WHITEHALL ROOM 13 SHELL, COFFERED CEILING & DEPTH HAZE
  //    Warm atmospheric interior mist starting at 9.0 m -> dark purple-slate corners!
  // =========================================================================
  scene.fog = new THREE.Fog('#1f1a2c', 9.0, 42.0);
  scene.background = new THREE.Color('#191524');

  const room = new THREE.Group();
  room.name = 'room13_architecture';
  scene.add(room);

  // Subfloor foundation (top z = -0.045 m -> strict 4.5 cm gap below herringbone oak planks at 0.000 m!)
  box('room13_subfloor', 'stone', 16.0, 10.0, 0.20, [0, -0.8, -0.245], '#241c18', { parent: room, cast: false });

  // Instanced herringbone oak floorboards (224 planks, top z = 0.000 m — actor standing surface!)
  {
    const colsN = 16;
    const rowsN = 14;
    const plankCount = colsN * rowsN;
    const plankIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.92, 0.036, 0.62), oakPlank, plankCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3(1, 1, 1);
    const pCols = [
      new THREE.Color('#6e4e34'),
      new THREE.Color('#5e412b'),
      new THREE.Color('#7b583a'),
      new THREE.Color('#543a26'),
    ];
    let idx = 0;
    for (let r = 0; r < rowsN; r++) {
      for (let c = 0; c < colsN; c++) {
        const px = -7.0 + c * 0.935 + (r % 2) * 0.22;
        const py = -4.6 + r * 0.635;
        e.set(0, ((r + c) % 2 === 0 ? 0.02 : -0.02), 0);
        q.setFromEuler(e);
        m4.compose(V(px, py, -0.018), q, sc);
        plankIM.setMatrixAt(idx, m4);
        plankIM.setColorAt(idx, pCols[(r * 3 + c) % pCols.length]);
        idx++;
      }
    }
    plankIM.instanceMatrix.needsUpdate = true;
    if (plankIM.instanceColor) plankIM.instanceColor.needsUpdate = true;
    plankIM.computeBoundingSphere();
    plankIM.frustumCulled = false;
    add(plankIM, 'herringbone_oak_floor', 'wood', { parent: room, cast: false, mat: 'wood_grain' });
  }

  // Three woven claret Whitehall rugs (bottom +0.004, top +0.022 m -> ZERO z-fighting with floor!)
  for (const [rx, ry, rw, rd] of [
    [0.0, 0.25, 3.6, 2.5],
    [-4.35, 0.25, 2.8, 2.2],
    [4.45, 0.25, 2.8, 2.2],
  ]) {
    box('whitehall_wool_rug', 'cloth', rw, rd, 0.018, [rx, ry, 0.004], rugClaret, { parent: room, cast: false });
    box('whitehall_rug_border', 'cloth', rw - 0.28, rd - 0.28, 0.006, [rx, ry, 0.022], rugTrim, {
      parent: room,
      cast: false,
    });
  }

  // Room walls (back y=+2.95, left x=-7.35, right x=+7.35, front behind camera y=-5.4) + dark wood wainscoting
  box('wall_back_upper', 'stone', 15.2, 0.25, 4.4, [0, 3.05, 0], wallPlaster, { parent: room });
  box('wall_back_wainscot', 'wood', 14.8, 0.10, 1.15, [0, 2.88, 0], wallWainscot, { parent: room });
  box('wall_back_chairrail', 'wood', 14.8, 0.14, 0.09, [0, 2.85, 1.15], beamTimber, { parent: room });
  box('wall_left', 'stone', 0.25, 8.8, 4.4, [-7.35, -1.1, 0], wallPlaster, { parent: room });
  box('wall_right', 'stone', 0.25, 8.8, 4.4, [7.35, -1.1, 0], wallPlaster, { parent: room });
  box('wall_front_rear', 'stone', 15.2, 0.25, 4.4, [0, -5.45, 0], '#2c2b38', { parent: room, cast: false });

  // Vertical timber wall pilasters framing back wall bays (rich 9:16 vertical structure!)
  for (const px of [-6.2, -2.4, 2.4, 6.2]) {
    box('wall_pilaster', 'wood', 0.34, 0.26, 4.25, [px, 2.84, 0], beamTimber, { parent: room });
  }

  // Coffered basement ceiling slab + heavy timber joists + exposed riveted basement steam pipes (z = 4.05..4.40 m)
  box('ceiling_slab', 'stone', 15.2, 8.8, 0.18, [0, -1.1, 4.32], '#292433', { parent: room, cast: false });
  for (const bx of [-5.8, -3.4, -1.0, 1.4, 3.8, 6.0]) {
    box('ceiling_timber_beam', 'wood', 0.28, 8.4, 0.32, [bx, -1.1, 4.02], beamTimber, { parent: room });
  }
  for (const by of [-1.8, 0.6, 2.45]) {
    box('ceiling_cross_beam', 'wood', 14.6, 0.24, 0.26, [0, by, 4.06], beamTimber, { parent: room });
  }
  // Exposed basement brass & iron overhead pipes along upper back wall
  for (const [pz, r, mat] of [
    [3.82, 0.065, steelDark],
    [3.64, 0.042, brassDark],
    [3.48, 0.032, steelDark],
  ]) {
    bar([-7.1, 2.74, pz], [7.1, 2.74, pz], r, mat, 'ceiling_steam_pipe', 'metal', { parent: room });
  }

  // Blackout-curtained steel corridor door + PRACTICAL LIGHT #3: Frosted Corridor Transom Light (back-left bay)
  box('corridor_door_frame', 'wood', 1.38, 0.16, 3.45, [-3.35, 2.86, 0], beamTimber, { parent: room });
  box('corridor_steel_door', 'metal', 1.12, 0.10, 2.45, [-3.35, 2.84, 0], steelDark, { parent: room });
  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), brassMat);
  doorKnob.position.copy(V(-2.92, 2.75, 1.08));
  add(doorKnob, 'corridor_door_knob', 'metal', { parent: room });
  // Glowing frosted transom window high above the door (z = 2.68..3.32)
  box('corridor_transom_glass', 'lamp', 1.12, 0.08, 0.56, [-3.35, 2.82, 2.68], basicMat('#ffdf9e', { fog: false }), {
    parent: room,
    cast: false,
  });
  const transomLight = new THREE.PointLight('#ffd285', 3.4, 7.5, 1.5);
  transomLight.position.copy(V(-3.35, 2.45, 2.95));
  scene.add(transomLight);
  const transomGlow = makeGlow('#ffcf80', 2.0, 0.42, [-3.35, 2.68, 2.95]);

  // =========================================================================
  // 2. CENTER ZONE (x in [-2.2, +2.4]): WHITEHALL PLANNING WALL, CORKBOARD,
  //    MANNEQUIN STAND, BAKELITE PHONE, PNEUMATIC TUBE, OVERFLOWING HAT BASKET
  //    Planner at [0.45, 0, 0], Decoy at [-0.45, 0.05, 0] -> clear center floor!
  // =========================================================================
  // PERIOD DETAIL #2: Pin-covered Corkboard with Red Twine + Wall Map + Green-Shaded Wall Sconce (PRACTICAL #2)
  const board = new THREE.Group();
  board.name = 'planning_corkboard';
  scene.add(board);
  box('corkboard_frame', 'wood', 3.25, 0.10, 1.58, [0.0, 2.86, 1.38], walnutWood, { parent: board });
  box('corkboard_panel', 'wood', 3.05, 0.06, 1.38, [0.0, 2.81, 1.48], corkMat, { parent: board, cast: false });

  // Stylized Mediterranean wall map pinned right-center of corkboard (offset 8 mm proud!)
  const mapPlaneMat = mapTex ? new THREE.MeshBasicMaterial({ map: mapTex }) : basicMat('#d8c7a0');
  const wallMap = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.78), mapPlaneMat);
  wallMap.position.copy(V(0.65, 2.76, 2.16));
  add(wallMap, 'corkboard_med_map', 'cloth', { parent: board, cast: false });

  // 24 pinned index cards / dossier photos + crimson pushpins + connecting red intelligence twine
  const pinCoords = [];
  for (let i = 0; i < 12; i++) {
    const px = -1.25 + (i % 4) * 0.42 + rr(-0.06, 0.06);
    const pz = 1.72 + Math.floor(i / 4) * 0.36 + rr(-0.04, 0.04);
    pinCoords.push([px, 2.75, pz]);
    box('corkboard_note', 'cloth', rr(0.24, 0.34), 0.015, rr(0.20, 0.28), [px, 2.77, pz - 0.12], i % 3 === 0 ? '#f2d97c' : creamPaper, {
      parent: board,
      rotY: rr(-0.14, 0.14),
      cast: false,
    });
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), i % 2 === 0 ? crimsonMat : brassMat);
    pin.position.copy(V(px, 2.74, pz + 0.06));
    add(pin, 'corkboard_pushpin', 'metal', { parent: board, cast: false });
  }
  for (let i = 0; i < pinCoords.length - 1; i += 2) {
    bar(pinCoords[i], pinCoords[i + 1], 0.005, crimsonMat, 'corkboard_red_twine', 'cloth', { parent: board, cast: false });
  }
  bar(pinCoords[3], [0.65, 2.74, 2.15], 0.006, crimsonMat, 'corkboard_red_twine', 'cloth', { parent: board, cast: false });

  // PRACTICAL LIGHT #2: Green-Shaded Banker Wall Map Sconce over Corkboard ([0.0, 2.68, 3.12])
  bar([0.0, 2.86, 3.16], [0.0, 2.48, 3.16], 0.024, brassMat, 'sconce_arm', 'metal', { parent: board });
  box('sconce_green_shade', 'glass', 0.86, 0.24, 0.14, [0.0, 2.42, 3.06], greenShade, { parent: board });
  box('sconce_bulb_tube', 'lamp', 0.72, 0.07, 0.06, [0.0, 2.42, 3.00], basicMat('#d8ffc2', { fog: false }), {
    parent: board,
    cast: false,
  });
  const sconceLight = new THREE.PointLight('#b4eb9e', 3.2, 7.0, 1.5);
  sconceLight.position.copy(V(0.0, 2.35, 2.85));
  scene.add(sconceLight);
  const sconceGlow = makeGlow('#a8e692', 1.45, 0.42, [0.0, 2.42, 3.00]);

  // Low back credenza beneath corkboard holding vintage typewriter & stacked intelligence folders
  box('center_credenza', 'wood', 3.1, 0.62, 0.82, [0.0, 2.48, 0.0], walnutWood, { parent: room });
  // Vintage black mechanical typewriter ([ -0.55, 2.42, 0.82 ])
  box('typewriter_body', 'metal', 0.44, 0.36, 0.16, [-0.55, 2.42, 0.82], steelDark, { parent: room });
  cyl('typewriter_roller', 'metal', 0.036, 0.48, [-0.55, 2.46, 0.99], '#1b1d22', { parent: room, rotY: Math.PI / 2 });
  box('typewriter_paper', 'cloth', 0.24, 0.015, 0.28, [-0.55, 2.48, 1.00], creamPaper, { parent: room, rotX: -0.18 });
  // Stacked brass-clasped dossier binders on credenza
  for (let i = 0; i < 6; i++) {
    box('dossier_stack_file', 'cloth', 0.36, 0.28, 0.045, [0.72 + rr(-0.04, 0.04), 2.42 + rr(-0.03, 0.03), 0.82 + i * 0.046], i % 2 ? '#b89f74' : '#857054', {
      parent: room,
      rotZ: rr(-0.12, 0.12),
    });
  }

  // PERIOD DETAIL #1: Bakelite Rotary Phone + Brass Pneumatic Message Tube ([1.95, 2.42] & [2.42, 2.52])
  // Side oak clerk desk right of center actors ([1.88, 1.45, 0.0]) holding rotary phone, inkwell & rubber stamp pad
  box('clerk_desk_top', 'wood', 1.35, 0.78, 0.07, [1.88, 1.45, 0.76], walnutWood, { parent: room });
  for (const [lx, ly] of [
    [1.28, 1.12],
    [2.48, 1.12],
    [1.28, 1.78],
    [2.48, 1.78],
  ]) {
    box('clerk_desk_leg', 'wood', 0.08, 0.08, 0.76, [lx, ly, 0.0], walnutWood, { parent: room });
  }
  // Bakelite rotary telephone
  box('bakelite_phone_base', 'metal', 0.24, 0.22, 0.12, [1.65, 1.42, 0.83], '#1b1c22', { parent: room, rotZ: -0.22 });
  const phoneDial = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), brassMat);
  phoneDial.position.copy(V(1.62, 1.30, 0.90));
  phoneDial.rotation.x = -0.55;
  add(phoneDial, 'bakelite_phone_dial', 'metal', { parent: room });
  bar([1.50, 1.44, 0.98], [1.80, 1.40, 0.98], 0.028, '#1b1c22', 'bakelite_handset', 'metal', { parent: room });
  // Glass inkwell + red ink stamp pad on clerk desk
  box('glass_inkwell', 'glass', 0.08, 0.08, 0.09, [2.15, 1.36, 0.83], '#22344a', { parent: room });
  box('stamp_ink_pad', 'metal', 0.16, 0.11, 0.032, [2.18, 1.56, 0.83], crimsonMat, { parent: room, rotZ: 0.14 });
  // Vertical brass pneumatic message tube rising along right pilaster ([2.38, 2.54, 0.85..4.15])
  cyl('pneumatic_tube_pipe', 'metal', 0.068, 3.35, [2.38, 2.54, 0.85], brassMat, { parent: room, mat: 'metal' });
  cyl('pneumatic_tube_hopper', 'metal', 0.11, 0.24, [2.38, 2.54, 0.82], brassDark, { parent: room });
  cyl('pneumatic_canister', 'metal', 0.052, 0.22, [2.22, 2.48, 0.84], brassMat, { parent: room, rotX: 0.25 });

  // PERIOD DETAIL #3: Mahogany Uniform Mannequin Stand + Tailor's Stool ([-1.58, 1.05, 0.0])
  const manni = new THREE.Group();
  manni.name = 'uniform_mannequin_stand';
  manni.position.copy(V(-1.58, 1.05, 0.0));
  scene.add(manni);
  cyl('mannequin_pole', 'wood', 0.032, 1.32, [0, 0, 0.12], mahoganyWood, { parent: manni });
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    bar([0, 0, 0.18], [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.0], 0.025, mahoganyWood, 'mannequin_leg', 'wood', {
      parent: manni,
    });
  }
  // Royal Navy tunic torso form with brass buttons
  cyl('mannequin_torso', 'cloth', 0.19, 0.64, [0, 0, 0.92], navyCloth, { parent: manni, r2: 0.22 });
  cyl('mannequin_neck_cap', 'wood', 0.075, 0.10, [0, 0, 1.56], mahoganyWood, { parent: manni });
  for (let b = 0; b < 4; b++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), brassMat);
    btn.position.copy(V(0, -0.21, 1.06 + b * 0.11));
    add(btn, 'mannequin_brass_button', 'metal', { parent: manni });
  }
  // Wooden tailor's stool beside mannequin
  cyl('tailor_stool_top', 'wood', 0.22, 0.05, [-1.95, 0.58, 0.52], oakPlank, { parent: room });
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.4;
    bar(
      [-1.95 + Math.cos(a) * 0.14, 0.58 + Math.sin(a) * 0.14, 0.52],
      [-1.95 + Math.cos(a) * 0.20, 0.58 + Math.sin(a) * 0.20, 0.0],
      0.024,
      walnutWood,
      'tailor_stool_leg',
      'wood',
      { parent: room }
    );
  }

  // HUMOR TOUCH #1: Overflowing Wicker Wastebasket of Rejected Fake-Identity Hats & Spectacles ([-1.28, 0.35, 0.0])
  const basket = new THREE.Group();
  basket.name = 'rejected_hats_wastebasket';
  basket.position.copy(V(-1.28, 0.35, 0.0));
  scene.add(basket);
  cyl('wastebasket_body', 'wood', 0.20, 0.44, [0, 0, 0.0], wickerMat, { parent: basket, r2: 0.26 });
  // Overflowing absurd rejected hats (mini bowler, tiny fez, crumpled fedora) + bent gold spectacles!
  cyl('rejected_bowler_brim', 'cloth', 0.17, 0.025, [-0.08, -0.04, 0.42], '#2c2e38', { parent: basket, rotX: 0.35, rotY: 0.25 });
  const bowlerCrown = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), toon('#2c2e38'));
  bowlerCrown.position.copy(V(-0.08, -0.04, 0.49));
  add(bowlerCrown, 'rejected_bowler_crown', 'cloth', { parent: basket });
  cyl('rejected_fez_hat', 'cloth', 0.085, 0.14, [0.10, 0.04, 0.40], crimsonMat, { parent: basket, r2: 0.068, rotY: -0.45 });
  // Bent wire spectacles dangling off basket rim
  for (const sx of [-0.045, 0.045]) {
    const lens = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.006, 6, 12), brassMat);
    lens.position.copy(V(0.02 + sx, -0.25, 0.38));
    add(lens, 'rejected_spectacle_rim', 'metal', { parent: basket });
  }

  // =========================================================================
  // 3. ZONE B — LEFT MACRO 'O' INSERT DESK (x = -4.35, y = 0.15, top z = 0.80 m)
  //    Station 2 ('letters', 54 mm): pos [-5.0, -1.62, 1.34] -> aim [-4.35, 0.15, 0.98]
  //    Holds: Crimson Love Letters, Theatre Tickets, Accordion UNPAID Tailor's Bill,
  //           Practical #1 Brass Gooseneck Lamp, and Humor Touch #2 (Biscuit + Pocket Watch!)
  // =========================================================================
  const leftDesk = new THREE.Group();
  leftDesk.name = 'zone_b_pocket_props_desk';
  scene.add(leftDesk);

  const DESK_B_Z = 0.80;
  box('left_desk_top', 'wood', 2.25, 1.15, 0.08, [-4.35, 0.25, DESK_B_Z - 0.08], walnutWood, {
    parent: leftDesk,
    mat: 'wood_grain',
  });
  box('left_desk_blotter', 'cloth', 1.55, 0.82, 0.012, [-4.35, 0.20, DESK_B_Z], '#2a463c', {
    parent: leftDesk,
    cast: false,
  });
  box('left_desk_pedestal_l', 'wood', 0.48, 0.98, 0.72, [-5.18, 0.25, 0.0], walnutWood, { parent: leftDesk });
  box('left_desk_pedestal_r', 'wood', 0.48, 0.98, 0.72, [-3.52, 0.25, 0.0], walnutWood, { parent: leftDesk });

  // Crimson-ribboned Love Letters bundle ([-4.52, 0.14, DESK_B_Z + 0.014])
  const lettersGroup = new THREE.Group();
  lettersGroup.name = 'hero_love_letters';
  lettersGroup.position.copy(V(-4.52, 0.14, DESK_B_Z + 0.014));
  scene.add(lettersGroup);
  for (let i = 0; i < 4; i++) {
    box('love_letter_envelope', 'cloth', 0.26, 0.17, 0.018, [0, 0, i * 0.019], i === 3 ? '#f7efdc' : creamPaper, {
      parent: lettersGroup,
      rotZ: (i - 1.5) * 0.07,
    });
  }
  // Crimson satin ribbon wrap + wax heart seal
  box('love_letter_ribbon_x', 'cloth', 0.275, 0.028, 0.082, [0, 0, 0.002], crimsonMat, { parent: lettersGroup });
  box('love_letter_ribbon_y', 'cloth', 0.028, 0.185, 0.082, [0, 0, 0.002], crimsonMat, { parent: lettersGroup });
  cyl('love_letter_wax_seal', 'cloth', 0.032, 0.014, [0, 0, 0.082], '#a81e1a', { parent: lettersGroup });

  // Vintage Gold-and-Crimson Striped Theatre Ticket Stubs ([-4.16, 0.08, DESK_B_Z + 0.014])
  const tktMat = ticketTex ? new THREE.MeshBasicMaterial({ map: ticketTex }) : basicMat('#e8c45e');
  const ticketA = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.012, 0.095), tktMat);
  ticketA.position.copy(V(-4.18, 0.08, DESK_B_Z + 0.022));
  ticketA.rotation.y = 0.24;
  add(ticketA, 'theatre_ticket_stub', 'cloth', { parent: leftDesk });
  const ticketB = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.092), tktMat);
  ticketB.position.copy(V(-4.08, 0.14, DESK_B_Z + 0.036));
  ticketB.rotation.y = -0.18;
  add(ticketB, 'theatre_ticket_stub', 'cloth', { parent: leftDesk });

  // Accordion-folded Butter-Yellow Tailor's Bill with bold World Stamp 2: UNPAID ([-4.24, 0.34, DESK_B_Z + 0.014])
  const billGroup = new THREE.Group();
  billGroup.name = 'hero_unpaid_tailor_bill';
  billGroup.position.copy(V(-4.24, 0.34, DESK_B_Z + 0.018));
  scene.add(billGroup);
  const billMat = unpaidBillTex ? new THREE.MeshBasicMaterial({ map: unpaidBillTex }) : basicMat('#f2d97c');
  // 4 accordion zig-zag folds sloping up toward camera so "UNPAID" reads crisply at 54 mm!
  for (let i = 0; i < 4; i++) {
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.010, 0.16), i === 0 ? billMat : basicMat('#f2d97c'));
    fold.position.copy(V(i * 0.02, -i * 0.08, 0.04 + (i % 2) * 0.025));
    fold.rotation.x = i === 0 ? 0.42 : (i % 2 === 0 ? 0.32 : -0.32);
    add(fold, 'tailor_bill_fold', 'cloth', { parent: billGroup });
  }
  // Chunky wooden UNPAID rubber stamp resting beside bill
  box('unpaid_stamp_block', 'wood', 0.14, 0.07, 0.045, [-3.92, 0.32, DESK_B_Z + 0.012], walnutWood, { parent: leftDesk });
  cyl('unpaid_stamp_handle', 'wood', 0.024, 0.11, [-3.92, 0.32, DESK_B_Z + 0.056], mahoganyWood, { parent: leftDesk });

  // HUMOR TOUCH #2: Half-Eaten Digestive Biscuit Balanced Right Beside a Ticking Brass Pocket Watch!
  const watchGroup = new THREE.Group();
  watchGroup.name = 'pocket_watch_and_biscuit';
  watchGroup.position.copy(V(-4.78, 0.02, DESK_B_Z + 0.014));
  scene.add(watchGroup);
  cyl('pocket_watch_case', 'metal', 0.062, 0.024, [0, 0, 0], brassMat, { parent: watchGroup });
  const watchDial = new THREE.Mesh(new THREE.CircleGeometry(0.052, 16), basicMat('#f7f1de'));
  watchDial.rotation.x = -Math.PI / 2;
  watchDial.position.copy(V(0, 0, 0.032));
  add(watchDial, 'pocket_watch_dial', 'glass', { parent: watchGroup, cast: false });
  const watchHand = box('pocket_watch_hand', 'metal', 0.008, 0.042, 0.005, [0, 0.015, 0.035], '#1e1f26', {
    parent: watchGroup,
    cast: false,
  });
  // Half-eaten biscuit (partial cylinder arc + scattered crumbs!)
  const biscuit = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.018, 12, 1, false, 0.4, Math.PI * 1.45), toon('#c98e4b'));
  biscuit.position.copy(V(0.115, -0.03, 0.012));
  add(biscuit, 'half_eaten_biscuit', 'cloth', { parent: watchGroup });
  for (let c = 0; c < 6; c++) {
    const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.008, 0), toon('#b57c3e'));
    cr.position.copy(V(0.14 + rr(-0.04, 0.05), -0.05 + rr(-0.04, 0.04), 0.008));
    add(cr, 'biscuit_crumb', 'cloth', { parent: watchGroup, cast: false });
  }

  // PRACTICAL LIGHT #1: Brass Gooseneck Desk Lamp over Zone B Macro Desk ([-3.72, 0.48, DESK_B_Z..1.42])
  cyl('gooseneck_base', 'metal', 0.12, 0.04, [-3.72, 0.48, DESK_B_Z], brassDark, { parent: leftDesk });
  bar([-3.72, 0.48, DESK_B_Z + 0.04], [-3.78, 0.46, DESK_B_Z + 0.48], 0.018, brassMat, 'gooseneck_stem_a', 'metal', {
    parent: leftDesk,
  });
  bar([-3.78, 0.46, DESK_B_Z + 0.48], [-4.08, 0.30, DESK_B_Z + 0.56], 0.016, brassMat, 'gooseneck_stem_b', 'metal', {
    parent: leftDesk,
  });
  cyl('gooseneck_shade', 'metal', 0.15, 0.14, [-4.12, 0.28, DESK_B_Z + 0.44], greenShade, {
    parent: leftDesk,
    r2: 0.05,
    rotY: 0.28,
  });
  const deskBulbB = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), basicMat('#ffdf94', { fog: false }));
  deskBulbB.position.copy(V(-4.12, 0.28, DESK_B_Z + 0.45));
  add(deskBulbB, 'gooseneck_bulb', 'lamp', { parent: leftDesk, cast: false });
  const lampDeskB = new THREE.PointLight('#ffb84d', 4.6, 7.2, 1.5);
  lampDeskB.position.copy(V(-4.16, 0.24, DESK_B_Z + 0.42));
  scene.add(lampDeskB);
  const glowDeskB = makeGlow('#ffbe55', 1.25, 0.48, [-4.12, 0.28, DESK_B_Z + 0.45]);

  // =========================================================================
  // 4. ZONE C — RIGHT MACRO 'O' INSERT BRIEFCASE BENCH (x = 4.45, y = 0.15, top z = 0.72 m)
  //    Station 4 ('briefcase', 54 mm): pos [5.0, -1.52, 1.24] -> aim [4.45, 0.15, 0.86]
  //    Hero Object: Full-detail leather TOP SECRET briefcase + articulated handcuff chain
  //                 closing on 'baandha' (arc [4.2, 0.1, 1.05] -> [4.45, 0.15, 0.86])!
  // =========================================================================
  const rightDesk = new THREE.Group();
  rightDesk.name = 'zone_c_briefcase_bench';
  scene.add(rightDesk);

  const DESK_C_Z = 0.72;
  box('right_desk_top', 'wood', 2.25, 1.15, 0.08, [4.45, 0.25, DESK_C_Z - 0.08], oakPlank, {
    parent: rightDesk,
    mat: 'wood_grain',
  });
  for (const [lx, ly] of [
    [3.48, -0.22],
    [5.42, -0.22],
    [3.48, 0.72],
    [5.42, 0.72],
  ]) {
    box('right_desk_leg', 'wood', 0.10, 0.10, DESK_C_Z - 0.08, [lx, ly, 0.0], walnutWood, { parent: rightDesk });
  }

  // Hero Leather 'TOP SECRET' Briefcase (matching sub_deck.js 10+ part composite model!)
  const briefcase = new THREE.Group();
  briefcase.name = 'hero_briefcase';
  briefcase.position.copy(V(4.45, 0.16, DESK_C_Z + 0.155));
  briefcase.rotation.y = 0.22; // Crisp 3/4 macro angle facing Station 4 camera at [5.0, -1.52, 1.24]!
  scene.add(briefcase);
  box('briefcase_body', 'cloth', 0.46, 0.12, 0.30, [0, 0, -0.15], leatherMat, { parent: briefcase });
  box('briefcase_flap', 'cloth', 0.47, 0.132, 0.11, [0, 0, 0.05], leatherMat, { parent: briefcase });
  // Peeking cream manila invasion folder inside top seam
  box('briefcase_inner_folder', 'cloth', 0.38, 0.03, 0.06, [0.02, 0, 0.13], creamPaper, { parent: briefcase });
  const stampMat = topSecretTex ? new THREE.MeshBasicMaterial({ map: topSecretTex }) : basicMat('#e7c97a');
  const stampPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.14), stampMat);
  stampPlane.position.copy(V(0, -0.075, -0.04));
  add(stampPlane, 'briefcase_top_secret_stamp', 'cloth', { parent: briefcase, cast: false });
  for (const sx of [-0.225, 0.225]) {
    for (const sz of [-0.145, 0.145]) {
      box('briefcase_corner_brass', 'metal', 0.045, 0.138, 0.045, [sx, 0, sz - 0.022], brassMat, { parent: briefcase });
    }
  }
  for (const sx of [-0.13, 0.13]) {
    box('briefcase_strap', 'cloth', 0.036, 0.134, 0.28, [sx, 0, -0.14], beamTimber, { parent: briefcase });
    box('briefcase_clasp', 'metal', 0.046, 0.03, 0.055, [sx, -0.072, 0.015], brassMat, { parent: briefcase });
  }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 8, 16, Math.PI), leatherMat);
  handle.position.copy(V(0, 0, 0.16));
  add(handle, 'briefcase_handle', 'cloth', { parent: briefcase });

  // Articulated brass handcuff chain + hinged wrist cuff animating into lock on 'baandha' (frames 768..785)
  const cuffGroup = new THREE.Group();
  cuffGroup.name = 'hero_brass_cuff_chain';
  cuffGroup.position.copy(V(4.2, 0.10, 1.05));
  scene.add(cuffGroup);
  for (let i = 0; i < 8; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 10), brassMat);
    link.position.copy(V(i * 0.032, 0, -Math.sin(i * 0.45) * 0.025));
    link.rotation.y = (i % 2) * Math.PI * 0.5;
    add(link, 'briefcase_chain_link', 'metal', { parent: cuffGroup });
  }
  const wristCuff = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.013, 8, 16), brassMat);
  wristCuff.position.copy(V(0.28, 0, 0));
  add(wristCuff, 'briefcase_wrist_cuff', 'metal', { parent: cuffGroup });

  // Brass Banker Lamp lighting Zone C Briefcase Bench ([3.78, 0.48, DESK_C_Z..1.34])
  cyl('bench_lamp_base', 'metal', 0.11, 0.04, [3.78, 0.48, DESK_C_Z], brassDark, { parent: rightDesk });
  bar([3.78, 0.48, DESK_C_Z + 0.04], [3.98, 0.36, DESK_C_Z + 0.54], 0.018, brassMat, 'bench_lamp_stem', 'metal', {
    parent: rightDesk,
  });
  cyl('bench_lamp_shade', 'metal', 0.14, 0.13, [4.02, 0.34, DESK_C_Z + 0.44], brassMat, { parent: rightDesk, r2: 0.04 });
  const lampDeskC = new THREE.PointLight('#ffbc52', 4.4, 7.0, 1.5);
  lampDeskC.position.copy(V(4.12, 0.25, DESK_C_Z + 0.42));
  scene.add(lampDeskC);
  const glowDeskC = makeGlow('#ffbe55', 1.25, 0.48, [4.02, 0.34, DESK_C_Z + 0.44]);

  // =========================================================================
  // 5. PERIMETER PROPS: BOOKSHELVES, STEEL FILE CABINETS, ARCHIVE BOXES,
  //    OVERHEAD SWINGING PENDANT & FLOOR PAPERS (HIGH G1/G2 DENSITY!)
  // =========================================================================
  // Tall wooden bookshelves flanking both ends of the back wall (z = 0..2.85 m) + 144 instanced colorful leather books!
  for (const bx of [-5.25, 4.95]) {
    box('bookshelf_carcass', 'wood', 1.95, 0.46, 2.85, [bx, 2.62, 0.0], walnutWood, { parent: room });
    for (let s = 0; s < 5; s++) {
      box('bookshelf_plank', 'wood', 1.88, 0.44, 0.045, [bx, 2.60, 0.32 + s * 0.52], oakPlank, { parent: room });
    }
  }
  {
    const bookCount = 144;
    const bookIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.055, 0.28, 0.22), toon('#ffffff'), bookCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    const bCols = [
      new THREE.Color('#5e2434'),
      new THREE.Color('#27425c'),
      new THREE.Color('#3b543f'),
      new THREE.Color('#7a5330'),
      new THREE.Color('#8c6b32'),
      new THREE.Color('#3e3b4d'),
    ];
    let idx = 0;
    for (const bx of [-5.25, 4.95]) {
      for (let s = 0; s < 4; s++) {
        const sz = 0.50 + s * 0.52;
        for (let k = 0; k < 18 && idx < bookCount; k++) {
          const x = bx - 0.84 + k * 0.095 + rr(-0.008, 0.008);
          const h = rr(0.76, 1.18);
          e.set(0, 0, k % 7 === 0 ? rr(-0.14, 0.14) : 0);
          q.setFromEuler(e);
          m4.compose(V(x, 2.54, sz + (h - 1) * 0.12), q, sc.set(rr(0.8, 1.35), h, rr(0.85, 1.1)));
          bookIM.setMatrixAt(idx, m4);
          bookIM.setColorAt(idx, bCols[idx % bCols.length]);
          idx++;
        }
      }
    }
    bookIM.count = idx;
    bookIM.instanceMatrix.needsUpdate = true;
    if (bookIM.instanceColor) bookIM.instanceColor.needsUpdate = true;
    bookIM.computeBoundingSphere();
    bookIM.frustumCulled = false;
    add(bookIM, 'whitehall_books', 'cloth', { parent: room });
  }

  // Tall olive-grey steel filing cabinets with brass label pulls ([3.25, 2.52] & [-6.65, 1.2])
  for (const [fx, fy, rot] of [
    [3.25, 2.52, 0],
    [3.82, 2.52, 0],
    [-6.65, 1.25, Math.PI / 2],
    [6.65, 1.45, -Math.PI / 2],
  ]) {
    box('steel_file_cabinet', 'metal', 0.54, 0.64, 1.56, [fx, fy, 0.0], steelCabinet, { parent: room, rotZ: rot });
    for (let d = 0; d < 4; d++) {
      box('cabinet_drawer_pull', 'metal', 0.14, 0.03, 0.04, [fx, fy - 0.33 * Math.cos(rot), 0.24 + d * 0.36], brassMat, {
        parent: room,
        rotZ: rot,
      });
    }
  }

  // Stacked cardboard archive file boxes & fallen paper scraps along perimeter (zero z-fight!)
  for (const [bx, by, bz, rz] of [
    [-2.55, 2.05, 0.0, 0.12],
    [-2.52, 2.08, 0.38, -0.18],
    [2.72, 1.85, 0.0, -0.08],
    [5.85, 0.95, 0.0, 0.22],
    [-5.95, -0.15, 0.0, -0.14],
  ]) {
    box('archive_file_box', 'cloth', 0.46, 0.36, 0.36, [bx, by, bz], '#8c7758', { parent: room, rotZ: rz });
    box('archive_box_lid', 'cloth', 0.49, 0.39, 0.05, [bx, by, bz + 0.33], '#756246', { parent: room, rotZ: rz });
  }

  // 48 instanced fallen paper scraps & tailoring chalk marks scattered safely on floor (z = +0.012 / +0.032)
  {
    const scrapCount = 48;
    const scrapIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.008, 0.14), creamPaper, scrapCount);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const sc = new THREE.Vector3();
    for (let i = 0; i < scrapCount; i++) {
      const sx = rr(-5.8, 5.8);
      const sy = rr(-0.7, 2.1);
      // Put scraps cleanly proud of whichever surface they sit over (rug top +0.028 or floor +0.012)
      const onRug = Math.abs(sy - 0.25) < 1.35 && (Math.abs(sx) < 1.9 || Math.abs(sx + 4.35) < 1.5 || Math.abs(sx - 4.45) < 1.5);
      const sz = onRug ? 0.034 : 0.012;
      e.set(0, rr(0, Math.PI * 2), 0);
      q.setFromEuler(e);
      m4.compose(V(sx, sy, sz), q, sc.set(rr(0.55, 1.25), 1, rr(0.55, 1.25)));
      scrapIM.setMatrixAt(i, m4);
    }
    scrapIM.instanceMatrix.needsUpdate = true;
    scrapIM.computeBoundingSphere();
    scrapIM.frustumCulled = false;
    add(scrapIM, 'floor_paper_scraps', 'cloth', { parent: room, cast: false });
  }

  // Swinging overhead chain lamp above center workstation ([0.0, 0.15, 2.82..4.28])
  const pendant = new THREE.Group();
  pendant.name = 'overhead_chain_pendant';
  pendant.position.copy(V(0.0, 0.15, 4.28));
  scene.add(pendant);
  bar([0, 0, 0], [0, 0, -1.36], 0.015, brassDark, 'pendant_chain', 'metal', { parent: pendant });
  cyl('pendant_green_cone', 'metal', 0.34, 0.22, [0, 0, -1.56], greenShade, { parent: pendant, r2: 0.09 });
  const pendBulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), basicMat('#ffe29c', { fog: false }));
  pendBulb.position.copy(V(0, 0, -1.54));
  add(pendBulb, 'pendant_bulb', 'lamp', { parent: pendant, cast: false });
  const keyWarmCol = new THREE.Color('#ffd18a');
  const keyColdCol = new THREE.Color('#9bc8ff');
  const keyRedCol = new THREE.Color('#ff8470');
  const centerLamp = new THREE.PointLight(keyWarmCol.clone(), 5.8, 11.5, 1.4);
  centerLamp.position.copy(V(0.0, 0.15, 2.66));
  scene.add(centerLamp);
  const pendGlow = makeGlow('#ffcf78', 1.85, 0.48, [0, 0, -1.54], pendant);

  // Dark cool-purple basement ambient fill (LOOK_BIBLE black point shadow tint!)
  const roomHemi = new THREE.HemisphereLight('#85769c', '#231b36', 0.48);
  scene.add(roomHemi);

  // =========================================================================
  // 6. RIGGED HERO ACTION PROPS: GIANT BRASS MAGNIFIER ('nakli') + DUST MOTES
  //    + SMOOTH RED STAMP DUST PUFF ('baaki')
  // =========================================================================
  const magnifier = new THREE.Group();
  magnifier.name = 'giant_magnifier';
  magnifier.position.copy(V(-1.6, -0.35, 1.18));
  magnifier.visible = false;
  scene.add(magnifier);
  const magRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 10, 24), brassMat);
  add(magRim, 'magnifier_brass_rim', 'metal', { parent: magnifier });
  const magLens = new THREE.Mesh(
    new THREE.CircleGeometry(0.21, 22),
    new THREE.MeshPhysicalMaterial({ color: '#c4e4ff', roughness: 0.05, transparent: true, opacity: 0.28 })
  );
  add(magLens, 'magnifier_glass_lens', 'glass', { parent: magnifier, cast: false });
  cyl('magnifier_handle', 'wood', 0.026, 0.34, [0, 0, -0.54], mahoganyWood, { parent: magnifier });
  const inspectLight = new THREE.PointLight('#88c2ff', 0.0, 5.0, 1.5);
  inspectLight.position.copy(V(0, -0.25, 0));
  magnifier.add(inspectLight);

  // 110 instanced warm floating basement dust motes (continuous live air life!)
  const dustCount = 110;
  const dustIM = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.016, 5, 4),
    basicMat('#ffe4a8', { transparent: true, opacity: 0.36, depthWrite: false }),
    dustCount
  );
  const dustData = [];
  for (let i = 0; i < dustCount; i++) {
    dustData.push({
      x: rr(-6.2, 6.2),
      y: rr(-2.2, 2.4),
      z: rr(0.35, 3.6),
      sp: rr(0.22, 0.55),
      ph: rr(0, Math.PI * 2),
      sz: rr(0.6, 1.6),
    });
  }
  dustIM.frustumCulled = false;
  add(dustIM, 'room13_dust_motes', 'fx', { cast: false, recv: false, noExport: true });

  // Smooth crimson stamp dust burst on 'baaki' (frames 688..716, 4-frame smooth fade-in!)
  const puffMat = basicMat('#e84a42', { transparent: true, opacity: 0, depthWrite: false });
  const puffCount = 24;
  const puffIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.032, 6, 5), puffMat, puffCount);
  const puffData = [];
  for (let i = 0; i < puffCount; i++) {
    const a = (i / puffCount) * Math.PI * 2 + rr(-0.1, 0.1);
    puffData.push({ vx: Math.cos(a) * rr(0.3, 0.9), vy: Math.sin(a) * rr(0.3, 0.9), vz: rr(0.25, 0.75), sz: rr(0.6, 1.4) });
  }
  puffIM.position.copy(V(0.28, -0.05, 1.02));
  puffIM.visible = false;
  puffIM.frustumCulled = false;
  add(puffIM, 'unpaid_stamp_dust_puff', 'fx', { cast: false, recv: false, noExport: true });

  // Pre-allocated scratch objects (zero per-frame GC!)
  const _m4 = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _p = new THREE.Vector3();
  const _sc = new THREE.Vector3();
  const _tmpCol = new THREE.Color();

  // Exact T3 frame cues from voice/words.json (30 fps)
  // 'isliye'=328, 'nakli'=456, 'letters'=561, 'baaki'=691, 'briefcase'=757, 'baandha'=772
  const F_NAKLI_IN = 442;
  const F_NAKLI_OUT = 524;
  const F_BAAKI = 688;
  const F_BAANDHA = 766;

  return {
    anchors: {
      corkboard: [0.0, 2.75, 2.05],
      mannequin: [-1.58, 1.05, 1.25],
      love_letters: [-4.35, 0.15, 0.92],
      unpaid_bill: [-4.24, 0.34, 0.90],
      biscuit_watch: [-4.78, 0.02, 0.85],
      briefcase: [4.45, 0.16, 0.88],
      pneumatic_tube: [2.38, 2.54, 1.45],
    },
    update: (f, t) => {
      // 1. Slow practical lamp breathing (freq <= 2.3 rad/s, amp <= 0.022 -> ZERO flicker!)
      const b1 = 0.98 + 0.020 * Math.sin(t * 1.75);
      const b2 = 0.98 + 0.022 * Math.sin(t * 2.15 + 0.8);
      lampDeskB.intensity = 4.6 * b1;
      lampDeskC.intensity = 4.4 * b2;
      sconceLight.intensity = 3.2 * b1;
      transomLight.intensity = 3.4 * b2;
      if (glowDeskB) glowDeskB.material.opacity = glowDeskB.userData.baseOp * b1;
      if (glowDeskC) glowDeskC.material.opacity = glowDeskC.userData.baseOp * b2;
      if (sconceGlow) sconceGlow.material.opacity = sconceGlow.userData.baseOp * b1;
      if (transomGlow) transomGlow.material.opacity = transomGlow.userData.baseOp * b2;

      // Subtle swinging overhead chain pendant & ticking pocket watch hand
      pendant.rotation.z = Math.sin(t * 1.15) * 0.028;
      watchHand.rotation.y = -t * 1.4;
      billGroup.rotation.z = Math.sin(t * 2.4) * 0.018;

      // 2. Smooth mood shifts: warm_lamp_room13 -> cold_inspect_beam ('nakli') -> red_stamp_pop ('baaki')
      const coldBlend =
        smoothstep(F_NAKLI_IN, F_NAKLI_IN + 16, f) * (1 - smoothstep(F_NAKLI_OUT - 16, F_NAKLI_OUT, f));
      const redBlend = smoothstep(F_BAAKI - 6, F_BAAKI + 3, f) * (1 - smoothstep(F_BAAKI + 12, F_BAAKI + 28, f));
      _tmpCol.copy(keyWarmCol).lerp(keyColdCol, coldBlend * 0.72).lerp(keyRedCol, redBlend * 0.65);
      centerLamp.color.copy(_tmpCol);
      centerLamp.intensity = (5.8 + 0.9 * redBlend) * b1;
      if (pendGlow) pendGlow.material.opacity = pendGlow.userData.baseOp * b1;

      // 3. Giant brass magnifier smooth inspection sweep across decoy/planner during 'nakli'
      if (coldBlend > 0.01) {
        magnifier.visible = true;
        const uMag = clamp((f - F_NAKLI_IN) / (F_NAKLI_OUT - F_NAKLI_IN), 0, 1);
        const mx = -0.85 + Math.sin(uMag * Math.PI) * 1.15;
        const mz = 1.12 + Math.sin(uMag * Math.PI * 2) * 0.14;
        magnifier.position.copy(V(mx, -0.35, mz));
        magnifier.rotation.z = Math.sin(uMag * Math.PI * 2) * 0.18;
        inspectLight.intensity = 3.8 * coldBlend;
      } else {
        magnifier.visible = false;
        inspectLight.intensity = 0;
      }

      // 4. Smooth crimson ink-dust puff on 'baaki' UNPAID stamp slam (4-frame fade-in!)
      const df = f - F_BAAKI;
      if (df >= 0 && df <= 26) {
        puffIM.visible = true;
        const fi = clamp((df + 1) / 4, 0, 1);
        const fo = clamp(1 - Math.max(0, df - 6) / 20, 0, 1);
        puffMat.opacity = 0.68 * fi * fo;
        const dt = df / 30;
        for (let i = 0; i < puffCount; i++) {
          const d = puffData[i];
          _p.set(d.vx * dt, d.vz * dt * 0.7, -d.vy * dt);
          _q.identity();
          _sc.setScalar(d.sz * (0.6 + dt * 1.4));
          _m4.compose(_p, _q, _sc);
          puffIM.setMatrixAt(i, _m4);
        }
        puffIM.instanceMatrix.needsUpdate = true;
      } else {
        puffIM.visible = false;
      }

      // 5. Brass handcuff chain clicking shut onto briefcase on 'baandha' (arc [4.2,0.1,1.05] -> [4.45,0.15,0.86])
      const uCuff = smoothstep(F_BAANDHA, F_BAANDHA + 14, f);
      const cx = 4.20 * (1 - uCuff) + 4.45 * uCuff;
      const cy = 0.10 * (1 - uCuff) + 0.15 * uCuff;
      const cz = 1.05 * (1 - uCuff) + 0.96 * uCuff + Math.sin(uCuff * Math.PI) * 0.08;
      cuffGroup.position.copy(V(cx, cy, cz));
      cuffGroup.rotation.z = -0.35 * (1 - uCuff);

      // 6. Floating warm basement dust motes
      for (let i = 0; i < dustCount; i++) {
        const d = dustData[i];
        const dx = d.x + Math.sin(t * d.sp + d.ph) * 0.25;
        const dy = d.y + Math.cos(t * d.sp * 0.8 + d.ph) * 0.18;
        const dz = d.z + Math.sin(t * d.sp * 0.6 + d.ph * 1.2) * 0.14;
        _p.set(dx, dz, -dy);
        _q.identity();
        _sc.setScalar(d.sz);
        _m4.compose(_p, _q, _sc);
        dustIM.setMatrixAt(i, _m4);
      }
      dustIM.instanceMatrix.needsUpdate = true;
    },
  };
}
